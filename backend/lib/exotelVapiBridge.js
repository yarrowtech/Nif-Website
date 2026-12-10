import WebSocket, { WebSocketServer } from "ws";

const DEFAULT_SAMPLE_RATE = 16000;
const EXOTEL_MEDIA_PATH = process.env.EXOTEL_MEDIA_PATH?.trim() || "/exotel-media";

function safeJsonParse(value) {
  if (typeof value !== "string") return null;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function normalizeSampleRate(value, fallback = DEFAULT_SAMPLE_RATE) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function readSampleRateParam(source, fallback = DEFAULT_SAMPLE_RATE) {
  if (!source) return normalizeSampleRate(undefined, fallback);

  const value =
    source.get?.("sample-rate") ??
    source.get?.("sample_rate") ??
    source["sample-rate"] ??
    source.sampleRate ??
    source.sample_rate;

  return normalizeSampleRate(value, fallback);
}

function buildBridgeUrl(baseUrl, bridgePath, sampleRate) {
  const url = new URL(bridgePath, baseUrl);
  url.searchParams.set("sample-rate", String(normalizeSampleRate(sampleRate)));
  return url.toString();
}

function getCallContextFromRequest(requestUrl, payload = {}) {
  const query = requestUrl.searchParams;
  const startData = payload.start || payload.data || payload;

  return {
    callSid:
      startData?.callSid ||
      payload?.callSid ||
      query.get("CallSid") ||
      query.get("callSid") ||
      "",
    streamSid:
      startData?.streamSid ||
      payload?.streamSid ||
      query.get("StreamSid") ||
      query.get("streamSid") ||
      "",
    from: startData?.from || payload?.from || query.get("From") || query.get("from") || "",
    to: startData?.to || payload?.to || query.get("To") || query.get("to") || "",
    direction:
      startData?.direction ||
      payload?.direction ||
      query.get("Direction") ||
      query.get("direction") ||
      "inbound",
    customerName:
      startData?.customer_name ||
      payload?.customer_name ||
      payload?.name ||
      query.get("customer_name") ||
      query.get("name") ||
      "",
  };
}

async function createVapiWebsocketCall({
  apiKey,
  assistantId,
  sampleRate,
  variables = {},
  logger = console,
}) {
  const response = await fetch("https://api.vapi.ai/call", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      assistantId,
      transport: {
        provider: "vapi.websocket",
        audioFormat: {
          format: "pcm_s16le",
          container: "raw",
          sampleRate: normalizeSampleRate(sampleRate),
        },
      },
      assistantOverrides: Object.keys(variables).length
        ? {
            variableValues: variables,
          }
        : undefined,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const details = typeof data === "object" ? JSON.stringify(data) : String(data);
    throw new Error(`Vapi call creation failed (${response.status}): ${details}`);
  }

  const websocketCallUrl = data?.transport?.websocketCallUrl;
  if (!websocketCallUrl) {
    throw new Error("Vapi did not return a websocketCallUrl");
  }

  logger.info?.("[exotel-vapi] Vapi websocket call created", {
    callId: data.id,
    websocketCallUrl,
  });

  return {
    callId: data.id,
    websocketCallUrl,
  };
}

function sendExotelMedia(socket, buffer, session) {
  if (socket.readyState !== WebSocket.OPEN) return false;

  const mediaEvent = {
    event: "media",
    payload: Buffer.from(buffer).toString("base64"),
    media: {
      payload: Buffer.from(buffer).toString("base64"),
    },
  };

  if (session.streamSid) mediaEvent.streamSid = session.streamSid;
  if (session.callSid) mediaEvent.callSid = session.callSid;

  socket.send(JSON.stringify(mediaEvent));
  return true;
}

function sendVapiControlMessage(socket, payload) {
  if (!socket || socket.readyState !== WebSocket.OPEN) return false;
  socket.send(JSON.stringify(payload));
  return true;
}

function closeSocket(socket, code = 1000, reason = "closing") {
  if (!socket) return;
  try {
    if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
      socket.close(code, reason);
    }
  } catch {
    // Best-effort shutdown.
  }
}

function extractAudioBuffer(message) {
  if (Buffer.isBuffer(message)) return message;

  if (message instanceof ArrayBuffer) {
    return Buffer.from(message);
  }

  if (ArrayBuffer.isView(message)) {
    return Buffer.from(message.buffer, message.byteOffset, message.byteLength);
  }

  const parsed = safeJsonParse(typeof message === "string" ? message : message?.toString?.());
  if (!parsed) return null;

  const candidate =
    parsed.audio?.payload ||
    parsed.audio ||
    parsed.media?.payload ||
    parsed.payload ||
    parsed.data;

  if (typeof candidate === "string") {
    return Buffer.from(candidate, "base64");
  }

  return null;
}

function setupConnection({ socket, requestUrl, config, logger }) {
  const vapiApiKey = config.vapiApiKey;
  const assistantId = config.assistantId;
  const sampleRate = readSampleRateParam(requestUrl.searchParams, config.sampleRate);

  const session = {
    callSid: requestUrl.searchParams.get("CallSid") || requestUrl.searchParams.get("callSid") || "",
    streamSid: requestUrl.searchParams.get("StreamSid") || requestUrl.searchParams.get("streamSid") || "",
    from: requestUrl.searchParams.get("From") || requestUrl.searchParams.get("from") || "",
    to: requestUrl.searchParams.get("To") || requestUrl.searchParams.get("to") || "",
    direction: requestUrl.searchParams.get("Direction") || requestUrl.searchParams.get("direction") || "inbound",
    customerName: requestUrl.searchParams.get("customer_name") || requestUrl.searchParams.get("name") || "",
    sampleRate,
    exotelSocket: socket,
    vapiSocket: null,
    vapiCallId: null,
    vapiReady: false,
    started: false,
    pendingAudio: [],
    pendingControlMessages: [],
    closed: false,
    metadata: {},
  };

  const openVapiSocket = async (payload) => {
    if (session.vapiSocket || session.closed) return;

    if (!vapiApiKey || !assistantId) {
      throw new Error("VAPI_API_KEY and VAPI_ASSISTANT_ID are required");
    }

    const callContext = getCallContextFromRequest(requestUrl, payload);
    session.callSid = callContext.callSid || session.callSid;
    session.streamSid = callContext.streamSid || session.streamSid;
    session.from = callContext.from || session.from;
    session.to = callContext.to || session.to;
    session.direction = callContext.direction || session.direction;
    session.customerName = callContext.customerName || session.customerName;

    const metadata = {
      customer_name: session.customerName,
      from: session.from,
      to: session.to,
      call_sid: session.callSid,
      stream_sid: session.streamSid,
      direction: session.direction,
      sample_rate: session.sampleRate,
      ...payload?.meta_data,
    };

    session.metadata = metadata;

    const { callId, websocketCallUrl } = await createVapiWebsocketCall({
      apiKey: vapiApiKey,
      assistantId,
      sampleRate: session.sampleRate,
      variables: metadata,
      logger,
    });

    session.vapiCallId = callId;

    const vapiSocket = new WebSocket(websocketCallUrl);
    session.vapiSocket = vapiSocket;

    vapiSocket.on("open", () => {
      session.vapiReady = true;
      logger.info?.("[exotel-vapi] Vapi websocket connected", {
        callSid: session.callSid,
        callId: session.vapiCallId,
      });

      while (session.pendingAudio.length && session.vapiSocket?.readyState === WebSocket.OPEN) {
        const chunk = session.pendingAudio.shift();
        session.vapiSocket.send(chunk);
      }

      while (session.pendingControlMessages.length && session.vapiSocket?.readyState === WebSocket.OPEN) {
        const message = session.pendingControlMessages.shift();
        session.vapiSocket.send(JSON.stringify(message));
      }
    });

    vapiSocket.on("message", (data, isBinary) => {
      if (session.closed || socket.readyState !== WebSocket.OPEN) return;

      const outboundBuffer = isBinary ? Buffer.from(data) : extractAudioBuffer(data);
      if (!outboundBuffer) {
        const text = Buffer.isBuffer(data) ? data.toString("utf8") : String(data);
        const parsed = safeJsonParse(text);

        if (parsed?.type === "end" || parsed?.type === "close" || parsed?.event === "end") {
          closeSession("vapi_requested_close");
        } else {
          logger.debug?.("[exotel-vapi] Vapi text message", parsed || text);
        }
        return;
      }

      sendExotelMedia(socket, outboundBuffer, session);
    });

    vapiSocket.on("error", (error) => {
      logger.error?.("[exotel-vapi] Vapi websocket error", error);
      closeSession("vapi_error");
    });

    vapiSocket.on("close", (code, reason) => {
      logger.info?.("[exotel-vapi] Vapi websocket closed", {
        code,
        reason: reason?.toString?.() || "",
      });
      closeSession("vapi_closed");
    });
  };

  const closeSession = (reason = "closed") => {
    if (session.closed) return;
    session.closed = true;

    logger.info?.("[exotel-vapi] Closing bridge session", {
      reason,
      callSid: session.callSid,
      streamSid: session.streamSid,
      callId: session.vapiCallId,
    });

    closeSocket(session.vapiSocket, 1000, reason);
    closeSocket(session.exotelSocket, 1000, reason);
  };

  socket.on("message", async (raw) => {
    const text = Buffer.isBuffer(raw) ? raw.toString("utf8") : String(raw);
    const payload = safeJsonParse(text);

    if (!payload) {
      logger.debug?.("[exotel-vapi] Non-JSON Exotel payload", text);
      return;
    }

    const eventType = payload.event || payload.type || payload.action;

    if (eventType === "connected") {
      logger.info?.("[exotel-vapi] Exotel connected", payload);
      return;
    }

    if (eventType === "start") {
      session.started = true;
      logger.info?.("[exotel-vapi] Exotel stream started", {
        callSid: session.callSid,
        streamSid: session.streamSid,
      });

      try {
        await openVapiSocket(payload);
      } catch (error) {
        logger.error?.("[exotel-vapi] Failed to open Vapi websocket", error);
        closeSession("vapi_setup_failed");
      }
      return;
    }

    if (eventType === "media") {
      const encoded =
        payload.media?.payload ||
        payload.payload ||
        payload.audio?.payload ||
        payload.audio;

      if (typeof encoded !== "string" || !encoded) return;

      const audioBuffer = Buffer.from(encoded, "base64");
      if (session.vapiSocket?.readyState === WebSocket.OPEN) {
        session.vapiSocket.send(audioBuffer);
      } else {
        session.pendingAudio.push(audioBuffer);
      }
      return;
    }

    if (eventType === "dtmf") {
      session.lastDtmf = payload.dtmf?.digit || payload.digit || payload.key || "";
      logger.info?.("[exotel-vapi] DTMF received", {
        digit: session.lastDtmf,
        callSid: session.callSid,
      });

      if (session.lastDtmf) {
        const controlMessage = {
          type: "dtmf",
          intent: "dtmf",
          text: session.lastDtmf,
          digit: session.lastDtmf,
          callSid: session.callSid,
          streamSid: session.streamSid,
        };

        if (!sendVapiControlMessage(session.vapiSocket, controlMessage)) {
          session.pendingControlMessages.push(controlMessage);
        }
      }
      return;
    }

    if (eventType === "stop") {
      closeSession("exotel_stop");
      return;
    }

    logger.debug?.("[exotel-vapi] Unhandled Exotel event", payload);
  });

  socket.on("close", () => closeSession("exotel_closed"));
  socket.on("error", (error) => {
    logger.error?.("[exotel-vapi] Exotel websocket error", error);
    closeSession("exotel_error");
  });
}

export function setupExotelVapiBridge({ app, server, logger = console, config = {} }) {
  const routePath = config.routePath || process.env.EXOTEL_VOICEBOT_ROUTE_PATH?.trim() || "/api/exotel/voicebot-route";
  const bridgePath = config.bridgePath || EXOTEL_MEDIA_PATH;
  const publicWsBase =
    config.publicWsBase?.trim() ||
    process.env.EXOTEL_BRIDGE_PUBLIC_URL?.trim() ||
    "";
  const sampleRate = normalizeSampleRate(
    config.sampleRate ?? process.env.EXOTEL_SAMPLE_RATE ?? DEFAULT_SAMPLE_RATE,
  );

  const vapiApiKey = config.vapiApiKey || process.env.VAPI_API_KEY?.trim() || "";
  const assistantId = config.assistantId || process.env.VAPI_ASSISTANT_ID?.trim() || "";

  app.post(routePath, (req, res) => {
    if (!publicWsBase) {
      return res.status(500).json({
        message: "EXOTEL_BRIDGE_PUBLIC_URL is not configured",
      });
    }

    const requestSampleRate = normalizeSampleRate(
      req.body?.["sample-rate"] ??
        req.body?.sample_rate ??
        req.body?.sampleRate ??
        req.query?.["sample-rate"] ??
        req.query?.sample_rate,
      sampleRate,
    );

    const url = buildBridgeUrl(publicWsBase, bridgePath, requestSampleRate);
    const metaData = req.body?.meta_data || req.body?.metadata || {
      customer_name: req.body?.customer_name || req.body?.name || "",
      from: req.body?.from || "",
      to: req.body?.to || "",
      direction: req.body?.direction || "inbound",
    };

    res.json({
      url,
      meta_data: metaData,
    });
  });

  app.get(routePath, (req, res) => {
    if (!publicWsBase) {
      return res.status(500).json({
        message: "EXOTEL_BRIDGE_PUBLIC_URL is not configured",
      });
    }

    res.json({
      url: buildBridgeUrl(publicWsBase, bridgePath, sampleRate),
      meta_data: {
        sample_rate: sampleRate,
        bridge_path: bridgePath,
      },
    });
  });

  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const requestUrl = new URL(request.url || "/", "http://localhost");
    if (requestUrl.pathname !== bridgePath) {
      socket.destroy();
      return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  });

  wss.on("connection", (socket, request) => {
    const requestUrl = new URL(request.url || "/", "http://localhost");
    setupConnection({
      socket,
      requestUrl,
      config: {
        vapiApiKey,
        assistantId,
        sampleRate,
      },
      logger,
    });
  });

  return {
    routePath,
    bridgePath,
    sampleRate,
  };
}

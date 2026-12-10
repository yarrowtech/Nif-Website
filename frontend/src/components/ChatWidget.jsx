import React, { useState, useRef, useEffect } from "react";
import { FaRobot, FaTimes, FaPaperPlane } from "react-icons/fa";
import { getApiBaseUrl } from "../utils/apiBase";

const API_BASE = getApiBaseUrl();
const CALL_API_URL = `${API_BASE}/api/initiate-call`;
const CALL_STATUS_URL = `${API_BASE}/api/call-status`;

const QUICK_REPLIES = [
  "What courses do you offer?",
  "How to apply?",
  "Placement support",
  "Contact details",
  "Fees & duration",
  "📞 Call us",
];

function getBotResponse(msg) {
  const m = msg.toLowerCase();

  if (m.includes("hi") || m.includes("hello") || m.includes("hey"))
    return "Hello! 👋 Welcome to NIF – National Institute of Fashion, Kolkata. How can I help you today?";

  if (m.includes("course") || m.includes("program") || m.includes("offer"))
    return "NIF offers three flagship programs:\n• Fashion Design\n• Interior Design\n• Retail Management\n\nEach is designed to make you industry-ready. Which one interests you?";

  if (m.includes("fashion"))
    return "Our Fashion Design program covers pattern making, garment construction, textile science, fashion illustration, and more — perfect for aspiring designers!";

  if (m.includes("interior"))
    return "Our Interior Design program covers space planning, AutoCAD, 3D visualization, color theory, and much more. Great for those who love creating beautiful spaces!";

  if (m.includes("retail"))
    return "Our Retail Management program covers merchandising, visual display, brand management, and customer experience — ideal for a career in retail!";

  if (m.includes("apply") || m.includes("admission") || m.includes("enroll") || m.includes("join"))
    return "Applying to NIF is simple:\n1. Fill out our inquiry form on the Contact page\n2. Our counsellor will call you back\n3. Visit the campus & complete enrollment\n\nWant me to take you to the Contact page?";

  if (m.includes("placement") || m.includes("job") || m.includes("career"))
    return "NIF has a dedicated Placement Cell that connects students with top fashion houses, design studios, and retail brands. Our alumni work with leading brands across India! 🎓";

  if (m.includes("fee") || m.includes("cost") || m.includes("price") || m.includes("fees & duration") || m.includes("duration"))
    return "Fees and batch duration vary by program. For the latest fee structure please contact us:\n📞 +91 98367 96000\n📧 nifkolkata@gmail.com\n\nOur team will give you full details!";

  if (m.includes("contact") || m.includes("phone") || m.includes("number") || m.includes("address") || m.includes("location"))
    return "You can reach NIF at:\n📍 Lindsay Street, Kolkata\n📞 +91 98367 96000\n📧 nifkolkata@gmail.com\n\nWe're available Mon–Sat, 10am–6pm.";

  if (m.includes("call") || m.includes("call us"))
    return "You can call us directly at:\n📞 +91 98367 96000\n\nWe're available Mon–Sat, 10am–6pm. Our counsellors are happy to guide you!";

  if (m.includes("thank"))
    return "You're welcome! 😊 Feel free to ask anything else. We'd love to have you at NIF!";

  return "Thanks for reaching out! For detailed information please contact us:\n📞 +91 98367 96000\n📧 nifkolkata@gmail.com\n\nOr visit our Contact page and we'll get back to you shortly.";
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: "Hi! 👋 I'm the NIF Assistant. Ask me anything about our courses, admissions, fees, or placement!",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const [callFlow, setCallFlow] = useState(null); // null | 'asking-name' | 'asking-number' | 'processing'
  const [callerName, setCallerName] = useState("");
  const [voiceStatus, setVoiceStatus] = useState({
    loading: true,
    available: false,
    mode: "disabled",
  });
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    let cancelled = false;

    const loadVoiceStatus = async () => {
      try {
        const res = await fetch(CALL_STATUS_URL);
        const data = await res.json();

        if (cancelled) return;

        setVoiceStatus({
          loading: false,
          available: Boolean(data?.available),
          mode: data?.mode || "disabled",
        });
      } catch {
        if (cancelled) return;
        setVoiceStatus({
          loading: false,
          available: false,
          mode: "disabled",
        });
      }
    };

    loadVoiceStatus();

    return () => {
      cancelled = true;
    };
  }, []);

  const addBotMessage = (text) => {
    setMessages((prev) => [...prev, { from: "bot", text }]);
  };

  const showVoiceFallback = () => {
    addBotMessage(
      "Voice calling is not activated yet on this site.\n\nYou can still chat with me here, or contact us directly:\n📞 +91 98367 96000\n📧 nifkolkata@gmail.com"
    );
    setCallFlow(null);
    setShowQuickReplies(true);
  };

  const sendMessage = (text) => {
    const userText = text || input.trim();
    if (!userText) return;
    setInput("");
    setShowQuickReplies(false);
    setMessages((prev) => [...prev, { from: "user", text: userText }]);

    // --- "Call us" triggers the call flow ---
    if (userText === "📞 Call us") {
      if (voiceStatus.loading) {
        setTyping(true);
        setTimeout(() => {
          setTyping(false);
          addBotMessage(
            "I’m checking voice calling availability right now. Please try again in a moment, or continue chatting here."
          );
          setShowQuickReplies(true);
        }, 500);
        return;
      }

      if (!voiceStatus.available) {
        setTyping(true);
        setTimeout(() => {
          setTyping(false);
          showVoiceFallback();
        }, 500);
        return;
      }

      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        setCallFlow("asking-name");
        addBotMessage("Sure! I'll have our AI assistant call you. 📞\n\nMay I know your name first?");
      }, 700);
      return;
    }

    // --- collecting caller name ---
    if (callFlow === "asking-name") {
      const name = userText.trim();
      setCallerName(name);
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        setCallFlow("asking-number");
        addBotMessage(
          `Nice to meet you, ${name}! 😊\n\nPlease share your phone number (e.g. +91XXXXXXXXXX) and our AI assistant will call you right away.`
        );
      }, 700);
      return;
    }

    // --- collecting phone number & triggering call ---
    if (callFlow === "asking-number") {
      let phone = userText.replace(/[^\d+]/g, "");
      if (/^\d{10}$/.test(phone)) phone = "+91" + phone;

      setCallFlow("processing");
      setTyping(true);

      setTimeout(async () => {
        setTyping(false);
        addBotMessage("Connecting you now... 📞 Please wait a moment.");

        try {
          const res = await fetch(CALL_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: callerName, phone }),
          });

          if (res.ok) {
            setTimeout(() => {
              addBotMessage(
                `Our AI assistant is calling you on ${phone} right now! 🎉\n\nPlease answer the call — our team will walk you through everything about NIF's courses and admissions.`
              );
              setCallFlow(null);
              setShowQuickReplies(true);
            }, 800);
          } else {
            const errorText = await res.text();
            let errorMessage = "Sorry, we couldn't connect the call right now.";
            const isUnavailable =
              /calling service not configured/i.test(errorText) ||
              /vapi_api_key not configured/i.test(errorText) ||
              /exotel_bridge_public_url is not configured/i.test(errorText) ||
              (/failed to initiate exotel call/i.test(errorText) && !voiceStatus.available);

            try {
              const errorJson = JSON.parse(errorText);
              if (errorJson?.details) {
                errorMessage = `${errorMessage}\n\nDetails: ${errorJson.details}`;
              } else if (errorJson?.message) {
                errorMessage = `${errorMessage}\n\nDetails: ${errorJson.message}`;
              } else if (errorText) {
                errorMessage = `${errorMessage}\n\nDetails: ${errorText}`;
              }
            } catch {
              if (errorText) {
                errorMessage = `${errorMessage}\n\nDetails: ${errorText}`;
              }
            }

            setTimeout(() => {
              if (isUnavailable || !voiceStatus.available) {
                showVoiceFallback();
              } else {
                addBotMessage(
                  `${errorMessage}\n\nPlease reach us directly:\n📞 +91 98367 96000\n📧 nifkolkata@gmail.com`
                );
              }
              setCallFlow(null);
              setShowQuickReplies(true);
            }, 800);
          }
        } catch {
          setTimeout(() => {
            if (!voiceStatus.available) {
              showVoiceFallback();
            } else {
              addBotMessage(
                `Something went wrong. Please call us directly:\n📞 +91 98367 96000`
              );
            }
            setCallFlow(null);
            setShowQuickReplies(true);
          }, 800);
        }
      }, 900);
      return;
    }

    // --- normal chat ---
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      addBotMessage(getBotResponse(userText));
      setShowQuickReplies(true);
    }, 900);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Chat Panel */}
      {open && (
        <div
          className="fixed right-3 z-50 flex flex-col"
          style={{
            bottom: "148px",
            width: "320px",
            height: "430px",
            borderRadius: "16px",
            boxShadow: "0 8px 32px rgba(108,71,255,0.18), 0 2px 8px rgba(0,0,0,0.12)",
            background: "#fff",
            overflow: "hidden",
            border: "1.5px solid #ede9fe",
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{
              background: "linear-gradient(135deg, #6c47ff 0%, #a855f7 100%)",
            }}
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <FaRobot size={16} color="white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm leading-tight">NIF Assistant</p>
                <p className="text-white/75 text-xs">
                  {voiceStatus.loading
                    ? "Online · Checking voice support"
                    : voiceStatus.available
                      ? `Online · Voice ready (${voiceStatus.mode})`
                      : "Online · Chat only for now"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-white/80 hover:text-white transition"
            >
              <FaTimes size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-2" style={{ background: "#f8f7ff" }}>
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className="text-sm px-3 py-2 max-w-[85%]"
                  style={{
                    borderRadius: msg.from === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                    background: msg.from === "user"
                      ? "linear-gradient(135deg, #6c47ff, #a855f7)"
                      : "#fff",
                    color: msg.from === "user" ? "#fff" : "#1a1a2e",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                    whiteSpace: "pre-line",
                    lineHeight: "1.5",
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Quick replies as vertical list inside chat */}
            {showQuickReplies && !typing && !callFlow && (
              <div className="flex justify-start">
                <div
                  className="flex flex-col gap-1 w-full max-w-[85%]"
                  style={{ marginTop: "2px" }}
                >
                  {QUICK_REPLIES.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="text-left text-sm px-3 py-2 w-full transition"
                      style={{
                        borderRadius: "10px",
                        background: "#fff",
                        color: "#6c47ff",
                        border: "1.5px solid #c4b5fd",
                        fontWeight: 500,
                        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                        cursor: "pointer",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#ede9fe";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "#fff";
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {typing && (
              <div className="flex justify-start">
                <div
                  className="px-4 py-3"
                  style={{
                    borderRadius: "16px 16px 16px 4px",
                    background: "#fff",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                  }}
                >
                  <span className="flex gap-1 items-center h-4">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-2 h-2 rounded-full"
                        style={{
                          background: "#a855f7",
                          animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                        }}
                      />
                    ))}
                  </span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div
            className="flex items-center gap-2 px-3 py-2"
            style={{ borderTop: "1px solid #ede9fe", background: "#fff" }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder={
              callFlow === "asking-name" ? "Enter your name…"
              : callFlow === "asking-number" ? "Enter phone number…"
              : !voiceStatus.available ? "Voice call not activated yet…"
              : "Type your question…"
            }
              className="flex-1 text-sm outline-none bg-transparent"
              style={{ color: "#1a1a2e" }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim()}
              className="w-8 h-8 rounded-full flex items-center justify-center transition"
              style={{
                background: input.trim()
                  ? "linear-gradient(135deg, #6c47ff, #a855f7)"
                  : "#e5e7eb",
              }}
            >
              <FaPaperPlane size={13} color={input.trim() ? "white" : "#9ca3af"} />
            </button>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setOpen((o) => !o)}
        title="Chat with NIF Assistant"
        className="fixed right-3 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110"
        style={{
          bottom: "88px",
          background: "linear-gradient(135deg, #6c47ff 0%, #a855f7 100%)",
        }}
      >
        {open ? <FaTimes size={22} color="white" /> : <FaRobot size={24} color="white" />}
      </button>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </>
  );
}

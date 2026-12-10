import React from "react";
export default function JsonLd({ id = "jsonld-default", data }) {
  if (!data) return null;
  return <script id={`jsonld-${id}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

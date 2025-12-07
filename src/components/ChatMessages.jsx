import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { DocumentMagnifyingGlassIcon } from "@heroicons/react/24/outline";

export default function ChatMessages({ messages }) {
  const [tooltip, setTooltip] = useState(null);
  const [tooltipLock, setTooltipLock] = useState(false); // ✅ KEEP TOOLTIP OPEN

  if (!messages.length) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400 text-sm">
        Start a conversation by asking a 5G question or requesting an analysis.
      </div>
    );
  }

  const closeTooltip = () => {
    setTimeout(() => {
      if (!tooltipLock) setTooltip(null);
    }, 120); // smooth exit
  };

  return (
    <>
      <div className="space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`relative max-w-[72%] rounded-2xl px-4 py-2 text-sm ${
                m.role === "user"
                  ? "bg-cyan-600 text-white"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {/* ✅ MARKDOWN */}
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {m.content}
              </ReactMarkdown>

              {/* ✅ TOOLTIP ICON */}
              {m.role === "assistant" && m.sources?.length > 0 && (
                <div
                  className="absolute -right-7 top-2 cursor-pointer"
                  onMouseEnter={(e) =>
                    setTooltip({
                      x: e.clientX,
                      y: e.clientY,
                      sources: m.sources,
                    })
                  }
                  onMouseLeave={closeTooltip}
                >
                  <div className="p-1 rounded-full bg-white shadow border hover:bg-cyan-50">
                    <DocumentMagnifyingGlassIcon className="h-4 w-4 text-cyan-600" />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ✅ FIXED STATIC TOOLTIP (STAYS ON HOVER) */}
      {tooltip && (
        <div
          style={{
            position: "fixed",
            left: tooltip.x + 15,
            top: tooltip.y + 15,
          }}
          onMouseEnter={() => setTooltipLock(true)}   // ✅ KEEP OPEN
          onMouseLeave={() => {
            setTooltipLock(false);
            setTooltip(null);
          }}
          className="bg-white shadow-2xl border rounded-lg p-3 w-96 h-64 overflow-y-auto text-xs z-[9999]"
        >
          <div className="font-semibold mb-2 text-gray-700">
            Retrieved Context
          </div>

          {tooltip.sources.map((d, i) => (
            <div
              key={i}
              className="mb-3 border-b pb-2 last:border-b-0"
            >
              <div className="font-semibold text-cyan-700 mb-1">
                📄 {d.filename}
              </div>

              <div className="text-gray-700 whitespace-pre-line leading-relaxed">
                {d.text}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

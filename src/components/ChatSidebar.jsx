import { TrashIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { renameChatSession } from "../api/chat";

export default function ChatSidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,          // ✅ NEW
  messages,
  onMemoryChange,
  availableDocs,           // ✅ NEW (from Resource system)
  selectedDocs,            // ✅ NEW (per session)
  onDocSelectionChange,    // ✅ NEW
}) {
  // ✅ GROUP MESSAGES INTO PAIRS (USER + ASSISTANT)
  const pairs = [];
  for (let i = 0; i < messages.length; i += 2) {
    const user = messages[i];
    const assistant = messages[i + 1];
    if (user && assistant) {
      pairs.push({ user, assistant });
    }
  }

  const includedPairIds = pairs
    .filter((p) => p.user.included_in_context !== false)
    .map((p) => p.user.id);

  const togglePair = (pairId) => {
    const newSet = new Set(includedPairIds);
    if (newSet.has(pairId)) newSet.delete(pairId);
    else newSet.add(pairId);

    onMemoryChange(Array.from(newSet));
  };

  // ✅ DOCUMENT SELECTION LOGIC
  const handleToggleDoc = (docId) => {
    if (selectedDocs.includes(docId)) {
      onDocSelectionChange(selectedDocs.filter((id) => id !== docId));
    } else {
      onDocSelectionChange([...selectedDocs, docId]);
    }
  };

  const handleSelectAllDocs = () => {
    onDocSelectionChange(availableDocs.map((d) => d.id));
  };

  const handleDeselectAllDocs = () => {
    onDocSelectionChange([]); // ✅ clears all selected docs
    };


  return (
    <div className="w-96 border-l bg-white flex flex-col">
      {/* ================= TOP: CHAT SESSIONS ================= */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-gray-700">Chats</h2>
          <button
            onClick={onNewSession}
            className="text-xs px-2 py-1 rounded bg-cyan-600 text-white"
          >
            + New
          </button>
        </div>

        <div className="space-y-1 max-h-52 overflow-y-auto">
          {sessions.map((s) => (
            <div
              key={s.id}
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs ${
                s.id === activeSessionId
                  ? "bg-cyan-50 text-cyan-700"
                  : "hover:bg-gray-100 text-gray-700"
              }`}
            >
              <button
                onClick={() => onSelectSession(s.id)}
                className="text-left flex-1 truncate"
              >
                <input
                    className="bg-transparent text-xs font-medium outline-none w-full"
                    value={s.title}
                    onBlur={(e) => renameChatSession(s.id, e.target.value)}
                    onChange={(e) => setTempTitle(e.target.value)}
                    />
                <div className="text-[10px] text-gray-400">
                  {s.type === "knowledge" ? "Knowledge" : "Analyst"}
                </div>
              </button>

              {/* ✅ DELETE BUTTON */}
              <button
                onClick={() => onDeleteSession(s.id)}
                className="ml-2 text-red-500 hover:text-red-700"
                title="Delete chat"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ================= DOCUMENT FILTER ================= */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-gray-700">
                RAG Documents
            </h3>

            <div className="flex gap-2">
                <button
                onClick={handleSelectAllDocs}
                className="text-[11px] text-cyan-600 hover:underline"
                >
                Select All
                </button>

                <button
                onClick={handleDeselectAllDocs}
                className="text-[11px] text-red-500 hover:underline"
                >
                Deselect All
                </button>
            </div>
        </div>


        <div className="space-y-1 max-h-40 overflow-y-auto">
          {availableDocs.map((doc) => (
            <label
              key={doc.id}
              className="flex items-center gap-2 text-xs bg-gray-50 rounded p-2"
            >
              <input
                type="checkbox"
                checked={selectedDocs.includes(doc.id)}
                onChange={() => handleToggleDoc(doc.id)}
              />
              <span className="truncate">{doc.filename}</span>
            </label>
          ))}
        </div>
      </div>

      {/* ================= MEMORY PAIR SELECTOR ================= */}
      <div className="flex-1 p-4 flex flex-col">
        <h3 className="text-xs font-semibold text-gray-700 mb-2">
          Conversation Memory (Pairs)
        </h3>

        <div className="flex-1 overflow-y-auto space-y-2">
          {pairs.length === 0 ? (
            <p className="text-xs text-gray-400">No message pairs yet.</p>
          ) : (
            pairs.map((p) => (
              <label
                key={p.user.id}
                className="flex items-start gap-2 text-xs bg-gray-50 rounded-lg p-2"
              >
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={includedPairIds.includes(p.user.id)}
                  onChange={() => togglePair(p.user.id)}
                />
                <div>
                  <div className="font-semibold text-gray-700">You + AI</div>
                  <div className="text-gray-600 line-clamp-3">
                    {p.user.content}
                  </div>
                </div>
              </label>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

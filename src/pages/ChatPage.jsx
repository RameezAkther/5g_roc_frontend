import { useEffect, useState } from "react";
import {
  fetchSessions,
  createSession,
  fetchMessages,
  sendChatMessage,
  updateMemorySelection,
  deleteChatSession,
} from "../api/chat";
import { fetchResources } from "../api/resources";
import toast from "react-hot-toast";
import ChatSidebar from "../components/ChatSidebar";
import ChatMessages from "../components/ChatMessages";
import { updateSessionDocuments } from "../api/chat";

export default function ChatPage() {
  const [mode, setMode] = useState("knowledge");
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  // ✅ PER-SESSION DOC SELECTION
  const [availableDocs, setAvailableDocs] = useState([]);
  const [selectedDocs, setSelectedDocs] = useState([]);

  const loadSessions = async () => {
    const res = await fetchSessions();
    setSessions(res.data);
    if (res.data.length && !activeSessionId) {
      setActiveSessionId(res.data[0].id);
    }
  };

  const loadMessages = async (id) => {
    const res = await fetchMessages(id);
    setMessages(res.data);
  };

  const loadDocs = async () => {
    const res = await fetchResources();
    setAvailableDocs(res.data);
    setSelectedDocs(res.data.map((d) => d.id)); // ✅ default: all selected
  };

  useEffect(() => {
    loadSessions();
    loadDocs();
  }, []);

  useEffect(() => {
    if (activeSessionId) loadMessages(activeSessionId);
  }, [activeSessionId]);

  useEffect(() => {
  if (activeSessionId) {
        updateSessionDocuments(activeSessionId, selectedDocs);
    }
    }, [selectedDocs, activeSessionId]);


  const handleNewSession = async () => {
    const res = await createSession(mode, null);
    setSessions((prev) => [res.data, ...prev]);
    setActiveSessionId(res.data.id);
    setMessages([]);
  };

  const handleDeleteSession = async (id) => {
    if (!confirm("Delete this chat permanently?")) return;
    await deleteChatSession(id);
    toast.success("Chat deleted");
    setSessions((prev) => prev.filter((s) => s.id !== id));
    setActiveSessionId(null);
    setMessages([]);
  };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || !activeSessionId) return;

        try {
            setSending(true);

            const userContent = input;
            setInput("");

            // ✅ Add user immediately
            setMessages((prev) => [
            ...prev,
            { id: Date.now(), role: "user", content: userContent },
            { id: "streaming", role: "assistant", content: "" }, // placeholder
            ]);

            const res = await fetch(
            `http://127.0.0.1:8000/chat/sessions/${activeSessionId}/messages`,
            {
                method: "POST",
                headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({ message: userContent }),
            }
            );

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let aiText = "";

            while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            aiText += decoder.decode(value);

            setMessages((prev) => [
                ...prev.slice(0, -1),
                {
                id: "streaming",
                role: "assistant",
                content: aiText,
                },
            ]);
            }

            await loadMessages(activeSessionId);
        } finally {
            setSending(false);
        }
    };


  const handleMemoryChange = async (includedIds) => {
    await updateMemorySelection(activeSessionId, includedIds);
    await loadMessages(activeSessionId);
  };



  return (
    <div className="flex h-[calc(100vh-64px)]">
      <div className="flex-1 flex flex-col bg-gray-50 p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-800">5G Assistant</h1>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Mode:</span>
            <button
              onClick={() => setMode("knowledge")}
              className={`px-3 py-1 rounded-full text-xs ${
                mode === "knowledge"
                  ? "bg-cyan-600 text-white"
                  : "bg-white border"
              }`}
            >
              Knowledge
            </button>
            <button
              onClick={() => setMode("analyst")}
              className={`px-3 py-1 rounded-full text-xs ${
                mode === "analyst"
                  ? "bg-cyan-600 text-white"
                  : "bg-white border"
              }`}
            >
              Analyst
            </button>
          </div>
        </div>

        <div className="flex-1 bg-white rounded-xl shadow-md p-4 overflow-y-auto mb-4">
          <ChatMessages messages={messages} />
        </div>

        <form onSubmit={handleSend} className="flex gap-3">
          <textarea
            className="flex-1 border rounded-lg p-3 text-sm resize-none h-20"
            placeholder={
              mode === "knowledge"
                ? "Ask about 5G concepts..."
                : "Ask about live network data..."
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={sending}
            className="px-4 py-2 rounded-lg bg-cyan-600 text-white text-sm"
          >
            {sending ? "Thinking..." : "Send"}
          </button>
        </form>
      </div>

      <ChatSidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
        messages={messages}
        onMemoryChange={handleMemoryChange}
        availableDocs={availableDocs}
        selectedDocs={selectedDocs}
        onDocSelectionChange={setSelectedDocs}
      />
    </div>
  );
}

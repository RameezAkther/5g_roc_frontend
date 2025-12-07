import API from "./axios";

export const fetchSessions = () => API.get("/chat/sessions");

export const createSession = (type, title) =>
  API.post("/chat/sessions", { type, title });

export const fetchMessages = (sessionId) =>
  API.get(`/chat/sessions/${sessionId}/messages`);

export const sendChatMessage = (sessionId, message) =>
  API.post(`/chat/sessions/${sessionId}/messages`, { message });

export const updateMemorySelection = (sessionId, includedIds) =>
  API.patch(`/chat/sessions/${sessionId}/memory`, {
    included_message_ids: includedIds,
  });

export const deleteChatSession = (sessionId) =>
  API.delete(`/chat/sessions/${sessionId}`);

export const renameChatSession = (sessionId, title) =>
  API.patch(`/chat/sessions/${sessionId}/rename`, { title });

export const updateSessionDocuments = (sessionId, selectedDocs) =>
  API.patch(`/chat/sessions/${sessionId}/documents`, {
    selected_doc_ids: selectedDocs,
  });

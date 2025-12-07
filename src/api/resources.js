import API from "./axios";

// List all docs visible to current user
export const fetchResources = () => API.get("/resources");

// Upload a new doc (PDF, txt, md, etc.)
export const uploadResource = (formData) =>
  API.post("/resources/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// Delete a user-owned document
export const deleteResource = (id) => API.delete(`/resources/${id}`);

// Unlink (hide) a common document for this user
export const unlinkResource = (id) => API.delete(`/resources/${id}/unlink`);

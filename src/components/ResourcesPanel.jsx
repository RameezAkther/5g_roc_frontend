import { useEffect, useState } from "react";
import {
  fetchResources,
  uploadResource,
  deleteResource,
  unlinkResource,
} from "../api/resources";
import toast from "react-hot-toast";
import { CloudArrowUpIcon, TrashIcon, LinkSlashIcon } from "@heroicons/react/24/outline";

export default function ResourcesPanel() {
  const [docs, setDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDocs = async () => {
    try {
      setLoading(true);
      const res = await fetchResources();
      setDocs(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load resources");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Select a file to upload");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      await uploadResource(formData);
      toast.success("Document uploaded and indexed");
      setFile(null);
      (e.target.reset && e.target.reset());
      loadDocs();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this document permanently?")) return;
    try {
      await deleteResource(id);
      toast.success("Document deleted");
      setDocs((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete document");
    }
  };

  const handleUnlink = async (id) => {
    try {
      await unlinkResource(id);
      toast.success("Document hidden from your workspace");
      setDocs((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.error(err);
      toast.error("Failed to update visibility");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Knowledge Resources</h1>
        <p className="text-gray-500 text-sm mt-1">
          Manage 5G documentation used by the GenAI assistant.
        </p>
      </div>

      {/* Upload card */}
      <form
        onSubmit={handleUpload}
        className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4"
      >
        <div className="flex items-center gap-3 flex-1">
          <CloudArrowUpIcon className="h-8 w-8 text-cyan-500" />
          <div className="flex-1">
            <p className="font-medium text-gray-800">Upload new document</p>
            <p className="text-xs text-gray-500">
              Supported: PDF, TXT, Markdown (.pdf, .txt, .md)
            </p>
          </div>
        </div>

        <input
          type="file"
          accept=".pdf,.txt,.md"
          className="text-sm"
          onChange={(e) => setFile(e.target.files[0] || null)}
        />

        <button
          type="submit"
          disabled={uploading}
          className="px-4 py-2 rounded-lg bg-cyan-600 text-white text-sm hover:bg-cyan-700 disabled:opacity-60"
        >
          {uploading ? "Uploading..." : "Upload"}
        </button>
      </form>

      {/* Documents table */}
      <div className="bg-white rounded-xl shadow-md p-5">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">
          Your document space
        </h2>

        {loading ? (
          <p className="text-gray-500 text-sm">Loading documents...</p>
        ) : docs.length === 0 ? (
          <p className="text-gray-500 text-sm">
            No documents yet. Upload your first 5G document.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Size</th>
                  <th className="py-2 pr-4">Added</th>
                  <th className="py-2 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((doc) => (
                  <tr key={doc.id} className="border-b last:border-0">
                    <td className="py-2 pr-4 text-gray-800">{doc.filename}</td>
                    <td className="py-2 pr-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          doc.doc_type === "common"
                            ? "bg-blue-50 text-blue-600"
                            : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        {doc.doc_type === "common" ? "Default" : "Your doc"}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-gray-500">
                      {doc.size_kb ? `${doc.size_kb} KB` : "-"}
                    </td>
                    <td className="py-2 pr-4 text-gray-500">
                      {doc.uploaded_at
                        ? new Date(doc.uploaded_at).toLocaleString()
                        : "-"}
                    </td>
                    <td className="py-2 pr-4">
                      <div className="flex gap-2">
                        {doc.doc_type === "common" ? (
                          <button
                            onClick={() => handleUnlink(doc.id)}
                            className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700"
                            title="Hide this default document from your space"
                          >
                            <LinkSlashIcon className="h-4 w-4" />
                            Hide
                          </button>
                        ) : (
                          <button
                            onClick={() => handleDelete(doc.id)}
                            className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-red-50 hover:bg-red-100 text-red-600"
                          >
                            <TrashIcon className="h-4 w-4" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

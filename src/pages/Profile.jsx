import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchProfile, changePassword } from "../api/auth";
import toast from "react-hot-toast";

export default function Profile({ setIsAuth }) {
  const [user, setUser] = useState(null);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ✅ Load user profile
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await fetchProfile();
        setUser(res.data);
      } catch {
        toast.error("Failed to load profile");
      }
    };

    loadProfile();
  }, []);

  // ✅ Handle password change
  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (!oldPassword || !newPassword) {
      return toast.error("All fields required");
    }

    try {
      setLoading(true);
      await changePassword(oldPassword, newPassword);
      toast.success("Password updated successfully");
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Password update failed");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsAuth && setIsAuth(false);
    toast.success("Logged out");
    navigate("/login");
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <p className="text-gray-400 text-sm">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        My Profile
      </h1>

      {/* ✅ USER INFO CARD */}
      <div className="bg-white rounded-xl shadow p-5 mb-8">
        <h2 className="text-sm font-semibold text-gray-600 mb-4">
          Account Information
        </h2>

        <div className="space-y-2 text-sm">
          <div>
            <span className="font-medium text-gray-700">Name:</span>{" "}
            {user.name}
          </div>
          <div>
            <span className="font-medium text-gray-700">Email:</span>{" "}
            {user.email}
          </div>
          <div>
            <span className="font-medium text-gray-700">Role:</span>{" "}
            {user.role}
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="mt-4 bg-red-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      {/* ✅ CHANGE PASSWORD */}
      <div className="bg-white rounded-xl shadow p-5">
        <h2 className="text-sm font-semibold text-gray-600 mb-4">
          Change Password
        </h2>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <input
            type="password"
            placeholder="Current Password"
            className="w-full border rounded-lg p-2 text-sm"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
          />

          <input
            type="password"
            placeholder="New Password"
            className="w-full border rounded-lg p-2 text-sm"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-cyan-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-cyan-700 disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

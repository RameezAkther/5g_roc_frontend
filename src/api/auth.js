import API from "./axios";

// ✅ REGISTER
export const registerUser = (data) => {
  return API.post("/auth/register", data);
};

// ✅ LOGIN
export const loginUser = (data) => {
  return API.post("/auth/login", data);
};

// ✅ ✅ FIXED: Fetch current logged-in user
export const fetchProfile = () => API.get("/auth/me");

// ✅ ✅ FIXED: Change password (POST not PATCH)
export const changePassword = (oldPassword, newPassword) =>
  API.post("/auth/change-password", {
    old_password: oldPassword,
    new_password: newPassword,
  });

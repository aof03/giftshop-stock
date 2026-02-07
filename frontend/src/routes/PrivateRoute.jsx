import { Navigate } from "react-router-dom";

export default function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");

  // ❌ ถ้าไม่มี token → กลับไป login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // ✅ ถ้ามี token → ให้เข้าได้
  return children;
}

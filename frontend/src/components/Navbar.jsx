import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  // ✅ Logout function
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav
      style={{
        padding: "15px 30px",
        background: "#222",
        color: "#fff",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {/* Logo */}
      <h2 style={{ margin: 0 }}>📦 Giftshop Stock</h2>

      {/* Menu */}
      <div style={{ display: "flex", gap: 20 }}>
        <Link style={linkStyle} to="/dashboard">
          Dashboard
        </Link>

        <Link style={linkStyle} to="/products">
          Products
        </Link>

        <Link style={linkStyle} to="/refunds">
          Refunds
        </Link>
        <Link style={linkStyle} to="/stock">
          Stock
        </Link>
        <Link style={linkStyle} to="/pos">
          POS
        </Link>
        <Link style={linkStyle} to="/reports">
          Reports
        </Link>
        <Link style={linkStyle} to="/settings">
          Settings
        </Link>

        <button onClick={handleLogout} style={logoutStyle}>
          Logout
        </button>
      </div>
    </nav>
  );
}

const linkStyle = {
  color: "#fff",
  textDecoration: "none",
  fontWeight: "bold",
};

const logoutStyle = {
  background: "red",
  color: "white",
  border: "none",
  padding: "8px 14px",
  borderRadius: 6,
  cursor: "pointer",
};

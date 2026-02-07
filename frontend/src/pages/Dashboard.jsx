import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/dashboard/summary");
        setData(res.data);
      } catch (err) {
        console.error("Dashboard load error:", err);
      }
    };

    fetchDashboard();
  }, []);

  if (!data) return <h2>Loading Dashboard...</h2>;

  return (
    <>
      {/* ✅ Navbar ด้านบน */}
      <Navbar />

      <div style={{ padding: 40 }}>
        <h1>📊 Giftshop Dashboard</h1>

        <div style={{ display: "flex", gap: 20, marginTop: 30 }}>
          <Card title="💰 Sales Today" value={data.sales_today} />
          <Card title="📦 Stock In" value={data.stock_in_today} />
          <Card title="📤 Stock Out" value={data.stock_out_today} />
          <Card title="🚨 Low Stock" value={data.low_stock_count} />
        </div>
      </div>
    </>
  );
}

/* Card Component */
function Card({ title, value }) {
  return (
    <div
      style={{
        padding: 20,
        borderRadius: 12,
        background: "#f5f5f5",
        minWidth: 200,
      }}
    >
      <h3>{title}</h3>
      <h2>{value}</h2>
    </div>
  );
}

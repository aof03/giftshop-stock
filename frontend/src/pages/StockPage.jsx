import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function StockPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [qty, setQty] = useState("");
  const [mode, setMode] = useState(""); // in | out

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  /* ===========================
      FETCH PRODUCTS
  =========================== */
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const res = await axios.get("http://localhost:3000/api/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProducts(res.data);
    } catch (err) {
      console.error("FETCH PRODUCTS ERROR:", err);
      alert("โหลดสินค้าไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  /* ===========================
      OPEN MODAL
  =========================== */
  const openStockModal = (product, type) => {
    setSelectedProduct(product);
    setMode(type);
    setQty("");
  };

  /* ===========================
      SUBMIT STOCK IN/OUT
  =========================== */
  const handleStockSubmit = async () => {
    if (!qty || qty <= 0) {
      return alert("กรุณาใส่จำนวนที่ถูกต้อง");
    }

    try {
      const url =
        mode === "in"
          ? `http://localhost:3000/api/products/${selectedProduct.id}/stock-in`
          : `http://localhost:3000/api/products/${selectedProduct.id}/stock-out`;

      await axios.post(
        url,
        { qty: Number(qty) },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("ทำรายการสำเร็จ ✅");

      setSelectedProduct(null);
      fetchProducts();
    } catch (err) {
      console.error("STOCK ERROR:", err);

      if (err.response?.data?.message) {
        alert(err.response.data.message);
      } else {
        alert("ทำรายการไม่สำเร็จ");
      }
    }
  };

  /* ===========================
      UI
  =========================== */
  return (
    <div style={{ padding: 30 }}>
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>📦 Stock In / Out</h1>

        <button
          onClick={() => navigate("/dashboard")}
          style={{
            padding: "10px 16px",
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
          }}
        >
          ⬅ Back Dashboard
        </button>
      </div>

      <hr />

      {/* LOADING */}
      {loading ? (
        <p>Loading products...</p>
      ) : (
        <table
          border="1"
          cellPadding="10"
          style={{
            width: "100%",
            marginTop: 20,
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr style={{ background: "#f2f2f2" }}>
              <th>ID</th>
              <th>Name</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>

                {/* STOCK */}
                <td
                  style={{
                    fontWeight: "bold",
                    color: p.stock <= 3 ? "red" : "black",
                  }}
                >
                  {p.stock}
                </td>

                {/* ACTIONS */}
                <td>
                  <button
                    onClick={() => openStockModal(p, "in")}
                    style={{
                      marginRight: 10,
                      padding: "6px 12px",
                      cursor: "pointer",
                    }}
                  >
                    ➕ Stock In
                  </button>

                  <button
                    onClick={() => openStockModal(p, "out")}
                    style={{
                      padding: "6px 12px",
                      cursor: "pointer",
                    }}
                  >
                    ➖ Stock Out
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* MODAL */}
      {selectedProduct && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              background: "white",
              padding: 20,
              borderRadius: 10,
              width: 350,
            }}
          >
            <h2>{mode === "in" ? "➕ Stock In" : "➖ Stock Out"}</h2>

            <p>
              Product: <b>{selectedProduct.name}</b>
            </p>

            <input
              type="number"
              placeholder="Enter qty"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              style={{
                width: "100%",
                padding: 10,
                marginTop: 10,
                marginBottom: 10,
              }}
            />

            <button
              onClick={handleStockSubmit}
              style={{
                width: "100%",
                padding: 10,
                cursor: "pointer",
                marginBottom: 10,
              }}
            >
              Confirm
            </button>

            <button
              onClick={() => setSelectedProduct(null)}
              style={{
                width: "100%",
                padding: 10,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

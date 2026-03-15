import { useState } from "react";
import axios from "axios";

export default function POSPage() {
  const [barcode, setBarcode] = useState("");
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);

  const token = localStorage.getItem("token");

  // คำนวณ total
  const calculateTotal = (items) => {
    const sum = items.reduce((acc, item) => {
      const price = Number(item.sell_price) || 0;
      const qty = Number(item.qty) || 0;
      return acc + price * qty;
    }, 0);

    setTotal(sum);
  };

  // Scan barcode
  const handleScan = async (e) => {
    if (e.key !== "Enter") return;

    if (!barcode.trim()) return;

    try {
      const res = await axios.get(
        `http://localhost:3000/api/products/barcode/${barcode}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const product = res.data;

      const existing = cart.find((i) => i.id === product.id);

      let updated;

      if (existing) {
        updated = cart.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      } else {
        updated = [
          ...cart,
          {
            id: product.id,
            name: product.name,
            sell_price: Number(product.sell_price) || 0,
            qty: 1,
          },
        ];
      }

      setCart(updated);
      calculateTotal(updated);
      setBarcode("");
    } catch (err) {
      alert("❌ ไม่พบสินค้า");
      setBarcode("");
    }
  };

  // เปลี่ยนจำนวนสินค้า
  const changeQty = (id, qty) => {
    const safeQty = Math.max(1, Number(qty) || 1);

    const updated = cart.map((item) =>
      item.id === id ? { ...item, qty: safeQty } : item
    );

    setCart(updated);
    calculateTotal(updated);
  };

  // ลบสินค้า
  const removeItem = (id) => {
    const updated = cart.filter((item) => item.id !== id);

    setCart(updated);
    calculateTotal(updated);
  };

  // Checkout
  const checkout = async () => {
    if (!token) {
      alert("กรุณา Login ก่อน");
      return;
    }

    if (cart.length === 0) {
      alert("Cart ว่าง");
      return;
    }

    const items = cart.map((item) => ({
      product_id: item.id,
      qty: item.qty,
    }));

    try {
      const res = await axios.post(
        "http://localhost:3000/api/sales",
        {
          items,
          payment_type: "cash",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(`✅ ขายสำเร็จ (Sale ID: ${res.data.sale_id})`);

      setCart([]);
      setTotal(0);
      setBarcode("");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Checkout error");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">POS Giftshop</h1>

      {/* Scan Barcode */}
      <input
        type="text"
        placeholder="Scan Barcode..."
        value={barcode}
        onChange={(e) => setBarcode(e.target.value)}
        onKeyDown={handleScan}
        className="border p-3 w-full mb-4"
      />

      {/* Cart Table */}
      <table className="w-full border">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2">Product</th>
            <th className="border p-2">Price</th>
            <th className="border p-2">Qty</th>
            <th className="border p-2">Total</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>

        <tbody>
          {cart.map((item) => (
            <tr key={item.id}>
              <td className="border p-2">{item.name}</td>

              <td className="border p-2">{item.sell_price}</td>

              <td className="border p-2">
                <input
                  type="number"
                  min="1"
                  value={item.qty}
                  onChange={(e) => changeQty(item.id, e.target.value)}
                  className="border w-16 p-1"
                />
              </td>

              <td className="border p-2">
                {item.sell_price * item.qty}
              </td>

              <td className="border p-2">
                <button
                  onClick={() => removeItem(item.id)}
                  className="bg-red-500 text-white px-2 py-1 rounded"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Total */}
      <div className="text-right mt-4 text-xl font-bold">
        Total: {total} ฿
      </div>

      {/* Checkout */}
      <button
        onClick={checkout}
        className="mt-4 bg-green-600 text-white px-6 py-2 rounded"
      >
        Checkout
      </button>
    </div>
  );
}
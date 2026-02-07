import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../api/product.api";

import ProductForm from "../components/ProductForm";
import ProductTable from "../components/ProductTable";

export default function ProductsPage() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);

  /* ===========================
     FETCH PRODUCTS
  =========================== */
  const fetchProducts = async () => {
    try {
      const res = await getProducts(token);
      setProducts(res.data);
    } catch (err) {
      console.error("Fetch products error:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  /* ===========================
     CREATE / UPDATE
  =========================== */
  const handleSubmit = async (form) => {
    try {
      if (editing) {
        await updateProduct(editing.id, form, token);
        setEditing(null);
      } else {
        await createProduct(form, token);
      }

      fetchProducts();
    } catch (err) {
      console.error("Submit error:", err);
      alert("Error saving product");
    }
  };

  /* ===========================
     DELETE
  =========================== */
  const handleDelete = async (id) => {
    if (confirm("Delete product?")) {
      try {
        await deleteProduct(id, token);
        fetchProducts();
      } catch (err) {
        console.error("Delete error:", err);
      }
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Products CRUD</h1>

          {/* ✅ จำนวนสินค้า */}
          <p className="text-gray-600 mt-1">
            Total Products:{" "}
            <span className="font-semibold">{products.length}</span>
          </p>
        </div>

        {/* ================= BUTTONS ================= */}
        <div className="flex gap-3">
          {/* ไปหน้า Stock */}
          <button
            onClick={() => navigate("/stock")}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            📦 Stock In/Out
          </button>

          {/* กลับหน้า Dashboard */}
          <button
            onClick={() => navigate("/dashboard")}
            className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
          >
            🏠 Giftshop Dashboard
          </button>
        </div>
      </div>

      {/* ================= FORM ================= */}
      <ProductForm onSubmit={handleSubmit} editingProduct={editing} />

      {/* ================= TABLE ================= */}
      <ProductTable
        products={products}
        onEdit={setEditing}
        onDelete={handleDelete}
      />
    </div>
  );
}

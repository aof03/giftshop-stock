import { useState } from "react";

export default function ProductForm({ onSubmit, editingProduct }) {
  const [form, setForm] = useState(
    editingProduct || {
      name: "",
      description: "",
      cost_price: "",
      sell_price: "",
      category_id: "",
    }
  );

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border rounded space-y-3">
      <h2 className="text-lg font-bold">
        {editingProduct ? "Edit Product" : "Add Product"}
      </h2>

      <input
        name="name"
        placeholder="Product Name"
        value={form.name}
        onChange={handleChange}
        className="w-full border p-2"
        required
      />

      <input
        name="description"
        placeholder="Description"
        value={form.description}
        onChange={handleChange}
        className="w-full border p-2"
      />

      <input
        name="cost_price"
        placeholder="Cost Price"
        type="number"
        value={form.cost_price}
        onChange={handleChange}
        className="w-full border p-2"
        required
      />

      <input
        name="sell_price"
        placeholder="Sell Price"
        type="number"
        value={form.sell_price}
        onChange={handleChange}
        className="w-full border p-2"
        required
      />

      <input
        name="category_id"
        placeholder="Category ID"
        type="number"
        value={form.category_id}
        onChange={handleChange}
        className="w-full border p-2"
      />
      <input type="barcode" name="barcode" placeholder="Barcode" className="w-ful
      l border p-2" />
      

      <button className="bg-black text-white px-4 py-2 rounded">
        Save
      </button>
    </form>
  );
}

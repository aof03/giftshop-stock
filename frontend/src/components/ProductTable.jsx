export default function ProductTable({ products, onEdit, onDelete }) {
  return (
    <table className="w-full border mt-4">
      <thead>
        <tr className="bg-gray-200">
          <th className="border p-2">Name</th>
          <th className="border p-2">Cost</th>
          <th className="border p-2">Sell</th>
          <th className="border p-2">barcode</th>
          <th className="border p-2">Actions</th>
          <th className="border p-2">Barcode</th>
        </tr>
                </thead>

      <tbody>
        {products.map((p) => (
          <tr key={p.id}>
            <td className="border p-2">{p.name}</td>
            <td className="border p-2">{p.cost_price}</td>
            <td className="border p-2">{p.sell_price}</td>

            <td className="border p-2 space-x-2">
              <button
                className="bg-blue-500 text-white px-2 py-1 rounded"
                onClick={() => onEdit(p)}
              >
                Edit
              </button>

              <button
                className="bg-red-500 text-white px-2 py-1 rounded"
                onClick={() => onDelete(p.id)}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

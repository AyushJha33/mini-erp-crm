import { useEffect, useState, type FormEvent } from "react";
import Layout from "../components/Layout";
import api from "../api/axios";
import type { Challan, Customer, Product } from "../types";

interface LineItem {
  productId: string;
  quantity: string;
  rate: string;
}

export default function Challans() {
  const [challans, setChallans] = useState<Challan[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<LineItem[]>([
    { productId: "", quantity: "", rate: "" },
  ]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const [challansRes, customersRes, productsRes] = await Promise.all([
          api.get("/challans"),
          api.get("/customers"),
          api.get("/products"),
        ]);
        if (!cancelled) {
          setChallans(challansRes.data.data);
          setCustomers(customersRes.data.data);
          setProducts(productsRes.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const addItemRow = () =>
    setItems((prev) => [...prev, { productId: "", quantity: "", rate: "" }]);

  const removeItemRow = (index: number) =>
    setItems((prev) => prev.filter((_, i) => i !== index));

  const updateItem = (index: number, field: keyof LineItem, value: string) => {
    const updated = [...items];
    updated[index][field] = value;
    if (field === "productId") {
      const product = products.find((p) => p.id === value);
      if (product) updated[index].rate = String(product.price);
    }
    setItems(updated);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/challans", {
        customerId,
        notes,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: Number(i.quantity),
          rate: Number(i.rate),
        })),
      });
      setCustomerId("");
      setNotes("");
      setItems([{ productId: "", quantity: "", rate: "" }]);
      setShowForm(false);

      // Refresh data
      setLoading(true);
      const [challansRes, customersRes, productsRes] = await Promise.all([
        api.get("/challans"),
        api.get("/customers"),
        api.get("/products"),
      ]);
      setChallans(challansRes.data.data);
      setCustomers(customersRes.data.data);
      setProducts(productsRes.data.data);
      setLoading(false);
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data
              ?.message || "Failed to create challan"
          : "Failed to create challan";
      setError(message);
    }
  };

  const confirmChallan = async (id: string) => {
    try {
      await api.patch(`/challans/${id}/confirm`);

      setLoading(true);
      const [challansRes, customersRes, productsRes] = await Promise.all([
        api.get("/challans"),
        api.get("/customers"),
        api.get("/products"),
      ]);
      setChallans(challansRes.data.data);
      setCustomers(customersRes.data.data);
      setProducts(productsRes.data.data);
      setLoading(false);
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data
              ?.message || "Failed to confirm challan"
          : "Failed to confirm challan";
      alert(message);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Challans</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-slate-900 hover:bg-slate-800 text-white text-sm px-4 py-2 rounded"
        >
          {showForm ? "Cancel" : "+ New Challan"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg shadow p-5 mb-6 space-y-4"
        >
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Customer</label>
              <select
                required
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full border rounded px-2 py-1.5 text-sm"
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Notes</label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border rounded px-2 py-1.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-2">Items</label>
            <div className="space-y-2">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end"
                >
                  <select
                    required
                    value={item.productId}
                    onChange={(e) =>
                      updateItem(idx, "productId", e.target.value)
                    }
                    className="border rounded px-2 py-1.5 text-sm"
                  >
                    <option value="">Select product</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.sku}) — stock {p.stock}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type="number"
                    placeholder="Quantity"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(idx, "quantity", e.target.value)
                    }
                    className="border rounded px-2 py-1.5 text-sm"
                  />
                  <input
                    required
                    type="number"
                    placeholder="Rate"
                    value={item.rate}
                    onChange={(e) => updateItem(idx, "rate", e.target.value)}
                    className="border rounded px-2 py-1.5 text-sm"
                  />
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItemRow(idx)}
                      className="text-red-600 text-sm hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addItemRow}
              className="text-sm text-blue-600 hover:underline mt-2"
            >
              + Add item
            </button>
          </div>

          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2 rounded"
          >
            Create Challan
          </button>
        </form>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <p className="p-5 text-slate-500">Loading...</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {challans.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="px-4 py-3">
                    {c.customer?.name || c.customerId}
                  </td>
                  <td className="px-4 py-3">{c.items?.length || 0} item(s)</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        c.status === "CONFIRMED"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    {c.status !== "CONFIRMED" && (
                      <button
                        onClick={() => confirmChallan(c.id)}
                        className="text-blue-600 text-xs hover:underline"
                      >
                        Confirm
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {challans.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-slate-400"
                  >
                    No challans yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
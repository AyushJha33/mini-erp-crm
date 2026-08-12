import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../api/axios";

export default function Dashboard() {
  const [counts, setCounts] = useState({ products: 0, customers: 0, challans: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [products, customers, challans] = await Promise.all([
          api.get("/products"),
          api.get("/customers"),
          api.get("/challans"),
        ]);
        setCounts({
          products: products.data.data.length,
          customers: customers.data.data.length,
          challans: challans.data.data.length,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCounts();
  }, []);

  const cards = [
    { label: "Products", value: counts.products, color: "bg-blue-500" },
    { label: "Customers", value: counts.customers, color: "bg-green-500" },
    { label: "Challans", value: counts.challans, color: "bg-purple-500" },
  ];

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {cards.map((c) => (
            <div key={c.label} className="bg-white rounded-lg shadow p-5">
              <div className={`w-10 h-10 rounded ${c.color} mb-3`} />
              <div className="text-2xl font-bold">{c.value}</div>
              <div className="text-slate-500 text-sm">{c.label}</div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
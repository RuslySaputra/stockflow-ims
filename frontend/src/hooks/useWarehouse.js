import { useEffect, useState } from "react";
import { getWarehouses } from "../services/warehouseService";

export default function useWarehouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const result = await getWarehouses();
        setWarehouses(result);
      } catch (err) {
        console.error("Warehouses API Error:", err);
        setError("Gagal mengambil data gudang.");
      } finally {
        setLoading(false);
      }
    };

    fetchWarehouses();
  }, []);

  return { warehouses, loading, error };
}

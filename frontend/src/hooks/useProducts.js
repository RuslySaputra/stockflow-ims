import { useEffect, useState } from "react";
import { getProductList } from "../services/productService";

export default function useProducts(filters = {}) {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = () => {
    setRefreshKey((prev) => prev + 1);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await getProductList(filters);

        setData(result.data || []);

        setPagination({
          current_page: result.current_page,
          last_page: result.last_page,
          per_page: result.per_page,
          total: result.total,
        });
      } catch (err) {
        console.error("Product API Error:", err);
        setError("Gagal mengambil data produk.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [filters.search, filters.status, filters.page, refreshKey]);

  return {
    data,
    pagination,
    loading,
    error,
    refetch,
  };
}

import { useEffect, useState } from "react";
import { getStockHistory } from "../services/stockHistoryService";

export default function useStockHistory(filters = {}) {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = () => {
    setRefreshKey((prev) => prev + 1);
  };

  useEffect(() => {
    const fetchStockHistory = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await getStockHistory(filters);

        setData(result.data || []);
        setPagination({
          current_page: result.current_page,
          last_page: result.last_page,
          per_page: result.per_page,
          total: result.total,
        });
      } catch (err) {
        console.error("Stock History API Error:", err);
        setError("Gagal mengambil data riwayat stok.");
      } finally {
        setLoading(false);
      }
    };

    fetchStockHistory();
  }, [
    filters.search,
    filters.type,
    filters.start_date,
    filters.end_date,
    filters.page,
    refreshKey,
  ]);

  return {
    data,
    pagination,
    loading,
    error,
    refetch,
  };
}

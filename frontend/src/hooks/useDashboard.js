import { useEffect, useState } from "react";
import { getDashboard } from "../services/dashboardService";

export default function useDashboard(months = 6) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = () => {
    setRefreshKey((prev) => prev + 1);
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await getDashboard(months);
        setData(result);
      } catch (err) {
        console.error("Dashboard API Error:", err);
        setError("Gagal mengambil data dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [months, refreshKey]);

  return { data, loading, error, refetch };
}

import { useEffect, useState } from "react";
import {
  Search,
  CalendarDays,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Download,
} from "lucide-react";
import { getStockTransferHistory } from "../services/stockTransferHistoryService";
import ExcelJS from "exceljs";
export default function StockTransferHistory() {
  const [histories, setHistories] = useState([]);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getStockTransferHistory({
          search,
          start_date: startDate,
          end_date: endDate,
          page,
        });

        setHistories(result.data || []);
        setPagination({
          current_page: result.current_page || 1,
          last_page: result.last_page || 1,
          total: result.total || 0,
        });
      } catch (err) {
        console.error("Gagal mengambil riwayat transfer:", err);
        setError(
          err.response?.data?.message ||
            "Gagal mengambil data riwayat transfer."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [search, startDate, endDate, page]);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatNumber = (value) => Number(value || 0).toLocaleString("id-ID");

  const handleExportExcel = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Transfer History");

      worksheet.columns = [
        { header: "Referensi", key: "reference", width: 25 },
        { header: "SKU", key: "sku", width: 18 },
        { header: "Produk", key: "product_name", width: 30 },
        { header: "Jumlah", key: "quantity", width: 15 },
        { header: "Gudang Asal", key: "source_warehouse_name", width: 25 },
        {
          header: "Gudang Tujuan",
          key: "destination_warehouse_name",
          width: 25,
        },
        { header: "Tanggal", key: "movement_date", width: 22 },
      ];

      let allData = [];
      let currentPage = 1;
      let lastPage = 1;

      do {
        const result = await getStockTransferHistory({
          search,
          start_date: startDate,
          end_date: endDate,
          page: currentPage,
        });

        allData = [...allData, ...(result.data || [])];
        lastPage = result.last_page || 1;
        currentPage++;
      } while (currentPage <= lastPage);

      if (allData.length === 0) {
        alert("Tidak ada data transfer untuk diekspor.");
        return;
      }

      allData.forEach((item) => {
        worksheet.addRow({
          ...item,
          movement_date: formatDate(item.movement_date),
        });
      });

      worksheet.getRow(1).font = { bold: true };
      worksheet.autoFilter = {
        from: "A1",
        to: "G1",
      };

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `transfer-history-${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`;

      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export Transfer History Error:", error);
      alert("Gagal mengekspor seluruh riwayat transfer.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Transfer History</h1>
        <p className="mt-1 text-sm text-gray-500">
          Riwayat perpindahan stok antar gudang.
        </p>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-3">
            <ArrowLeftRight className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Transaksi Transfer</p>
            <p className="text-2xl font-bold text-gray-800">
              {formatNumber(pagination.total)}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Cari Transaksi
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari referensi, produk, SKU..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Tanggal Mulai
            </label>
            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Tanggal Akhir
            </label>
            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-800">Daftar Transfer Stok</h2>
          <button
            onClick={handleExportExcel}
            disabled={loading || histories.length === 0}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download size={16} />
            Export Excel
          </button>
          <button
            onClick={() => setPage(1)}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="m-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Referensi</th>
                <th className="px-5 py-4">Produk</th>
                <th className="px-5 py-4">Jumlah</th>
                <th className="px-5 py-4">Gudang Asal</th>
                <th className="px-5 py-4">Gudang Tujuan</th>
                <th className="px-5 py-4">Tanggal</th>
                <th className="px-5 py-4">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    Memuat data transfer...
                  </td>
                </tr>
              ) : histories.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    Belum ada riwayat transfer stok.
                  </td>
                </tr>
              ) : (
                histories.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="font-medium text-blue-600">
                        {item.reference}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedTransfer(item)}
                        className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                      >
                        Detail
                      </button>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {item.product_name}
                      </p>
                      <p className="text-xs text-gray-500">{item.sku}</p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-800">
                      {formatNumber(item.quantity)}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-700">
                        {item.source_warehouse_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.source_warehouse_code}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-700">
                        {item.destination_warehouse_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.destination_warehouse_code}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {formatDate(item.movement_date)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4">
          <p className="text-sm text-gray-500">
            Halaman {pagination.current_page} dari {pagination.last_page}
            {" · "}
            {formatNumber(pagination.total)} transaksi
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page <= 1 || loading}
              className="rounded-lg border border-gray-300 p-2 text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={() =>
                setPage((prev) => Math.min(pagination.last_page, prev + 1))
              }
              disabled={page >= pagination.last_page || loading}
              className="rounded-lg border border-gray-300 p-2 text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {selectedTransfer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b p-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Detail Transfer
                  </h2>
                  <p className="text-sm text-blue-600">
                    {selectedTransfer.reference}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedTransfer(null)}
                  className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 p-5">
                <div>
                  <p className="text-xs text-gray-500">Produk</p>
                  <p className="font-semibold text-gray-800">
                    {selectedTransfer.product_name}
                  </p>
                  <p className="text-sm text-gray-500">
                    SKU: {selectedTransfer.sku}
                  </p>
                </div>

                <div className="rounded-lg bg-blue-50 p-4">
                  <p className="text-xs text-blue-600">Jumlah Transfer</p>
                  <p className="text-2xl font-bold text-blue-700">
                    {formatNumber(selectedTransfer.quantity)}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-gray-500">Gudang Asal</p>
                    <p className="mt-1 font-semibold text-gray-800">
                      {selectedTransfer.source_warehouse_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {selectedTransfer.source_warehouse_code}
                    </p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-gray-500">Gudang Tujuan</p>
                    <p className="mt-1 font-semibold text-gray-800">
                      {selectedTransfer.destination_warehouse_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {selectedTransfer.destination_warehouse_code}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Tanggal Transfer</p>
                  <p className="font-medium text-gray-800">
                    {formatDate(selectedTransfer.movement_date)}
                  </p>
                </div>
              </div>

              <div className="border-t p-5 text-right">
                <button
                  onClick={() => setSelectedTransfer(null)}
                  className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

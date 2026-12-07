import { useState } from "react";
import {
  Search,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  Download,
} from "lucide-react";
import ExcelJS from "exceljs";
import useStockHistory from "../hooks/useStockHistory";
import { getAllStockHistory } from "../services/stockHistoryService";

export default function StockHistoryPage() {
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    start_date: "",
    end_date: "",
    page: 1,
  });

  const { data, pagination, loading, error } = useStockHistory(filters);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1,
    }));
  };

  const formatNumber = (value) =>
    new Intl.NumberFormat("id-ID").format(value ?? 0);

  const formatDate = (value) => {
    if (!value) return "-";
    return new Date(value).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const isTransfer = (item) => item.reference?.startsWith("TRF-");

  const getTransactionType = (item) => {
    if (isTransfer(item)) {
      return item.type === "in" ? "Transfer In" : "Transfer Out";
    }

    return item.type === "in" ? "Stock In" : "Stock Out";
  };

  const handleExportExcel = async () => {
    try {
      // Ambil seluruh data berdasarkan filter yang sedang digunakan
      const allHistories = await getAllStockHistory(filters);
      if (allHistories.length === 0) {
        alert("Tidak ada data riwayat stok untuk diekspor.");
        return;
      }

      // Buat workbook Excel
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Stock History");

      // Atur kolom Excel
      worksheet.columns = [
        { header: "Reference", key: "reference", width: 22 },
        { header: "SKU", key: "sku", width: 18 },
        { header: "Product", key: "product", width: 30 },
        { header: "Type", key: "type", width: 15 },
        { header: "Quantity", key: "quantity", width: 15 },
        { header: "Warehouse", key: "warehouse", width: 25 },
        { header: "Date", key: "date", width: 20 },
      ];

      // Masukkan seluruh data ke Excel
      const rows = allHistories.map((item) => ({
        reference: item.reference,
        sku: item.product?.sku || "-",
        product: item.product?.name || "-",
        type: getTransactionType(item),
        quantity: Number(item.quantity),
        warehouse: item.warehouse?.name || "-",
        date: item.movement_date,
      }));

      worksheet.addRows(rows);

      // Format header
      const headerRow = worksheet.getRow(1);
      headerRow.font = {
        bold: true,
        color: { argb: "FFFFFFFF" },
      };
      headerRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF2563EB" },
      };

      // Bekukan baris header
      worksheet.views = [{ state: "frozen", ySplit: 1 }];

      // Buat file Excel
      const buffer = await workbook.xlsx.writeBuffer();

      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `stock-history-${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`;

      link.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export Excel Error:", error);
      alert("Gagal mengekspor riwayat stok ke Excel.");
    }
  };

  const renderTableContent = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan={6} className="px-5 py-10 text-center text-gray-500">
            Memuat data riwayat stok...
          </td>
        </tr>
      );
    }

    if (error) {
      return (
        <tr>
          <td colSpan="6" className="px-5 py-10 text-center text-red-500">
            {error}
          </td>
        </tr>
      );
    }

    if (data.length === 0) {
      return (
        <tr>
          <td colSpan="6" className="px-5 py-10 text-center text-slate-400">
            Tidak ada transaksi stok.
          </td>
        </tr>
      );
    }

    return data.map((item) => (
      <tr key={item.id} className="hover:bg-slate-50">
        <td className="px-5 py-4 font-semibold text-blue-600">
          {item.reference || "-"}
        </td>

        <td className="px-5 py-4">
          <p className="font-medium text-slate-700">
            {item.product?.name || "-"}
          </p>
          <p className="text-xs text-slate-400">{item.product?.sku || "-"}</p>
        </td>

        <td className="px-5 py-4">
          {isTransfer(item) ? (
            item.type === "in" ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                <ArrowDownToLine size={13} />
                Transfer In
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                <ArrowUpFromLine size={13} />
                Transfer Out
              </span>
            )
          ) : item.type === "in" ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <ArrowDownToLine size={13} />
              Stock In
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
              <ArrowUpFromLine size={13} />
              Stock Out
            </span>
          )}
        </td>

        <td
          className={`px-5 py-4 font-bold ${
            item.type === "in" ? "text-emerald-600" : "text-red-500"
          }`}
        >
          {item.type === "in" ? "+" : "-"}
          {formatNumber(item.quantity)}
        </td>

        <td className="px-5 py-4 text-slate-500">
          {item.warehouse?.name || "-"}
        </td>

        <td className="px-5 py-4 text-slate-500">
          {formatDate(item.movement_date)}
        </td>
      </tr>
    ));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-800">
            Stock Movement History
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Riwayat seluruh transaksi stok masuk dan keluar.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-600">
          <History size={18} />
          Stock History
        </div>
        <button
          onClick={handleExportExcel}
          className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
        >
          <Download size={18} />
          Export Excel
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Total Transactions</p>

        <h4 className="mt-2 text-2xl font-bold text-slate-800">
          {loading ? "..." : formatNumber(pagination?.total)}
        </h4>

        <p className="mt-1 text-xs text-slate-400">
          Total transaksi berdasarkan filter yang dipilih.
        </p>
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {/* Search */}
          <div className="xl:col-span-2">
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Search Transaction
            </label>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
              <Search size={17} className="text-slate-400" />

              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
                placeholder="Cari referensi, produk, SKU, gudang..."
                className="w-full py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          {/* Transaction Type */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Transaction Type
            </label>

            <select
              value={filters.type}
              onChange={(e) => updateFilter("type", e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Transactions</option>
              <option value="in">Stock In / Transfer In</option>
              <option value="out">Stock Out / Transfer Out</option>
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Start Date
            </label>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
              <CalendarDays size={16} className="text-slate-400" />

              <input
                type="date"
                value={filters.start_date}
                onChange={(e) => updateFilter("start_date", e.target.value)}
                className="w-full py-2 text-sm outline-none"
              />
            </div>
          </div>

          {/* End Date */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              End Date
            </label>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
              <CalendarDays size={16} className="text-slate-400" />

              <input
                type="date"
                value={filters.end_date}
                min={filters.start_date || undefined}
                onChange={(e) => updateFilter("end_date", e.target.value)}
                className="w-full py-2 text-sm outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* History Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h4 className="font-bold text-slate-800">Transaction Records</h4>

          <p className="mt-1 text-xs text-slate-400">
            Daftar aktivitas pergerakan stok.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Reference</th>
                <th className="px-5 py-4 font-semibold">Product</th>
                <th className="px-5 py-4 font-semibold">Type</th>
                <th className="px-5 py-4 font-semibold">Quantity</th>
                <th className="px-5 py-4 font-semibold">Warehouse</th>
                <th className="px-5 py-4 font-semibold">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {renderTableContent()}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-5">
          <p className="text-xs text-slate-500">
            Halaman {pagination?.current_page ?? 0} dari{" "}
            {pagination?.last_page ?? 0}
            {" · "}
            Total {formatNumber(pagination?.total)} transaksi
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={loading || !pagination || pagination.current_page <= 1}
              onClick={() => updateFilter("page", filters.page - 1)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <button
              disabled={
                loading ||
                !pagination ||
                pagination.current_page >= pagination.last_page
              }
              onClick={() => updateFilter("page", filters.page + 1)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

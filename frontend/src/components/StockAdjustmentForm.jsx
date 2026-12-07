import { useState } from "react";
import {
  ClipboardCheck,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { createStockAdjustment } from "../services/stockAdjustmentService";
import useProducts from "../hooks/useProduct";
import useWarehouses from "../hooks/useWarehouse";

export default function StockAdjustmentForm({ onSuccess }) {
  const { products = [] } = useProducts();
  const { warehouses = [] } = useWarehouses();

  const [formData, setFormData] = useState({
    product_id: "",
    warehouse_id: "",
    adjustment_type: "in",
    quantity: "",
    reason: "",
    notes: "",
    adjustment_date: new Date().toISOString().slice(0, 16),
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const response = await createStockAdjustment({
        ...formData,
        product_id: Number(formData.product_id),
        warehouse_id: Number(formData.warehouse_id),
        quantity: Number(formData.quantity),
        adjustment_date: formData.adjustment_date.replace("T", " ") + ":00",
      });

      setSuccess(
        `Adjustment berhasil disimpan. Referensi: ${response.data.reference}`
      );

      setFormData({
        product_id: "",
        warehouse_id: "",
        adjustment_type: "in",
        quantity: "",
        reason: "",
        notes: "",
        adjustment_date: new Date().toISOString().slice(0, 16),
      });

      if (onSuccess) onSuccess();
    } catch (err) {
      const validationErrors = err.response?.data?.errors;

      if (validationErrors) {
        setError(Object.values(validationErrors).flat().join(" "));
      } else {
        setError(
          err.response?.data?.message || "Gagal menyimpan Stock Adjustment."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Stock Adjustment</h1>
        <p className="mt-1 text-sm text-gray-500">
          Penyesuaian jumlah stok berdasarkan kondisi fisik gudang.
        </p>
      </div>

      {/* Form */}
      <div className="max-w-3xl rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-3">
            <ClipboardCheck className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-800">Adjustment Form</h2>
            <p className="text-sm text-gray-500">
              Masukkan detail penyesuaian stok.
            </p>
          </div>
        </div>

        {success && (
          <div className="mb-5 flex items-start gap-2 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Product */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Produk
            </label>
            <select
              name="product_id"
              value={formData.product_id}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Pilih Produk</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.sku} - {product.name}
                </option>
              ))}
            </select>
          </div>

          {/* Warehouse */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Gudang
            </label>
            <select
              name="warehouse_id"
              value={formData.warehouse_id}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Pilih Gudang</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.code} - {warehouse.name}
                </option>
              ))}
            </select>
          </div>

          {/* Adjustment Type */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Tipe Adjustment
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    adjustment_type: "in",
                  }))
                }
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-semibold ${
                  formData.adjustment_type === "in"
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                    : "border-gray-300 text-gray-600"
                }`}
              >
                <TrendingUp size={18} />
                Adjustment In
              </button>

              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    adjustment_type: "out",
                  }))
                }
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-semibold ${
                  formData.adjustment_type === "out"
                    ? "border-red-500 bg-red-50 text-red-700"
                    : "border-gray-300 text-gray-600"
                }`}
              >
                <TrendingDown size={18} />
                Adjustment Out
              </button>
            </div>
          </div>

          {/* Quantity */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Jumlah Penyesuaian
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              step="1"
              required
              placeholder="Masukkan jumlah"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* Reason */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Alasan Adjustment
            </label>
            <select
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Pilih Alasan</option>
              <option value="Selisih stok fisik">Selisih stok fisik</option>
              <option value="Barang rusak">Barang rusak</option>
              <option value="Barang hilang">Barang hilang</option>
              <option value="Koreksi data">Koreksi data</option>
              <option value="Barang kedaluwarsa">Barang kedaluwarsa</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Catatan
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Tambahkan keterangan jika diperlukan..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* Date */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Tanggal Adjustment
            </label>
            <input
              type="datetime-local"
              name="adjustment_date"
              value={formData.adjustment_date}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan Adjustment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState } from "react";
import { createStockMovement } from "../services/stockMovementService";
import useProducts from "../hooks/useProduct";
import useWarehouses from "../hooks/useWarehouse";

export default function StockMovementForm({ initialType = "in", onSuccess }) {
  const {
    products,
    loading: productsLoading,
    error: productsError,
  } = useProducts();
  const {
    warehouses,
    loading: warehousesLoading,
    error: warehousesError,
  } = useWarehouses();

  const [form, setForm] = useState({
    product_id: "",
    warehouse_id: "",
    type: initialType,
    quantity: "",
    reference: "",
    notes: "",
    movement_date: new Date().toISOString().slice(0, 16),
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  let submitButtonText = "Simpan Stock Out";

  if (loading) {
    submitButtonText = "Menyimpan...";
  } else if (form.type === "in") {
    submitButtonText = "Simpan Stock In";
  }

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      await createStockMovement({
        ...form,
        product_id: Number(form.product_id),
        warehouse_id: Number(form.warehouse_id),
        quantity: Number(form.quantity),
        movement_date: form.movement_date.replace("T", " ") + ":00",
      });

      setSuccess("Transaksi stok berhasil disimpan.");

      if (onSuccess) {
        onSuccess();
      }

      setForm({
        product_id: "",
        warehouse_id: "",
        type: form.type,
        quantity: "",
        reference: "",
        notes: "",
        movement_date: new Date().toISOString().slice(0, 16),
      });
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      const firstError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;

      setError(
        firstError || err.response?.data?.message || "Transaksi gagal disimpan."
      );
    } finally {
      setLoading(false);
    }
  };

  const isDataLoading = productsLoading || warehousesLoading;

  return (
    <div className="max-w-3xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Stock Movement</h2>
        <p className="mt-1 text-sm text-gray-500">
          Catat transaksi barang masuk dan keluar.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Jenis Transaksi
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setForm({ ...form, type: "in" })}
              className={`rounded-lg border px-4 py-3 font-medium ${
                form.type === "in"
                  ? "border-green-600 bg-green-50 text-green-700"
                  : "border-gray-200 text-gray-600"
              }`}
            >
              Stock In
            </button>

            <button
              type="button"
              onClick={() => setForm({ ...form, type: "out" })}
              className={`rounded-lg border px-4 py-3 font-medium ${
                form.type === "out"
                  ? "border-red-600 bg-red-50 text-red-700"
                  : "border-gray-200 text-gray-600"
              }`}
            >
              Stock Out
            </button>
          </div>
        </div>

        {isDataLoading ? (
          <p className="text-sm text-gray-500">
            Memuat data produk dan gudang...
          </p>
        ) : (
          <>
            {(productsError || warehousesError) && (
              <p className="text-sm text-red-600">
                {productsError || warehousesError}
              </p>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Produk
              </label>
              <select
                name="product_id"
                value={form.product_id}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
              >
                <option value="">Pilih Produk</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.sku} - {product.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Gudang
              </label>
              <select
                name="warehouse_id"
                value={form.warehouse_id}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
              >
                <option value="">Pilih Gudang</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.code} - {warehouse.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Quantity
          </label>
          <input
            type="number"
            name="quantity"
            min="1"
            step="1"
            value={form.quantity}
            onChange={handleChange}
            required
            placeholder="Masukkan jumlah barang"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Reference
          </label>
          <input
            type="text"
            name="reference"
            value={form.reference}
            onChange={handleChange}
            placeholder="Contoh: TRX-IN-001"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Tanggal Transaksi
          </label>
          <input
            type="datetime-local"
            name="movement_date"
            value={form.movement_date}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Catatan
          </label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows="3"
            placeholder="Catatan tambahan (opsional)"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
          />
        </div>

        {success && (
          <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={
            loading || isDataLoading || !!productsError || !!warehousesError
          }
          className={`w-full rounded-lg px-4 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 ${
            form.type === "in"
              ? "bg-green-600 hover:bg-green-700"
              : "bg-red-600 hover:bg-red-700"
          }`}
        >
          {submitButtonText}
        </button>
      </form>
    </div>
  );
}

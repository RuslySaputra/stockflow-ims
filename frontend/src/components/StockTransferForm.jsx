import { useEffect, useState } from "react";
import { ArrowLeftRight, Warehouse } from "lucide-react";
import {
  createStockTransfer,
  getAvailableStock,
} from "../services/stockTransferService";
import useProducts from "../hooks/useProduct";
import useWarehouses from "../hooks/useWarehouse";

export default function StockTransferForm({ onSuccess }) {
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
    source_warehouse_id: "",
    destination_warehouse_id: "",
    quantity: "",
    notes: "",
    movement_date: new Date().toISOString().slice(0, 16),
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [availableStock, setAvailableStock] = useState(null);
  const [stockLoading, setStockLoading] = useState(false);
  const [stockError, setStockError] = useState("");

  const isDataLoading = productsLoading || warehousesLoading;
  useEffect(() => {
    if (!form.product_id || !form.source_warehouse_id) {
      setAvailableStock(null);
      setStockError("");
      return;
    }

    let cancelled = false;

    const fetchAvailableStock = async () => {
      setStockLoading(true);
      setStockError("");
      setAvailableStock(null);

      try {
        const quantity = await getAvailableStock(
          form.product_id,
          form.source_warehouse_id
        );

        if (!cancelled) {
          setAvailableStock(Number(quantity));
        }
      } catch (err) {
        if (!cancelled) {
          setStockError(
            err.response?.data?.message || "Gagal mengambil stok gudang."
          );
        }
      } finally {
        if (!cancelled) {
          setStockLoading(false);
        }
      }
    };

    fetchAvailableStock();

    return () => {
      cancelled = true;
    };
  }, [form.product_id, form.source_warehouse_id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");
    setReference("");

    try {
      const response = await createStockTransfer({
        product_id: Number(form.product_id),
        source_warehouse_id: Number(form.source_warehouse_id),
        destination_warehouse_id: Number(form.destination_warehouse_id),
        quantity: Number(form.quantity),
        notes: form.notes,
        movement_date: form.movement_date.replace("T", " ") + ":00",
      });

      setSuccess(response.message || "Stock transfer berhasil dilakukan.");

      setReference(response.data?.reference || "");

      setForm({
        product_id: "",
        source_warehouse_id: "",
        destination_warehouse_id: "",
        quantity: "",
        notes: "",
        movement_date: new Date().toISOString().slice(0, 16),
      });

      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      const firstError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;

      setError(
        firstError ||
          err.response?.data?.message ||
          "Stock transfer gagal dilakukan."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <ArrowLeftRight size={22} />
        </div>

        <h2 className="text-xl font-semibold text-gray-900">Stock Transfer</h2>

        <p className="mt-1 text-sm text-gray-500">
          Pindahkan stok produk dari satu gudang ke gudang lainnya.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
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

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Gudang Asal
                </label>

                <div className="relative">
                  <Warehouse
                    size={17}
                    className="absolute left-3 top-3 text-gray-400"
                  />

                  <select
                    name="source_warehouse_id"
                    value={form.source_warehouse_id}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3"
                  >
                    <option value="">Pilih Gudang Asal</option>

                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>
                        {warehouse.code} - {warehouse.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Gudang Tujuan
                </label>

                <div className="relative">
                  <Warehouse
                    size={17}
                    className="absolute left-3 top-3 text-gray-400"
                  />

                  <select
                    name="destination_warehouse_id"
                    value={form.destination_warehouse_id}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3"
                  >
                    <option value="">Pilih Gudang Tujuan</option>

                    {warehouses
                      .filter(
                        (warehouse) =>
                          String(warehouse.id) !==
                          String(form.source_warehouse_id)
                      )
                      .map((warehouse) => (
                        <option key={warehouse.id} value={warehouse.id}>
                          {warehouse.code} - {warehouse.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              <Warehouse size={18} className="mr-2" />
              Gudang Asal
              <ArrowLeftRight size={18} className="mx-3" />
              Gudang Tujuan
            </div>

            {form.product_id && form.source_warehouse_id && (
              <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm font-medium text-blue-800">
                  Stok Tersedia di Gudang Asal
                </p>

                {stockLoading ? (
                  <p className="mt-2 text-sm text-blue-600">
                    Mengambil data stok...
                  </p>
                ) : stockError ? (
                  <p className="mt-2 text-sm text-red-600">{stockError}</p>
                ) : availableStock !== null ? (
                  <>
                    <p className="mt-2 text-2xl font-bold text-blue-700">
                      {new Intl.NumberFormat("id-ID").format(availableStock)}
                      <span className="ml-2 text-sm font-normal">unit</span>
                    </p>

                    {form.quantity && (
                      <p
                        className={`mt-2 text-sm ${
                          Number(form.quantity) > availableStock
                            ? "text-red-600"
                            : "text-green-700"
                        }`}
                      >
                        {Number(form.quantity) > availableStock
                          ? "Quantity melebihi stok yang tersedia."
                          : `Sisa stok setelah transfer: ${new Intl.NumberFormat(
                              "id-ID"
                            ).format(
                              availableStock - Number(form.quantity)
                            )} unit`}
                      </p>
                    )}
                  </>
                ) : null}
              </div>
            )}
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
            max={availableStock ?? undefined}
            step="1"
            value={form.quantity}
            onChange={handleChange}
            required
            disabled={availableStock === null || stockLoading || !!stockError}
            placeholder="Masukkan jumlah barang"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 disabled:bg-gray-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Tanggal Transfer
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
            <p className="font-semibold">{success}</p>

            {reference && (
              <p className="mt-1">
                Reference: <strong>{reference}</strong>
              </p>
            )}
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
            loading ||
            isDataLoading ||
            stockLoading ||
            !!productsError ||
            !!warehousesError ||
            !!stockError ||
            availableStock === null ||
            availableStock <= 0 ||
            Number(form.quantity) > availableStock
          }
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ArrowLeftRight size={18} />
          {loading ? "Memproses Transfer..." : "Proses Stock Transfer"}
        </button>
      </form>
    </div>
  );
}

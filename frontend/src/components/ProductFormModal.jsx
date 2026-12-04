import { useEffect, useState } from "react";
import { X, Save } from "lucide-react";

import { createProduct, updateProduct } from "../services/productService";

import { getCategories } from "../services/categoryService";
import { getUnits } from "../services/unitService";

export default function ProductFormModal({ product, onClose, onSuccess }) {
  const isEdit = Boolean(product);

  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  const [form, setForm] = useState({
    sku: product?.sku || "",
    name: product?.name || "",
    category_id: product?.category_id || "",
    unit_id: product?.unit_id || "",
    cost_price: product?.cost_price ?? 0,
    selling_price: product?.selling_price ?? 0,
    min_stock: product?.min_stock ?? 0,
    is_active: product?.is_active ?? true,
  });

  useEffect(() => {
    const fetchOptions = async () => {
      setLoadingOptions(true);

      try {
        const [categoryData, unitData] = await Promise.all([
          getCategories(),
          getUnits(),
        ]);

        setCategories(categoryData);
        setUnits(unitData);
      } catch (err) {
        console.error("Product Options Error:", err);
        setError("Gagal mengambil data kategori dan satuan.");
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchOptions();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setValidationErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setValidationErrors({});

    const payload = {
      ...form,
      category_id: form.category_id || null,
      unit_id: form.unit_id || null,
      cost_price: Number(form.cost_price),
      selling_price: Number(form.selling_price),
      min_stock: Number(form.min_stock),
    };

    try {
      if (isEdit) {
        await updateProduct(product.id, payload);
      } else {
        await createProduct(payload);
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error("Save Product Error:", err);

      if (err.response?.status === 422) {
        setValidationErrors(err.response.data.errors || {});
        setError(err.response.data.message || "Periksa kembali data produk.");
      } else {
        setError("Gagal menyimpan produk. Silakan coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  const getFieldError = (field) => validationErrors[field]?.[0];

  const inputClass = (field) =>
    `w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500 ${
      getFieldError(field) ? "border-red-400" : "border-slate-200"
    }`;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              {isEdit ? "Edit Product" : "Add New Product"}
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Lengkapi informasi produk berikut.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {loadingOptions ? (
            <p className="py-5 text-center text-sm text-slate-400">
              Mengambil data kategori dan satuan...
            </p>
          ) : (
            <>
              {/* SKU & Product Name */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    SKU *
                  </label>

                  <input
                    type="text"
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    placeholder="Contoh: PRD-006"
                    className={inputClass("sku")}
                    required
                  />

                  {getFieldError("sku") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("sku")}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Product Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Nama produk"
                    className={inputClass("name")}
                    required
                  />

                  {getFieldError("name") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("name")}
                    </p>
                  )}
                </div>
              </div>

              {/* Category & Unit */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Category
                  </label>

                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    className={inputClass("category_id")}
                  >
                    <option value="">Pilih kategori</option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {getFieldError("category_id") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("category_id")}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Unit
                  </label>

                  <select
                    name="unit_id"
                    value={form.unit_id}
                    onChange={handleChange}
                    className={inputClass("unit_id")}
                  >
                    <option value="">Pilih satuan</option>

                    {units.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.name}
                      </option>
                    ))}
                  </select>

                  {getFieldError("unit_id") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("unit_id")}
                    </p>
                  )}
                </div>
              </div>

              {/* Prices */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Cost Price (Rp) *
                  </label>

                  <input
                    type="number"
                    name="cost_price"
                    min="0"
                    value={form.cost_price}
                    onChange={handleChange}
                    className={inputClass("cost_price")}
                    required
                  />

                  {getFieldError("cost_price") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("cost_price")}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Selling Price (Rp) *
                  </label>

                  <input
                    type="number"
                    name="selling_price"
                    min="0"
                    value={form.selling_price}
                    onChange={handleChange}
                    className={inputClass("selling_price")}
                    required
                  />

                  {getFieldError("selling_price") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("selling_price")}
                    </p>
                  )}
                </div>
              </div>

              {/* Minimum Stock */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Minimum Stock *
                </label>

                <input
                  type="number"
                  name="min_stock"
                  min="0"
                  value={form.min_stock}
                  onChange={handleChange}
                  className={inputClass("min_stock")}
                  required
                />

                {getFieldError("min_stock") && (
                  <p className="mt-1 text-xs text-red-500">
                    {getFieldError("min_stock")}
                  </p>
                )}
              </div>

              {/* Active Status */}
              {isEdit && (
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                    className="h-4 w-4 rounded"
                  />
                  Produk aktif
                </label>
              )}
            </>
          )}

          {/* Footer */}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={loading || loadingOptions}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={16} />
              {loading
                ? "Menyimpan..."
                : isEdit
                ? "Simpan Perubahan"
                : "Simpan Produk"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

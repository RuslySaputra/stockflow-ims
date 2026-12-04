import { useState } from "react";
import {
  Search,
  Package,
  ChevronLeft,
  ChevronRight,
  Ban,
  Pencil,
  Plus,
} from "lucide-react";

import useProducts from "../hooks/useProducts";
import { deactivateProduct } from "../services/productService";
import ProductFormModal from "./ProductFormModal";

export default function ProductManagement() {
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    page: 1,
  });

  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [deactivatingId, setDeactivatingId] = useState(null);
  const [actionError, setActionError] = useState("");

  const { data, pagination, loading, error, refetch } = useProducts(filters);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1,
    }));
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value ?? 0);

  const handleDeactivate = async (product) => {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menonaktifkan produk ${product.name}?`
    );

    if (!confirmed) return;

    setDeactivatingId(product.id);
    setActionError("");

    try {
      await deactivateProduct(product.id);
      refetch();
    } catch (err) {
      console.error("Deactivate Product Error:", err);
      setActionError("Gagal menonaktifkan produk.");
    } finally {
      setDeactivatingId(null);
    }
  };

  const renderTableContent = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="8" className="px-5 py-10 text-center text-slate-400">
            Mengambil data produk...
          </td>
        </tr>
      );
    }

    if (error) {
      return (
        <tr>
          <td colSpan="8" className="px-5 py-10 text-center text-red-500">
            {error}
          </td>
        </tr>
      );
    }

    if (data.length === 0) {
      return (
        <tr>
          <td colSpan="8" className="px-5 py-10 text-center text-slate-400">
            Tidak ada produk ditemukan.
          </td>
        </tr>
      );
    }

    return (
      <>
        {data.map((product) => (
          <tr key={product.id} className="hover:bg-slate-50">
            <td className="px-5 py-4 font-semibold text-blue-600">
              {product.sku}
            </td>

            <td className="px-5 py-4">
              <p className="font-medium text-slate-700">{product.name}</p>
            </td>

            <td className="px-5 py-4 text-slate-500">
              {product.category?.name || "-"}
            </td>

            <td className="px-5 py-4 text-slate-500">
              {product.unit?.name || "-"}
            </td>

            <td className="px-5 py-4 text-slate-600">
              {formatCurrency(product.cost_price)}
            </td>

            <td className="px-5 py-4 font-medium text-slate-700">
              {formatCurrency(product.selling_price)}
            </td>

            <td className="px-5 py-4">
              {product.is_active ? (
                <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  Active
                </span>
              ) : (
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                  Inactive
                </span>
              )}
            </td>

            <td className="px-5 py-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProduct(product);
                    setShowModal(true);
                  }}
                  title="Edit produk"
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                >
                  <Pencil size={14} />
                  Edit
                </button>

                {product.is_active && (
                  <button
                    type="button"
                    onClick={() => handleDeactivate(product)}
                    disabled={deactivatingId === product.id}
                    title="Nonaktifkan produk"
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <Ban size={14} />
                    {deactivatingId === product.id
                      ? "Memproses..."
                      : "Nonaktifkan"}
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </>
    );
  };

  function handleModalClose() {
    setShowModal(false);
    setSelectedProduct(null);
  }

  function handleModalSuccess() {
    refetch();
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-800">
            Product Management
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Kelola daftar produk dan informasi persediaan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedProduct(null);
              setShowModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Product
          </button>

          <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-600">
            <Package size={18} />
            Products
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Total Produk</p>

        <h4 className="mt-2 text-2xl font-bold text-slate-800">
          {loading ? "..." : pagination?.total ?? 0}
        </h4>

        <p className="mt-1 text-xs text-slate-400">
          Total produk berdasarkan filter yang dipilih.
        </p>
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Search Product
            </label>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
              <Search size={17} className="text-slate-400" />

              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
                placeholder="Cari SKU atau nama produk..."
                className="w-full py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Product Status
            </label>

            <select
              value={filters.status}
              onChange={(e) => updateFilter("status", e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Products</option>
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>
        </div>
      </section>

      {/* Action Error */}
      {actionError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {actionError}
        </div>
      )}

      {/* Product Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h4 className="font-bold text-slate-800">Product List</h4>

          <p className="mt-1 text-xs text-slate-400">
            Daftar seluruh produk yang terdaftar di StockFlow IMS.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">SKU</th>
                <th className="px-5 py-4 font-semibold">Product Name</th>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Unit</th>
                <th className="px-5 py-4 font-semibold">Cost Price</th>
                <th className="px-5 py-4 font-semibold">Selling Price</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Action</th>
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
            Total {pagination?.total ?? 0} produk
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={loading || !pagination || pagination.current_page <= 1}
              onClick={() => updateFilter("page", filters.page - 1)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <button
              type="button"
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
      {showModal && (
        <ProductFormModal
          product={selectedProduct}
          onClose={handleModalClose}
          onSuccess={handleModalSuccess}
        />
      )}
    </div>
  );
}

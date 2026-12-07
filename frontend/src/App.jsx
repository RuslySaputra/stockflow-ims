import { useState } from "react";
import useDashboard from "./hooks/useDashboard";
import StockMovementForm from "./components/StockMovementForm";
import StockHistoryPage from "./components/StockHistoryPage";
import ProductManagement from "./components/ProductManagement";
import StockTransferForm from "./components/StockTransferForm";
import StockTransferHistory from "./components/StockTransferHistory";
import StockAdjustmentForm from "./components/StockAdjustmentForm";
import {
  LayoutDashboard,
  Package,
  Layers,
  Ruler,
  Warehouse,
  Truck,
  PackagePlus,
  PackageMinus,
  ArrowLeftRight,
  History,
  ClipboardCheck,
  BarChart3,
  Users,
  Settings,
  Bell,
  Search,
  Menu,
  AlertTriangle,
  Boxes,
  DollarSign,
  ChevronDown,
  MoreHorizontal,
} from "lucide-react";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

const navigation = [
  {
    title: "MAIN MENU",
    items: [
      { label: "Dashboard", icon: LayoutDashboard },
      { label: "Products", icon: Package },
      { label: "Categories", icon: Layers },
      { label: "Units", icon: Ruler },
      { label: "Warehouses", icon: Warehouse },
      { label: "Suppliers", icon: Truck },
    ],
  },
  {
    title: "INVENTORY",
    items: [
      { label: "Stock In", icon: PackagePlus },
      { label: "Stock Out", icon: PackageMinus },
      { label: "Stock Transfer", icon: ArrowLeftRight },
      { label: "Stock History", icon: History },
      { label: "Transfer History", icon: History },
      { label: "Stock Adjustment", icon: ClipboardCheck },
    ],
  },
  {
    title: "REPORTS & SETTINGS",
    items: [
      { label: "Reports", icon: BarChart3 },
      { label: "Users", icon: Users },
      { label: "Settings", icon: Settings },
    ],
  },
];

const stats = [
  {
    title: "Total Products",
    value: "1,248",
    change: "+12.5%",
    positive: true,
    icon: Package,
    color: "blue",
  },
  {
    title: "Total Stock",
    value: "8,450",
    change: "+8.2%",
    positive: true,
    icon: Boxes,
    color: "violet",
  },
  {
    title: "Stock Value",
    value: "Rp 245.8M",
    change: "+5.4%",
    positive: true,
    icon: DollarSign,
    color: "emerald",
  },
  {
    title: "Low Stock Items",
    value: "24",
    change: "-3.1%",
    positive: false,
    icon: AlertTriangle,
    color: "orange",
  },
];

const movements = [];

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top",
      align: "end",
      labels: {
        usePointStyle: true,
        boxWidth: 7,
        padding: 18,
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: { color: "#f1f5f9" },
      border: { display: false },
    },
    x: {
      grid: { display: false },
      border: { display: false },
    },
  },
};

function App() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chartPeriod, setChartPeriod] = useState("6");

  const {
    data: dashboardData,
    loading,
    error,
    refetch,
  } = useDashboard(Number(chartPeriod));

  const formatNumber = (value) =>
    new Intl.NumberFormat("id-ID").format(value ?? 0);

  const formatCurrency = (value) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value ?? 0);

  const stats = [
    {
      title: "Total Products",
      value: formatNumber(dashboardData?.total_products),
      description: "Total produk terdaftar",
      icon: Package,
      color: "blue",
    },
    {
      title: "Total Stock",
      value: formatNumber(dashboardData?.total_stock),
      description: "Total seluruh unit stok",
      icon: Boxes,
      color: "violet",
    },
    {
      title: "Stock Value",
      value: formatCurrency(dashboardData?.stock_value),
      description: "Nilai berdasarkan harga modal",
      icon: DollarSign,
      color: "emerald",
    },
    {
      title: "Low Stock Items",
      value: formatNumber(dashboardData?.low_stock_items),
      description: "Produk perlu diperhatikan",
      icon: AlertTriangle,
      color: "orange",
    },
    {
      title: "Total Warehouses",
      value: formatNumber(dashboardData?.total_warehouses),
      description: "Total gudang terdaftar",
      icon: Warehouse,
      color: "blue",
    },
  ];

  const lowStockProducts = dashboardData?.low_stock_products ?? [];
  const recentStockMovements = dashboardData?.recent_stock_movements ?? [];
  const monthlyMovements = dashboardData?.monthly_movements ?? {
    labels: [],
    stock_in: [],
    stock_out: [],
  };
  const chartData = {
    labels: monthlyMovements.labels,
    datasets: [
      {
        label: "Stock In",
        data: monthlyMovements.stock_in,
        borderColor: "#2563eb",
        backgroundColor: "rgba(37,99,235,0.08)",
        fill: true,
        tension: 0.4,
      },
      {
        label: "Stock Out",
        data: monthlyMovements.stock_out,
        borderColor: "#f59e0b",
        backgroundColor: "rgba(245,158,11,0.05)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-white transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Boxes size={23} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide">StockFlow</h1>
            <p className="text-xs text-slate-400">Inventory Management</p>
          </div>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-slate-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeMenu === item.label;

                  return (
                    <button
                      key={item.label}
                      onClick={() => {
                        setActiveMenu(item.label);
                        setSidebarOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                        active
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                          : "text-slate-400 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <Icon size={18} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3 rounded-lg bg-slate-800 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 text-sm font-bold">
              AD
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Admin StockFlow</p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>
            <MoreHorizontal size={18} className="text-slate-400" />
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="min-h-screen lg:ml-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-800">{activeMenu}</h2>
              <p className="hidden text-xs text-slate-400 sm:block">
                Inventory Management / {activeMenu}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 md:flex">
              <Search size={16} className="text-slate-400" />
              <input
                placeholder="Search anything..."
                className="w-40 text-xs outline-none"
              />
              <span className="rounded bg-slate-100 px-1.5 py-1 text-[10px] text-slate-500">
                /
              </span>
            </div>

            <button className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100">
              <Bell size={20} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-slate-800">
                  Administrator
                </p>
                <p className="text-[10px] text-slate-400">Super Admin</p>
              </div>
              <button className="flex items-center gap-1">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                  AD
                </div>
                <ChevronDown size={14} className="text-slate-400" />
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="space-y-7 p-4 sm:p-8">
          {/* Stock In / Stock Out */}
          {(activeMenu === "Stock In" || activeMenu === "Stock Out") && (
            <StockMovementForm
              initialType={activeMenu === "Stock In" ? "in" : "out"}
              onSuccess={refetch}
            />
          )}

          {/* Stock History */}
          {activeMenu === "Stock History" && <StockHistoryPage />}
          {/* Stock Transfer */}
          {activeMenu === "Stock Transfer" && (
            <StockTransferForm onSuccess={refetch} />
          )}
          {/* Product Management */}
          {activeMenu === "Products" && <ProductManagement />}
          {activeMenu === "Stock Adjustment" && (
            <StockAdjustmentForm onSuccess={refetch} />
          )}
          {activeMenu === "Transfer History" && <StockTransferHistory />}

          {/* Dashboard */}
          {activeMenu !== "Stock In" &&
            activeMenu !== "Stock Out" &&
            activeMenu !== "Stock Transfer" &&
            activeMenu !== "Stock History" &&
            activeMenu !== "Transfer History" &&
            activeMenu !== "Stock Adjustment" &&
            activeMenu !== "Products" && (
              <>
                {loading && (
                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
                    Mengambil data dashboard...
                  </div>
                )}

                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">
                      Inventory Overview
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Welcome back! Here is what's happening with your
                      inventory.
                    </p>
                  </div>

                  <button className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
                    + Add New Product
                  </button>
                </div>

                {/* Statistics */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
                  {stats.map((stat) => {
                    const Icon = stat.icon;

                    const colors = {
                      blue: "bg-blue-50 text-blue-600",
                      violet: "bg-violet-50 text-violet-600",
                      emerald: "bg-emerald-50 text-emerald-600",
                      orange: "bg-orange-50 text-orange-600",
                    };

                    return (
                      <div
                        key={stat.title}
                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-slate-500">{stat.title}</p>
                          <div
                            className={`rounded-lg p-2.5 ${colors[stat.color]}`}
                          >
                            <Icon size={21} />
                          </div>
                        </div>

                        <div className="mt-4">
                          <h4 className="text-2xl font-bold text-slate-800">
                            {loading ? "..." : error ? "-" : stat.value}
                          </h4>
                        </div>

                        <p className="mt-2 text-xs text-slate-400">
                          {stat.description}
                        </p>
                      </div>
                    );
                  })}
                </section>

                {/* Chart */}
                <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-slate-800">
                          Stock Movement Analytics
                        </h4>
                        <p className="mt-1 text-xs text-slate-400">
                          Monthly inventory movement overview
                        </p>
                      </div>

                      <select
                        value={chartPeriod}
                        onChange={(e) => setChartPeriod(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
                      >
                        <option value="6">Last 6 Months</option>
                        <option value="12">Last 12 Months</option>
                      </select>
                    </div>

                    <div className="h-72">
                      <Line data={chartData} options={chartOptions} />
                    </div>
                  </div>

                  {/* Low Stock */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-slate-800">
                          Low Stock Alert
                        </h4>
                        <p className="mt-1 text-xs text-slate-400">
                          Products need restocking
                        </p>
                      </div>
                      <AlertTriangle className="text-orange-500" size={21} />
                    </div>

                    <div className="mt-5 space-y-5">
                      {lowStockProducts.length === 0 ? (
                        <p className="py-5 text-center text-sm text-slate-400">
                          Tidak ada produk dengan stok rendah.
                        </p>
                      ) : (
                        lowStockProducts.map((product) => (
                          <div key={product.sku}>
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-semibold text-slate-700">
                                  {product.name}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {product.sku}
                                </p>
                              </div>

                              <div className="text-right">
                                <p className="text-sm font-bold text-red-500">
                                  {formatNumber(product.total_stock)} pcs
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  Min: {formatNumber(product.min_stock)}
                                </p>
                              </div>
                            </div>

                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-red-500"
                                style={{
                                  width: `${
                                    Number(product.min_stock) > 0
                                      ? Math.min(
                                          (Number(product.total_stock) /
                                            Number(product.min_stock)) *
                                            100,
                                          100
                                        )
                                      : 100
                                  }%`,
                                }}
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <button className="mt-6 w-full rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                      View All Products
                    </button>
                  </div>
                </section>

                {/* Transactions */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                    <div>
                      <h4 className="font-bold text-slate-800">
                        Recent Stock Movements
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">
                        Latest inventory transactions
                      </p>
                    </div>

                    <button className="text-xs font-semibold text-blue-600 hover:text-blue-800">
                      View All Transactions →
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs text-slate-500">
                        <tr>
                          <th className="px-5 py-4 font-semibold">
                            Transaction ID
                          </th>
                          <th className="px-5 py-4 font-semibold">Product</th>
                          <th className="px-5 py-4 font-semibold">Type</th>
                          <th className="px-5 py-4 font-semibold">Quantity</th>
                          <th className="px-5 py-4 font-semibold">Warehouse</th>
                          <th className="px-5 py-4 font-semibold">Date</th>
                          <th className="px-5 py-4 font-semibold">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {recentStockMovements.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50">
                            <td className="px-5 py-4 font-semibold text-blue-600">
                              {item.reference}
                            </td>

                            <td className="px-5 py-4 font-medium text-slate-700">
                              <div>{item.product_name}</div>
                              <p className="text-xs text-slate-400">
                                {item.sku}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                                  item.type === "in"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-orange-50 text-orange-700"
                                }`}
                              >
                                {item.type === "in" ? "Stock In" : "Stock Out"}
                              </span>
                            </td>

                            <td
                              className={`px-5 py-4 font-bold ${
                                item.type === "in"
                                  ? "text-emerald-600"
                                  : "text-red-500"
                              }`}
                            >
                              {item.type === "in" ? "+" : "-"}
                              {formatNumber(item.quantity)}
                            </td>

                            <td className="px-5 py-4 text-slate-500">
                              {item.warehouse_name}
                            </td>

                            <td className="px-5 py-4 text-slate-500">
                              {new Date(item.movement_date).toLocaleDateString(
                                "id-ID",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </td>

                            <td className="px-5 py-4">
                              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                Completed
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <footer className="flex flex-wrap justify-between gap-2 pb-4 text-xs text-slate-400">
                  <p>© 2026 StockFlow IMS. All rights reserved.</p>
                  <p>Inventory Management System v1.0</p>
                </footer>
              </>
            )}
        </div>
      </main>

      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}
    </div>
  );
}

export default App;

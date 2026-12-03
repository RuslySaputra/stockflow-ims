<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\InventoryStock;
use App\Models\Warehouse;
use Illuminate\Support\Facades\DB;
use App\Models\StockMovement;

class DashboardController extends Controller
{
    public function index()
    {
        $totalProducts = Product::count();

        $totalStock = InventoryStock::sum('quantity');

        $stockValue = DB::table('inventory_stocks')
            ->join(
                'products',
                'inventory_stocks.product_id',
                '=',
                'products.id'
            )
            ->selectRaw(
                'SUM(inventory_stocks.quantity * products.cost_price) as total'
            )
            ->value('total') ?? 0;

        $totalWarehouses = Warehouse::count();

        // Daftar produk dengan stok di bawah atau sama dengan minimum
        $lowStockProducts = DB::table('products')
            ->leftJoin(
                'inventory_stocks',
                'products.id',
                '=',
                'inventory_stocks.product_id'
            )
            ->select(
                'products.id',
                'products.sku',
                'products.name',
                'products.min_stock'
            )
            ->selectRaw(
                'COALESCE(SUM(inventory_stocks.quantity), 0) as total_stock'
            )
            ->groupBy(
                'products.id',
                'products.sku',
                'products.name',
                'products.min_stock'
            )
            ->havingRaw(
                'COALESCE(SUM(inventory_stocks.quantity), 0) <= products.min_stock'
            )
            ->get();
            $recentStockMovements = StockMovement::with([
                'product:id,sku,name',
                'warehouse:id,code,name',
            ])
                ->orderBy('movement_date', 'desc')
                ->take(5)
                ->get()
                ->map(function ($movement) {
                    return [
                        'id' => $movement->id,
                        'sku' => $movement->product->sku,
                        'product_name' => $movement->product->name,
                        'warehouse_name' => $movement->warehouse->name,
                        'type' => $movement->type,
                        'quantity' => $movement->quantity,
                        'reference' => $movement->reference,
                        'notes' => $movement->notes,
                        'movement_date' => $movement->movement_date,
                    ];
                });
                
            return response()->json([
            'success' => true,
            'message' => 'Dashboard data retrieved successfully',
            
            'data' => [
                'total_products' => $totalProducts,
                'total_stock' => (float) $totalStock,
                'stock_value' => (float) $stockValue,
                'low_stock_items' => $lowStockProducts->count(),
                'total_warehouses' => $totalWarehouses,
                'low_stock_products' => $lowStockProducts,
                'recent_stock_movements' => $recentStockMovements,
            ],
        ]);
    }
}
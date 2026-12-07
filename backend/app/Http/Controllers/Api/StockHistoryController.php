<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockHistoryController extends Controller
{
    public function index(Request $request)
    {
        $query = StockMovement::with([
            'product:id,sku,name',
            'warehouse:id,code,name',
        ]);

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('reference', 'like', "%{$search}%")
                    ->orWhereHas('product', function ($productQuery) use ($search) {
                        $productQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('sku', 'like', "%{$search}%");
                    })
                    ->orWhereHas('warehouse', function ($warehouseQuery) use ($search) {
                        $warehouseQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('start_date')) {
            $query->whereDate('movement_date', '>=', $request->start_date);
        }

        if ($request->filled('end_date')) {
            $query->whereDate('movement_date', '<=', $request->end_date);
        }

        $histories = $query
            ->orderByDesc('movement_date')
            ->orderByDesc('id')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $histories,
        ]);
    }

    public function transfers(Request $request)
    {
        $query = DB::table('stock_movements as transfer_out')
            ->join('stock_movements as transfer_in', function ($join) {
                $join->on('transfer_out.reference', '=', 'transfer_in.reference')
                    ->on('transfer_out.product_id', '=', 'transfer_in.product_id')
                    ->where('transfer_in.type', '=', 'in');
            })
            ->join('products', 'transfer_out.product_id', '=', 'products.id')
            ->join('warehouses as source_warehouse', 'transfer_out.warehouse_id', '=', 'source_warehouse.id')
            ->join('warehouses as destination_warehouse', 'transfer_in.warehouse_id', '=', 'destination_warehouse.id')
            ->where('transfer_out.type', 'out')
            ->where('transfer_out.reference', 'like', 'TRF-%')
            ->select([
                'transfer_out.id',
                'transfer_out.reference',
                'products.sku',
                'products.name as product_name',
                'transfer_out.quantity',
                'source_warehouse.code as source_warehouse_code',
                'source_warehouse.name as source_warehouse_name',
                'destination_warehouse.code as destination_warehouse_code',
                'destination_warehouse.name as destination_warehouse_name',
                'transfer_out.movement_date',
            ]);

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('transfer_out.reference', 'like', "%{$search}%")
                    ->orWhere('products.name', 'like', "%{$search}%")
                    ->orWhere('products.sku', 'like', "%{$search}%")
                    ->orWhere('source_warehouse.name', 'like', "%{$search}%")
                    ->orWhere('destination_warehouse.name', 'like', "%{$search}%");
            });
        }

        if ($request->filled('start_date')) {
            $query->whereDate(
                'transfer_out.movement_date',
                '>=',
                $request->start_date
            );
        }

        if ($request->filled('end_date')) {
            $query->whereDate(
                'transfer_out.movement_date',
                '<=',
                $request->end_date
            );
        }

        $transfers = $query
            ->orderByDesc('transfer_out.movement_date')
            ->orderByDesc('transfer_out.id')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $transfers,
        ]);
    }

}

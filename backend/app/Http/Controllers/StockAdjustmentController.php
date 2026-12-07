<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Warehouse;
use App\Models\InventoryStock;
use App\Models\StockAdjustment;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class StockAdjustmentController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'adjustment_type' => 'required|in:in,out',
            'quantity' => 'required|integer|min:1',
            'reason' => 'required|string|max:255',
            'notes' => 'nullable|string',
            'adjustment_date' => 'required|date',
        ]);

        $adjustment = DB::transaction(function () use ($validated) {

            // Lock produk dan gudang selama transaksi
            Product::whereKey($validated['product_id'])
                ->lockForUpdate()
                ->firstOrFail();

            Warehouse::whereKey($validated['warehouse_id'])
                ->lockForUpdate()
                ->firstOrFail();

            // Ambil stok gudang
            $stock = InventoryStock::where(
                'product_id',
                $validated['product_id']
            )
                ->where('warehouse_id', $validated['warehouse_id'])
                ->lockForUpdate()
                ->first();

            // Jika stok belum tersedia, buat stok awal 0
            if (!$stock) {
                $stock = InventoryStock::create([
                    'product_id' => $validated['product_id'],
                    'warehouse_id' => $validated['warehouse_id'],
                    'quantity' => 0,
                ]);
            }

            $quantity = $validated['quantity'];

            if ($validated['adjustment_type'] === 'in') {
                $stock->quantity += $quantity;
            } else {
                if ($stock->quantity < $quantity) {
                    throw ValidationException::withMessages([
                        'quantity' => [
                            'Stok tidak mencukupi. Stok tersedia: '
                            . $stock->quantity
                        ],
                    ]);
                }

                $stock->quantity -= $quantity;
            }

            $stock->save();

            // Generate nomor referensi
            $reference = 'ADJ-'
                . now()->format('YmdHis')
                . '-'
                . strtoupper(Str::random(5));

            // Simpan data adjustment
            $adjustment = StockAdjustment::create([
                'product_id' => $validated['product_id'],
                'warehouse_id' => $validated['warehouse_id'],
                'adjustment_type' => $validated['adjustment_type'],
                'quantity' => $quantity,
                'reference' => $reference,
                'reason' => $validated['reason'],
                'notes' => $validated['notes'] ?? null,
                'adjustment_date' => $validated['adjustment_date'],
            ]);

            // Catat juga ke Stock History
            StockMovement::create([
                'product_id' => $validated['product_id'],
                'warehouse_id' => $validated['warehouse_id'],
                'type' => $validated['adjustment_type'],
                'quantity' => $quantity,
                'reference' => $reference,
                'notes' => 'Stock Adjustment - '
                    . $validated['reason']
                    . (!empty($validated['notes'])
                        ? ' | ' . $validated['notes']
                        : ''),
                'movement_date' => $validated['adjustment_date'],
            ]);

            return $adjustment;
        });

        return response()->json([
            'success' => true,
            'message' => 'Stock adjustment berhasil disimpan.',
            'data' => $adjustment,
        ], 201);
    }
}

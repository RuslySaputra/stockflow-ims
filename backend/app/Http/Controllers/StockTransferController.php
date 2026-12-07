<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Warehouse;
use App\Models\InventoryStock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StockTransferController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'source_warehouse_id' => 'required|exists:warehouses,id',
            'destination_warehouse_id' => 'required|exists:warehouses,id|different:source_warehouse_id',
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
            'notes' => 'nullable|string',
            'movement_date' => 'required|date',
        ]);

        try {
            $result = DB::transaction(function () use ($validated) {

                // Lock produk agar transaksi untuk produk yang sama
                // tidak berjalan bersamaan.
                $product = Product::where('id', $validated['product_id'])
                    ->lockForUpdate()
                    ->firstOrFail();

                // Lock kedua gudang berdasarkan urutan ID.
                $warehouses = Warehouse::whereIn('id', [
                    $validated['source_warehouse_id'],
                    $validated['destination_warehouse_id'],
                ])
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get();

                if ($warehouses->count() !== 2) {
                    throw new \Exception('Gudang tidak ditemukan.');
                }

                // Ambil stok gudang asal.
                $sourceStock = InventoryStock::where('product_id', $product->id)
                    ->where('warehouse_id', $validated['source_warehouse_id'])
                    ->lockForUpdate()
                    ->first();

                if (!$sourceStock) {
                    throw new \Exception('Stok produk di gudang asal tidak ditemukan.');
                }

                // Validasi ketersediaan stok.
                if ($sourceStock->quantity < $validated['quantity']) {
                    throw new \Exception(
                        'Stok gudang asal tidak mencukupi. Stok tersedia: '
                        . $sourceStock->quantity
                    );
                }

                // Ambil atau buat stok gudang tujuan.
                $destinationStock = InventoryStock::where('product_id', $product->id)
                    ->where('warehouse_id', $validated['destination_warehouse_id'])
                    ->lockForUpdate()
                    ->first();

                if (!$destinationStock) {
                    $destinationStock = InventoryStock::create([
                        'product_id' => $product->id,
                        'warehouse_id' => $validated['destination_warehouse_id'],
                        'quantity' => 0,
                    ]);
                }

                // Kurangi stok gudang asal.
                $sourceStock->decrement(
                    'quantity',
                    $validated['quantity']
                );

                // Tambahkan stok gudang tujuan.
                $destinationStock->increment(
                    'quantity',
                    $validated['quantity']
                );

                // Satu reference untuk kedua transaksi.
                $reference = 'TRF-'
                    . now()->format('YmdHis')
                    . '-'
                    . strtoupper(Str::random(5));

                // Catat Stock Out dari gudang asal.
                $stockOut = StockMovement::create([
                    'product_id' => $product->id,
                    'warehouse_id' => $validated['source_warehouse_id'],
                    'type' => 'out',
                    'quantity' => $validated['quantity'],
                    'reference' => $reference,
                    'notes' => 'Transfer ke gudang ID '
                        . $validated['destination_warehouse_id']
                        . '. '
                        . ($validated['notes'] ?? ''),
                    'movement_date' => $validated['movement_date'],
                ]);

                // Catat Stock In ke gudang tujuan.
                $stockIn = StockMovement::create([
                    'product_id' => $product->id,
                    'warehouse_id' => $validated['destination_warehouse_id'],
                    'type' => 'in',
                    'quantity' => $validated['quantity'],
                    'reference' => $reference,
                    'notes' => 'Transfer dari gudang ID '
                        . $validated['source_warehouse_id']
                        . '. '
                        . ($validated['notes'] ?? ''),
                    'movement_date' => $validated['movement_date'],
                ]);

                return [
                    'reference' => $reference,
                    'stock_out' => $stockOut,
                    'stock_in' => $stockIn,
                ];
            });

            return response()->json([
                'success' => true,
                'message' => 'Stock transfer berhasil dilakukan.',
                'data' => $result,
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
    public function availableStock(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'warehouse_id' => 'required|exists:warehouses,id',
        ]);

        $stock = InventoryStock::where(
            'product_id',
            $validated['product_id']
        )
            ->where(
                'warehouse_id',
                $validated['warehouse_id']
            )
            ->value('quantity');

        return response()->json([
            'success' => true,
            'data' => [
                'quantity' => (float) ($stock ?? 0),
            ],
        ]);
    }
}

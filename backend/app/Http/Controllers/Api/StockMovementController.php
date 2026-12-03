<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InventoryStock;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class StockMovementController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'warehouse_id' => ['required', 'integer', 'exists:warehouses,id'],
            'type' => ['required', 'in:in,out'],
            'quantity' => ['required', 'integer', 'min:1'],
            'reference' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
            'movement_date' => ['nullable', 'date'],
        ]);

        $movement = DB::transaction(function () use ($validated) {
            // Kunci data produk dan gudang selama transaksi berlangsung.
            Product::whereKey($validated['product_id'])
                ->lockForUpdate()
                ->firstOrFail();

            Warehouse::whereKey($validated['warehouse_id'])
                ->lockForUpdate()
                ->firstOrFail();

            // Ambil stok produk pada gudang yang dipilih.
            $stock = InventoryStock::where('product_id', $validated['product_id'])
                ->where('warehouse_id', $validated['warehouse_id'])
                ->lockForUpdate()
                ->first();

            if ($validated['type'] === 'in') {
                // Jika belum ada catatan stok, buat dengan nilai awal 0.
                if (!$stock) {
                    $stock = InventoryStock::create([
                        'product_id' => $validated['product_id'],
                        'warehouse_id' => $validated['warehouse_id'],
                        'quantity' => 0,
                    ]);
                }

                $stock->increment('quantity', $validated['quantity']);
            } else {
                // Stock Out tidak boleh melebihi stok yang tersedia.
                if (!$stock || $stock->quantity < $validated['quantity']) {
                    throw ValidationException::withMessages([
                        'quantity' => [
                            'Stok tidak mencukupi. Stok tersedia: '
                            . ($stock ? $stock->quantity : 0),
                        ],
                    ]);
                }

                $stock->decrement('quantity', $validated['quantity']);
            }

            // Buat nomor referensi otomatis jika tidak diisi.
            $reference = $validated['reference']
                ?? 'TRX-' . strtoupper($validated['type'])
                . '-' . now()->format('YmdHis')
                . '-' . Str::upper(Str::random(4));

            // Simpan riwayat transaksi.
            return StockMovement::create([
                'product_id' => $validated['product_id'],
                'warehouse_id' => $validated['warehouse_id'],
                'type' => $validated['type'],
                'quantity' => $validated['quantity'],
                'reference' => $reference,
                'notes' => $validated['notes'] ?? null,
                'movement_date' => $validated['movement_date'] ?? now(),
            ]);
        });

        $movement->load([
            'product:id,sku,name',
            'warehouse:id,code,name',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Transaksi stok berhasil disimpan.',
            'data' => $movement,
        ], 201);
    }
}
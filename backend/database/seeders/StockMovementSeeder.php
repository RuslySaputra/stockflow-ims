<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Warehouse;
use App\Models\StockMovement;
use Illuminate\Database\Seeder;

class StockMovementSeeder extends Seeder
{
    public function run(): void
    {
        $movements = [
            [
                'sku' => 'PRD-001',
                'warehouse' => 'WH-001',
                'type' => 'in',
                'quantity' => 5,
                'reference' => 'TRX-IN-001',
                'notes' => 'Penambahan stok laptop',
                'days_ago' => 1,
            ],
            [
                'sku' => 'PRD-002',
                'warehouse' => 'WH-002',
                'type' => 'out',
                'quantity' => 2,
                'reference' => 'TRX-OUT-001',
                'notes' => 'Pengeluaran mouse',
                'days_ago' => 2,
            ],
            [
                'sku' => 'PRD-004',
                'warehouse' => 'WH-001',
                'type' => 'in',
                'quantity' => 3,
                'reference' => 'TRX-IN-002',
                'notes' => 'Penambahan stok monitor',
                'days_ago' => 3,
            ],
            [
                'sku' => 'PRD-003',
                'warehouse' => 'WH-002',
                'type' => 'out',
                'quantity' => 1,
                'reference' => 'TRX-OUT-002',
                'notes' => 'Pengeluaran keyboard',
                'days_ago' => 4,
            ],
        ];

        foreach ($movements as $movement) {
            $product = Product::where('sku', $movement['sku'])->firstOrFail();

            $warehouse = Warehouse::where('code', $movement['warehouse'])->firstOrFail();

            StockMovement::updateOrCreate(
                ['reference' => $movement['reference']],
                [
                    'product_id' => $product->id,
                    'warehouse_id' => $warehouse->id,
                    'type' => $movement['type'],
                    'quantity' => $movement['quantity'],
                    'notes' => $movement['notes'],
                    'movement_date' => now()->subDays($movement['days_ago']),
                ]
            );
        }
    }
}
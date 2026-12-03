<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {

            // 1. KATEGORI
            $categories = [
                'Elektronik',
                'Aksesoris Komputer',
                'Peralatan Kantor',
            ];

            foreach ($categories as $name) {
                DB::table('categories')->updateOrInsert(
                    ['name' => $name],
                    [
                        'description' => 'Kategori ' . $name,
                        'updated_at' => now(),
                        'created_at' => now(),
                    ]
                );
            }

            // 2. SATUAN
            $units = [
                ['name' => 'Pieces', 'symbol' => 'PCS'],
                ['name' => 'Box', 'symbol' => 'BOX'],
                ['name' => 'Unit', 'symbol' => 'UNIT'],
            ];

            foreach ($units as $unit) {
                DB::table('units')->updateOrInsert(
                    ['name' => $unit['name']],
                    [
                        'symbol' => $unit['symbol'],
                        'updated_at' => now(),
                        'created_at' => now(),
                    ]
                );
            }

            // 3. GUDANG
            $warehouses = [
                [
                    'code' => 'WH-001',
                    'name' => 'Gudang Utama',
                    'address' => 'Gresik',
                ],
                [
                    'code' => 'WH-002',
                    'name' => 'Gudang Cabang',
                    'address' => 'Surabaya',
                ],
            ];

            foreach ($warehouses as $warehouse) {
                DB::table('warehouses')->updateOrInsert(
                    ['code' => $warehouse['code']],
                    [
                        'name' => $warehouse['name'],
                        'address' => $warehouse['address'],
                        'updated_at' => now(),
                        'created_at' => now(),
                    ]
                );
            }

            // Ambil ID kategori, satuan, dan gudang
            $category = fn ($name) => DB::table('categories')
                ->where('name', $name)->value('id');

            $unit = fn ($name) => DB::table('units')
                ->where('name', $name)->value('id');

            $warehouse = fn ($code) => DB::table('warehouses')
                ->where('code', $code)->value('id');

            // 4. PRODUK
            $products = [
                [
                    'sku' => 'PRD-001',
                    'name' => 'Laptop Lenovo ThinkPad',
                    'category_id' => $category('Elektronik'),
                    'unit_id' => $unit('Unit'),
                    'cost_price' => 8000000,
                    'selling_price' => 9500000,
                    'min_stock' => 5,
                ],
                [
                    'sku' => 'PRD-002',
                    'name' => 'Mouse Wireless Logitech',
                    'category_id' => $category('Aksesoris Komputer'),
                    'unit_id' => $unit('Pieces'),
                    'cost_price' => 75000,
                    'selling_price' => 120000,
                    'min_stock' => 10,
                ],
                [
                    'sku' => 'PRD-003',
                    'name' => 'Keyboard Mechanical',
                    'category_id' => $category('Aksesoris Komputer'),
                    'unit_id' => $unit('Pieces'),
                    'cost_price' => 150000,
                    'selling_price' => 250000,
                    'min_stock' => 5,
                ],
                [
                    'sku' => 'PRD-004',
                    'name' => 'Monitor LED 24 Inch',
                    'category_id' => $category('Elektronik'),
                    'unit_id' => $unit('Unit'),
                    'cost_price' => 1500000,
                    'selling_price' => 1900000,
                    'min_stock' => 5,
                ],
                [
                    'sku' => 'PRD-005',
                    'name' => 'Kertas A4',
                    'category_id' => $category('Peralatan Kantor'),
                    'unit_id' => $unit('Box'),
                    'cost_price' => 45000,
                    'selling_price' => 60000,
                    'min_stock' => 20,
                ],
            ];

            foreach ($products as $product) {
                DB::table('products')->updateOrInsert(
                    ['sku' => $product['sku']],
                    array_merge($product, [
                        'is_active' => true,
                        'updated_at' => now(),
                        'created_at' => now(),
                    ])
                );
            }

            // 5. STOK PER GUDANG
            $stocks = [
                ['sku' => 'PRD-001', 'warehouse' => 'WH-001', 'quantity' => 8],
                ['sku' => 'PRD-001', 'warehouse' => 'WH-002', 'quantity' => 2],

                ['sku' => 'PRD-002', 'warehouse' => 'WH-001', 'quantity' => 3],
                ['sku' => 'PRD-002', 'warehouse' => 'WH-002', 'quantity' => 1],

                ['sku' => 'PRD-003', 'warehouse' => 'WH-001', 'quantity' => 12],
                ['sku' => 'PRD-003', 'warehouse' => 'WH-002', 'quantity' => 3],

                ['sku' => 'PRD-004', 'warehouse' => 'WH-001', 'quantity' => 2],
                ['sku' => 'PRD-004', 'warehouse' => 'WH-002', 'quantity' => 1],

                ['sku' => 'PRD-005', 'warehouse' => 'WH-001', 'quantity' => 0],
                ['sku' => 'PRD-005', 'warehouse' => 'WH-002', 'quantity' => 0],
            ];

            foreach ($stocks as $stock) {
                $productId = DB::table('products')
                    ->where('sku', $stock['sku'])
                    ->value('id');

                $warehouseId = $warehouse($stock['warehouse']);

                DB::table('inventory_stocks')->updateOrInsert(
                    [
                        'product_id' => $productId,
                        'warehouse_id' => $warehouseId,
                    ],
                    [
                        'quantity' => $stock['quantity'],
                        'updated_at' => now(),
                        'created_at' => now(),
                    ]
                );
            }
        });
    }
}
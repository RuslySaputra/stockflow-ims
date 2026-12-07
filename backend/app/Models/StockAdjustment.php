<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockAdjustment extends Model
{
    protected $fillable = [
        'product_id',
        'warehouse_id',
        'adjustment_type',
        'quantity',
        'reference',
        'reason',
        'notes',
        'adjustment_date',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'adjustment_date' => 'datetime',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }
}

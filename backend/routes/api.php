<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\StockMovementController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\WarehouseController;
use App\Http\Controllers\Api\StockHistoryController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\UnitController;
use App\Http\Controllers\StockTransferController;
use App\Http\Controllers\StockAdjustmentController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
Route::get('/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'StockFlow API is running',
        'app' => 'StockFlow IMS'
    ]);
});
Route::get('/dashboard', [DashboardController::class, 'index']);
Route::post('/stock-movements', [StockMovementController::class, 'store']);
Route::get('/products', [ProductController::class, 'index']);
Route::get('/warehouses', [WarehouseController::class, 'index']);
Route::get('/stock-movements', [StockHistoryController::class, 'index']);

// Product Management
Route::post('/products', [ProductController::class, 'store']);
Route::put('/products/{product}', [ProductController::class, 'update']);
Route::delete('/products/{product}', [ProductController::class, 'destroy']);

// Categories & Units
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/units', [UnitController::class, 'index']);

Route::post('/stock-transfers', [StockTransferController::class, 'store']);

Route::post('/stock-movements', [StockMovementController::class, 'store']);

Route::post('/stock-transfers', [StockTransferController::class, 'store']);

Route::get('/stock-transfers/available-stock', [
    StockTransferController::class,
    'availableStock'
]);

Route::get('/stock-transfers/history', [
    StockHistoryController::class,
    'transfers'
]);

Route::post('/stock-adjustments', [
    StockAdjustmentController::class,
    'store'
]);
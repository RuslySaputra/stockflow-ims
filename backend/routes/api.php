<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\StockMovementController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\WarehouseController;
use App\Http\Controllers\Api\StockHistoryController;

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
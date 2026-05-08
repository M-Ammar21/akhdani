<?php

namespace App\Http\Controllers;

use App\Models\ExcelImport;
use Illuminate\Http\JsonResponse;

class ExcelImportStatusController extends Controller
{
    public function __invoke(ExcelImport $excelImport): JsonResponse
    {
        return response()->json([
            'id' => $excelImport->id,
            'type' => $excelImport->type,
            'filename' => $excelImport->filename,
            'status' => $excelImport->status,
            'message' => $excelImport->message,
        ]);
    }
}

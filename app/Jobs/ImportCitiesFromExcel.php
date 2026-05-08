<?php

namespace App\Jobs;

use App\Imports\CitiesImport;
use App\Models\ExcelImport;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Maatwebsite\Excel\Facades\Excel;
use Throwable;

class ImportCitiesFromExcel implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $path,
        public int $importId,
    ) {}

    public function handle(): void
    {
        ExcelImport::find($this->importId)?->markProcessing();

        Excel::queueImport(new CitiesImport($this->importId), $this->path)
            ->chain([
                new MarkExcelImportCompleted($this->importId),
                new DeleteImportedExcelFile($this->path),
            ]);

        Log::info('Import master kota dikirim ke queue.', ['path' => $this->path, 'import_id' => $this->importId]);
    }

    public function failed(Throwable $exception): void
    {
        ExcelImport::find($this->importId)?->markFailed('Import master kota gagal: '.$exception->getMessage());

        Log::error('Import master kota gagal.', [
            'path' => $this->path,
            'import_id' => $this->importId,
            'message' => $exception->getMessage(),
        ]);
    }
}

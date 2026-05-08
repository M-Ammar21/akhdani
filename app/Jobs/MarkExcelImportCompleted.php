<?php

namespace App\Jobs;

use App\Models\ExcelImport;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class MarkExcelImportCompleted implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $importId,
    ) {}

    public function handle(): void
    {
        ExcelImport::find($this->importId)?->markCompleted();
    }
}

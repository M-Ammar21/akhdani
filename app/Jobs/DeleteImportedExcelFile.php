<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;

class DeleteImportedExcelFile implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $path,
    ) {}

    public function handle(): void
    {
        Storage::delete($this->path);
    }
}

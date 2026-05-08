<?php

namespace App\Imports;

use App\Models\City;
use App\Models\ExcelImport;
use Illuminate\Contracts\Queue\ShouldQueue;
use Maatwebsite\Excel\Concerns\OnEachRow;
use Maatwebsite\Excel\Concerns\SkipsFailures;
use Maatwebsite\Excel\Concerns\SkipsOnFailure;
use Maatwebsite\Excel\Concerns\WithChunkReading;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithValidation;
use Maatwebsite\Excel\Events\ImportFailed;
use Maatwebsite\Excel\Row;

class CitiesImport implements OnEachRow, ShouldQueue, SkipsOnFailure, WithChunkReading, WithEvents, WithHeadingRow, WithValidation
{
    use SkipsFailures;

    public function __construct(
        private readonly int $importId,
    ) {}

    public function registerEvents(): array
    {
        return [
            ImportFailed::class => function (ImportFailed $event): void {
                ExcelImport::find($this->importId)?->markFailed('Import master kota gagal: '.$event->getException()->getMessage());
            },
        ];
    }

    public function onRow(Row $row): void
    {
        $data = $row->toArray();

        City::updateOrCreate(
            [
                'name' => trim((string) $data['name']),
                'province' => trim((string) $data['province']),
                'is_foreign' => $this->boolean($data['is_foreign'] ?? false),
            ],
            [
                'latitude' => (float) $data['latitude'],
                'longitude' => (float) $data['longitude'],
                'island' => trim((string) $data['island']),
                'is_active' => $this->boolean($data['is_active'] ?? true),
            ],
        );
    }

    public function rules(): array
    {
        return [
            '*.name' => ['required', 'string', 'max:255'],
            '*.latitude' => ['required', 'numeric'],
            '*.longitude' => ['required', 'numeric'],
            '*.province' => ['required', 'string', 'max:255'],
            '*.island' => ['required', 'string', 'max:255'],
            '*.is_foreign' => ['nullable'],
            '*.is_active' => ['nullable'],
        ];
    }

    public function chunkSize(): int
    {
        return 500;
    }

    private function boolean(mixed $value): bool
    {
        return in_array(strtolower(trim((string) $value)), ['1', 'true', 'ya', 'yes', 'aktif'], true);
    }
}

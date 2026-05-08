<?php

namespace App\Imports;

use App\Models\ExcelImport;
use App\Models\User;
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

class UsersImport implements OnEachRow, ShouldQueue, SkipsOnFailure, WithChunkReading, WithEvents, WithHeadingRow, WithValidation
{
    use SkipsFailures;

    public function __construct(
        private readonly int $importId,
    ) {}

    public function registerEvents(): array
    {
        return [
            ImportFailed::class => function (ImportFailed $event): void {
                ExcelImport::find($this->importId)?->markFailed('Import user gagal: '.$event->getException()->getMessage());
            },
        ];
    }

    public function onRow(Row $row): void
    {
        $data = $row->toArray();
        $username = trim((string) $data['username']);
        $existingUser = User::where('username', $username)->first();

        $payload = [
            'name' => trim((string) $data['name']),
            'email' => trim((string) $data['email']),
            'is_active' => $this->boolean($data['is_active'] ?? true),
        ];
        $role = trim((string) ($data['role'] ?? User::ROLE_EMPLOYEE));

        if (filled($data['password'] ?? null) || ! $existingUser) {
            $payload['password'] = filled($data['password'] ?? null)
                ? (string) $data['password']
                : 'password';
        }

        User::updateOrCreate(['username' => $username], $payload)->syncRoles([$role]);
    }

    public function rules(): array
    {
        return [
            '*.name' => ['required', 'string', 'max:255'],
            '*.username' => ['required', 'string', 'max:255', 'alpha_dash:ascii'],
            '*.email' => ['required', 'email', 'max:255'],
            '*.password' => ['nullable', 'string'],
            '*.role' => ['required', 'in:'.implode(',', User::ROLES)],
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

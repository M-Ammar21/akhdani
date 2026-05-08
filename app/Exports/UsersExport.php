<?php

namespace App\Exports;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class UsersExport implements FromQuery, WithHeadings, WithMapping
{
    public function query(): Builder
    {
        return User::query()->with('roles')->orderBy('name');
    }

    public function headings(): array
    {
        return ['name', 'username', 'email', 'password', 'role', 'is_active'];
    }

    public function map($user): array
    {
        return [
            $user->name,
            $user->username,
            $user->email,
            '',
            $user->primary_role,
            $user->is_active ? '1' : '0',
        ];
    }
}

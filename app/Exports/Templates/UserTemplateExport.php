<?php

namespace App\Exports\Templates;

use App\Models\User;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;

class UserTemplateExport implements FromArray, WithHeadings
{
    public function headings(): array
    {
        return ['name', 'username', 'email', 'password', 'role', 'is_active'];
    }

    public function array(): array
    {
        return [
            ['Pegawai Demo', 'pegawai_demo', 'pegawai.demo@example.com', 'password', User::ROLE_EMPLOYEE, '1'],
        ];
    }
}

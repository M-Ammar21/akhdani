<?php

namespace App\Exports\Templates;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;

class CityTemplateExport implements FromArray, WithHeadings
{
    public function headings(): array
    {
        return ['name', 'latitude', 'longitude', 'province', 'island', 'is_foreign', 'is_active'];
    }

    public function array(): array
    {
        return [
            ['Kota Bandung', '-6.917500', '107.619100', 'Jawa Barat', 'Jawa', '0', '1'],
        ];
    }
}

<?php

namespace App\Exports;

use App\Models\City;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class CitiesExport implements FromQuery, WithHeadings, WithMapping
{
    public function query(): Builder
    {
        return City::query()->orderBy('island')->orderBy('province')->orderBy('name');
    }

    public function headings(): array
    {
        return ['name', 'latitude', 'longitude', 'province', 'island', 'is_foreign', 'is_active'];
    }

    public function map($city): array
    {
        return [
            $city->name,
            (string) $city->latitude,
            (string) $city->longitude,
            $city->province,
            $city->island,
            $city->is_foreign ? '1' : '0',
            $city->is_active ? '1' : '0',
        ];
    }
}

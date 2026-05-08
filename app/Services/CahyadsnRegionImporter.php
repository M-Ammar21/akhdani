<?php

namespace App\Services;

use App\Models\City;
use SplFileObject;

class CahyadsnRegionImporter
{
    /**
     * @return array{created: int, updated: int, skipped: int}
     */
    public function import(string $path): array
    {
        $file = new SplFileObject($path);
        $provinceNames = [];
        $created = 0;
        $updated = 0;
        $skipped = 0;

        while (! $file->eof()) {
            $line = trim($file->fgets());

            if (! preg_match($this->rowPattern(), $line, $matches)) {
                continue;
            }

            $code = $matches['code'];
            $name = $this->cleanSqlString($matches['name']);
            $latitude = $matches['lat'];
            $longitude = $matches['lng'];

            if (! str_contains($code, '.')) {
                $provinceNames[$code] = $name;

                continue;
            }

            if (! preg_match('/^\d{2}\.\d{2}$/', $code) || $latitude === 'NULL' || $longitude === 'NULL') {
                $skipped++;

                continue;
            }

            $provinceCode = substr($code, 0, 2);
            $province = $provinceNames[$provinceCode] ?? $this->provinceName($provinceCode);
            $island = $this->islandName($provinceCode);

            $city = City::updateOrCreate(
                [
                    'name' => $name,
                    'province' => $province,
                    'is_foreign' => false,
                ],
                [
                    'latitude' => round((float) $latitude, 6),
                    'longitude' => round((float) $longitude, 6),
                    'island' => $island,
                    'is_active' => true,
                ],
            );

            $city->wasRecentlyCreated ? $created++ : $updated++;
        }

        return compact('created', 'updated', 'skipped');
    }

    private function rowPattern(): string
    {
        return "/^\\('(?<code>[^']+)','(?<name>(?:\\\\'|[^'])*)','(?<capital>(?:\\\\'|[^'])*)',\\s*(?<lat>NULL|-?\\d+(?:\\.\\d+)?),\\s*(?<lng>NULL|-?\\d+(?:\\.\\d+)?),/u";
    }

    private function cleanSqlString(string $value): string
    {
        return str_replace("\\'", "'", $value);
    }

    private function provinceName(string $code): string
    {
        return [
            '11' => 'Aceh',
            '12' => 'Sumatera Utara',
            '13' => 'Sumatera Barat',
            '14' => 'Riau',
            '15' => 'Jambi',
            '16' => 'Sumatera Selatan',
            '17' => 'Bengkulu',
            '18' => 'Lampung',
            '19' => 'Kepulauan Bangka Belitung',
            '21' => 'Kepulauan Riau',
            '31' => 'DKI Jakarta',
            '32' => 'Jawa Barat',
            '33' => 'Jawa Tengah',
            '34' => 'DI Yogyakarta',
            '35' => 'Jawa Timur',
            '36' => 'Banten',
            '51' => 'Bali',
            '52' => 'Nusa Tenggara Barat',
            '53' => 'Nusa Tenggara Timur',
            '61' => 'Kalimantan Barat',
            '62' => 'Kalimantan Tengah',
            '63' => 'Kalimantan Selatan',
            '64' => 'Kalimantan Timur',
            '65' => 'Kalimantan Utara',
            '71' => 'Sulawesi Utara',
            '72' => 'Sulawesi Tengah',
            '73' => 'Sulawesi Selatan',
            '74' => 'Sulawesi Tenggara',
            '75' => 'Gorontalo',
            '76' => 'Sulawesi Barat',
            '81' => 'Maluku',
            '82' => 'Maluku Utara',
            '91' => 'Papua',
            '92' => 'Papua Barat',
            '93' => 'Papua Selatan',
            '94' => 'Papua Tengah',
            '95' => 'Papua Pegunungan',
            '96' => 'Papua Barat Daya',
        ][$code] ?? 'Indonesia';
    }

    private function islandName(string $provinceCode): string
    {
        return match ($provinceCode) {
            '11', '12', '13', '14', '15', '16', '17', '18', '19', '21' => 'Sumatera',
            '31', '32', '33', '34', '35', '36' => 'Jawa',
            '51' => 'Bali',
            '52', '53' => 'Nusa Tenggara',
            '61', '62', '63', '64', '65' => 'Kalimantan',
            '71', '72', '73', '74', '75', '76' => 'Sulawesi',
            '81', '82' => 'Maluku',
            '91', '92', '93', '94', '95', '96' => 'Papua',
            default => 'Indonesia',
        };
    }
}

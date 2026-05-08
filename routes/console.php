<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use App\Services\CahyadsnRegionImporter;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('wilayah:import-cahyadsn {path=storage/app/wilayah_level_1_2.sql}', function (string $path, CahyadsnRegionImporter $importer) {
    $fullPath = base_path($path);

    if (! is_file($fullPath)) {
        $this->error("File tidak ditemukan: {$path}");
        $this->line('Unduh dari https://github.com/cahyadsn/wilayah/blob/master/db/wilayah_level_1_2.sql lalu simpan ke path tersebut.');

        return self::FAILURE;
    }

    $result = $importer->import($fullPath);

    $this->info("Import selesai. Created: {$result['created']}, updated: {$result['updated']}, skipped: {$result['skipped']}.");

    return self::SUCCESS;
})->purpose('Import kabupaten/kota dari dataset cahyadsn/wilayah ke master cities');

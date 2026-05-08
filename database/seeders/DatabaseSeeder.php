<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\User;
use App\Services\CahyadsnRegionImporter;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(CahyadsnRegionImporter $regionImporter): void
    {
        collect([
            ['Sari SDM', 'sdm', 'sdm@example.com', User::ROLE_SDM],
            ['Pegawai Demo', 'pegawai', 'pegawai@example.com', User::ROLE_EMPLOYEE],
        ])->each(function (array $user): void {
            User::updateOrCreate(
                ['username' => $user[1]],
                [
                    'name' => $user[0],
                    'email' => $user[2],
                    'password' => Hash::make('password'),
                    'is_active' => true,
                ],
            )->syncRoles([$user[3]]);
        });

        collect([
            ['Kota Bandung', -6.917500, 107.619100, 'Jawa Barat', 'Jawa', false],
            ['Kota Jakarta Pusat', -6.180500, 106.828400, 'DKI Jakarta', 'Jawa', false],
            ['Kota Surabaya', -7.257500, 112.752100, 'Jawa Timur', 'Jawa', false],
            ['Kota Yogyakarta', -7.795600, 110.369500, 'DI Yogyakarta', 'Jawa', false],
            ['Kota Semarang', -6.966700, 110.416700, 'Jawa Tengah', 'Jawa', false],
            ['Kota Makassar', -5.147700, 119.432700, 'Sulawesi Selatan', 'Sulawesi', false],
            ['Kota Denpasar', -8.670500, 115.212600, 'Bali', 'Bali', false],
            ['Singapore', 1.352100, 103.819800, 'Luar Negeri', 'Luar Negeri', true],
        ])->each(fn (array $city) => City::updateOrCreate(
            [
                'name' => $city[0],
                'province' => $city[3],
                'is_foreign' => $city[5],
            ],
            [
                'latitude' => $city[1],
                'longitude' => $city[2],
                'island' => $city[4],
                'is_active' => true,
            ],
        ));

        $cahyadsnDataset = storage_path('app/wilayah_level_1_2.sql');

        if (is_file($cahyadsnDataset)) {
            $regionImporter->import($cahyadsnDataset);
        }
    }
}

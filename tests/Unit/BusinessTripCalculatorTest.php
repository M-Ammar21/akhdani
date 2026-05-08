<?php

namespace Tests\Unit;

use App\Models\City;
use App\Services\BusinessTripCalculator;
use Carbon\CarbonImmutable;
use PHPUnit\Framework\TestCase;

class BusinessTripCalculatorTest extends TestCase
{
    public function test_it_calculates_duration_distance_and_domestic_allowance(): void
    {
        $origin = new City([
            'name' => 'Kota Bandung',
            'latitude' => -6.917500,
            'longitude' => 107.619100,
            'province' => 'Jawa Barat',
            'island' => 'Jawa',
            'is_foreign' => false,
        ]);

        $destination = new City([
            'name' => 'Kota Surabaya',
            'latitude' => -7.257500,
            'longitude' => 112.752100,
            'province' => 'Jawa Timur',
            'island' => 'Jawa',
            'is_foreign' => false,
        ]);

        $result = (new BusinessTripCalculator())->calculate(
            CarbonImmutable::parse('2026-05-01'),
            CarbonImmutable::parse('2026-05-03'),
            $origin,
            $destination,
        );

        $this->assertSame(3, $result['duration_days']);
        $this->assertEqualsWithDelta(567.8, $result['distance_km'], 5);
        $this->assertSame('IDR', $result['allowance_currency']);
        $this->assertEquals(250000, $result['allowance_per_day']);
        $this->assertEquals(750000, $result['total_allowance']);
    }

    public function test_foreign_destination_uses_usd_allowance_first(): void
    {
        $origin = new City([
            'latitude' => -6.180500,
            'longitude' => 106.828400,
            'province' => 'DKI Jakarta',
            'island' => 'Jawa',
            'is_foreign' => false,
        ]);

        $destination = new City([
            'latitude' => 1.352100,
            'longitude' => 103.819800,
            'province' => 'Luar Negeri',
            'island' => 'Luar Negeri',
            'is_foreign' => true,
        ]);

        $result = (new BusinessTripCalculator())->calculate(
            CarbonImmutable::parse('2026-05-14'),
            CarbonImmutable::parse('2026-05-17'),
            $origin,
            $destination,
        );

        $this->assertSame('USD', $result['allowance_currency']);
        $this->assertEquals(50, $result['allowance_per_day']);
        $this->assertEquals(200, $result['total_allowance']);
    }
}

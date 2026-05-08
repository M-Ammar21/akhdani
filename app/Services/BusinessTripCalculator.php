<?php

namespace App\Services;

use App\Models\City;
use Carbon\CarbonInterface;

class BusinessTripCalculator
{
    public function calculate(CarbonInterface $departureDate, CarbonInterface $returnDate, City $origin, City $destination): array
    {
        $durationDays = (int) $departureDate->diffInDays($returnDate) + 1;
        $distanceKm = $this->distanceInKilometers($origin, $destination);
        [$currency, $allowancePerDay] = $this->allowancePerDay($origin, $destination, $distanceKm);

        return [
            'duration_days' => $durationDays,
            'distance_km' => $distanceKm,
            'allowance_currency' => $currency,
            'allowance_per_day' => $allowancePerDay,
            'total_allowance' => $allowancePerDay * $durationDays,
        ];
    }

    public function distanceInKilometers(City $origin, City $destination): float
    {
        $earthRadius = 6371;

        $latFrom = deg2rad((float) $origin->latitude);
        $lonFrom = deg2rad((float) $origin->longitude);
        $latTo = deg2rad((float) $destination->latitude);
        $lonTo = deg2rad((float) $destination->longitude);

        $latDelta = $latTo - $latFrom;
        $lonDelta = $lonTo - $lonFrom;

        $angle = 2 * asin(sqrt(
            (sin($latDelta / 2) ** 2) +
            cos($latFrom) * cos($latTo) * (sin($lonDelta / 2) ** 2)
        ));

        return round($earthRadius * $angle, 2);
    }

    /**
     * @return array{0: string, 1: float}
     */
    private function allowancePerDay(City $origin, City $destination, float $distanceKm): array
    {
        if ($destination->is_foreign) {
            return ['USD', 50];
        }

        if ($distanceKm <= 60) {
            return ['IDR', 0];
        }

        if ($origin->province === $destination->province) {
            return ['IDR', 200000];
        }

        if ($origin->island === $destination->island) {
            return ['IDR', 250000];
        }

        return ['IDR', 300000];
    }
}

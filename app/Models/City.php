<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'latitude', 'longitude', 'province', 'island', 'is_foreign', 'is_active'])]
class City extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'latitude' => 'decimal:6',
            'longitude' => 'decimal:6',
            'is_foreign' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function originTrips(): HasMany
    {
        return $this->hasMany(BusinessTrip::class, 'origin_city_id');
    }

    public function destinationTrips(): HasMany
    {
        return $this->hasMany(BusinessTrip::class, 'destination_city_id');
    }

    public function isUsed(): bool
    {
        return $this->originTrips()->exists() || $this->destinationTrips()->exists();
    }
}

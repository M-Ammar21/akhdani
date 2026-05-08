<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'purpose',
    'departure_date',
    'return_date',
    'origin_city_id',
    'destination_city_id',
    'duration_days',
    'distance_km',
    'allowance_currency',
    'allowance_per_day',
    'total_allowance',
    'status',
    'approval_note',
    'approved_by',
    'approved_at',
])]
class BusinessTrip extends Model
{
    use HasFactory;

    public const STATUS_DRAFT = 'DRAFT';

    public const STATUS_SUBMITTED = 'DIAJUKAN';

    public const STATUS_APPROVED = 'DISETUJUI';

    public const STATUS_REJECTED = 'DITOLAK';

    public const STATUSES = [
        self::STATUS_DRAFT,
        self::STATUS_SUBMITTED,
        self::STATUS_APPROVED,
        self::STATUS_REJECTED,
    ];

    protected function casts(): array
    {
        return [
            'departure_date' => 'date',
            'return_date' => 'date',
            'duration_days' => 'integer',
            'distance_km' => 'decimal:2',
            'allowance_per_day' => 'decimal:2',
            'total_allowance' => 'decimal:2',
            'approved_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function originCity(): BelongsTo
    {
        return $this->belongsTo(City::class, 'origin_city_id');
    }

    public function destinationCity(): BelongsTo
    {
        return $this->belongsTo(City::class, 'destination_city_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function isEditableByEmployee(): bool
    {
        return $this->status === self::STATUS_DRAFT;
    }

    public function isProcessableBySdm(): bool
    {
        return $this->status === self::STATUS_SUBMITTED;
    }

    public function isCancelableByEmployee(): bool
    {
        return $this->status === self::STATUS_SUBMITTED;
    }
}

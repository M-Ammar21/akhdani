<?php

namespace App\Http\Requests\Employee;

use App\Models\BusinessTrip;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBusinessTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        $trip = $this->route('business_trip');

        return $trip?->isEditableByEmployee() ?? false;
    }

    public function rules(): array
    {
        return [
            'purpose' => ['required', 'string', 'max:2000'],
            'departure_date' => ['required', 'date'],
            'return_date' => ['required', 'date', 'after_or_equal:departure_date'],
            'origin_city_id' => ['required', Rule::exists('cities', 'id')->where('is_active', true)],
            'destination_city_id' => ['required', 'different:origin_city_id', Rule::exists('cities', 'id')->where('is_active', true)],
            'status' => ['required', Rule::in([BusinessTrip::STATUS_DRAFT, BusinessTrip::STATUS_SUBMITTED])],
        ];
    }
}

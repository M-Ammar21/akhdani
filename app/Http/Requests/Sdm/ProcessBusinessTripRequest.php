<?php

namespace App\Http\Requests\Sdm;

use App\Models\BusinessTrip;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProcessBusinessTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        $trip = $this->route('business_trip');

        return $trip?->isProcessableBySdm() ?? false;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in([BusinessTrip::STATUS_APPROVED, BusinessTrip::STATUS_REJECTED])],
            'approval_note' => ['nullable', 'string', 'max:2000', 'required_if:status,'.BusinessTrip::STATUS_REJECTED],
        ];
    }
}

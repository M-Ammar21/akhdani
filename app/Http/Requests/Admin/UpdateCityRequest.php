<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $city = $this->route('city');

        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('cities')->ignore($city)->where(fn ($query) => $query
                ->where('province', $this->input('province'))
                ->where('is_foreign', $this->boolean('is_foreign'))
            )],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'province' => ['required', 'string', 'max:255'],
            'island' => ['required', 'string', 'max:255'],
            'is_foreign' => ['required', 'boolean'],
            'is_active' => ['required', 'boolean'],
        ];
    }
}

<?php

namespace Tests\Feature;

use App\Models\BusinessTrip;
use App\Models\City;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusinessTripWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_employee_can_submit_trip_and_sdm_can_approve_it(): void
    {
        $employee = User::factory()->create();
        $sdm = User::factory()->sdm()->create();
        $origin = $this->city('Kota Bandung', -6.917500, 107.619100, 'Jawa Barat', 'Jawa');
        $destination = $this->city('Kota Surabaya', -7.257500, 112.752100, 'Jawa Timur', 'Jawa');

        $this->actingAs($employee)->post(route('pengajuan.store'), [
            'purpose' => 'Koordinasi implementasi sistem cabang Surabaya',
            'departure_date' => '2026-05-10',
            'return_date' => '2026-05-13',
            'origin_city_id' => $origin->id,
            'destination_city_id' => $destination->id,
            'status' => BusinessTrip::STATUS_SUBMITTED,
        ])->assertRedirect();

        $trip = BusinessTrip::firstOrFail();

        $this->assertSame(BusinessTrip::STATUS_SUBMITTED, $trip->status);
        $this->assertSame(4, $trip->duration_days);
        $this->assertSame('IDR', $trip->allowance_currency);
        $this->assertEquals('1000000.00', $trip->total_allowance);

        $this->actingAs($sdm)->patch(route('approval.process', $trip), [
            'status' => BusinessTrip::STATUS_APPROVED,
            'approval_note' => 'Disetujui.',
        ])->assertRedirect();

        $trip->refresh();

        $this->assertSame(BusinessTrip::STATUS_APPROVED, $trip->status);
        $this->assertSame($sdm->id, $trip->approved_by);
        $this->assertNotNull($trip->approved_at);
    }

    public function test_rejecting_trip_requires_approval_note(): void
    {
        $sdm = User::factory()->sdm()->create();
        $trip = BusinessTrip::query()->create([
            'user_id' => User::factory()->create()->id,
            'purpose' => 'Kunjungan vendor',
            'departure_date' => '2026-05-10',
            'return_date' => '2026-05-10',
            'origin_city_id' => $this->city('Kota Bandung', -6.917500, 107.619100, 'Jawa Barat', 'Jawa')->id,
            'destination_city_id' => $this->city('Kota Jakarta Pusat', -6.180500, 106.828400, 'DKI Jakarta', 'Jawa')->id,
            'duration_days' => 1,
            'distance_km' => 118.43,
            'allowance_currency' => 'IDR',
            'allowance_per_day' => 250000,
            'total_allowance' => 250000,
            'status' => BusinessTrip::STATUS_SUBMITTED,
        ]);

        $this->actingAs($sdm)->patch(route('approval.process', $trip), [
            'status' => BusinessTrip::STATUS_REJECTED,
        ])->assertSessionHasErrors('approval_note');
    }

    public function test_employee_can_cancel_submitted_trip_back_to_draft(): void
    {
        $employee = User::factory()->create();
        $trip = $this->tripFor($employee, BusinessTrip::STATUS_SUBMITTED);

        $this->actingAs($employee)
            ->patch(route('pengajuan.cancel', $trip))
            ->assertRedirect();

        $trip->refresh();

        $this->assertSame(BusinessTrip::STATUS_DRAFT, $trip->status);
        $this->assertNull($trip->approved_by);
        $this->assertNull($trip->approved_at);
    }

    public function test_employee_cannot_cancel_processed_trip(): void
    {
        $employee = User::factory()->create();
        $trip = $this->tripFor($employee, BusinessTrip::STATUS_APPROVED);

        $this->actingAs($employee)
            ->patch(route('pengajuan.cancel', $trip))
            ->assertForbidden();

        $this->assertSame(BusinessTrip::STATUS_APPROVED, $trip->fresh()->status);
    }

    private function city(string $name, float $latitude, float $longitude, string $province, string $island): City
    {
        return City::create([
            'name' => $name,
            'latitude' => $latitude,
            'longitude' => $longitude,
            'province' => $province,
            'island' => $island,
            'is_foreign' => false,
            'is_active' => true,
        ]);
    }

    private function tripFor(User $employee, string $status): BusinessTrip
    {
        return BusinessTrip::query()->create([
            'user_id' => $employee->id,
            'purpose' => 'Koordinasi agenda cabang',
            'departure_date' => '2026-05-10',
            'return_date' => '2026-05-11',
            'origin_city_id' => $this->city('Kota Bandung '.$status, -6.917500, 107.619100, 'Jawa Barat', 'Jawa')->id,
            'destination_city_id' => $this->city('Kota Jakarta '.$status, -6.180500, 106.828400, 'DKI Jakarta', 'Jawa')->id,
            'duration_days' => 2,
            'distance_km' => 118.43,
            'allowance_currency' => 'IDR',
            'allowance_per_day' => 250000,
            'total_allowance' => 500000,
            'status' => $status,
        ]);
    }
}

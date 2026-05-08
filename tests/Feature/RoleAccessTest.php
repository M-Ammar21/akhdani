<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_employee_can_access_simple_dashboard_and_pengajuan_only(): void
    {
        $employee = User::factory()->create();

        $this->actingAs($employee)->get(route('dashboard'))->assertOk();
        $this->actingAs($employee)->get(route('pengajuan.index'))->assertOk();
        $this->actingAs($employee)->get(route('approval.index'))->assertForbidden();
        $this->actingAs($employee)->get(route('users.index'))->assertForbidden();
        $this->actingAs($employee)->get(route('master-kota.index'))->assertForbidden();
        $this->actingAs($employee)->get(route('reports.index'))->assertForbidden();
    }

    public function test_sdm_has_full_management_access_but_not_employee_pengajuan(): void
    {
        $sdm = User::factory()->sdm()->create();

        $this->actingAs($sdm)->get(route('dashboard'))->assertOk();
        $this->actingAs($sdm)->get(route('approval.index'))->assertOk();
        $this->actingAs($sdm)->get(route('reports.index'))->assertOk();
        $this->actingAs($sdm)->get(route('users.index'))->assertOk();
        $this->actingAs($sdm)->get(route('master-kota.index'))->assertOk();
        $this->actingAs($sdm)->get(route('pengajuan.index'))->assertForbidden();
    }
}

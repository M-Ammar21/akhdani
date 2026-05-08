<?php

namespace App\Http\Controllers\Sdm;

use App\Http\Controllers\Controller;
use App\Http\Requests\Sdm\ProcessBusinessTripRequest;
use App\Models\BusinessTrip;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class ApprovalController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status', BusinessTrip::STATUS_SUBMITTED)->toString();
        $sort = $request->string('sort')->toString();

        $trips = BusinessTrip::with(['user', 'originCity', 'destinationCity'])
            ->when($status !== 'SEMUA', fn ($query) => $query->where('status', $status))
            ->when($request->string('search')->isNotEmpty(), function ($query) use ($request) {
                $search = $request->string('search')->toString();

                $query->where(fn ($query) => $query
                    ->whereHas('user', fn ($query) => $query->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('destinationCity', fn ($query) => $query->where('name', 'like', "%{$search}%"))
                );
            })
            ->when(
                $sort === 'nearest_date',
                fn ($query) => $query
                    ->orderByRaw('ABS(julianday(departure_date) - julianday(?))', [now()->toDateString()])
                    ->latest('created_at'),
                fn ($query) => $query->latest(),
            )
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Approval/Index', [
            'trips' => $trips,
            'statuses' => BusinessTrip::STATUSES,
            'filters' => $request->only(['search', 'status', 'sort']),
        ]);
    }

    public function show(BusinessTrip $businessTrip): Response
    {
        return Inertia::render('Approval/Show', [
            'trip' => $businessTrip->load(['user', 'originCity', 'destinationCity', 'approver']),
        ]);
    }

    public function process(ProcessBusinessTripRequest $request, BusinessTrip $businessTrip): RedirectResponse
    {
        $data = $request->validated();

        $businessTrip->update([
            'status' => $data['status'],
            'approval_note' => $data['approval_note'] ?? null,
            'approved_by' => $this->sdmUser($request)->id,
            'approved_at' => now(),
        ]);

        return back()->with('success', 'Pengajuan berhasil diproses.');
    }

    private function sdmUser(Request $request): User
    {
        return $request->user()
            ?? User::role(User::ROLE_SDM)->first()
            ?? tap(User::create([
                'name' => 'Sari SDM',
                'username' => 'sdm',
                'email' => 'sdm@example.com',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]), fn (User $user) => $user->syncRoles([User::ROLE_SDM]));
    }
}

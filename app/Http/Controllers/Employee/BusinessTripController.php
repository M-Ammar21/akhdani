<?php

namespace App\Http\Controllers\Employee;

use App\Http\Controllers\Controller;
use App\Http\Requests\Employee\StoreBusinessTripRequest;
use App\Http\Requests\Employee\UpdateBusinessTripRequest;
use App\Models\BusinessTrip;
use App\Models\City;
use App\Models\User;
use App\Services\BusinessTripCalculator;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class BusinessTripController extends Controller
{
    public function index(Request $request): Response
    {
        $trips = BusinessTrip::with(['originCity', 'destinationCity'])
            ->where('user_id', $this->employeeUser($request)->id)
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->when($request->string('search')->isNotEmpty(), function ($query) use ($request) {
                $search = $request->string('search')->toString();

                $query->where(fn ($query) => $query
                    ->where('purpose', 'like', "%{$search}%")
                    ->orWhereHas('destinationCity', fn ($query) => $query->where('name', 'like', "%{$search}%"))
                );
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Pengajuan/Index', [
            'trips' => $trips,
            'cities' => City::where('is_active', true)->orderBy('name')->get(),
            'provinces' => City::where('is_active', true)
                ->where('is_foreign', false)
                ->select('province')
                ->distinct()
                ->orderBy('province')
                ->pluck('province'),
            'statuses' => BusinessTrip::STATUSES,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function store(StoreBusinessTripRequest $request, BusinessTripCalculator $calculator): RedirectResponse
    {
        $data = $this->payloadWithCalculation($request->validated(), $calculator);

        $this->employeeUser($request)->businessTrips()->create($data);

        return back()->with('success', $data['status'] === BusinessTrip::STATUS_SUBMITTED
            ? 'Pengajuan berhasil dikirim ke SDM.'
            : 'Draft pengajuan berhasil disimpan.'
        );
    }

    public function show(Request $request, BusinessTrip $businessTrip): Response
    {
        abort_unless($businessTrip->user_id === $this->employeeUser($request)->id, 403);

        return Inertia::render('Pengajuan/Show', [
            'trip' => $businessTrip->load(['originCity', 'destinationCity', 'approver']),
        ]);
    }

    public function update(UpdateBusinessTripRequest $request, BusinessTrip $businessTrip, BusinessTripCalculator $calculator): RedirectResponse
    {
        abort_unless($businessTrip->user_id === $this->employeeUser($request)->id, 403);

        $businessTrip->update($this->payloadWithCalculation($request->validated(), $calculator));

        return back()->with('success', 'Pengajuan berhasil diperbarui.');
    }

    public function destroy(Request $request, BusinessTrip $businessTrip): RedirectResponse
    {
        abort_unless($businessTrip->user_id === $this->employeeUser($request)->id && $businessTrip->isEditableByEmployee(), 403);

        $businessTrip->delete();

        return back()->with('success', 'Draft pengajuan berhasil dihapus.');
    }

    public function cancel(Request $request, BusinessTrip $businessTrip): RedirectResponse
    {
        abort_unless($businessTrip->user_id === $this->employeeUser($request)->id && $businessTrip->isCancelableByEmployee(), 403);

        $businessTrip->update([
            'status' => BusinessTrip::STATUS_DRAFT,
            'approval_note' => null,
            'approved_by' => null,
            'approved_at' => null,
        ]);

        return back()->with('success', 'Pengajuan berhasil dibatalkan dan dikembalikan ke draft.');
    }

    private function payloadWithCalculation(array $data, BusinessTripCalculator $calculator): array
    {
        $origin = City::findOrFail($data['origin_city_id']);
        $destination = City::findOrFail($data['destination_city_id']);

        $calculation = $calculator->calculate(
            CarbonImmutable::parse($data['departure_date']),
            CarbonImmutable::parse($data['return_date']),
            $origin,
            $destination,
        );

        return [...$data, ...$calculation];
    }

    private function employeeUser(Request $request): User
    {
        return $request->user()
            ?? User::role(User::ROLE_EMPLOYEE)->first()
            ?? tap(User::create([
                'name' => 'Pegawai Demo',
                'username' => 'pegawai',
                'email' => 'pegawai@example.com',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]), fn (User $user) => $user->syncRoles([User::ROLE_EMPLOYEE]));
    }
}

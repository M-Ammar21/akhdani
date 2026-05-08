<?php

namespace App\Http\Controllers;

use App\Models\BusinessTrip;
use App\Models\City;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $baseQuery = BusinessTrip::query()
            ->when($request->user()?->hasRole(User::ROLE_EMPLOYEE), fn ($query) => $query->where('user_id', $request->user()->id))
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->when($request->filled('user_id'), fn ($query) => $query->where('user_id', $request->integer('user_id')))
            ->when($request->filled('destination_city_id'), fn ($query) => $query->where('destination_city_id', $request->integer('destination_city_id')))
            ->when($request->filled('from'), fn ($query) => $query->whereDate('departure_date', '>=', $request->date('from')))
            ->when($request->filled('to'), fn ($query) => $query->whereDate('return_date', '<=', $request->date('to')));

        $trips = (clone $baseQuery)
            ->with(['user', 'originCity', 'destinationCity', 'approver'])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Reports/Index', [
            'trips' => $trips,
            'totalAllowanceIdr' => (clone $baseQuery)
                ->where('allowance_currency', 'IDR')
                ->sum('total_allowance'),
            'statuses' => BusinessTrip::STATUSES,
            'users' => User::query()
                ->select('id', 'name')
                ->role(User::ROLE_EMPLOYEE)
                ->orderBy('name')
                ->get(),
            'cities' => City::query()
                ->select('id', 'name', 'province')
                ->orderBy('name')
                ->get(),
            'filters' => $request->only(['status', 'user_id', 'destination_city_id', 'from', 'to']),
        ]);
    }
}

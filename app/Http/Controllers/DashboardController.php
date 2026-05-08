<?php

namespace App\Http\Controllers;

use App\Models\BusinessTrip;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $query = BusinessTrip::query();
        $isEmployee = $request->user()?->hasRole(User::ROLE_EMPLOYEE) ?? false;

        if ($isEmployee) {
            $query->where('user_id', $request->user()->id);
        }

        $statusCounts = (clone $query)
            ->select('status', DB::raw('count(*) as aggregate'))
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $chartStart = now()->startOfMonth()->subMonths(11);
        $monthlyTemplate = collect(range(0, 11))
            ->mapWithKeys(function (int $offset) use ($chartStart) {
                $month = $chartStart->copy()->addMonths($offset);

                return [
                    $month->format('Y-m') => [
                        'month' => $this->monthLabel($month),
                        'submitted' => 0,
                        'approved' => 0,
                        'rejected' => 0,
                    ],
                ];
            });

        $monthlyTotals = (clone $query)
            ->where('created_at', '>=', $chartStart)
            ->selectRaw($this->monthExpression().' as month_key, count(*) as aggregate')
            ->groupBy('month_key')
            ->pluck('aggregate', 'month_key');

        $monthlyStatusCounts = (clone $query)
            ->where('created_at', '>=', $chartStart)
            ->whereIn('status', [BusinessTrip::STATUS_APPROVED, BusinessTrip::STATUS_REJECTED])
            ->selectRaw($this->monthExpression().' as month_key, status, count(*) as aggregate')
            ->groupBy('month_key', 'status')
            ->get();

        $monthlyChart = $monthlyTemplate
            ->map(function (array $item, string $monthKey) use ($monthlyTotals, $monthlyStatusCounts) {
                $item['submitted'] = (int) ($monthlyTotals[$monthKey] ?? 0);

                foreach ($monthlyStatusCounts->where('month_key', $monthKey) as $row) {
                    if ($row->status === BusinessTrip::STATUS_APPROVED) {
                        $item['approved'] = (int) $row->aggregate;
                    }

                    if ($row->status === BusinessTrip::STATUS_REJECTED) {
                        $item['rejected'] = (int) $row->aggregate;
                    }
                }

                return $item;
            })
            ->values();

        return Inertia::render('Dashboard', [
            'summary' => [
                'total' => (clone $query)->count(),
                'draft' => (int) ($statusCounts[BusinessTrip::STATUS_DRAFT] ?? 0),
                'submitted' => (int) ($statusCounts[BusinessTrip::STATUS_SUBMITTED] ?? 0),
                'approved' => (int) ($statusCounts[BusinessTrip::STATUS_APPROVED] ?? 0),
                'rejected' => (int) ($statusCounts[BusinessTrip::STATUS_REJECTED] ?? 0),
                'pending_payout_idr' => (clone $query)
                    ->where('status', BusinessTrip::STATUS_APPROVED)
                    ->where('allowance_currency', 'IDR')
                    ->sum('total_allowance'),
            ],
            'monthlyChart' => $monthlyChart,
            'approvalQueue' => $isEmployee
                ? []
                : BusinessTrip::with(['user', 'originCity', 'destinationCity'])
                    ->where('status', BusinessTrip::STATUS_SUBMITTED)
                    ->latest()
                    ->limit(10)
                    ->get(),
            'recentTrips' => $isEmployee
                ? (clone $query)
                    ->with(['originCity', 'destinationCity'])
                    ->latest()
                    ->limit(5)
                    ->get()
                : [],
        ]);
    }

    private function monthExpression(): string
    {
        return match (DB::connection()->getDriverName()) {
            'sqlite' => "strftime('%Y-%m', created_at)",
            'pgsql' => "to_char(created_at, 'YYYY-MM')",
            default => "date_format(created_at, '%Y-%m')",
        };
    }

    private function monthLabel(CarbonInterface $month): string
    {
        $names = [
            1 => 'Jan',
            2 => 'Feb',
            3 => 'Mar',
            4 => 'Apr',
            5 => 'Mei',
            6 => 'Jun',
            7 => 'Jul',
            8 => 'Agu',
            9 => 'Sep',
            10 => 'Okt',
            11 => 'Nov',
            12 => 'Des',
        ];

        return $names[(int) $month->format('n')].' '.$month->format('Y');
    }
}

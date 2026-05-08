import { Badge } from '@/Components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/ui/card';
import AppShell from '@/Layouts/AppShell';
import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import {
    ChartContainer,
    ChartLegendContent,
    ChartTooltipContent,
} from '@/Components/ui/chart';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

const statusTone = {
    DRAFT: 'secondary',
    DIAJUKAN: 'warning',
    DISETUJUI: 'success',
    DITOLAK: 'danger',
};

function formatMoney(currency, value) {
    const amount = Number(value ?? 0);

    if (currency === 'USD') {
        return `USD ${amount.toLocaleString('en-US')}`;
    }

    return new Intl.NumberFormat('id-ID', {
        currency: 'IDR',
        maximumFractionDigits: 0,
        style: 'currency',
    }).format(amount);
}

function formatDate(value) {
    if (!value) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date(value));
}

const monthlyChartConfig = {
    approved: {
        color: '#16a34a',
    },
    rejected: {
        color: '#dc2626',
    },
    submitted: {
        color: '#2563eb',
    },
};

export default function Dashboard({ summary = {}, approvalQueue = [], recentTrips = [], monthlyChart = [] }) {
    const userRole = usePage().props.auth?.user?.primary_role;
    const isEmployee = userRole === 'PEGAWAI';
    const stats = isEmployee
        ? [
            ['Draft', summary.draft ?? 0, 'Belum dikirim'],
            ['Menunggu SDM', summary.submitted ?? 0, 'Status DIAJUKAN'],
            ['Disetujui', summary.approved ?? 0, 'Sudah disetujui SDM'],
            ['Ditolak', summary.rejected ?? 0, 'Status DITOLAK'],
        ]
        : [
            ['Total pengajuan', summary.total ?? 0, 'Seluruh data perjalanan'],
            ['Draft', summary.draft ?? 0, 'Belum dikirim'],
            ['Menunggu SDM', summary.submitted ?? 0, 'Status DIAJUKAN'],
            ['Disetujui', summary.approved ?? 0, 'Siap masuk laporan'],
        ];

    return (
        <AppShell
            audience={isEmployee ? 'Pegawai' : 'Operasional SDM'}
            title={isEmployee ? 'Dashboard pegawai' : 'Dashboard pengelolaan perjalanan dinas'}
        >
            <Head title="Dashboard" />

            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(([label, value, description]) => (
                    <Card className="min-h-28" key={label}>
                        <CardHeader className="pb-1">
                            <CardDescription>{label}</CardDescription>
                            <CardTitle className="text-xl">{value}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-slate-500">{description}</p>
                        </CardContent>
                    </Card>
                ))}
            </section>

            <section className="grid gap-3 sm:grid-cols-2">
                <Card>
                    <CardHeader className="pb-1">
                        <CardDescription>{isEmployee ? 'Total pengajuan' : 'Ditolak'}</CardDescription>
                        <CardTitle className="text-xl">{isEmployee ? summary.total ?? 0 : summary.rejected ?? 0}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-500">
                            {isEmployee ? 'Pengajuan milik Anda' : 'Status DITOLAK'}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-1">
                        <CardDescription>Total uang saku disetujui</CardDescription>
                        <CardTitle className="text-xl">{formatMoney('IDR', summary.pending_payout_idr)}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-500">Akumulasi IDR</p>
                    </CardContent>
                </Card>
            </section>

            <section className="grid gap-3 xl:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Pengajuan diterima dan ditolak</CardTitle>
                        <CardDescription>
                            {isEmployee
                                ? 'Pergerakan status keputusan SDM dalam 12 bulan terakhir.'
                                : 'Pergerakan keputusan approval seluruh pegawai dalam 12 bulan terakhir.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={monthlyChartConfig}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={monthlyChart} margin={{ left: -20, right: 8, top: 8 }}>
                                    <defs>
                                        <linearGradient id="approvedFill" x1="0" x2="0" y1="0" y2="1">
                                            <stop offset="5%" stopColor="var(--color-approved)" stopOpacity={0.32} />
                                            <stop offset="95%" stopColor="var(--color-approved)" stopOpacity={0.04} />
                                        </linearGradient>
                                        <linearGradient id="rejectedFill" x1="0" x2="0" y1="0" y2="1">
                                            <stop offset="5%" stopColor="var(--color-rejected)" stopOpacity={0.28} />
                                            <stop offset="95%" stopColor="var(--color-rejected)" stopOpacity={0.04} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="month" tickLine={false} axisLine={false} minTickGap={18} />
                                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                                    <Tooltip content={<ChartTooltipContent indicator="line" />} />
                                    <Legend content={<ChartLegendContent />} />
                                    <Area
                                        dataKey="approved"
                                        name="Disetujui"
                                        type="monotone"
                                        stroke="var(--color-approved)"
                                        fill="url(#approvedFill)"
                                        strokeWidth={2}
                                    />
                                    <Area
                                        dataKey="rejected"
                                        name="Ditolak"
                                        type="monotone"
                                        stroke="var(--color-rejected)"
                                        fill="url(#rejectedFill)"
                                        strokeWidth={2}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Pengajuan setiap bulan</CardTitle>
                        <CardDescription>
                            {isEmployee
                                ? 'Total pengajuan yang dibuat dalam 12 bulan terakhir.'
                                : 'Total pengajuan seluruh pegawai dalam 12 bulan terakhir.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={monthlyChartConfig}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyChart} margin={{ left: -20, right: 8, top: 8 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="month" tickLine={false} axisLine={false} minTickGap={18} />
                                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                                    <Tooltip content={<ChartTooltipContent />} />
                                    <Bar
                                        dataKey="submitted"
                                        name="Total pengajuan"
                                        fill="var(--color-submitted)"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </section>

            {isEmployee ? (
                <>
                    <Card>
                        <CardHeader>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <CardTitle>Pengajuan terbaru saya</CardTitle>
                                    <CardDescription>Ringkasan perjalanan dinas terakhir.</CardDescription>
                                </div>
                                <Button as={Link} href={route('pengajuan.index')}>
                                    Buka pengajuan
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto rounded-md border border-slate-200">
                                <table className="w-full min-w-[760px] text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="px-3 py-2.5 font-medium">Kode</th>
                                            <th className="px-3 py-2.5 font-medium">Rute</th>
                                            <th className="px-3 py-2.5 font-medium">Tanggal</th>
                                            <th className="px-3 py-2.5 font-medium">Uang saku</th>
                                            <th className="px-3 py-2.5 font-medium">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 bg-white">
                                        {recentTrips.map((trip) => (
                                            <tr key={trip.id}>
                                                <td className="px-3 py-2.5 font-medium text-slate-900">PD-{trip.id}</td>
                                                <td className="px-3 py-2.5 text-slate-600">{trip.origin_city?.name} ke {trip.destination_city?.name}</td>
                                                <td className="px-3 py-2.5 text-slate-600">
                                                    {formatDate(trip.departure_date)} - {formatDate(trip.return_date)}
                                                    <p className="text-slate-500">{trip.duration_days} hari</p>
                                                </td>
                                                <td className="px-3 py-2.5 font-medium text-slate-900">{formatMoney(trip.allowance_currency, trip.total_allowance)}</td>
                                                <td className="px-3 py-2.5"><Badge variant={statusTone[trip.status]}>{trip.status}</Badge></td>
                                            </tr>
                                        ))}
                                        {recentTrips.length === 0 && (
                                            <tr>
                                                <td className="px-3 py-6 text-center text-slate-500" colSpan="5">Belum ada pengajuan.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </>
            ) : (
            <Card>
                <CardHeader>
                    <CardTitle>Antrean approval</CardTitle>
                    <CardDescription>Pengajuan berstatus DIAJUKAN dari backend.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto rounded-md border border-slate-200">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-3 py-2.5 font-medium">Pegawai</th>
                                    <th className="px-3 py-2.5 font-medium">Rute</th>
                                    <th className="px-3 py-2.5 font-medium">Durasi</th>
                                    <th className="px-3 py-2.5 font-medium">Uang saku</th>
                                    <th className="px-3 py-2.5 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 bg-white">
                                {approvalQueue.map((trip) => (
                                    <tr key={trip.id}>
                                        <td className="px-3 py-2.5 font-medium text-slate-900">
                                            {trip.user?.name}
                                            <p className="font-normal text-slate-500">{formatDate(trip.departure_date)} - {formatDate(trip.return_date)}</p>
                                        </td>
                                        <td className="px-3 py-2.5 text-slate-600">{trip.origin_city?.name} ke {trip.destination_city?.name}</td>
                                        <td className="px-3 py-2.5 text-slate-600">{trip.duration_days} hari</td>
                                        <td className="px-3 py-2.5 font-medium text-slate-900">{formatMoney(trip.allowance_currency, trip.total_allowance)}</td>
                                        <td className="px-3 py-2.5"><Badge variant={statusTone[trip.status]}>{trip.status}</Badge></td>
                                    </tr>
                                ))}
                                {approvalQueue.length === 0 && (
                                    <tr>
                                        <td className="px-3 py-6 text-center text-slate-500" colSpan="5">Belum ada antrean approval.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
            )}
        </AppShell>
    );
}

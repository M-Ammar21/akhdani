import AppShell from '@/Layouts/AppShell';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import Pagination from '@/Components/Pagination';
import { Select } from '@/Components/ui/select';
import { formatDate, formatMoney, statusTone } from '@/lib/business-trip';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

function Field({ label, children }) {
    return (
        <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>{label}</span>
            {children}
        </label>
    );
}

export default function ReportsIndex({ trips, totalAllowanceIdr, statuses = [], users = [], cities = [], filters = {} }) {
    const rows = trips?.data ?? [];
    const [tableFilters, setTableFilters] = useState({
        status: filters.status ?? '',
        user_id: filters.user_id ?? '',
        destination_city_id: filters.destination_city_id ?? '',
        from: filters.from ?? '',
        to: filters.to ?? '',
    });

    const submitFilters = (event) => {
        event.preventDefault();

        const filledFilters = Object.fromEntries(
            Object.entries(tableFilters)
                .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
                .filter(([, value]) => value !== ''),
        );

        router.get(route('reports.index'), filledFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        setTableFilters({
            status: '',
            user_id: '',
            destination_city_id: '',
            from: '',
            to: '',
        });
        router.get(route('reports.index'), {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const updateTableFilter = (key, value) => {
        setTableFilters((current) => ({ ...current, [key]: value }));
    };

    return (
        <AppShell audience="Laporan" title="Laporan perjalanan dinas">
            <Head title="Laporan" />

            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Card>
                    <CardHeader className="pb-1">
                        <CardDescription>Total data</CardDescription>
                        <CardTitle className="text-xl">{trips?.total ?? rows.length}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-500">Mengikuti filter aktif</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-1">
                        <CardDescription>Total uang saku IDR</CardDescription>
                        <CardTitle className="text-xl">{formatMoney('IDR', totalAllowanceIdr)}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-500">Akumulasi laporan</p>
                    </CardContent>
                </Card>
            </section>

            <Card>
                <CardHeader>
                    <CardTitle>Data perjalanan dinas</CardTitle>
                    <CardDescription>
                        Ringkasan pengajuan berdasarkan pegawai, periode, kota tujuan, dan status.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form className="mb-4 space-y-3" onSubmit={submitFilters}>
                        <div className="grid gap-3 md:grid-cols-5">
                            <Field label="Status">
                                <Select value={tableFilters.status} onChange={(event) => updateTableFilter('status', event.target.value)}>
                                    <option value="">Semua status</option>
                                    {statuses.map((status) => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label="Pegawai">
                                <Select value={tableFilters.user_id} onChange={(event) => updateTableFilter('user_id', event.target.value)}>
                                    <option value="">Semua pegawai</option>
                                    {users.map((user) => (
                                        <option key={user.id} value={user.id}>{user.name}</option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label="Kota tujuan">
                                <Select value={tableFilters.destination_city_id} onChange={(event) => updateTableFilter('destination_city_id', event.target.value)}>
                                    <option value="">Semua kota</option>
                                    {cities.map((city) => (
                                        <option key={city.id} value={city.id}>{city.name} - {city.province}</option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label="Dari tanggal">
                                <Input type="date" value={tableFilters.from} onChange={(event) => updateTableFilter('from', event.target.value)} />
                            </Field>
                            <Field label="Sampai tanggal">
                                <Input type="date" value={tableFilters.to} onChange={(event) => updateTableFilter('to', event.target.value)} />
                            </Field>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="submit">Cari</Button>
                            <Button type="button" variant="outline" onClick={resetFilters}>Reset</Button>
                        </div>
                    </form>
                    <div className="overflow-x-auto rounded-md border border-slate-200">
                        <table className="w-full min-w-[920px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-3 py-2.5 font-medium">Pegawai</th>
                                    <th className="px-3 py-2.5 font-medium">Rute</th>
                                    <th className="px-3 py-2.5 font-medium">Tanggal</th>
                                    <th className="px-3 py-2.5 font-medium">Uang saku</th>
                                    <th className="px-3 py-2.5 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 bg-white">
                                {rows.map((trip) => (
                                    <tr key={trip.id}>
                                        <td className="px-3 py-3 font-medium text-slate-950">
                                            {trip.user?.name}
                                            <p className="font-normal text-slate-500">{trip.purpose}</p>
                                        </td>
                                        <td className="px-3 py-3 text-slate-600">
                                            {trip.origin_city?.name} ke {trip.destination_city?.name}
                                            <p className="text-slate-500">{trip.distance_km} km</p>
                                        </td>
                                        <td className="px-3 py-3 text-slate-600">
                                            {formatDate(trip.departure_date)} - {formatDate(trip.return_date)}
                                            <p className="text-slate-500">{trip.duration_days} hari</p>
                                        </td>
                                        <td className="px-3 py-3 font-medium text-slate-950">
                                            {formatMoney(trip.allowance_currency, trip.total_allowance)}
                                        </td>
                                        <td className="px-3 py-3">
                                            <Badge variant={statusTone[trip.status]}>{trip.status}</Badge>
                                        </td>
                                    </tr>
                                ))}
                                {rows.length === 0 && (
                                    <tr>
                                        <td className="px-3 py-6 text-center text-slate-500" colSpan="5">
                                            Belum ada data laporan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pagination meta={trips} />
                </CardContent>
            </Card>
        </AppShell>
    );
}

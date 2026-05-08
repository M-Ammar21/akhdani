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
import { Textarea } from '@/Components/ui/textarea';
import AppShell from '@/Layouts/AppShell';
import { formatDate, formatMoney, statusTone } from '@/lib/business-trip';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowDownUp } from 'lucide-react';
import { useMemo, useState } from 'react';

function Field({ label, error, children }) {
    return (
        <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>{label}</span>
            {children}
            {error && <p className="text-xs text-rose-600">{error}</p>}
        </label>
    );
}

export default function ApprovalIndex({ trips, statuses = [], filters = {} }) {
    const rows = trips?.data ?? [];
    const [selectedId, setSelectedId] = useState(rows[0]?.id ?? null);
    const [tableFilters, setTableFilters] = useState({
        search: filters.search ?? '',
        status: filters.status ?? 'DIAJUKAN',
        sort: filters.sort ?? '',
    });
    const selected = useMemo(() => rows.find((trip) => trip.id === selectedId) ?? rows[0], [rows, selectedId]);
    const form = useForm({ status: 'DISETUJUI', approval_note: '' });

    const process = (status) => {
        if (!selected) {
            return;
        }

        form.transform((data) => ({ ...data, status }));
        form.patch(route('approval.process', selected.id), {
            preserveScroll: true,
            onFinish: () => form.transform((data) => data),
        });
    };

    const submitFilters = (event) => {
        event.preventDefault();

        const filledFilters = Object.fromEntries(
            Object.entries(tableFilters)
                .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
                .filter(([, value]) => value !== ''),
        );

        router.get(route('approval.index'), filledFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        setTableFilters({ search: '', status: 'DIAJUKAN', sort: '' });
        router.get(route('approval.index'), { status: 'DIAJUKAN' }, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const toggleNearestDateSort = () => {
        const nextSort = tableFilters.sort === 'nearest_date' ? '' : 'nearest_date';
        const nextFilters = { ...tableFilters, sort: nextSort };
        const filledFilters = Object.fromEntries(
            Object.entries(nextFilters)
                .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
                .filter(([, value]) => value !== ''),
        );

        setTableFilters(nextFilters);
        router.get(route('approval.index'), filledFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    return (
        <AppShell audience="Divisi SDM" title="Approval perjalanan dinas">
            <Head title="Approval" />
            <div className="space-y-5">
                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {statuses.map((status) => (
                        <Card className="min-h-24" key={status}>
                            <CardHeader className="pb-1">
                                <CardDescription>{status}</CardDescription>
                                <CardTitle className="text-xl">{rows.filter((trip) => trip.status === status).length}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-slate-500">Pada halaman ini</p>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_26rem]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Daftar approval SDM</CardTitle>
                            <CardDescription>Menampilkan pengajuan dari backend.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form className="mb-4 space-y-3" onSubmit={submitFilters}>
                                <div className="grid gap-3 md:grid-cols-2">
                                    <Field label="Search">
                                        <Input
                                            placeholder="Nama pegawai atau kota tujuan"
                                            value={tableFilters.search}
                                            onChange={(event) => setTableFilters((current) => ({ ...current, search: event.target.value }))}
                                        />
                                    </Field>
                                    <Field label="Status">
                                        <Select
                                            value={tableFilters.status}
                                            onChange={(event) => setTableFilters((current) => ({ ...current, status: event.target.value }))}
                                        >
                                            <option value="SEMUA">Semua status</option>
                                            {statuses.map((status) => (
                                                <option key={status} value={status}>{status}</option>
                                            ))}
                                        </Select>
                                    </Field>
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Button type="submit">Cari</Button>
                                    <Button type="button" variant="outline" onClick={resetFilters}>Reset</Button>
                                </div>
                            </form>
                            <div className="overflow-x-auto rounded-md border border-slate-200">
                                <table className="w-full min-w-[1000px] text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="px-3 py-2.5 font-medium">Kode</th>
                                            <th className="px-3 py-2.5 font-medium">Pegawai</th>
                                            <th className="px-3 py-2.5 font-medium">Tujuan</th>
                                            <th className="px-3 py-2.5 font-medium">
                                                <button
                                                    className={`inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors ${
                                                        tableFilters.sort === 'nearest_date'
                                                            ? 'bg-slate-200 text-slate-900'
                                                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                                                    }`}
                                                    title="Urutkan tanggal paling dekat dari hari ini"
                                                    type="button"
                                                    onClick={toggleNearestDateSort}
                                                >
                                                    Tanggal
                                                    <ArrowDownUp aria-hidden="true" className="h-3.5 w-3.5" />
                                                </button>
                                            </th>
                                            <th className="px-3 py-2.5 font-medium">Estimasi</th>
                                            <th className="px-3 py-2.5 font-medium">Status</th>
                                            <th className="px-3 py-2.5 text-right font-medium">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 bg-white">
                                        {rows.map((trip) => (
                                            <tr
                                                className={selected?.id === trip.id ? 'bg-slate-200/80' : ''}
                                                key={trip.id}
                                                onClick={() => setSelectedId(trip.id)}
                                            >
                                                <td className="px-3 py-3 font-medium text-slate-950">PD-{trip.id}</td>
                                                <td className="px-3 py-3 text-slate-600">{trip.user?.name}</td>
                                                <td className="max-w-64 px-3 py-3 text-slate-600">
                                                    {trip.destination_city?.name}
                                                    <p className="text-slate-500">{trip.purpose}</p>
                                                </td>
                                                <td className="px-3 py-3 text-slate-600">
                                                    {formatDate(trip.departure_date)} - {formatDate(trip.return_date)}
                                                    <p className="text-slate-500">{trip.duration_days} hari</p>
                                                </td>
                                                <td className="px-3 py-3 font-medium text-slate-950">
                                                    {formatMoney(trip.allowance_currency, trip.total_allowance)}
                                                </td>
                                                <td className="px-3 py-3"><Badge variant={statusTone[trip.status]}>{trip.status}</Badge></td>
                                                <td className="px-3 py-3">
                                                    <div className="flex justify-end">
                                                        <Button as={Link} href={route('approval.show', trip.id)} preserveScroll size="sm" variant="outline">
                                                            Detail
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {rows.length === 0 && (
                                            <tr>
                                                <td className="px-3 py-6 text-center text-slate-500" colSpan="7">Belum ada data approval.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            <Pagination meta={trips} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Detail approval</CardTitle>
                            <CardDescription>Ringkasan pengajuan terpilih.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {selected ? (
                                <>
                                    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                                        <p className="font-medium text-slate-950">{selected.user?.name}</p>
                                        <p className="text-sm text-slate-500">{selected.origin_city?.name} ke {selected.destination_city?.name}</p>
                                        <p className="mt-3 text-sm text-slate-600">{selected.purpose}</p>
                                    </div>
                                    <div className="grid gap-3 rounded-md border border-slate-200 p-3 text-sm sm:grid-cols-2">
                                        <div><p className="text-xs uppercase text-slate-500">Durasi</p><p className="font-semibold">{selected.duration_days} hari</p></div>
                                        <div><p className="text-xs uppercase text-slate-500">Jarak</p><p className="font-semibold">{selected.distance_km} km</p></div>
                                        <div><p className="text-xs uppercase text-slate-500">Per hari</p><p className="font-semibold">{formatMoney(selected.allowance_currency, selected.allowance_per_day)}</p></div>
                                        <div><p className="text-xs uppercase text-slate-500">Total</p><p className="font-semibold">{formatMoney(selected.allowance_currency, selected.total_allowance)}</p></div>
                                    </div>
                                    <label className="space-y-2 text-sm font-medium text-slate-700">
                                        <span>Catatan SDM</span>
                                        <Textarea value={form.data.approval_note} onChange={(event) => form.setData('approval_note', event.target.value)} />
                                        {form.errors.approval_note && <p className="text-xs text-rose-600">{form.errors.approval_note}</p>}
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button disabled={form.processing || selected.status !== 'DIAJUKAN'} type="button" variant="outline" onClick={() => process('DITOLAK')}>Tolak</Button>
                                        <Button disabled={form.processing || selected.status !== 'DIAJUKAN'} type="button" onClick={() => process('DISETUJUI')}>Setujui</Button>
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-slate-500">Pilih data approval.</p>
                            )}
                        </CardContent>
                    </Card>
                </section>
            </div>
        </AppShell>
    );
}

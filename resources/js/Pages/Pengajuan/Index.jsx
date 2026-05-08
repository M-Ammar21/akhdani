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
import { calculateBusinessTripPreview, formatDate, formatMoney, statusTone } from '@/lib/business-trip';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Eye, Pencil, Send, Trash2, XCircle } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';

function Field({ label, error, children }) {
    return (
        <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>{label}</span>
            {children}
            {error && <p className="text-xs text-rose-600">{error}</p>}
        </label>
    );
}

function ActionButton({ label, children, ...props }) {
    return (
        <Button
            aria-label={label}
            className="h-9 w-9 px-0"
            size="sm"
            title={label}
            {...props}
        >
            {children}
        </Button>
    );
}

function statusCellClass(status) {
    return {
        DRAFT: 'bg-sky-50/80',
        DIAJUKAN: 'bg-amber-50/80',
        DISETUJUI: 'bg-emerald-50/80',
        DITOLAK: 'bg-rose-50/80',
    }[status] ?? '';
}

function ChevronDownIcon() {
    return (
        <svg aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24">
            <path d="m6 9 6 6 6-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </svg>
    );
}

function DropdownButton({ children, onClick }) {
    return (
        <button
            className="flex h-10 w-full items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-left text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            onClick={onClick}
            type="button"
        >
            <span className="truncate">{children}</span>
            <ChevronDownIcon />
        </button>
    );
}

function ProvinceDropdown({ id, openDropdown, provinces, value, onChange, onOpenChange }) {
    const open = openDropdown === id;
    const [search, setSearch] = useState('');
    const filteredProvinces = provinces.filter((province) => province.toLowerCase().includes(search.trim().toLowerCase()));

    return (
        <div className="relative mb-2">
            <DropdownButton onClick={() => {
                setSearch('');
                onOpenChange(open ? null : id);
            }}>
                {value || 'Pilih provinsi'}
            </DropdownButton>
            {open && (
                <div className="absolute z-40 mt-1 w-full rounded-md border border-slate-200 bg-white py-1 shadow-lg">
                    <div className="border-b border-slate-100 p-2">
                        <Input
                            autoFocus
                            placeholder="Cari provinsi"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                    <div className="max-h-48 overflow-y-auto">
                        {filteredProvinces.map((province) => (
                            <button
                                className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 ${
                                    province === value ? 'bg-slate-100 font-medium text-slate-950' : 'text-slate-700'
                                }`}
                                key={province}
                                onClick={() => {
                                    onChange(province);
                                    onOpenChange(null);
                                    setSearch('');
                                }}
                                type="button"
                            >
                                {province}
                            </button>
                        ))}
                        {filteredProvinces.length === 0 && (
                            <p className="px-3 py-2 text-sm text-slate-500">Tidak ada provinsi.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function CityDropdown({ cities, id, openDropdown, value, onChange, onOpenChange }) {
    const open = openDropdown === id;
    const [search, setSearch] = useState('');
    const selected = cities.find((city) => String(city.id) === String(value));
    const normalizedSearch = search.trim().toLowerCase();
    const filteredCities = cities.filter((city) => {
        if (!normalizedSearch) {
            return true;
        }

        return [city.name, city.province, city.island]
            .filter(Boolean)
            .some((cityValue) => cityValue.toLowerCase().includes(normalizedSearch));
    });

    return (
        <div className="relative">
            <DropdownButton onClick={() => {
                setSearch('');
                onOpenChange(open ? null : id);
            }}>
                {selected?.name ?? 'Pilih kabupaten/kota'}
            </DropdownButton>
            {open && (
                <div className="absolute z-30 mt-1 w-full rounded-md border border-slate-200 bg-white py-1 shadow-lg">
                    <div className="border-b border-slate-100 p-2">
                        <Input
                            autoFocus
                            placeholder="Cari kabupaten/kota"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                    <div className="max-h-56 overflow-y-auto">
                        {filteredCities.map((city) => (
                            <button
                                className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 ${
                                    String(city.id) === String(value) ? 'bg-slate-100 font-medium text-slate-950' : 'text-slate-700'
                                }`}
                                key={city.id}
                                onClick={() => {
                                    onChange(city.id);
                                    onOpenChange(null);
                                    setSearch('');
                                }}
                                type="button"
                            >
                                {city.name}
                            </button>
                        ))}
                        {filteredCities.length === 0 && (
                            <p className="px-3 py-2 text-sm text-slate-500">Tidak ada kabupaten/kota.</p>
                        )}
                    </div>
                </div>
            )}
            {selected && (
                <p className="mt-1 text-xs font-normal text-slate-400">
                    Lat/Lng: {selected.latitude}, {selected.longitude}
                </p>
            )}
        </div>
    );
}

export default function PengajuanIndex({ trips, cities = [], provinces = [], statuses = [], filters = {} }) {
    const rows = trips?.data ?? [];
    const formCardRef = useRef(null);
    const defaultOriginProvince = cities[0]?.province ?? provinces[0] ?? '';
    const defaultDestinationProvince = cities[1]?.province ?? cities[0]?.province ?? provinces[0] ?? '';
    const [selectedTrip, setSelectedTrip] = useState(null);
    const [originProvince, setOriginProvince] = useState(defaultOriginProvince);
    const [destinationProvince, setDestinationProvince] = useState(defaultDestinationProvince);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [tableFilters, setTableFilters] = useState({
        search: filters.search ?? '',
        status: filters.status ?? '',
    });
    const form = useForm({
        purpose: '',
        origin_city_id: firstCityIdByProvince(cities, defaultOriginProvince) ?? '',
        destination_city_id: firstCityIdByProvince(cities, defaultDestinationProvince) ?? '',
        departure_date: '',
        return_date: '',
        status: 'DRAFT',
    });
    const preview = useMemo(
        () => calculateBusinessTripPreview(form.data, cities),
        [cities, form.data],
    );
    const originCities = useMemo(
        () => filterCities(cities, originProvince, form.data.origin_city_id),
        [cities, form.data.origin_city_id, originProvince],
    );
    const destinationCities = useMemo(
        () => filterCities(cities, destinationProvince, form.data.destination_city_id),
        [cities, destinationProvince, form.data.destination_city_id],
    );
    const changeOriginProvince = (province) => {
        setOriginProvince(province);
        form.setData('origin_city_id', firstCityIdByProvince(cities, province) ?? '');
    };
    const changeDestinationProvince = (province) => {
        setDestinationProvince(province);
        form.setData('destination_city_id', firstCityIdByProvince(cities, province) ?? '');
    };

    const selectTrip = (trip) => {
        if (trip.status !== 'DRAFT') {
            return;
        }

        const originCity = trip.origin_city ?? trip.originCity;
        const destinationCity = trip.destination_city ?? trip.destinationCity;

        setSelectedTrip(trip);
        setOriginProvince(originCity?.province ?? defaultOriginProvince);
        setDestinationProvince(destinationCity?.province ?? defaultDestinationProvince);
        form.setData({
            purpose: trip.purpose ?? '',
            origin_city_id: trip.origin_city_id ?? originCity?.id ?? '',
            destination_city_id: trip.destination_city_id ?? destinationCity?.id ?? '',
            departure_date: trip.departure_date?.slice(0, 10) ?? '',
            return_date: trip.return_date?.slice(0, 10) ?? '',
            status: trip.status ?? 'DRAFT',
        });
        scrollToForm();
    };

    const scrollToForm = () => {
        window.requestAnimationFrame(() => {
            formCardRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
        });
    };

    const resetTripForm = () => {
        setSelectedTrip(null);
        setOriginProvince(defaultOriginProvince);
        setDestinationProvince(defaultDestinationProvince);
        form.reset();
        form.setData({
            purpose: '',
            origin_city_id: firstCityIdByProvince(cities, defaultOriginProvince) ?? '',
            destination_city_id: firstCityIdByProvince(cities, defaultDestinationProvince) ?? '',
            departure_date: '',
            return_date: '',
            status: 'DRAFT',
        });
    };

    const submit = (status) => {
        form.transform((data) => ({ ...data, status }));
        const options = {
            preserveScroll: true,
            onFinish: () => form.transform((data) => data),
            onSuccess: status === 'DIAJUKAN' ? resetTripForm : undefined,
        };

        if (selectedTrip) {
            form.patch(route('pengajuan.update', selectedTrip.id), options);
            return;
        }

        form.post(route('pengajuan.store'), {
            ...options,
            onSuccess: resetTripForm,
        });
    };

    const submitFilters = (event) => {
        event.preventDefault();

        const filledFilters = Object.fromEntries(
            Object.entries(tableFilters)
                .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
                .filter(([, value]) => value !== ''),
        );

        router.get(route('pengajuan.index'), filledFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        setTableFilters({ search: '', status: '' });
        router.get(route('pengajuan.index'), {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const updateTableFilter = (key, value) => {
        setTableFilters((current) => ({ ...current, [key]: value }));
    };

    return (
        <AppShell audience="Pegawai" title="Pengajuan perjalanan dinas">
            <Head title="Pengajuan" />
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

                <Card ref={formCardRef}>
                    <CardHeader>
                        <CardTitle>{selectedTrip ? `Edit draft PD-${selectedTrip.id}` : 'Buat pengajuan'}</CardTitle>
                        <CardDescription>Durasi, jarak, dan uang saku tampil sebagai estimasi sebelum disimpan.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
                            <Field error={form.errors.purpose} label="Maksud tujuan">
                                <Textarea value={form.data.purpose} onChange={(event) => form.setData('purpose', event.target.value)} />
                            </Field>
                            <div className="grid gap-3 md:grid-cols-4">
                                <Field error={form.errors.origin_city_id} label="Provinsi asal">
                                    <ProvinceDropdown
                                        id="origin-province"
                                        openDropdown={openDropdown}
                                        provinces={provinces}
                                        value={originProvince}
                                        onChange={changeOriginProvince}
                                        onOpenChange={setOpenDropdown}
                                    />
                                    <span className="block text-xs font-medium text-slate-500">Kabupaten/kota asal</span>
                                    <CityDropdown
                                        cities={originCities}
                                        id="origin-city"
                                        openDropdown={openDropdown}
                                        value={form.data.origin_city_id}
                                        onChange={(cityId) => form.setData('origin_city_id', cityId)}
                                        onOpenChange={setOpenDropdown}
                                    />
                                </Field>
                                <Field error={form.errors.destination_city_id} label="Provinsi tujuan">
                                    <ProvinceDropdown
                                        id="destination-province"
                                        openDropdown={openDropdown}
                                        provinces={provinces}
                                        value={destinationProvince}
                                        onChange={changeDestinationProvince}
                                        onOpenChange={setOpenDropdown}
                                    />
                                    <span className="block text-xs font-medium text-slate-500">Kabupaten/kota tujuan</span>
                                    <CityDropdown
                                        cities={destinationCities}
                                        id="destination-city"
                                        openDropdown={openDropdown}
                                        value={form.data.destination_city_id}
                                        onChange={(cityId) => form.setData('destination_city_id', cityId)}
                                        onOpenChange={setOpenDropdown}
                                    />
                                </Field>
                                <Field error={form.errors.departure_date} label="Tanggal berangkat">
                                    <Input type="date" value={form.data.departure_date} onChange={(event) => form.setData('departure_date', event.target.value)} />
                                </Field>
                                <Field error={form.errors.return_date} label="Tanggal pulang">
                                    <Input type="date" value={form.data.return_date} onChange={(event) => form.setData('return_date', event.target.value)} />
                                </Field>
                            </div>
                            <div className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm md:grid-cols-4">
                                <div>
                                    <p className="text-xs uppercase text-slate-500">Durasi</p>
                                    <p className="font-semibold text-slate-950">{preview ? `${preview.duration_days} hari` : '-'}</p>
                                </div>
                                <div>
                                    <p className="text-xs uppercase text-slate-500">Jarak</p>
                                    <p className="font-semibold text-slate-950">{preview ? `${preview.distance_km} km` : '-'}</p>
                                </div>
                                <div>
                                    <p className="text-xs uppercase text-slate-500">Uang saku per hari</p>
                                    <p className="font-semibold text-slate-950">
                                        {preview ? formatMoney(preview.allowance_currency, preview.allowance_per_day) : '-'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs uppercase text-slate-500">Total estimasi</p>
                                    <p className="font-semibold text-slate-950">
                                        {preview ? formatMoney(preview.allowance_currency, preview.total_allowance) : '-'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-col justify-end gap-2 sm:flex-row">
                                <Button type="button" variant="outline" onClick={resetTripForm}>
                                    {selectedTrip ? 'Pengajuan baru' : 'Reset'}
                                </Button>
                                <Button disabled={form.processing} type="button" variant="secondary" onClick={() => submit('DRAFT')}>
                                    {selectedTrip ? 'Update draft' : 'Simpan draft'}
                                </Button>
                                <Button disabled={form.processing} type="button" onClick={() => submit('DIAJUKAN')}>Kirim ke SDM</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Daftar pengajuan saya</CardTitle>
                        <CardDescription>Menampilkan data pengajuan dari backend.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="mb-4 space-y-3" onSubmit={submitFilters}>
                            <div className="grid gap-3 md:grid-cols-2">
                                <Field label="Search">
                                    <Input
                                        placeholder="Maksud tujuan atau kota tujuan"
                                        value={tableFilters.search}
                                        onChange={(event) => updateTableFilter('search', event.target.value)}
                                    />
                                </Field>
                                <Field label="Status">
                                    <Select value={tableFilters.status} onChange={(event) => updateTableFilter('status', event.target.value)}>
                                        <option value="">Semua status</option>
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
                            <table className="w-full min-w-[1040px] text-left text-sm">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-3 py-2.5 font-medium">Kode</th>
                                        <th className="px-3 py-2.5 font-medium">Tujuan</th>
                                        <th className="px-3 py-2.5 font-medium">Rute</th>
                                        <th className="px-3 py-2.5 font-medium">Tanggal</th>
                                        <th className="px-3 py-2.5 font-medium">Estimasi</th>
                                        <th className="px-3 py-2.5 font-medium">Status</th>
                                        <th className="px-3 py-2.5 text-right font-medium">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 bg-white">
                                    {rows.map((trip) => (
                                        <tr className={statusCellClass(trip.status)} key={trip.id}>
                                            <td className="px-3 py-3 font-medium text-slate-950">PD-{trip.id}</td>
                                            <td className="max-w-64 px-3 py-3 text-slate-600">{trip.purpose}</td>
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
                                                <p className="font-normal text-slate-500">{formatMoney(trip.allowance_currency, trip.allowance_per_day)}/hari</p>
                                            </td>
                                            <td className="px-3 py-3">
                                                <Badge className="w-24 justify-center" variant={statusTone[trip.status]}>{trip.status}</Badge>
                                            </td>
                                            <td className="px-3 py-3">
                                                <div className={trip.status === 'DRAFT' ? 'ml-auto grid w-20 grid-cols-2 gap-2' : 'flex justify-end gap-2'}>
                                                    <ActionButton as={Link} href={route('pengajuan.show', trip.id)} label="Detail" preserveScroll variant="outline">
                                                        <Eye aria-hidden="true" className="h-4 w-4" />
                                                    </ActionButton>
                                                    {trip.status === 'DRAFT' && (
                                                        <>
                                                            <ActionButton label="Edit" type="button" variant="secondary" onClick={() => selectTrip(trip)}>
                                                                <Pencil aria-hidden="true" className="h-4 w-4" />
                                                            </ActionButton>
                                                            <ActionButton label="Kirim ke SDM" type="button" onClick={() => {
                                                                router.patch(route('pengajuan.update', trip.id), {
                                                                    purpose: trip.purpose,
                                                                    origin_city_id: trip.origin_city_id,
                                                                    destination_city_id: trip.destination_city_id,
                                                                    departure_date: trip.departure_date?.slice(0, 10),
                                                                    return_date: trip.return_date?.slice(0, 10),
                                                                    status: 'DIAJUKAN',
                                                                }, { preserveScroll: true });
                                                            }}>
                                                                <Send aria-hidden="true" className="h-4 w-4" />
                                                            </ActionButton>
                                                            <ActionButton label="Hapus draft" type="button" variant="outline" onClick={() => router.delete(route('pengajuan.destroy', trip.id), { preserveScroll: true })}>
                                                                <Trash2 aria-hidden="true" className="h-4 w-4" />
                                                            </ActionButton>
                                                        </>
                                                    )}
                                                    {trip.status === 'DIAJUKAN' && (
                                                        <ActionButton
                                                            label="Batalkan pengajuan"
                                                            type="button"
                                                            variant="secondary"
                                                            onClick={() => router.patch(route('pengajuan.cancel', trip.id), {}, { preserveScroll: true })}
                                                        >
                                                            <XCircle aria-hidden="true" className="h-4 w-4" />
                                                        </ActionButton>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {rows.length === 0 && (
                                        <tr>
                                            <td className="px-3 py-6 text-center text-slate-500" colSpan="7">Belum ada data pengajuan.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <Pagination meta={trips} />
                    </CardContent>
                </Card>
            </div>
        </AppShell>
    );
}

function firstCityIdByProvince(cities, province) {
    return cities.find((city) => city.province === province)?.id;
}

function filterCities(cities, province, selectedId) {
    const selected = cities.find((city) => String(city.id) === String(selectedId));
    const filtered = cities
        .filter((city) => city.province === province)
        .slice(0, 120);

    if (selected && !filtered.some((city) => city.id === selected.id)) {
        return [selected, ...filtered];
    }

    return filtered;
}

import StatCard from '@/Components/dashboard/StatCard';
import Pagination from '@/Components/Pagination';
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
import { Select } from '@/Components/ui/select';
import AppShell from '@/Layouts/AppShell';
import { Head, router, useForm } from '@inertiajs/react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

function Field({ label, error, children }) {
    return (
        <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>{label}</span>
            {children}
            {error && <p className="text-xs text-rose-600">{error}</p>}
        </label>
    );
}

function ExcelIcon() {
    return <FileSpreadsheet aria-hidden="true" className="h-4 w-4" />;
}

function FilterDropdown({ id, label, openDropdown, options, value, onChange, onOpenChange }) {
    const open = openDropdown === id;
    const [search, setSearch] = useState('');
    const selected = options.find((option) => option.value === value);
    const filteredOptions = options.filter((option) => option.label.toLowerCase().includes(search.trim().toLowerCase()));

    return (
        <div className="relative">
            <button
                className="flex h-10 w-full items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-left text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                onClick={() => {
                    setSearch('');
                    onOpenChange(open ? null : id);
                }}
                type="button"
            >
                <span className="truncate">{selected?.label ?? label}</span>
                <span className="text-slate-400">v</span>
            </button>
            {open && (
                <div className="absolute z-30 mt-1 w-full rounded-md border border-slate-200 bg-white py-1 shadow-lg">
                    <div className="border-b border-slate-100 p-2">
                        <Input
                            autoFocus
                            placeholder={`Cari ${label.toLowerCase()}`}
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                    <div className="max-h-52 overflow-y-auto">
                        {filteredOptions.map((option) => (
                            <button
                                className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 ${
                                    option.value === value ? 'bg-slate-100 font-medium text-slate-950' : 'text-slate-700'
                                }`}
                                key={option.value}
                                onClick={() => {
                                    onChange(option.value);
                                    onOpenChange(null);
                                    setSearch('');
                                }}
                                type="button"
                            >
                                {option.label}
                            </button>
                        ))}
                        {filteredOptions.length === 0 && (
                            <p className="px-3 py-2 text-sm text-slate-500">Tidak ada pilihan.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default function MasterKotaIndex({ cities, filters = {}, islands = [], provinces = [] }) {
    const rows = cities?.data ?? [];
    const formCardRef = useRef(null);
    const importInputRef = useRef(null);
    const [selectedCity, setSelectedCity] = useState(null);
    const [openFilterDropdown, setOpenFilterDropdown] = useState(null);
    const [tableFilters, setTableFilters] = useState({
        search: filters.search ?? '',
        province: filters.province ?? '',
        island: filters.island ?? '',
        is_foreign: filters.is_foreign ?? '',
        is_active: filters.is_active ?? '',
    });
    const form = useForm({
        name: '',
        latitude: '',
        longitude: '',
        province: '',
        island: '',
        is_foreign: false,
        is_active: true,
    });

    const selectCity = (city) => {
        setSelectedCity(city);
        form.setData({
            name: city.name ?? '',
            latitude: city.latitude ?? '',
            longitude: city.longitude ?? '',
            province: city.province ?? '',
            island: city.island ?? '',
            is_foreign: Boolean(city.is_foreign),
            is_active: Boolean(city.is_active),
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

    const resetForm = () => {
        setSelectedCity(null);
        form.reset();
    };

    const submit = (event) => {
        event.preventDefault();

        if (selectedCity) {
            form.patch(route('master-kota.update', selectedCity.id), { preserveScroll: true });
            return;
        }

        form.post(route('master-kota.store'), { preserveScroll: true, onSuccess: resetForm });
    };

    const submitSearch = (event) => {
        event.preventDefault();

        const filledFilters = Object.fromEntries(
            Object.entries(tableFilters)
                .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
                .filter(([, value]) => value !== ''),
        );

        router.get(
            route('master-kota.index'),
            filledFilters,
            { preserveScroll: true, preserveState: true },
        );
    };

    const resetSearch = () => {
        setTableFilters({
            search: '',
            province: '',
            island: '',
            is_foreign: '',
            is_active: '',
        });
        router.get(route('master-kota.index'), {}, { preserveScroll: true, preserveState: true });
    };

    const updateTableFilter = (key, value) => {
        setTableFilters((current) => ({ ...current, [key]: value }));
    };

    const importCities = (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        router.post(
            route('master-kota.import'),
            { file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    event.target.value = '';
                },
            },
        );
    };

    return (
        <AppShell audience="Admin" title="Master data kota">
            <Head title="Master Kota" />
            <div className="space-y-5">
                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard description="Data dari database" label="Total kota" value={String(cities?.total ?? rows.length)} />
                    <StatCard description="Pada halaman ini" label="Kota domestik" value={String(rows.filter((city) => !city.is_foreign).length)} />
                    <StatCard description="Pada halaman ini" label="Luar negeri" value={String(rows.filter((city) => city.is_foreign).length)} />
                    <StatCard description="Pada halaman ini" label="Kota aktif" value={String(rows.filter((city) => city.is_active).length)} />
                </section>

                <Card ref={formCardRef}>
                    <CardHeader>
                        <CardTitle>{selectedCity ? 'Edit kota' : 'Tambah kota'}</CardTitle>
                        <CardDescription>Data tersimpan langsung ke tabel cities.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-4" onSubmit={submit}>
                            <div className="grid gap-3 md:grid-cols-3">
                                <Field error={form.errors.name} label="Nama kota">
                                    <Input value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} />
                                </Field>
                                <Field error={form.errors.province} label="Provinsi">
                                    <Input value={form.data.province} onChange={(event) => form.setData('province', event.target.value)} />
                                </Field>
                                <Field error={form.errors.island} label="Pulau">
                                    <Input value={form.data.island} onChange={(event) => form.setData('island', event.target.value)} />
                                </Field>
                            </div>
                            <div className="grid gap-3 md:grid-cols-4">
                                <Field error={form.errors.latitude} label="Latitude">
                                    <Input value={form.data.latitude} onChange={(event) => form.setData('latitude', event.target.value)} />
                                </Field>
                                <Field error={form.errors.longitude} label="Longitude">
                                    <Input value={form.data.longitude} onChange={(event) => form.setData('longitude', event.target.value)} />
                                </Field>
                                <Field error={form.errors.is_foreign} label="Luar negeri">
                                    <Select value={form.data.is_foreign ? '1' : '0'} onChange={(event) => form.setData('is_foreign', event.target.value === '1')}>
                                        <option value="0">Tidak</option>
                                        <option value="1">Ya</option>
                                    </Select>
                                </Field>
                                <Field error={form.errors.is_active} label="Status">
                                    <Select value={form.data.is_active ? '1' : '0'} onChange={(event) => form.setData('is_active', event.target.value === '1')}>
                                        <option value="1">Aktif</option>
                                        <option value="0">Nonaktif</option>
                                    </Select>
                                </Field>
                            </div>
                            <div className="flex flex-col justify-end gap-2 sm:flex-row">
                                <Button type="button" variant="outline" onClick={resetForm}>Reset</Button>
                                <Button disabled={form.processing} type="submit">Simpan kota</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                                <CardTitle>Master data kota</CardTitle>
                                <CardDescription>Kota asal dan tujuan pada pengajuan berasal dari data ini.</CardDescription>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    as="a"
                                    className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                    href={route('master-kota.export')}
                                    type="button"
                                    variant="outline"
                                >
                                    <Download aria-hidden="true" className="h-4 w-4" />
                                    Export Excel
                                </Button>
                                <Button as="a" href={route('master-kota.template')} type="button" variant="secondary">
                                    <ExcelIcon />
                                    Template Excel
                                </Button>
                                <Button
                                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                                    type="button"
                                    onClick={() => importInputRef.current?.click()}
                                >
                                    <Upload aria-hidden="true" className="h-4 w-4" />
                                    Import Excel
                                </Button>
                                <input
                                    accept=".xlsx"
                                    className="hidden"
                                    onChange={importCities}
                                    ref={importInputRef}
                                    type="file"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form className="mb-4 space-y-3" onSubmit={submitSearch}>
                            <div className="grid gap-3 md:grid-cols-5">
                                <Field label="Search">
                                    <Input
                                        placeholder="Nama kota, provinsi, pulau"
                                        value={tableFilters.search}
                                        onChange={(event) => updateTableFilter('search', event.target.value)}
                                    />
                                </Field>
                                <Field label="Pulau">
                                    <FilterDropdown
                                        id="island-filter"
                                        label="Semua pulau"
                                        openDropdown={openFilterDropdown}
                                        options={[
                                            { label: 'Semua pulau', value: '' },
                                            ...islands.map((island) => ({ label: island, value: island })),
                                        ]}
                                        value={tableFilters.island}
                                        onChange={(value) => updateTableFilter('island', value)}
                                        onOpenChange={setOpenFilterDropdown}
                                    />
                                </Field>
                                <Field label="Provinsi">
                                    <FilterDropdown
                                        id="province-filter"
                                        label="Semua provinsi"
                                        openDropdown={openFilterDropdown}
                                        options={[
                                            { label: 'Semua provinsi', value: '' },
                                            ...provinces.map((province) => ({ label: province, value: province })),
                                        ]}
                                        value={tableFilters.province}
                                        onChange={(value) => updateTableFilter('province', value)}
                                        onOpenChange={setOpenFilterDropdown}
                                    />
                                </Field>
                                <Field label="Luar negeri">
                                    <Select value={tableFilters.is_foreign} onChange={(event) => updateTableFilter('is_foreign', event.target.value)}>
                                        <option value="">Semua</option>
                                        <option value="0">Tidak</option>
                                        <option value="1">Ya</option>
                                    </Select>
                                </Field>
                                <Field label="Status">
                                    <Select value={tableFilters.is_active} onChange={(event) => updateTableFilter('is_active', event.target.value)}>
                                        <option value="">Semua status</option>
                                        <option value="1">Aktif</option>
                                        <option value="0">Nonaktif</option>
                                    </Select>
                                </Field>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button type="submit">Cari</Button>
                                <Button type="button" variant="outline" onClick={resetSearch}>Reset</Button>
                            </div>
                        </form>
                        <div className="overflow-x-auto rounded-md border border-slate-200">
                            <table className="w-full min-w-[860px] text-left text-sm">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-3 py-2.5 font-medium">Pulau</th>
                                        <th className="px-3 py-2.5 font-medium">Provinsi</th>
                                        <th className="px-3 py-2.5 font-medium">Nama kota</th>
                                        <th className="px-3 py-2.5 font-medium">Koordinat</th>
                                        <th className="px-3 py-2.5 font-medium">Luar negeri</th>
                                        <th className="px-3 py-2.5 font-medium">Status</th>
                                        <th className="px-3 py-2.5 font-medium">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 bg-white">
                                    {rows.map((city) => (
                                        <tr key={city.id}>
                                            <td className="px-3 py-3 text-slate-600">{city.island}</td>
                                            <td className="px-3 py-3 text-slate-600">{city.province}</td>
                                            <td className="px-3 py-3 font-medium text-slate-950">{city.name}</td>
                                            <td className="px-3 py-3 text-slate-600">{city.latitude}, {city.longitude}</td>
                                            <td className="px-3 py-3"><Badge variant={city.is_foreign ? 'warning' : 'secondary'}>{city.is_foreign ? 'Ya' : 'Tidak'}</Badge></td>
                                            <td className="px-3 py-3"><Badge variant={city.is_active ? 'success' : 'danger'}>{city.is_active ? 'Aktif' : 'Nonaktif'}</Badge></td>
                                            <td className="px-3 py-3">
                                                <div className="flex gap-2">
                                                    <Button size="sm" type="button" variant="outline" onClick={() => selectCity(city)}>Edit</Button>
                                                    <Button size="sm" type="button" variant="secondary" onClick={() => router.delete(route('master-kota.destroy', city.id), { preserveScroll: true })}>Hapus</Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {rows.length === 0 && (
                                        <tr>
                                            <td className="px-3 py-6 text-center text-slate-500" colSpan="7">Belum ada data kota.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <Pagination meta={cities} />
                    </CardContent>
                </Card>
            </div>
        </AppShell>
    );
}

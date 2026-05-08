import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/ui/card';
import { Textarea } from '@/Components/ui/textarea';
import AppShell from '@/Layouts/AppShell';
import { formatDate, formatMoney, statusTone } from '@/lib/business-trip';
import { Head, Link, useForm } from '@inertiajs/react';

function DetailItem({ label, children }) {
    return (
        <div>
            <p className="text-xs uppercase text-slate-500">{label}</p>
            <p className="mt-1 font-semibold text-slate-950">{children}</p>
        </div>
    );
}

export default function ApprovalShow({ trip }) {
    const form = useForm({
        status: 'DISETUJUI',
        approval_note: trip.approval_note ?? '',
    });

    const process = (status) => {
        form.transform((data) => ({ ...data, status }));
        form.patch(route('approval.process', trip.id), {
            preserveScroll: true,
            onFinish: () => form.transform((data) => data),
        });
    };

    return (
        <AppShell audience="Divisi SDM" title={`Detail approval PD-${trip.id}`}>
            <Head title={`Approval PD-${trip.id}`} />

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
                <Card>
                    <CardHeader>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                                <CardTitle>{trip.user?.name}</CardTitle>
                                <CardDescription>
                                    {trip.origin_city?.name} ke {trip.destination_city?.name}
                                </CardDescription>
                            </div>
                            <Badge variant={statusTone[trip.status]}>{trip.status}</Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="rounded-md border border-slate-200 p-3 text-sm text-slate-600">
                            <p className="mb-1 text-xs uppercase text-slate-500">Maksud tujuan</p>
                            {trip.purpose}
                        </div>
                        <div className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm md:grid-cols-4">
                            <DetailItem label="Tanggal">
                                {formatDate(trip.departure_date)} - {formatDate(trip.return_date)}
                            </DetailItem>
                            <DetailItem label="Durasi">{trip.duration_days} hari</DetailItem>
                            <DetailItem label="Jarak">{trip.distance_km} km</DetailItem>
                            <DetailItem label="Total uang saku">
                                {formatMoney(trip.allowance_currency, trip.total_allowance)}
                            </DetailItem>
                        </div>
                        <div className="grid gap-3 text-sm md:grid-cols-2">
                            <DetailItem label="Uang saku per hari">
                                {formatMoney(trip.allowance_currency, trip.allowance_per_day)}
                            </DetailItem>
                            <DetailItem label="Diproses oleh">
                                {trip.approver?.name ?? '-'}
                            </DetailItem>
                            <DetailItem label="Waktu approval">
                                {trip.approved_at ? formatDate(trip.approved_at) : '-'}
                            </DetailItem>
                            <DetailItem label="Catatan terakhir">
                                {trip.approval_note ?? '-'}
                            </DetailItem>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Proses pengajuan</CardTitle>
                        <CardDescription>Approve atau reject hanya tersedia untuk status DIAJUKAN.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <label className="space-y-2 text-sm font-medium text-slate-700">
                            <span>Catatan SDM</span>
                            <Textarea value={form.data.approval_note} onChange={(event) => form.setData('approval_note', event.target.value)} />
                            {form.errors.approval_note && <p className="text-xs text-rose-600">{form.errors.approval_note}</p>}
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            <Button disabled={form.processing || trip.status !== 'DIAJUKAN'} type="button" variant="outline" onClick={() => process('DITOLAK')}>
                                Tolak
                            </Button>
                            <Button disabled={form.processing || trip.status !== 'DIAJUKAN'} type="button" onClick={() => process('DISETUJUI')}>
                                Setujui
                            </Button>
                        </div>
                        <Button as={Link} className="w-full" href={route('approval.index')} variant="secondary">
                            Kembali
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </AppShell>
    );
}

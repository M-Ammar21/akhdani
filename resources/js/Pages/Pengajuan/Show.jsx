import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/ui/card';
import AppShell from '@/Layouts/AppShell';
import { formatDate, formatMoney, statusTone } from '@/lib/business-trip';
import { Head, Link } from '@inertiajs/react';

function DetailItem({ label, children }) {
    return (
        <div>
            <p className="text-xs uppercase text-slate-500">{label}</p>
            <p className="mt-1 font-semibold text-slate-950">{children}</p>
        </div>
    );
}

export default function PengajuanShow({ trip }) {
    return (
        <AppShell audience="Pegawai" title={`Detail pengajuan PD-${trip.id}`}>
            <Head title={`Pengajuan PD-${trip.id}`} />

            <div className="space-y-5">
                <Card>
                    <CardHeader>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                                <CardTitle>{trip.purpose}</CardTitle>
                                <CardDescription>
                                    {trip.origin_city?.name} ke {trip.destination_city?.name}
                                </CardDescription>
                            </div>
                            <Badge variant={statusTone[trip.status]}>{trip.status}</Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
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
                            <DetailItem label="Kota asal">
                                {trip.origin_city?.name}, {trip.origin_city?.province}
                            </DetailItem>
                            <DetailItem label="Kota tujuan">
                                {trip.destination_city?.name}, {trip.destination_city?.province}
                            </DetailItem>
                            <DetailItem label="Uang saku per hari">
                                {formatMoney(trip.allowance_currency, trip.allowance_per_day)}
                            </DetailItem>
                            <DetailItem label="Diproses oleh">
                                {trip.approver?.name ?? '-'}
                            </DetailItem>
                        </div>

                        {trip.approval_note && (
                            <div className="rounded-md border border-slate-200 p-3 text-sm text-slate-600">
                                <p className="mb-1 text-xs uppercase text-slate-500">Catatan SDM</p>
                                {trip.approval_note}
                            </div>
                        )}

                        <div className="flex justify-end">
                            <Button as={Link} href={route('pengajuan.index')} variant="outline">
                                Kembali
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppShell>
    );
}

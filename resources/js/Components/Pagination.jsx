import { Button } from '@/Components/ui/button';
import { Link } from '@inertiajs/react';

function labelText(label) {
    return label
        .replace('&laquo; Previous', 'Sebelumnya')
        .replace('Next &raquo;', 'Berikutnya');
}

export default function Pagination({ meta }) {
    const links = meta?.links ?? [];

    if (!meta || links.length <= 3) {
        return null;
    }

    return (
        <div className="flex flex-col gap-3 border-t border-slate-200 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
                Menampilkan {meta.from ?? 0}-{meta.to ?? 0} dari {meta.total ?? 0} data
            </p>
            <div className="flex flex-wrap gap-2">
                {links.map((link, index) => (
                    <Button
                        as={link.url ? Link : 'button'}
                        className={link.active ? 'bg-slate-900 text-white hover:bg-slate-800' : ''}
                        disabled={!link.url}
                        href={link.url ?? undefined}
                        key={`${link.label}-${index}`}
                        preserveScroll
                        size="sm"
                        type={link.url ? undefined : 'button'}
                        variant={link.active ? 'default' : 'outline'}
                    >
                        {labelText(link.label)}
                    </Button>
                ))}
            </div>
        </div>
    );
}

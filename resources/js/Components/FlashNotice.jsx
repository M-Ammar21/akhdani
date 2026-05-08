import { usePage } from '@inertiajs/react';

const variants = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    error: 'border-rose-200 bg-rose-50 text-rose-700',
};

export default function FlashNotice() {
    const { flash = {} } = usePage().props;
    const type = flash.error ? 'error' : 'success';
    const message = flash.error ?? flash.success;

    if (!message) {
        return null;
    }

    return (
        <div className={`rounded-md border px-3 py-3 text-sm ${variants[type]}`}>
            {message}
        </div>
    );
}

import { Input } from '@/Components/ui/input';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

export function PasswordInput({ className, ...props }) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <Input
                className={`pr-10 ${className ?? ''}`}
                type={visible ? 'text' : 'password'}
                {...props}
            />
            <button
                aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                onClick={() => setVisible((current) => !current)}
                type="button"
            >
                {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
        </div>
    );
}

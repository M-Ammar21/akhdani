import Sidebar from '@/Components/dashboard/Sidebar';
import FlashNotice from '@/Components/FlashNotice';
import { Button } from '@/Components/ui/button';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

function HeaderIcon({ name, className = 'h-4 w-4' }) {
    const icons = {
        filter: (
            <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
        ),
        plus: (
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        ),
    };

    return (
        <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24">
            {icons[name]}
        </svg>
    );
}

export default function AppShell({ audience = 'Operasional SDM', children, title }) {
    const { props } = usePage();
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const isEmployee = props.auth?.user?.primary_role === 'PEGAWAI';

    return (
        <AuthenticatedLayout showTopNav={false}>
            <div className="min-h-screen bg-slate-50">
                <Sidebar
                    collapsed={sidebarCollapsed}
                    onCollapsedChange={setSidebarCollapsed}
                />

                <div
                    className={`mx-auto max-w-[90rem] px-4 py-5 transition-[padding-left] duration-200 sm:px-6 lg:px-8 ${
                        sidebarCollapsed ? 'lg:pl-28' : 'lg:pl-64'
                    }`}
                >
                    <main className="space-y-5">
                        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">
                                    {audience}
                                </p>
                                <h2 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">
                                    {title}
                                </h2>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button variant="outline">
                                    <HeaderIcon name="filter" />
                                    Filter
                                </Button>
                                {isEmployee && (
                                    <Button as={Link} href="/pengajuan">
                                        <HeaderIcon name="plus" />
                                        Buat pengajuan
                                    </Button>
                                )}
                            </div>
                        </section>

                        <FlashNotice />

                        {children}
                    </main>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

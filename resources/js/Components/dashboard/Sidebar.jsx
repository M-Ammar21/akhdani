import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

function Icon({ name, className = 'h-4 w-4' }) {
    const icons = {
        panel: (
            <>
                <rect height="16" rx="2" stroke="currentColor" strokeWidth="2" width="18" x="3" y="4" />
                <path d="M9 4v16" stroke="currentColor" strokeWidth="2" />
            </>
        ),
        chart: (
            <path d="M5 19V9M12 19V5M19 19v-7" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
        ),
        plane: (
            <path d="M3 13 21 4l-5 16-4-7-7-1Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
        ),
        check: (
            <path d="m5 12 4 4L19 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        ),
        map: (
            <path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Zm0 0V3m6 18V6" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
        ),
        users: (
            <>
                <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="2" />
                <path d="M3 19c.7-3.1 2.6-5 6-5s5.3 1.9 6 5" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
                <path d="M16 11a2.5 2.5 0 1 0 0-5" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
                <path d="M17 15c2.2.4 3.5 1.7 4 4" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
            </>
        ),
        file: (
            <path d="M6 3h8l4 4v14H6V3Zm8 0v5h4" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
        ),
    };

    return (
        <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24">
            {icons[name]}
        </svg>
    );
}

function SidebarLogo() {
    return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md">
            <div className="relative h-6 w-6">
                <div className="absolute right-0 top-0 h-2.5 w-3 -skew-x-12 rounded-sm bg-slate-500" />
                <div className="absolute right-1 top-2 h-2.5 w-3 -skew-x-12 rounded-sm bg-slate-400" />
                <div className="absolute bottom-0.5 right-2.5 h-2.5 w-3 -skew-x-12 rounded-sm bg-orange-500" />
                <div className="absolute -bottom-1 right-4 h-2.5 w-3 -skew-x-12 rounded-sm bg-orange-400" />
            </div>
        </div>
    );
}

const sidebarItems = [
    ['Dashboard', 'chart', '/dashboard', ['DIVISI-SDM', 'PEGAWAI']],
    ['Pengajuan', 'plane', '/pengajuan', ['PEGAWAI']],
    ['Approval', 'check', '/approval', ['DIVISI-SDM']],
    ['Master kota', 'map', '/master-kota', ['DIVISI-SDM']],
    ['User', 'users', '/users', ['DIVISI-SDM']],
    ['Laporan', 'file', '/reports', ['DIVISI-SDM']],
];

export default function Sidebar({ collapsed, onCollapsedChange }) {
    const { props, url } = usePage();
    const user = props.auth?.user;
    const userRole = user?.primary_role;
    const visibleItems = sidebarItems.filter(([, , , roles]) => roles.includes(userRole));
    const [profileOpen, setProfileOpen] = useState(false);
    const initials = (user?.name ?? 'User')
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div
            className={`fixed inset-y-0 left-0 z-40 hidden border-r border-slate-200 bg-white shadow-sm transition-[width] duration-200 lg:block ${
                collapsed ? 'w-20' : 'w-60'
            }`}
        >
            <aside className="relative flex h-full flex-col p-3">
                <div className={`mb-5 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
                    <div className="flex min-w-0 items-center gap-3">
                        <SidebarLogo />
                        {!collapsed && (
                            <div className="min-w-0">
                                <p className="truncate text-lg font-semibold tracking-normal text-slate-600">
                                    AKHDANI
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                    Operasional SDM
                                </p>
                            </div>
                        )}
                    </div>
                    {!collapsed && (
                        <button
                            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                            onClick={() => onCollapsedChange(true)}
                            title="Collapse sidebar"
                            type="button"
                        >
                            <Icon name="panel" />
                        </button>
                    )}
                </div>

                {collapsed && (
                    <button
                        className="mb-4 flex h-10 w-full items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        onClick={() => onCollapsedChange(false)}
                        title="Expand sidebar"
                        type="button"
                    >
                        <Icon name="panel" />
                    </button>
                )}

                <nav className="flex-1 space-y-1">
                    {visibleItems.map(([item, icon, href]) => {
                        const active = url.startsWith(href);

                        return (
                            <Link
                                className={`flex h-10 w-full items-center rounded-md text-sm transition-colors ${
                                    collapsed ? 'justify-center px-0' : 'gap-3 px-3'
                                } ${
                                    active
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                                href={href}
                                key={item}
                                title={collapsed ? item : undefined}
                            >
                                <Icon name={icon} />
                                {!collapsed && <span>{item}</span>}
                            </Link>
                        );
                    })}
                </nav>

                <div className={`border-t border-slate-200 pt-3 ${collapsed ? 'text-center' : ''}`}>
                    {profileOpen && (
                        <div
                            className={`absolute bottom-16 z-50 rounded-md border border-slate-200 bg-white p-3 text-left shadow-lg ${
                                collapsed ? 'left-3 w-56' : 'left-3 right-3'
                            }`}
                        >
                            <div className="rounded-md bg-slate-50 p-3">
                                <p className="truncate text-sm font-semibold text-slate-950">
                                    {user?.name ?? 'User'}
                                </p>
                                <p className="mt-1 truncate text-xs text-slate-500">
                                    @{user?.username ?? '-'}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                    {user?.email ?? '-'}
                                </p>
                            </div>
                            <Link
                                as="button"
                                className="mt-3 flex h-9 w-full items-center justify-center rounded-md bg-rose-50 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100"
                                href={route('logout')}
                                method="post"
                            >
                                Log Out
                            </Link>
                        </div>
                    )}
                    <button
                        className={`flex w-full items-center rounded-md p-1.5 transition-colors hover:bg-slate-100 ${
                            collapsed ? 'justify-center' : 'gap-3 text-left'
                        }`}
                        title="Profil"
                        type="button"
                        onClick={() => setProfileOpen((current) => !current)}
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                            {initials}
                        </span>
                        {!collapsed && (
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-950">
                                    {user?.name ?? 'User'}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                    {userRole ?? 'Role'}
                                </p>
                            </div>
                        )}
                    </button>
                </div>
            </aside>
        </div>
    );
}

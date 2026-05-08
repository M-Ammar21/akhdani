import { cn } from '@/lib/utils';

export function ChartContainer({ children, className, config }) {
    const chartVars = Object.entries(config ?? {}).reduce(
        (vars, [key, item]) => ({
            ...vars,
            [`--color-${key}`]: item.color,
        }),
        {},
    );

    return (
        <div
            className={cn('h-[260px] w-full text-xs', className)}
            style={chartVars}
        >
            {children}
        </div>
    );
}

export function ChartTooltipContent({ active, indicator = 'dot', label, payload }) {
    if (!active || !payload?.length) {
        return null;
    }

    return (
        <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-md">
            <p className="mb-2 font-medium text-slate-950">{label}</p>
            <div className="space-y-1.5">
                {payload.map((item) => (
                    <div
                        className="flex min-w-36 items-center justify-between gap-4"
                        key={item.dataKey}
                    >
                        <span className="flex items-center gap-2 text-slate-600">
                            <span
                                className={cn(
                                    'h-2.5 w-2.5 rounded-full',
                                    indicator === 'line' && 'h-0.5 w-4 rounded-none',
                                )}
                                style={{ backgroundColor: item.color }}
                            />
                            {item.name}
                        </span>
                        <span className="font-medium text-slate-950">
                            {item.value}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function ChartLegendContent({ payload }) {
    if (!payload?.length) {
        return null;
    }

    return (
        <div className="flex items-center justify-center gap-4 pt-2 text-xs text-slate-600">
            {payload.map((item) => (
                <div className="flex items-center gap-2" key={item.value}>
                    <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                    />
                    <span>{item.value}</span>
                </div>
            ))}
        </div>
    );
}

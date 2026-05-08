import { cn } from "@/lib/utils";
import { forwardRef } from "react";

export const Card = forwardRef(function Card({ className, ...props }, ref) {
    return (
        <div
            className={cn(
                "rounded-md border border-slate-200 bg-white text-slate-950 shadow-sm",
                className,
            )}
            ref={ref}
            {...props}
        />
    );
});

export function CardHeader({ className, ...props }) {
    return (
        <div
            className={cn("flex flex-col space-y-1.5 p-4", className)}
            {...props}
        />
    );
}

export function CardTitle({ className, ...props }) {
    return (
        <h3
            className={cn(
                "text-base font-semibold leading-none tracking-normal",
                className,
            )}
            {...props}
        />
    );
}

export function CardDescription({ className, ...props }) {
    return <p className={cn("text-sm text-slate-500", className)} {...props} />;
}

export function CardContent({ className, ...props }) {
    return <div className={cn("p-4 pt-0", className)} {...props} />;
}

export function CardFooter({ className, ...props }) {
    return (
        <div
            className={cn("flex items-center p-4 pt-0", className)}
            {...props}
        />
    );
}

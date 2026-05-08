import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogPanel,
    Transition,
    TransitionChild,
} from '@headlessui/react';

export function AlertDialog({ children, open = false, onOpenChange = () => {} }) {
    return (
        <Transition show={open} leave="duration-200">
            <Dialog
                as="div"
                className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
                onClose={() => onOpenChange(false)}
            >
                <TransitionChild
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="absolute inset-0 bg-slate-950/50" />
                </TransitionChild>

                <TransitionChild
                    enter="ease-out duration-200"
                    enterFrom="opacity-0 scale-95"
                    enterTo="opacity-100 scale-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100 scale-100"
                    leaveTo="opacity-0 scale-95"
                >
                    <DialogPanel className="relative w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg">
                        {children}
                    </DialogPanel>
                </TransitionChild>
            </Dialog>
        </Transition>
    );
}

export function AlertDialogHeader({ children }) {
    return <div className="space-y-2 text-center sm:text-left">{children}</div>;
}

export function AlertDialogTitle({ children }) {
    return <h2 className="text-lg font-semibold text-slate-950">{children}</h2>;
}

export function AlertDialogDescription({ children }) {
    return <p className="text-sm text-slate-500">{children}</p>;
}

export function AlertDialogFooter({ children }) {
    return <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{children}</div>;
}

export function AlertDialogCancel({ children = 'Batal', ...props }) {
    return (
        <Button type="button" variant="outline" {...props}>
            {children}
        </Button>
    );
}

export function AlertDialogAction({ children, ...props }) {
    return (
        <Button type="button" {...props}>
            {children}
        </Button>
    );
}

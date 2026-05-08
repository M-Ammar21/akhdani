import InputError from '@/Components/InputError';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { PasswordInput } from '@/Components/ui/password-input';
import { Head, Link, useForm } from '@inertiajs/react';

function AkhdaniLogo() {
    return (
        <div className="flex items-center justify-center gap-3">
            <h1 className="text-4xl font-semibold tracking-normal text-slate-600">
                AKHDANI
            </h1>
            <div className="relative h-10 w-10">
                <div className="absolute right-0 top-0 h-4 w-5 -skew-x-12 rounded-sm bg-slate-500" />
                <div className="absolute right-2 top-3 h-4 w-5 -skew-x-12 rounded-sm bg-slate-400" />
                <div className="absolute bottom-1 right-4 h-4 w-5 -skew-x-12 rounded-sm bg-orange-500" />
                <div className="absolute -bottom-2 right-6 h-4 w-5 -skew-x-12 rounded-sm bg-orange-400" />
            </div>
        </div>
    );
}

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (event) => {
        event.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10 sm:px-6">
            <Head title="Log in" />

            <div className="my-6 w-full max-w-md rounded-lg border border-gray-100 bg-white px-8 py-10 shadow-sm sm:px-12 sm:py-14">
                <div className="mb-10 sm:mb-12">
                    <AkhdaniLogo />
                </div>

                {status && (
                    <div className="mb-4 rounded-md bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                        {status}
                    </div>
                )}

                <form className="space-y-5" onSubmit={submit}>
                    <div>
                        <Input
                            autoComplete="email"
                            autoFocus
                            className="h-14 rounded-xl border border-gray-200 bg-gray-50 px-5 py-4 text-base text-slate-600 placeholder:text-gray-300 focus:border-sky-300 focus:ring-2 focus:ring-sky-400"
                            name="email"
                            placeholder="Email"
                            type="email"
                            value={data.email}
                            onChange={(event) => setData('email', event.target.value)}
                        />
                        <InputError className="mt-2" message={errors.email} />
                    </div>

                    <div>
                        <PasswordInput
                            autoComplete="current-password"
                            className="h-14 rounded-xl border border-gray-200 bg-gray-50 px-5 py-4 text-base text-slate-600 placeholder:text-gray-300 focus:border-sky-300 focus:ring-2 focus:ring-sky-400"
                            name="password"
                            placeholder="Password"
                            value={data.password}
                            onChange={(event) => setData('password', event.target.value)}
                        />
                        <InputError className="mt-2" message={errors.password} />
                    </div>

                    <Button
                        className="mt-5 h-14 w-full rounded-xl bg-[#29A0DA] py-4 text-base font-medium text-white shadow-md hover:bg-sky-500"
                        disabled={processing}
                        type="submit"
                    >
                        Log In
                    </Button>
                </form>

                {canResetPassword && (
                    <div className="mt-6 text-center">
                        <Link
                            className="text-sm text-sky-400 transition-colors hover:text-sky-600"
                            href={route('password.request')}
                        >
                            Lupa password ?
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}

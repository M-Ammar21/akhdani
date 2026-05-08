import Pagination from "@/Components/Pagination";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/Components/ui/alert-dialog";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { PasswordInput } from "@/Components/ui/password-input";
import { Select } from "@/Components/ui/select";
import AppShell from "@/Layouts/AppShell";
import { Head, router, useForm } from "@inertiajs/react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { useRef, useState } from "react";

const roleTone = {
    PEGAWAI: "secondary",
    "DIVISI-SDM": "warning",
};

function Field({ label, error, children }) {
    return (
        <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>{label}</span>
            {children}
            {error && <p className="text-xs text-rose-600">{error}</p>}
        </label>
    );
}

function ExcelIcon() {
    return <FileSpreadsheet aria-hidden="true" className="h-4 w-4" />;
}

export default function UsersIndex({ users, roles = [], filters = {} }) {
    const rows = users?.data ?? [];
    const formCardRef = useRef(null);
    const importInputRef = useRef(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [resetPasswordDialogOpen, setResetPasswordDialogOpen] =
        useState(false);
    const [tableFilters, setTableFilters] = useState({
        search: filters.search ?? "",
        role: filters.role ?? "",
        is_active: filters.is_active ?? "",
    });
    const form = useForm({
        name: "",
        username: "",
        email: "",
        role: roles[0] ?? "PEGAWAI",
        is_active: true,
        password: "",
        password_confirmation: "",
    });

    const selectUser = (user) => {
        setSelectedUser(user);
        form.setData({
            name: user.name ?? "",
            username: user.username ?? "",
            email: user.email ?? "",
            role: user.role ?? "PEGAWAI",
            is_active: Boolean(user.is_active),
            password: "",
            password_confirmation: "",
        });
        scrollToForm();
    };

    const scrollToForm = () => {
        window.requestAnimationFrame(() => {
            formCardRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        });
    };

    const resetForm = () => {
        setSelectedUser(null);
        form.reset();
        form.setData("role", roles[0] ?? "PEGAWAI");
        form.setData("is_active", true);
    };

    const submit = (event) => {
        event.preventDefault();

        if (selectedUser) {
            form.patch(route("users.update", selectedUser.id), {
                preserveScroll: true,
            });
            return;
        }

        form.post(route("users.store"), {
            preserveScroll: true,
            onSuccess: resetForm,
        });
    };

    const resetPassword = () => {
        if (!selectedUser) {
            return;
        }

        router.patch(
            route("users.reset-password", selectedUser.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => setResetPasswordDialogOpen(false),
            },
        );
    };

    const submitFilters = (event) => {
        event.preventDefault();

        const filledFilters = Object.fromEntries(
            Object.entries(tableFilters)
                .map(([key, value]) => [
                    key,
                    typeof value === "string" ? value.trim() : value,
                ])
                .filter(([, value]) => value !== ""),
        );

        router.get(route("users.index"), filledFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        setTableFilters({
            search: "",
            role: "",
            is_active: "",
        });
        router.get(route("users.index"), {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const updateTableFilter = (key, value) => {
        setTableFilters((current) => ({ ...current, [key]: value }));
    };

    const importUsers = (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        router.post(
            route("users.import"),
            { file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    event.target.value = "";
                },
            },
        );
    };

    return (
        <AppShell audience="Admin" title="Manajemen user">
            <Head title="Users" />

            <div className="space-y-5">
                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    <Card>
                        <CardHeader className="pb-1">
                            <CardDescription>Total user</CardDescription>
                            <CardTitle className="text-xl">
                                {users?.total ?? rows.length}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-slate-500">
                                Data dari database
                            </p>
                        </CardContent>
                    </Card>
                    {roles.map((role) => (
                        <Card key={role}>
                            <CardHeader className="pb-1">
                                <CardDescription>{role}</CardDescription>
                                <CardTitle className="text-xl">
                                    {
                                        rows.filter(
                                            (user) => user.role === role,
                                        ).length
                                    }
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-slate-500">
                                    Pada halaman ini
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <Card ref={formCardRef}>
                    <CardHeader>
                        <CardTitle>
                            {selectedUser ? "Edit user" : "Tambah user"}
                        </CardTitle>
                        <CardDescription>
                            Data tersimpan langsung ke tabel users.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-4" onSubmit={submit}>
                            <div className="grid gap-3 md:grid-cols-4">
                                <Field
                                    error={form.errors.name}
                                    label="Nama lengkap"
                                >
                                    <Input
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                "name",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>
                                <Field
                                    error={form.errors.username}
                                    label="Username"
                                >
                                    <Input
                                        value={form.data.username}
                                        onChange={(event) =>
                                            form.setData(
                                                "username",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>
                                <Field error={form.errors.role} label="Role">
                                    <Select
                                        value={form.data.role}
                                        onChange={(event) =>
                                            form.setData(
                                                "role",
                                                event.target.value,
                                            )
                                        }
                                    >
                                        {roles.map((role) => (
                                            <option key={role} value={role}>
                                                {role}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                                <Field
                                    error={form.errors.is_active}
                                    label="Status"
                                >
                                    <Select
                                        value={form.data.is_active ? "1" : "0"}
                                        onChange={(event) =>
                                            form.setData(
                                                "is_active",
                                                event.target.value === "1",
                                            )
                                        }
                                    >
                                        <option value="1">Aktif</option>
                                        <option value="0">Nonaktif</option>
                                    </Select>
                                </Field>
                            </div>

                            <div className="grid gap-3 md:grid-cols-3">
                                <Field error={form.errors.email} label="Email">
                                    <Input
                                        type="email"
                                        value={form.data.email}
                                        onChange={(event) =>
                                            form.setData(
                                                "email",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>
                                <Field
                                    error={form.errors.password}
                                    label={
                                        selectedUser
                                            ? "Password baru"
                                            : "Password"
                                    }
                                >
                                    <PasswordInput
                                        value={form.data.password}
                                        onChange={(event) =>
                                            form.setData(
                                                "password",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>
                                <Field
                                    error={form.errors.password_confirmation}
                                    label="Konfirmasi password"
                                >
                                    <PasswordInput
                                        value={form.data.password_confirmation}
                                        onChange={(event) =>
                                            form.setData(
                                                "password_confirmation",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>
                            </div>

                            <div className="flex flex-col justify-end gap-2 sm:flex-row">
                                {selectedUser && (
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() =>
                                            setResetPasswordDialogOpen(true)
                                        }
                                    >
                                        Reset password
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={resetForm}
                                >
                                    User baru
                                </Button>
                                <Button
                                    disabled={form.processing}
                                    type="submit"
                                >
                                    Simpan user
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                                <CardTitle>Daftar user</CardTitle>
                                <CardDescription>
                                    Menampilkan data user dari backend.
                                </CardDescription>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    as="a"
                                    className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                    href={route("users.export")}
                                    type="button"
                                    variant="outline"
                                >
                                    <Download aria-hidden="true" className="h-4 w-4" />
                                    Export Excel
                                </Button>
                                <Button
                                    as="a"
                                    href={route("users.template")}
                                    type="button"
                                    variant="secondary"
                                >
                                    <ExcelIcon />
                                    Template Excel
                                </Button>
                                <Button
                                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                                    type="button"
                                    onClick={() => importInputRef.current?.click()}
                                >
                                    <Upload aria-hidden="true" className="h-4 w-4" />
                                    Import Excel
                                </Button>
                                <input
                                    accept=".xlsx"
                                    className="hidden"
                                    onChange={importUsers}
                                    ref={importInputRef}
                                    type="file"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form className="mb-4 space-y-3" onSubmit={submitFilters}>
                            <div className="grid gap-3 md:grid-cols-3">
                                <Field label="Search">
                                    <Input
                                        placeholder="Nama atau username"
                                        value={tableFilters.search}
                                        onChange={(event) =>
                                            updateTableFilter(
                                                "search",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>
                                <Field label="Role">
                                    <Select
                                        value={tableFilters.role}
                                        onChange={(event) =>
                                            updateTableFilter(
                                                "role",
                                                event.target.value,
                                            )
                                        }
                                    >
                                        <option value="">Semua role</option>
                                        {roles.map((role) => (
                                            <option key={role} value={role}>
                                                {role}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                                <Field label="Status">
                                    <Select
                                        value={tableFilters.is_active}
                                        onChange={(event) =>
                                            updateTableFilter(
                                                "is_active",
                                                event.target.value,
                                            )
                                        }
                                    >
                                        <option value="">Semua status</option>
                                        <option value="1">Aktif</option>
                                        <option value="0">Nonaktif</option>
                                    </Select>
                                </Field>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button type="submit">Cari</Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={resetFilters}
                                >
                                    Reset
                                </Button>
                            </div>
                        </form>
                        <div className="overflow-x-auto rounded-md border border-slate-200">
                            <table className="w-full min-w-[920px] table-fixed text-left text-sm">
                                <colgroup>
                                    <col className="w-[30%]" />
                                    <col className="w-[24%]" />
                                    <col className="w-[18%]" />
                                    <col className="w-[12%]" />
                                    <col className="w-[16%]" />
                                </colgroup>
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-3 py-2.5 font-medium">
                                            Nama
                                        </th>
                                        <th className="px-3 py-2.5 font-medium">
                                            Username
                                        </th>
                                        <th className="px-3 py-2.5 font-medium">
                                            Role
                                        </th>
                                        <th className="px-3 py-2.5 font-medium">
                                            Status
                                        </th>
                                        <th className="px-3 py-2.5 text-right font-medium">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 bg-white">
                                    {rows.map((user) => (
                                        <tr key={user.id}>
                                            <td className="truncate px-3 py-3 font-medium text-slate-950">
                                                {user.name}
                                            </td>
                                            <td className="truncate px-3 py-3 text-slate-600">
                                                {user.username}
                                            </td>
                                            <td className="px-3 py-3">
                                                <Badge
                                                    variant={
                                                        roleTone[user.role]
                                                    }
                                                >
                                                    {user.role}
                                                </Badge>
                                            </td>
                                            <td className="px-3 py-3">
                                                <Badge
                                                    variant={
                                                        user.is_active
                                                            ? "success"
                                                            : "danger"
                                                    }
                                                >
                                                    {user.is_active
                                                        ? "Aktif"
                                                        : "Nonaktif"}
                                                </Badge>
                                            </td>
                                            <td className="px-3 py-3">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() =>
                                                            selectUser(user)
                                                        }
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        type="button"
                                                        variant="secondary"
                                                        onClick={() =>
                                                            router.delete(
                                                                route(
                                                                    "users.destroy",
                                                                    user.id,
                                                                ),
                                                                {
                                                                    preserveScroll: true,
                                                                },
                                                            )
                                                        }
                                                    >
                                                        Nonaktifkan
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {rows.length === 0 && (
                                        <tr>
                                            <td
                                                className="px-3 py-6 text-center text-slate-500"
                                                colSpan="5"
                                            >
                                                Belum ada data user.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <Pagination meta={users} />
                    </CardContent>
                </Card>
            </div>

            <AlertDialog
                open={resetPasswordDialogOpen}
                onOpenChange={setResetPasswordDialogOpen}
            >
                <AlertDialogHeader>
                    <AlertDialogTitle>Reset password user?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Password{" "}
                        <strong className="font-black text-slate-700">
                            {selectedUser?.username ?? "user"}
                        </strong>{" "}
                        akan direset ke password default:{" "}
                        <strong className="font-mono font-black text-slate-950">
                            password
                        </strong>
                        . User dapat login kembali menggunakan password
                        tersebut.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel
                        onClick={() => setResetPasswordDialogOpen(false)}
                    >
                        Batal
                    </AlertDialogCancel>
                    <AlertDialogAction onClick={resetPassword}>
                        Reset password
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialog>
        </AppShell>
    );
}

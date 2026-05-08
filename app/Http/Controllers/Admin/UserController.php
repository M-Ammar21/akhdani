<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Exports\Templates\UserTemplateExport;
use App\Exports\UsersExport;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Jobs\ImportUsersFromExcel;
use App\Models\ExcelImport;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $users = User::query()
            ->with('roles')
            ->when($request->string('search')->isNotEmpty(), function ($query) use ($request) {
                $search = $request->string('search')->toString();

                $query->where(fn ($query) => $query
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('username', 'like', "%{$search}%")
                );
            })
            ->when($request->filled('role'), fn ($query) => $query->role($request->string('role')->toString()))
            ->when($request->filled('is_active'), fn ($query) => $query->where('is_active', $request->boolean('is_active')))
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn (User $user) => [
                ...$user->toArray(),
                'role' => $user->primary_role,
            ]);

        return Inertia::render('Users/Index', [
            'users' => $users,
            'roles' => User::ROLES,
            'filters' => $request->only(['search', 'role', 'is_active']),
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $role = $data['role'];
        unset($data['role']);

        User::create($data)->syncRoles([$role]);

        return back()->with('success', 'User berhasil dibuat.');
    }

    public function export(): BinaryFileResponse
    {
        return Excel::download(new UsersExport(), 'users.xlsx');
    }

    public function template(): BinaryFileResponse
    {
        return Excel::download(new UserTemplateExport(), 'template-users.xlsx');
    }

    public function import(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'mimes:xlsx', 'max:5120'],
        ]);
        $import = ExcelImport::create([
            'type' => ExcelImport::TYPE_USERS,
            'filename' => $validated['file']->getClientOriginalName(),
            'status' => ExcelImport::STATUS_QUEUED,
            'message' => 'Import user masuk antrean.',
        ]);

        ImportUsersFromExcel::dispatch($validated['file']->store('imports'), $import->id);

        return back()->with('success', 'Import sedang diproses di background. Refresh halaman untuk melihat data terbaru.');
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $data = $request->validated();

        if (blank($data['password'] ?? null)) {
            unset($data['password']);
        }

        $role = $data['role'];
        unset($data['role']);

        $user->update($data);
        $user->syncRoles([$role]);

        return back()->with('success', 'User berhasil diperbarui.');
    }

    public function resetPassword(User $user): RedirectResponse
    {
        $user->update([
            'password' => Hash::make('password'),
        ]);

        return back()->with('success', 'Password user berhasil direset ke password default.');
    }

    public function destroy(User $user): RedirectResponse
    {
        abort_if($user->id === auth()->id(), 422, 'User aktif tidak dapat menonaktifkan akun sendiri.');

        $user->update(['is_active' => false]);

        return back()->with('success', 'User berhasil dinonaktifkan.');
    }
}

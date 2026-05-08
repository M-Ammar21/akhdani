<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();

        collect(User::ROLES)->each(function (string $role) use ($now): void {
            DB::table('roles')->updateOrInsert(
                ['name' => $role, 'guard_name' => 'web'],
                ['created_at' => $now, 'updated_at' => $now],
            );
        });

        $roles = DB::table('roles')
            ->whereIn('name', User::ROLES)
            ->pluck('id', 'name');

        DB::table('users')
            ->whereIn('role', User::ROLES)
            ->orderBy('id')
            ->get(['id', 'role'])
            ->each(function (object $user) use ($roles): void {
                DB::table('model_has_roles')->updateOrInsert([
                    'role_id' => $roles[$user->role],
                    'model_type' => User::class,
                    'model_id' => $user->id,
                ]);
            });
    }

    public function down(): void
    {
        DB::table('model_has_roles')
            ->where('model_type', User::class)
            ->delete();

        DB::table('roles')
            ->whereIn('name', User::ROLES)
            ->delete();
    }
};

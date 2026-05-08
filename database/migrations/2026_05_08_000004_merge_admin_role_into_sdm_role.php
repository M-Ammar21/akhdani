<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('users')
            ->where('role', 'ADMIN')
            ->update(['role' => User::ROLE_SDM]);

        $sdmRoleId = DB::table('roles')
            ->where('name', User::ROLE_SDM)
            ->where('guard_name', 'web')
            ->value('id');

        if (! $sdmRoleId) {
            $sdmRoleId = DB::table('roles')->insertGetId([
                'name' => User::ROLE_SDM,
                'guard_name' => 'web',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $adminRoleId = DB::table('roles')
            ->where('name', 'ADMIN')
            ->where('guard_name', 'web')
            ->value('id');

        if ($adminRoleId) {
            DB::table('model_has_roles')
                ->where('role_id', $adminRoleId)
                ->update(['role_id' => $sdmRoleId]);

            DB::table('roles')->where('id', $adminRoleId)->delete();
        }
    }

    public function down(): void
    {
        //
    }
};

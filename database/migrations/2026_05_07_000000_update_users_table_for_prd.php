<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'username')) {
                $table->string('username')->nullable()->unique()->after('name');
            }

            if (! Schema::hasColumn('users', 'role')) {
                $table->string('role')->default('PEGAWAI')->index()->after('password');
            }

            if (! Schema::hasColumn('users', 'is_active')) {
                $table->boolean('is_active')->default(true)->index()->after('role');
            }
        });

        DB::table('users')
            ->whereNull('username')
            ->orderBy('id')
            ->get(['id', 'name', 'email'])
            ->each(function (object $user): void {
                $base = $user->email
                    ? Str::before($user->email, '@')
                    : Str::slug($user->name, '_');

                DB::table('users')
                    ->where('id', $user->id)
                    ->update([
                        'username' => $base ?: 'user_'.$user->id,
                        'role' => 'PEGAWAI',
                        'is_active' => true,
                    ]);
            });
    }

    public function down(): void
    {
        //
    }
};

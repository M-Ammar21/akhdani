# Aplikasi Pengelolaan Perjalanan Dinas Pegawai

Aplikasi web untuk mengelola pengajuan perjalanan dinas pegawai, approval oleh Divisi SDM, master data kota, perhitungan jarak, durasi, dan uang saku secara otomatis.

Project ini dibangun dengan Laravel, Inertia.js, React, Tailwind CSS, Spatie Laravel Permission, dan Maatwebsite Excel.

## Fitur Utama

- Login menggunakan username dan password.
- Hak akses berbasis role: `PEGAWAI` dan `DIVISI-SDM`.
- Dashboard ringkasan pengajuan perjalanan dinas.
- Manajemen user oleh Divisi SDM.
- Master data kota dengan koordinat, provinsi, pulau, status luar negeri, dan status aktif.
- Import dan export data user serta kota menggunakan Excel.
- Pengajuan perjalanan dinas oleh pegawai.
- Perhitungan otomatis durasi, jarak, uang saku per hari, dan total uang saku.
- Approval atau penolakan pengajuan oleh Divisi SDM.
- Laporan perjalanan dinas.

## Teknologi

- PHP 8.3+
- Laravel 12
- SQLite sebagai default lokal
- Inertia.js
- React 18
- Tailwind CSS
- Vite
- Spatie Laravel Permission
- Maatwebsite Excel

## Prasyarat

Pastikan sudah terpasang:

- PHP 8.3 atau lebih baru
- Composer
- Node.js dan npm
- SQLite, MySQL, atau database lain yang didukung Laravel

## Instalasi

Clone repository, lalu masuk ke folder project.

```bash
git clone <url-repository>
cd akhdani
```

Install dependency PHP dan JavaScript.

```bash
composer install
npm install
```

Buat file environment dan application key.

```bash
cp .env.example .env
php artisan key:generate
```

Jika menggunakan Windows PowerShell:

```powershell
Copy-Item .env.example .env
php artisan key:generate
```

Jika menggunakan SQLite, buat file database:

```bash
touch database/database.sqlite
```

Jika menggunakan Windows PowerShell:

```powershell
New-Item database/database.sqlite -ItemType File -Force
```

Pastikan konfigurasi database di `.env` sesuai. Contoh SQLite:

```env
DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite
```

Jalankan migrasi dan seeder.

```bash
php artisan migrate --seed
```

Build asset frontend.

```bash
npm run build
```

Jalankan aplikasi.

```bash
php artisan serve
```

Untuk mode development frontend, jalankan Vite di terminal lain:

```bash
npm run dev
```

Project juga menyediakan script development terpadu:

```bash
composer run dev
```

Script tersebut menjalankan Laravel server, queue listener, dan Vite secara bersamaan.

## Queue

Fitur import Excel menggunakan job queue. Jika tidak memakai `composer run dev`, jalankan queue worker/listener secara terpisah:

```bash
php artisan queue:listen --tries=1 --timeout=0
```

## Akun Demo

Seeder membuat akun berikut:

| Role | Username | Email | Password |
| --- | --- | --- | --- |
| DIVISI-SDM | `sdm` | `sdm@example.com` | `password` |
| PEGAWAI | `pegawai` | `pegawai@example.com` | `password` |

## Struktur Menu

- Dashboard
- Users
- Master Kota
- Pengajuan
- Approval
- Reports
- Profile

## Aturan Perhitungan Uang Saku

Durasi dihitung inklusif dari tanggal berangkat sampai tanggal pulang.

```text
Durasi = tanggal pulang - tanggal berangkat + 1 hari
```

Jarak antar kota dihitung menggunakan koordinat latitude dan longitude dengan rumus Haversine.

| Kondisi | Uang saku |
| --- | ---: |
| Jarak 0-60 km | Rp 0 per hari |
| Jarak > 60 km dan masih satu provinsi | Rp 200.000 per hari |
| Jarak > 60 km, beda provinsi, masih satu pulau | Rp 250.000 per hari |
| Jarak > 60 km, beda provinsi, beda pulau | Rp 300.000 per hari |
| Tujuan luar negeri | USD 50 per hari |

Total uang saku:

```text
Total = uang saku per hari x durasi
```

## ERD

```mermaid
erDiagram
    USERS {
        bigint id PK
        string name
        string username UK
        string email UK
        timestamp email_verified_at
        string password
        boolean is_active
        string remember_token
        timestamp created_at
        timestamp updated_at
    }

    ROLES {
        bigint id PK
        string name
        string guard_name
        timestamp created_at
        timestamp updated_at
    }

    PERMISSIONS {
        bigint id PK
        string name
        string guard_name
        timestamp created_at
        timestamp updated_at
    }

    MODEL_HAS_ROLES {
        bigint role_id FK
        string model_type
        bigint model_id
    }

    MODEL_HAS_PERMISSIONS {
        bigint permission_id FK
        string model_type
        bigint model_id
    }

    ROLE_HAS_PERMISSIONS {
        bigint permission_id FK
        bigint role_id FK
    }

    CITIES {
        bigint id PK
        string name
        decimal latitude
        decimal longitude
        string province
        string island
        boolean is_foreign
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    BUSINESS_TRIPS {
        bigint id PK
        bigint user_id FK
        text purpose
        date departure_date
        date return_date
        bigint origin_city_id FK
        bigint destination_city_id FK
        integer duration_days
        decimal distance_km
        string allowance_currency
        decimal allowance_per_day
        decimal total_allowance
        string status
        text approval_note
        bigint approved_by FK
        timestamp approved_at
        timestamp created_at
        timestamp updated_at
    }

    EXCEL_IMPORTS {
        bigint id PK
        string type
        string filename
        string status
        text message
        timestamp started_at
        timestamp finished_at
        timestamp created_at
        timestamp updated_at
    }

    PASSWORD_RESET_TOKENS {
        string email PK
        string token
        timestamp created_at
    }

    SESSIONS {
        string id PK
        bigint user_id
        string ip_address
        text user_agent
        text payload
        integer last_activity
    }

    USERS ||--o{ BUSINESS_TRIPS : mengajukan
    USERS ||--o{ BUSINESS_TRIPS : menyetujui
    CITIES ||--o{ BUSINESS_TRIPS : kota_asal
    CITIES ||--o{ BUSINESS_TRIPS : kota_tujuan
    ROLES ||--o{ MODEL_HAS_ROLES : dimiliki
    USERS ||--o{ MODEL_HAS_ROLES : memiliki_role
    PERMISSIONS ||--o{ MODEL_HAS_PERMISSIONS : diberikan
    USERS ||--o{ MODEL_HAS_PERMISSIONS : memiliki_permission
    ROLES ||--o{ ROLE_HAS_PERMISSIONS : punya_permission
    PERMISSIONS ||--o{ ROLE_HAS_PERMISSIONS : masuk_role
```

## Relasi Utama

- `users` memiliki banyak `business_trips` sebagai pegawai pengaju.
- `users` juga dapat menjadi approver melalui kolom `business_trips.approved_by`.
- `cities` dipakai dua kali di `business_trips`, yaitu sebagai kota asal dan kota tujuan.
- Role user disimpan menggunakan tabel Spatie Permission: `roles` dan `model_has_roles`.
- `excel_imports` menyimpan status proses import data user atau kota.

## Testing

Jalankan test backend:

```bash
php artisan test
```

Atau melalui script Composer:

```bash
composer test
```

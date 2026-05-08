# PRD Aplikasi Pengelolaan Perjalanan Dinas Pegawai

## 1. Ringkasan Produk

Aplikasi Pengelolaan Perjalanan Dinas Pegawai adalah aplikasi berbasis web untuk mengelola pengajuan, pencatatan, approval, dan perhitungan uang saku perjalanan dinas pegawai.

Aplikasi ini memungkinkan pegawai mengajukan perjalanan dinas, Divisi SDM melakukan approval, dan sistem menghitung durasi, jarak antar kota, klasifikasi perjalanan, serta nominal uang saku secara otomatis berdasarkan aturan perusahaan.

## 2. Tujuan Produk

Tujuan utama aplikasi:

1. Mempermudah proses pengajuan perjalanan dinas pegawai.
2. Mempercepat proses validasi dan approval oleh Divisi SDM.
3. Mengurangi kesalahan perhitungan durasi, jarak, dan uang saku.
4. Menyediakan master data kota yang konsisten.
5. Menyediakan histori pengajuan perjalanan dinas secara terstruktur.
6. Meningkatkan transparansi nominal uang saku yang dibayarkan.
7. Mengurangi proses manual menggunakan spreadsheet atau dokumen fisik.

## 3. Pengguna dan Role

### 3.1 Admin

Admin bertugas mengelola data utama aplikasi.

Hak akses Admin:

1. Login ke aplikasi.
2. Mengelola user.
3. Mengatur role user.
4. Mengaktifkan atau menonaktifkan user.
5. Mengelola master data kota.
6. Melihat seluruh data perjalanan dinas.
7. Melihat laporan perjalanan dinas.

### 3.2 Pegawai

Pegawai adalah user yang dapat mengajukan perjalanan dinas.

Hak akses Pegawai:

1. Login ke aplikasi.
2. Membuat pengajuan perjalanan dinas.
3. Melihat daftar pengajuan miliknya.
4. Melihat detail pengajuan miliknya.
5. Melihat status pengajuan.
6. Melihat hasil perhitungan durasi dan estimasi uang saku.

### 3.3 Divisi SDM

Divisi SDM adalah user yang bertugas memproses pengajuan perjalanan dinas.

Hak akses SDM:

1. Login ke aplikasi.
2. Melihat daftar pengajuan dari pegawai.
3. Melihat detail pengajuan perjalanan dinas.
4. Melihat hasil perhitungan uang saku.
5. Menyetujui pengajuan.
6. Menolak pengajuan.
7. Memberikan catatan approval atau penolakan.
8. Melihat laporan pengajuan perjalanan dinas.

## 4. Fitur Utama

### 4.1 Login dan Autentikasi

Setiap user wajib login menggunakan username dan password.

Kebutuhan:

1. User login menggunakan username dan password.
2. Sistem memvalidasi username dan password.
3. Password disimpan dalam bentuk hash.
4. Sistem membatasi akses berdasarkan role.
5. User yang belum login tidak dapat mengakses halaman internal.
6. User nonaktif tidak dapat login.

### 4.2 Manajemen User

Fitur ini digunakan oleh Admin.

| Field | Keterangan |
| --- | --- |
| Nama | Nama lengkap user |
| Username | Username untuk login |
| Password | Password user dalam bentuk hash |
| Role | ADMIN, PEGAWAI, atau DIVISI-SDM |
| Status | Aktif atau nonaktif |

Kebutuhan:

1. Admin dapat menambah user.
2. Admin dapat mengubah data user.
3. Admin dapat mengubah role user.
4. Admin dapat reset password user.
5. Admin dapat menonaktifkan user.
6. Username harus unik.

### 4.3 Master Data Kota

Master kota digunakan sebagai acuan kota asal dan kota tujuan.

| Field | Keterangan |
| --- | --- |
| Nama kota | Nama kota |
| Latitude | Koordinat latitude |
| Longitude | Koordinat longitude |
| Provinsi | Nama provinsi |
| Pulau | Nama pulau |
| Luar negeri | Ya atau Tidak |

Contoh:

```text
Nama Kota   : Kota Bandung
Latitude    : -6.917500
Longitude   : 107.619100
Provinsi    : Jawa Barat
Pulau       : Jawa
Luar Negeri : Tidak
```

Kebutuhan:

1. Admin dapat menambah data kota.
2. Admin dapat mengubah data kota.
3. Admin dapat menghapus data kota jika belum digunakan.
4. Admin dapat mencari data kota.
5. Admin dapat memfilter kota berdasarkan provinsi, pulau, atau status luar negeri.
6. Kota asal dan tujuan pada pengajuan wajib berasal dari master data kota.

### 4.4 Pengajuan Perjalanan Dinas

Pegawai dapat membuat pengajuan perjalanan dinas.

| Field | Keterangan |
| --- | --- |
| Pegawai | User yang mengajukan |
| Maksud tujuan | Tujuan perjalanan dinas |
| Tanggal berangkat | Tanggal mulai perjalanan |
| Tanggal pulang | Tanggal selesai perjalanan |
| Kota asal | Dipilih dari master kota |
| Kota tujuan | Dipilih dari master kota |
| Durasi | Dihitung otomatis |
| Jarak | Dihitung otomatis |
| Uang saku per hari | Dihitung otomatis |
| Total uang saku | Dihitung otomatis |
| Status | Status pengajuan |

Status pengajuan:

```text
DRAFT
DIAJUKAN
DISETUJUI
DITOLAK
```

Kebutuhan:

1. Pegawai dapat membuat pengajuan.
2. Pegawai dapat menyimpan pengajuan sebagai draft.
3. Pegawai dapat mengirim pengajuan ke SDM.
4. Sistem otomatis menghitung durasi.
5. Sistem otomatis menghitung jarak.
6. Sistem otomatis menghitung uang saku.
7. Pegawai tidak dapat mengubah pengajuan yang sudah diajukan, disetujui, atau ditolak.
8. Pegawai hanya dapat melihat data pengajuan miliknya sendiri.

### 4.5 Approval Perjalanan Dinas

SDM memproses pengajuan yang sudah dikirim oleh pegawai.

Kebutuhan:

1. SDM dapat melihat daftar pengajuan berstatus `DIAJUKAN`.
2. SDM dapat melihat detail pengajuan.
3. Sistem menampilkan durasi, jarak, uang saku per hari, dan total uang saku.
4. SDM dapat menyetujui pengajuan.
5. SDM dapat menolak pengajuan.
6. SDM wajib mengisi catatan jika menolak pengajuan.
7. Setelah diproses, status berubah menjadi `DISETUJUI` atau `DITOLAK`.
8. Sistem menyimpan nama SDM yang memproses dan waktu approval.

## 5. Aturan Bisnis

### 5.1 Perhitungan Durasi

Durasi dihitung inklusif dari tanggal berangkat sampai tanggal pulang.

```text
Durasi = Tanggal pulang - Tanggal berangkat + 1 hari
```

Contoh:

```text
Tanggal berangkat : 2026-05-01
Tanggal pulang    : 2026-05-03
Durasi            : 3 hari
```

Validasi:

1. Tanggal pulang tidak boleh sebelum tanggal berangkat.
2. Jika tanggal berangkat dan tanggal pulang sama, durasi dihitung 1 hari.

### 5.2 Perhitungan Jarak

Jarak dihitung berdasarkan koordinat latitude dan longitude kota asal dan kota tujuan menggunakan rumus Haversine.

Output:

```text
Satuan jarak = kilometer
Pembulatan = 2 angka di belakang koma
```

### 5.3 Perhitungan Uang Saku

| Kondisi | Uang Saku |
| --- | ---: |
| Jarak 0-60 km | Rp 0 per hari |
| Jarak > 60 km dan masih satu provinsi | Rp 200.000 per hari |
| Jarak > 60 km, beda provinsi, masih satu pulau | Rp 250.000 per hari |
| Jarak > 60 km, beda provinsi, beda pulau | Rp 300.000 per hari |
| Tujuan luar negeri | USD 50 per hari |

Prioritas perhitungan:

1. Jika kota tujuan adalah luar negeri, gunakan USD 50 per hari.
2. Jika bukan luar negeri, cek jarak.
3. Jika jarak kurang dari atau sama dengan 60 km, uang saku Rp 0.
4. Jika jarak lebih dari 60 km dan satu provinsi, uang saku Rp 200.000.
5. Jika jarak lebih dari 60 km, beda provinsi, satu pulau, uang saku Rp 250.000.
6. Jika jarak lebih dari 60 km, beda provinsi, beda pulau, uang saku Rp 300.000.

Rumus total:

```text
Total uang saku = Uang saku per hari x Durasi
```

## 6. Optimalisasi Sistem

### 6.1 Optimalisasi Perhitungan

1. Durasi, jarak, uang saku per hari, dan total uang saku dihitung otomatis oleh sistem.
2. Perhitungan dilakukan saat pengajuan disimpan atau dikirim.
3. Hasil perhitungan disimpan di database agar tidak perlu dihitung ulang terus-menerus.
4. Jika data kota berubah, pengajuan lama tetap memakai hasil perhitungan yang tersimpan.
5. Rumus Haversine dibuat dalam fungsi atau service khusus agar mudah diuji dan digunakan ulang.
6. Aturan uang saku dipisahkan dalam service khusus agar mudah diubah jika kebijakan perusahaan berubah.

### 6.2 Optimalisasi Master Data Kota

1. Nama kota dibuat unik berdasarkan kombinasi nama kota, provinsi, dan status luar negeri.
2. Latitude dan longitude divalidasi agar berada dalam rentang koordinat yang benar.
3. Data kota yang sudah digunakan dalam pengajuan tidak boleh dihapus, hanya boleh dinonaktifkan.
4. Kota dapat dicari menggunakan fitur search.
5. Kota dapat difilter berdasarkan provinsi, pulau, dan status luar negeri.
6. Dropdown kota menggunakan autocomplete agar tetap nyaman saat jumlah data kota banyak.

### 6.3 Optimalisasi Approval

1. Daftar approval menampilkan status, nama pegawai, tanggal berangkat, tanggal pulang, kota tujuan, dan estimasi total uang saku.
2. SDM dapat memfilter pengajuan berdasarkan status.
3. SDM dapat mencari pengajuan berdasarkan nama pegawai atau kota tujuan.
4. SDM dapat melihat ringkasan perhitungan sebelum membuka detail.
5. Tombol approve dan reject hanya muncul untuk pengajuan berstatus `DIAJUKAN`.
6. Pengajuan yang sudah diproses tidak dapat diproses ulang.

### 6.4 Optimalisasi Keamanan

1. Password wajib disimpan menggunakan hashing.
2. Setiap halaman dilindungi middleware autentikasi.
3. Setiap fitur dilindungi role-based access control.
4. Pegawai tidak boleh mengakses pengajuan milik pegawai lain.
5. Admin dan SDM memiliki akses sesuai kewenangan masing-masing.
6. Sistem mencatat siapa yang membuat, mengubah, dan menyetujui data.
7. Input user divalidasi untuk mencegah data tidak valid.
8. Session user dapat diatur timeout setelah periode tidak aktif.

### 6.5 Optimalisasi Database

1. Tambahkan index pada kolom `username`.
2. Tambahkan index pada kolom `role`.
3. Tambahkan index pada kolom `status` pengajuan.
4. Tambahkan index pada kolom `user_id`.
5. Tambahkan index pada kolom `origin_city_id` dan `destination_city_id`.
6. Gunakan pagination pada daftar user, kota, dan pengajuan.
7. Simpan nilai hasil perhitungan dalam tabel pengajuan agar laporan lebih cepat dibuka.

### 6.6 Optimalisasi Audit Trail

1. Sistem menyimpan waktu data dibuat.
2. Sistem menyimpan waktu data diubah.
3. Sistem menyimpan user yang melakukan approval.
4. Sistem menyimpan waktu approval.
5. Sistem menyimpan catatan penolakan.
6. Sistem dapat dikembangkan untuk menyimpan log aktivitas seperti create, update, approve, reject, dan delete.

### 6.7 Optimalisasi User Experience

1. Form pengajuan menampilkan hasil perhitungan secara otomatis sebelum dikirim.
2. Sistem menampilkan pesan validasi yang jelas.
3. Status pengajuan ditampilkan dengan label visual.
4. Nominal uang ditampilkan dalam format Rupiah atau USD.
5. Tanggal ditampilkan dalam format yang mudah dibaca.
6. Dropdown kota menggunakan pencarian.
7. Dashboard menampilkan ringkasan jumlah pengajuan berdasarkan status.

## 7. Struktur Data

### 7.1 Tabel Users

| Field | Tipe Data | Keterangan |
| --- | --- | --- |
| id | bigint | Primary key |
| name | string | Nama user |
| username | string | Username unik |
| password | string | Password hash |
| role | enum | ADMIN, PEGAWAI, DIVISI-SDM |
| is_active | boolean | Status aktif user |
| created_at | datetime | Waktu dibuat |
| updated_at | datetime | Waktu diubah |

### 7.2 Tabel Cities

| Field | Tipe Data | Keterangan |
| --- | --- | --- |
| id | bigint | Primary key |
| name | string | Nama kota |
| latitude | decimal(10,6) | Latitude |
| longitude | decimal(10,6) | Longitude |
| province | string | Provinsi |
| island | string | Pulau |
| is_foreign | boolean | Status luar negeri |
| is_active | boolean | Status aktif kota |
| created_at | datetime | Waktu dibuat |
| updated_at | datetime | Waktu diubah |

### 7.3 Tabel Business Trips

| Field | Tipe Data | Keterangan |
| --- | --- | --- |
| id | bigint | Primary key |
| user_id | bigint | Pegawai yang mengajukan |
| purpose | text | Maksud tujuan perdin |
| departure_date | date | Tanggal berangkat |
| return_date | date | Tanggal pulang |
| origin_city_id | bigint | Kota asal |
| destination_city_id | bigint | Kota tujuan |
| duration_days | integer | Durasi perdin |
| distance_km | decimal(10,2) | Jarak dalam kilometer |
| allowance_currency | string | IDR atau USD |
| allowance_per_day | decimal(15,2) | Uang saku per hari |
| total_allowance | decimal(15,2) | Total uang saku |
| status | enum | DRAFT, DIAJUKAN, DISETUJUI, DITOLAK |
| approval_note | text | Catatan approval atau penolakan |
| approved_by | bigint | User SDM yang memproses |
| approved_at | datetime | Waktu approval |
| created_at | datetime | Waktu dibuat |
| updated_at | datetime | Waktu diubah |

## 8. Halaman Aplikasi

Halaman yang dibutuhkan:

1. Login
2. Dashboard
3. Manajemen User
4. Form Tambah/Edit User
5. Master Data Kota
6. Form Tambah/Edit Kota
7. Daftar Pengajuan Perdin Pegawai
8. Form Pengajuan Perdin
9. Detail Pengajuan Perdin
10. Daftar Approval Perdin SDM
11. Detail Approval Perdin
12. Laporan Perjalanan Dinas

## 9. Laporan

Laporan yang dapat disediakan:

1. Laporan seluruh pengajuan perjalanan dinas.
2. Laporan berdasarkan status.
3. Laporan berdasarkan pegawai.
4. Laporan berdasarkan periode tanggal.
5. Laporan berdasarkan kota tujuan.
6. Laporan total uang saku yang harus dibayarkan.
7. Export laporan ke Excel atau PDF sebagai pengembangan lanjutan.

## 10. Acceptance Criteria

Aplikasi dianggap memenuhi kebutuhan jika:

1. User dapat login menggunakan username dan password.
2. Admin dapat mengelola user dan role.
3. Admin dapat mengelola master data kota.
4. Pegawai dapat membuat pengajuan perjalanan dinas.
5. Sistem dapat menghitung durasi secara otomatis.
6. Sistem dapat menghitung jarak menggunakan latitude dan longitude.
7. Sistem dapat menghitung uang saku sesuai aturan.
8. SDM dapat menyetujui atau menolak pengajuan.
9. Total uang saku tampil pada halaman approval.
10. Pegawai dapat melihat status pengajuan miliknya.
11. User hanya dapat mengakses fitur sesuai role.
12. Data pengajuan yang sudah diproses tidak dapat diubah sembarangan.

## 11. Pengembangan Lanjutan

Fitur yang dapat ditambahkan di versi berikutnya:

1. Notifikasi email saat pengajuan dibuat atau diproses.
2. Export laporan ke Excel atau PDF.
3. Upload dokumen pendukung perjalanan dinas.
4. Multi-level approval, misalnya atasan langsung lalu SDM.
5. Integrasi kurs USD ke IDR.
6. Dashboard grafik perjalanan dinas.
7. Riwayat perubahan status pengajuan.
8. Kalender perjalanan dinas pegawai.
9. Import master data kota dari Excel.
10. API untuk integrasi dengan sistem HRIS perusahaan.

# Perancangan Fitur Registrasi User

Dokumen ini berisi panduan untuk mengimplementasikan fitur registrasi user baru pada aplikasi berbasis ElysiaJS, Drizzle ORM, dan MySQL. Dokumentasi ini disusun agar mudah diikuti oleh junior programmer atau model AI lainnya.

## 1. Skema Database

Buatlah tabel `users` dengan konfigurasi sebagai berikut:
- **id**: Integer, Auto Increment, Primary Key.
- **name**: Varchar(255), Not Null.
- **email**: Varchar(255), Not Null, Unique.
- **password**: Varchar(255), Not Null (Harus dalam bentuk hash menggunakan **bcrypt**).
- **created_at**: Timestamp, Default `current_timestamp`.

## 2. Struktur Folder & Penamaan File

Pastikan kode diletakkan di dalam folder `src` dengan struktur berikut:
- **src/routes/**: Berisi file-file routing aplikasi.
  - Nama file: `user-route.ts`
- **src/service/**: Berisi logika bisnis (business logic).
  - Nama file: `users-service.ts`

## 3. Spesifikasi API Endpoint

### Endpoint: `POST /api/users`

#### Request Body
```json
{
    "name": "Rafi",
    "email": "Rafi@localhost",
    "password": "rahasia"
}
```

#### Response (Success) - HTTP 201 Created
```json
{
    "message": "Berhasil Registrasi User",
    "status": "sukses",
    "data": {
        "id": 1,
        "name": "Rafi",
        "email": "Rafi@localhost",
        "created_at": "2022-01-01 00:00:00"
    }
}
```

#### Response (Failed) - HTTP 400 Bad Request / 409 Conflict
```json
{
    "message": "Gagal Registrasi User email sudah terdaftar",
    "status": "gagal",
    "data": null
}
```

## 4. Tahapan Implementasi

Berikut adalah langkah-langkah yang harus dilakukan:

1.  **Definisikan Model/Schema**: Update file `src/db/schema.ts` untuk menyertakan tabel `users` sesuai spesifikasi di atas.
2.  **Generate & Run Migration**: Jalankan perintah `drizzle-kit generate:mysql` dan `drizzle-kit push:mysql` (atau gunakan migrasi SQL) agar tabel tercipta di database.
3.  **Buat Service**: Di `src/service/users-service.ts`, buat fungsi untuk menyimpan user baru:
    - Cek apakah email sudah terdaftar.
    - Hash password menggunakan library `bcrypt`.
    - Simpan data user ke database menggunakan Drizzle.
    - Kembalikan data user yang baru dibuat (tanpa password!).
4.  **Buat Route**: Di `src/routes/user-route.ts`, definisikan endpoint `POST /api/users`:
    - Validasi request body.
    - Panggil fungsi di `users-service.ts`.
    - Tangani error (misal email duplikat) dan kirimkan response yang sesuai format.
5.  **Registrasikan Route**: Di file utama aplikasi (`src/index.ts`), impor `user-route` dan gunakan (mount) di dalam instance Elysia agar bisa diakses melalui `/api/users`.
6.  **Uji Coba**: Lakukan testing menggunakan Postman, Insomnia, atau `curl` untuk memastikan user berhasil terdaftar dan password tersimpan dalam bentuk hash.

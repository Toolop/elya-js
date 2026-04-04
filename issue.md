# Perancangan Fitur Login User

Dokumen ini berisi panduan untuk mengimplementasikan fitur login user pada aplikasi berbasis ElysiaJS, Drizzle ORM, dan MySQL. Dokumentasi ini disusun agar mudah diikuti oleh junior programmer atau model AI lainnya.

## 1. Skema Database

Buatlah tabel `sessions` dengan konfigurasi sebagai berikut:
- **id**: Integer, Auto Increment, Primary Key.
- **token**: Varchar(255), Not Null (Berisi UUID sebagai token identitas login).
- **email**: Varchar(255), Not Null.
- **password**: Varchar(255), Not Null (Harus dalam bentuk hash menggunakan **bcrypt**).
- **created_at**: Timestamp, Default `current_timestamp`.

## 2. Struktur Folder & Penamaan File

Pastikan kode diletakkan di dalam folder `src` dengan struktur berikut:
- **src/routes/**: Berisi file-file routing aplikasi.
  - Nama file: `user-route.ts`
- **src/service/**: Berisi logika bisnis (business logic).
  - Nama file: `users-service.ts`

## 3. Spesifikasi API Endpoint

### Endpoint: `POST /api/login`

#### Request Body
```json
{
    "email": "Rafi@localhost",
    "password": "rahasia"
}
```

#### Response (Success) - HTTP 200 OK
```json
{
    "message": "Berhasil Login User",
    "status": "sukses",
    "data": {
        "token": "UUID_TOKEN_DISINI"
    }
}
```

#### Response (Failed) - HTTP 401 Unauthorized
```json
{
    "message": "Gagal Login User email atau password salah",
    "status": "gagal",
    "data": null
}
```

## 4. Tahapan Implementasi

Berikut adalah langkah-langkah yang harus dilakukan:

1.  **Definisikan Model/Schema**: Update file `src/db/schema.ts` untuk menyertakan tabel `sessions` sesuai spesifikasi di atas.
2.  **Generate & Run Migration**: Jalankan perintah `drizzle-kit generate:mysql` dan `drizzle-kit push:mysql` agar tabel baru tercipta di database.
3.  **Buat Service**: Di `src/service/users-service.ts`, tambahkan fungsi untuk proses login:
    *   Cari data user berdasarkan `email`.
    *   Verifikasi password menggunakan `bcrypt.compare`.
    *   Jika valid, buat token baru menggunakan `crypto.randomUUID()`.
    *   Simpan (insert) data session baru ke dalam tabel `sessions`.
    *   Kembalikan token tersebut.
4.  **Buat Route**: Di `src/routes/user-route.ts`, tambahkan endpoint `POST /api/login`:
    *   Validasi input (email & password).
    *   Panggil fungsi login dari service.
    *   Jika berhasil, kirim response sukses dengan token.
    *   Jika gagal (user tidak ditemukan atau password salah), kirim response gagal.
5.  **Uji Coba**: Gunakan `curl` atau tools API testing lainnya untuk mencoba login dengan data yang benar dan salah.

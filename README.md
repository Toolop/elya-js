# ElysiaJS User Authentication API

ElysiaJS User Authentication API adalah sebuah layanan backend RESTful API ringan untuk mengelola manajemen pengguna. Aplikasi ini dirancang untuk mendemonstrasikan implementasi autentikasi modern yang cepat dan aman menggunakan ekosistem **Bun**.

Fitur utama meliputi registrasi pengguna, otentikasi login dengan pembangkitan Bearer Token (UUID), penarikan data profil (Current User), dan pemutusan sesi secara aman (Logout).

---

## 🛠 Technology Stack & Libraries

Aplikasi ini dibangun menggunakan tumpukan teknologi berikut:
- **Runtime**: [Bun](https://bun.sh/) - Runtime JavaScript modern dengan kecepatan luar biasa.
- **Web Framework**: [ElysiaJS](https://elysiajs.com/) - Framework web yang sangat cepat dan ramah TypeScript.
- **Database**: MySQL.
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/) - ORM TypeScript yang ringan dengan performa tinggi.
- **Database Driver**: `mysql2`.
- **Security / Hashing**: `bcryptjs`.
- **Testing**: `bun test` (bawaan Bun).
- **Containerization**: Docker & Docker Compose.

---

## 📁 Arsitektur & Struktur Folder

Aplikasi ini mengadopsi pola arsitektur *Controller-Service* yang mana *routing* (HTTP layer) dipisahkan secara ketat dari *Business Logic* (Service layer). Penamaan file menggunakan format kebbab-case (`nama-file.ts`).

```text
elysia-js-project/
├── .env                  # Konfigurasi variabel lingkungan (rahasia)
├── docker-compose.yml    # Manajemen container database & app
├── drizzle.config.ts     # Konfigurasi framework Drizzle
├── src/
│   ├── db/
│   │   ├── index.ts      # Inisialisasi koneksi MySQL Server
│   │   └── schema.ts     # Definisi Drizzle tabel database
│   ├── routes/
│   │   └── user-route.ts # Deklarasi endpoint HTTP & Validasi Input (Layer Elysia)
│   ├── service/
│   │   └── users-service.ts  # Logika utama (Hasing, Validasi DB, Pembangkitan Token)
│   └── index.ts          # Entry point utama server Elysia
└── tests/
    └── user.test.ts      # Kumpulan skenario Unit Testing per-API
```

---

## 🗄️ Database Schema

### Tabel `users`
Menyimpan identitas rahasia anggota yang telah mendaftar.
- `id` (INT, Primary Key, Auto Increment)
- `name` (VARCHAR 255, Not Null)
- `email` (VARCHAR 255, Not Null, Unique)
- `password` (VARCHAR 255, Not Null) - *Disimpan dalam format Hash Bcrypt.*
- `created_at` (TIMESTAMP, Default Current Time)

### Tabel `sessions`
Menyimpan token hidup (sesi) yang digunakan untuk otorisasi endpoint tertutup.
- `id` (INT, Primary Key, Auto Increment)
- `token` (VARCHAR 255, Not Null) - *UUID token identifier.*
- `user_id` (INT, Not Null) - *Foreign Key ke `users.id`.*
- `created_at` (TIMESTAMP, Default Current Time)

---

## 📖 API Documentation & Swagger UI

Proyek ini dilengkapi dengan **Swagger UI** untuk memudahkan pengujian API secara interaktif.

- **Interactive UI:** `http://localhost:3000/swagger`
- **Spec JSON:** `http://localhost:3000/swagger/json`

Anda dapat mencoba seluruh endpoint (Register, Login, Get Profile, Logout) langsung dari browser menggunakan antarmuka Swagger.

### 1. Register User
- **Endpoint:** `POST /api/users`
- **Request Body (JSON):**
  ```json
  {
    "name": "Rafi",
    "email": "rafi@example.com",
    "password": "rahasia"
  }
  ```
- **Response Sukses:** (201 Created) Mengembalikan data diri tanpa password.

### 2. Login User
- **Endpoint:** `POST /api/login`
- **Request Body (JSON):**
  ```json
  {
    "email": "rafi@example.com",
    "password": "rahasia"
  }
  ```
- **Response Sukses:** (200 OK) Mengembalikan objek yang berisi string `token`.

### 3. Get Current User (Profile)
- **Endpoint:** `GET /api/users/current`
- **Headers:** `Authorization: Bearer <token>`
- **Response Sukses:** (200 OK) Menampilkan profil (email, nama) yang terkait dengan token yang diberikan.

### 4. Logout User
- **Endpoint:** `DELETE /api/users/logout`
- **Headers:** `Authorization: Bearer <token>`
- **Response Sukses:** (200 OK) Menghapus sesi token dari peredaran akses. Akses berikutnya menggunakan token yang sama akan ditolak dengan kode status 401 Unauthorized.

---

## 🚀 Cara Setup & Run Aplikasi

### Prasyarat
- Telah ter-install Docker dan/atau Bun secara lokal di sistem Anda.

### Menjalankan Server Melalui Docker (Rekomendasi Utama)
1. Klon repositori ke sistem Anda.
2. Salin `.env.example` menjadi `.env`.
   ```bash
   cp .env.example .env
   ```
3. Mulai servis Node Database & Aplikasi menggunakan Docker Compose. Ini otomatis akan merakit image Bun dan menyiapkan database.
   ```bash
   docker compose up -d --build
   ```
4. *Server API berjalan di `http://localhost:3000`*.
5. *Dokumentasi Swagger dapat diakses di `http://localhost:3000/swagger`*.

---

## 🧪 Cara Menjalankan Test Aplikasi

Proyek ini telah dikawal oleh selusin skenario unit testing *end-to-end*. Mekanisme tes mensimulasikan operasional DB secara *live isolation* (Database dibersihkan/dihapus pada tiap eksekusi iterasi testing).

Untuk menjalankan testing secara lokal, Anda dapat mengeksekusi *command* native Bun ini melalui terminal:

```bash
NODE_ENV=test DB_HOST=localhost bun test tests/user.test.ts
```

> **Catatan:** Kondisi konfigurasi seperti Database MySQL (Container) harus sedang beroperasi, karena test menggunakan integrasi langsung ke sistem penyimpanan.

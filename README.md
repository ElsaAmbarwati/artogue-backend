# Anggota Kelompok

- Moh. Su'aidi (5230411271)
- Rahmadany Zahra (5230411223)
- Maulia Hafifatun Sholihah (5230411231)
- Elsa Ambarwati (5230411238)
- Agung Rizki (5230411265)

# Artogue Backend

Artogue Backend adalah RESTful API yang berfungsi sebagai sistem inti untuk mengelola, melacak, dan mengkonsolidasikan portofolio aset pengguna dari berbagai platform dan kategori aset. Aplikasi ini dibangun dengan teknologi modern untuk memberikan performa yang cepat, aman, dan mudah dikembangkan.

Untuk repository frontend bisa diakses pada tautan berikut: https://github.com/Rizki-Anggraeni/Artogue-FE

## 🚀 Teknologi yang Digunakan

Proyek ini dibangun menggunakan _stack_ teknologi berikut:

- **[Node.js](https://nodejs.org/)** - _JavaScript runtime environment_
- **[Express.js](https://expressjs.com/)** - _Framework_ web untuk Node.js
- **[Prisma ORM](https://www.prisma.io/)** - _Object-Relational Mapper_ (ORM) modern untuk interaksi database
- **[PostgreSQL](https://www.postgresql.org/)** - Sistem manajemen database relasional
- **[JSON Web Tokens (JWT)](https://jwt.io/)** - Mekanisme autentikasi dan otorisasi
- **[Google Auth Library](https://github.com/googleapis/google-auth-library-nodejs)** - Integrasi untuk Google OAuth / Single Sign-On (SSO)

## 📋 Prasyarat

Sebelum memulai, pastikan Anda telah menginstal perangkat lunak berikut di mesin Anda:

- Node.js (versi 18.x atau lebih baru disarankan)
- npm (terinstal bersama Node.js)
- PostgreSQL (database server)

## 🛠️ Instalasi & Konfigurasi

Ikuti langkah-langkah di bawah ini untuk menjalankan proyek ini secara lokal:

1. **Clone repository ini**
   Jika Anda belum memiliki kode ini secara lokal, pastikan direktori proyek sudah tersedia.

2. **Instal dependensi**
   Buka terminal di _root_ direktori proyek dan jalankan:

   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables**
   Buat sebuah file bernama `.env` di direktori utama (_root_) dan tambahkan variabel lingkungan berikut:

   ```env
   # Contoh konfigurasi koneksi database PostgreSQL
   DATABASE_URL="postgresql://user:password@localhost:5432/artogue_db?schema=public"

   # Port untuk server aplikasi (default: 3000)
   PORT=3000

   # Rahasia untuk penandatanganan JWT
   JWT_SECRET="rahasia_jwt_anda"

   # Kredensial Google OAuth (jika ada)
   GOOGLE_CLIENT_ID="id_client_google_anda"
   ```

   _(Sesuaikan `user`, `password`, `localhost`, `5432`, dan `artogue_db` dengan konfigurasi database PostgreSQL Anda)_

4. **Jalankan Migrasi Database**
   Untuk membuat tabel-tabel di database berdasarkan skema Prisma, jalankan:

   ```bash
   npx prisma migrate dev
   ```

5. **Generate Prisma Client**
   Meskipun umumnya berjalan otomatis pada saat _postinstall_ atau migrasi, Anda bisa memicunya secara manual jika diperlukan:
   ```bash
   npx prisma generate
   ```

## 💻 Menjalankan Server

Terdapat beberapa _script_ npm yang dapat digunakan:

- **Mode Development** (menggunakan `nodemon` untuk _auto-restart_ saat ada perubahan file):
  ```bash
  npm run dev
  ```
- **Mode Production**:
  ```bash
  npm start
  ```
  Server akan berjalan secara default pada port `3000` (atau sesuai konfigurasi di file `.env`).

## 📂 Struktur Direktori

```text
artogue-backend/
├── prisma/
│   ├── migrations/        # Riwayat migrasi database
│   └── schema.prisma      # Skema model Prisma ORM
├── src/
│   ├── controllers/       # Logika utama (handler) untuk setiap endpoint
│   ├── middlewares/       # Middleware Express (contoh: validasi token/auth)
│   ├── routes/            # Definisi endpoint (URL routing)
│   ├── utils/             # Fungsi utilitas (contoh: instance Prisma Client)
│   └── server.js          # Entry point utama (inisialisasi aplikasi Express)
├── package.json           # Definisi dependensi dan script npm
└── .env                   # Variabel konfigurasi lingkungan (ignored by git)
```

## 🗄️ Skema Database (Model)

Database memiliki rancangan terpusat pada pengelolaan portofolio. Relasi antar entitas menggunakan `Cascade` _on delete_, sehingga jika _User_ dihapus, seluruh data terkaitnya juga akan ikut terhapus.

- **User**: Menyimpan informasi pengguna (`email`, `name`). Email bersifat unik.
- **Platform**: Tempat pengguna menyimpan aset mereka (contoh: Binance, Ajaib, Bank Mandiri). Bersifat unik terhadap setiap pengguna.
- **AssetCategory**: Kategori atau jenis dari aset (contoh: Crypto, Reksadana, Kas). Bersifat unik terhadap setiap pengguna.
- **Portfolio**: Menghubungkan _User_, _Platform_, dan _AssetCategory_, serta menyimpan `balance` (saldo) menggunakan tipe data `BigInt`.

*(Catatan: JSON *serialization* untuk `BigInt` telah dikonfigurasi pada `server.js` sehingga dapat dikirim dengan aman melalui API tanpa mengalami error `Do not know how to serialize a BigInt`).*

## 🌐 Dokumentasi Endpoint API

**Base URL:** `http://artogue-backend.vercel.app`

> **Penting:** Seluruh endpoint selain `/auth` diproteksi dengan middleware otentikasi sehingga mengharuskan header authorization:
> `Authorization: Bearer <token>`

---

### 1. Autentikasi (`/auth`)

#### **Login via Google**

Digunakan untuk login (dan register otomatis saat pertama kali masuk) menggunakan Google ID Token dari client. Otomatis membuatkan _platform_ dan _kategori aset_ bawaan untuk pengguna baru.

- **URL:** `/auth/google`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "token": "string (Google ID Token dari proses sign-in)"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "message": "Otentikasi berhasil.",
    "token": "string (JWT Token untuk sesi user)",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "Nama User",
      "createdAt": "2026-05-22T14:00:00.000Z"
    }
  }
  ```
- **Error Response:**
  - `400 Bad Request`: `{ "message": "Token otentikasi tidak ditemukan." }`
  - `401 Unauthorized`: `{ "message": "Proses otentikasi Google gagal." }`

---

### 2. Dashboard (`/dashboard`)

#### **Get Dashboard Summary**

Mengambil ringkasan kekayaan pengguna (_net worth_), persentase distribusi aset berdasarkan rekening (platform) dan kategori, beserta data portofolio keseluruhan.

- **URL:** `/dashboard`
- **Method:** `GET`
- **Body:** -
- **Response (200 OK):**
  ```json
  {
    "totalNetWorth": "15000000",
    "summaryByPlatform": [
      {
        "name": "BCA",
        "total": "10000000",
        "percentage": "66.67"
      }
    ],
    "summaryByCategory": [
      {
        "name": "Cash",
        "total": "10000000",
        "percentage": "66.67"
      }
    ],
    "portfolios": [
      {
        "id": 1,
        "userId": 1,
        "platformId": 1,
        "assetCategoryId": 1,
        "balance": "10000000",
        "updatedAt": "2026-05-31T10:00:00.000Z",
        "platform": { "id": 1, "name": "BCA" },
        "assetCategory": { "id": 1, "name": "Cash" }
      }
    ]
  }
  ```
  _(Catatan: Nilai `totalNetWorth`, `total`, dan `balance` bertipe `BigInt` dan dikonversi menjadi `string` pada JSON response)_

---

### 3. Rekening / Platform (`/platform`)

#### **Get All Platforms**

Mengambil daftar rekening pengguna beserta data portofolio di dalamnya.

- **URL:** `/platform`
- **Method:** `GET`
- **Body:** -
- **Response (200 OK):**
  ```json
  [
    {
      "id": 1,
      "userId": 1,
      "name": "BCA",
      "createdAt": "2026-05-22T14:00:00.000Z",
      "portfolios": [
        {
          "id": 1,
          "balance": "10000000",
          "assetCategory": { "id": 1, "name": "Cash" }
          // ... field lainnya
        }
      ]
    }
  ]
  ```

#### **Create Platform**

Menambahkan rekening baru.

- **URL:** `/platform`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "name": "string (Nama rekening, misal: Mandiri)"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "id": 4,
    "userId": 1,
    "name": "Mandiri",
    "createdAt": "2026-05-31T10:00:00.000Z"
  }
  ```
- **Error Response:**
  - `400 Bad Request`: `{ "message": "Nama rekening wajib diisi." }` atau `{ "message": "Rekening dengan nama ini sudah terdaftar." }`

#### **Delete Platform**

Menghapus rekening berdasarkan ID (otomatis menghapus aset portofolio di dalamnya karena referensi cascade).

- **URL:** `/platform/:id`
- **Method:** `DELETE`
- **Body:** -
- **Response (200 OK):**
  ```json
  {
    "message": "Rekening berhasil dihapus."
  }
  ```

---

### 4. Kategori Aset (`/asset-category`)

#### **Get All Asset Categories**

Mengambil daftar kategori jenis aset milik pengguna.

- **URL:** `/asset-category`
- **Method:** `GET`
- **Body:** -
- **Response (200 OK):**
  ```json
  [
    {
      "id": 1,
      "userId": 1,
      "name": "Crypto",
      "createdAt": "2026-05-22T14:00:00.000Z"
    }
  ]
  ```

#### **Create Asset Category**

Menambahkan kategori jenis aset baru.

- **URL:** `/asset-category`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "name": "string (Nama kategori, misal: Properti)"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "id": 8,
    "userId": 1,
    "name": "Properti",
    "createdAt": "2026-05-31T10:00:00.000Z"
  }
  ```
- **Error Response:**
  - `400 Bad Request`: `{ "message": "Nama jenis aset wajib diisi." }` atau `{ "message": "Jenis aset ini sudah ada." }`

#### **Delete Asset Category**

Menghapus kategori jenis aset berdasarkan ID.

- **URL:** `/asset-category/:id`
- **Method:** `DELETE`
- **Body:** -
- **Response (200 OK):**
  ```json
  {
    "message": "Jenis aset berhasil dihapus."
  }
  ```

---

### 5. Portofolio Aset (`/portfolio`)

#### **Create Portfolio**

Menambahkan aset baru ke dalam rekening tertentu sesuai kategorinya.

- **URL:** `/portfolio`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "platformId": "number (ID Platform/Rekening)",
    "assetCategoryId": "number (ID Kategori Aset)",
    "balance": "number/string (Nominal saldo awal, default: 0)"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "id": 1,
    "userId": 1,
    "platformId": 1,
    "assetCategoryId": 2,
    "balance": "5000000",
    "updatedAt": "2026-05-31T10:00:00.000Z"
  }
  ```
- **Error Response:**
  - `400 Bad Request`: `{ "message": "Platform dan kategori aset wajib diisi." }` atau `{ "message": "Aset ini sudah ada di rekening tersebut." }`

#### **Update Portfolio Balance**

Mengubah / _update_ nominal saldo pada suatu portofolio aset.

- **URL:** `/portfolio/:id/balance`
- **Method:** `PATCH`
- **Body:**
  ```json
  {
    "balance": "number/string (Nominal saldo baru)"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "id": 1,
    "userId": 1,
    "platformId": 1,
    "assetCategoryId": 2,
    "balance": "6000000",
    "updatedAt": "2026-05-31T10:05:00.000Z"
  }
  ```

#### **Delete Portfolio**

Menghapus portofolio aset dari dalam rekening.

- **URL:** `/portfolio/:id`
- **Method:** `DELETE`
- **Body:** -
- **Response (200 OK):**
  ```json
  {
    "message": "Aset berhasil dihapus dari rekening."
  }
  ```

## 📄 Lisensi

Proyek ini menggunakan lisensi **ISC**.

---

_Dokumentasi ini di-generate untuk memudahkan proses onboarding dan referensi teknikal bagi para pengembang di proyek Artogue Backend._

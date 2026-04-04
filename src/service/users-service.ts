import { db } from '../db';
import { users, sessions } from '../db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export class UsersService {
  /**
   * Mendaftarkan pengguna baru ke dalam sistem.
   * Melakukan pengecekan duplikasi email, hashing password, dan menyimpan data ke database.
   *
   * @param userData Data pengguna yang berisi name, email, dan password.
   * @returns Objek response sukses beserta data diri pengguna (tanpa password) atau pesan error.
   */
  static async registerUser(userData: any) {
    try {
      // 1. Check if email already exists
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, userData.email))
        .limit(1);

      if (existingUser.length > 0) {
        return {
          success: false,
          message: 'Gagal Registrasi User email sudah terdaftar'
        };
      }

      // 2. Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);

      // 3. Insert user
      await db.insert(users).values({
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
      });

      const newUserRes = await db
        .select()
        .from(users)
        .where(eq(users.email, userData.email))
        .limit(1);

      const newUser = newUserRes[0];

      if (!newUser) {
        throw new Error('Gagal mengambil data user yang baru dibuat');
      }

      return {
        success: true,
        message: 'Berhasil Registrasi User',
        data: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          created_at: newUser.createdAt,
        }
      };
    } catch (error) {
      console.error('Error during registration:', error);
      return {
        success: false,
        message: 'Terjadi kesalahan pada server'
      };
    }
  }

  /**
   * Melakukan proses autentikasi login pengguna.
   * Memvalidasi email, mencocokkan hash password, dan menerbitkan sesi (UUID token) baru.
   *
   * @param credentials Data kredensial berupa email dan password.
   * @returns Objek response sukses beserta token akses atau pesan error (Unauthorized).
   */
  static async loginUser(credentials: any) {
    try {
      // 1. Find user by email
      const userRes = await db
        .select()
        .from(users)
        .where(eq(users.email, credentials.email))
        .limit(1);

      const user = userRes[0];

      if (!user) {
        return {
          success: false,
          message: 'Gagal Login User email atau password salah'
        };
      }

      // 2. Verify password
      const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Gagal Login User email atau password salah'
        };
      }

      // 3. Create session token (UUID)
      const token = crypto.randomUUID();

      // 4. Store session with userId
      await db.insert(sessions).values({
        token: token,
        userId: user.id,
      });

      return {
        success: true,
        message: 'Berhasil Login User',
        data: {
          token: token
        }
      };
    } catch (error) {
      console.error('Error during login:', error);
      return {
        success: false,
        message: 'Terjadi kesalahan pada server'
      };
    }
  }

  /**
   * Mengambil informasi (profil) pengguna yang sedang aktif berdasarkan token sesi.
   * Mencari kecocokan token di tabel sessions lalu mereferensikannya ke tabel users.
   *
   * @param token Token autentikasi UUID (biasanya dari header Bearer).
   * @returns Objek response sukses berisi email, nama, dll, atau pesan error (Unauthorized).
   */
  static async getCurrentUser(token: string) {
    try {
      // 1. Find session by token
      const sessionRes = await db
        .select()
        .from(sessions)
        .where(eq(sessions.token, token))
        .limit(1);

      const session = sessionRes[0];

      if (!session) {
        return {
          success: false,
          message: 'Gagal mendapatkan data user',
          status: 'Unauthorized'
        };
      }

      // 2. Find user by ID from session
      const userRes = await db
        .select()
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);

      const user = userRes[0];

      if (!user) {
        return {
          success: false,
          message: 'Gagal mendapatkan data user',
          status: 'Unauthorized'
        };
      }

      // 3. Return user data (excluding password)
      return {
        success: true,
        message: 'Berhasil mendapatkan data user',
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          created_at: user.createdAt,
        }
      };
    } catch (error) {
      console.error('Error in getCurrentUser:', error);
      return {
        success: false,
        message: 'Terjadi kesalahan pada server'
      };
    }
  }

  /**
   * Menghapus (mencabut) sesi aktif milik pengguna sehingga token tidak bisa digunakan lagi.
   * Bersifat idempotent; akan merespon error jika token sudah dieksekusi sebelumnya/tidak ada.
   *
   * @param token Token autentikasi UUID yang ingin dimatikan (dihapus).
   * @returns Objek response sukses atau pesan error jika gagal.
   */
  static async logoutUser(token: string) {
    try {
      if (!token) {
        return {
          success: false,
          message: 'Gagal logout user',
          status: 'Unauthorized'
        };
      }

      // Delete session by token
      const result = await db
        .delete(sessions)
        .where(eq(sessions.token, token));

      // mysql2 result[0] is the ResultSetHeader containing affectedRows
      if (result[0] && (result[0] as any).affectedRows === 0) {
        return {
          success: false,
          message: 'Gagal logout user',
          status: 'Unauthorized'
        };
      }
      
      return {
        success: true,
        message: 'Berhasil logout user'
      };
    } catch (error) {
      console.error('Error in logoutUser:', error);
      return {
        success: false,
        message: 'Terjadi kesalahan pada server'
      };
    }
  }
}

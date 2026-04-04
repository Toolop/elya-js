import { db } from '../db';
import { users, sessions } from '../db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export class UsersService {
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

      // Get the inserted user's ID
      // Some database adapters return the ID in different formats. 
      // For mysql2, it might be in an array with one element if we use .returning() but mysql2 doesn't support .returning().
      // Instead, we might need a separate query if the driver doesn't return the ID.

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
      return {
        success: false,
        message: 'Terjadi kesalahan pada server',
        error: error
      };
    }
  }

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

      // 4. Store session (with hashed password as per instructions)
      await db.insert(sessions).values({
        token: token,
        email: user.email,
        password: user.password, // already hashed
      });

      return {
        success: true,
        message: 'Berhasil Login User',
        data: {
          token: token
        }
      };
    } catch (error) {
      return {
        success: false,
        message: 'Terjadi kesalahan pada server',
        error: error
      };
    }
  }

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

      // 2. Find user by email from session
      const userRes = await db
        .select()
        .from(users)
        .where(eq(users.email, session.email))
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
      return {
        success: false,
        message: 'Terjadi kesalahan pada server',
        error: error
      };
    }
  }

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
      return {
        success: false,
        message: 'Terjadi kesalahan pada server',
        error: error
      };
    }
  }
}

import { db } from '../db';
import { users } from '../db/schema';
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
      const result = await db.insert(users).values({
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
}

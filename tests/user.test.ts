import { describe, expect, test, beforeEach } from 'bun:test';
import { app } from '../src/index';
import { db } from '../src/db';
import { users, sessions } from '../src/db/schema';
import { eq } from 'drizzle-orm';

describe('User API Tests', () => {
  // Clean database before each test
  beforeEach(async () => {
    // Disable foreign key checks to truncate tables safely in MySQL if needed, 
    // or just delete in order.
    await db.delete(sessions);
    await db.delete(users);
  });

  describe('POST /api/users (Registration)', () => {
    test('Skenario 1: Sukses registrasi dengan data valid', async () => {
      const response = await app.handle(
        new Request('http://localhost/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Rafi',
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );

      const body = await response.json() as any;
      expect(response.status).toBe(201);
      expect(body.status).toBe('sukses');
      expect(body.data.name).toBe('Rafi');
      expect(body.data.email).toBe('rafi@example.com');
      expect(body.data.password).toBeUndefined();
    });

    test('Skenario 2: Gagal registrasi dengan email yang sudah terdaftar', async () => {
      // Pre-register user
      await app.handle(
        new Request('http://localhost/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Rafi',
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );

      // Try register again with same email
      const response = await app.handle(
        new Request('http://localhost/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Rafi Baru',
            email: 'rafi@example.com',
            password: 'password123'
          })
        })
      );

      const body = await response.json() as any;
      expect(response.status).toBe(400);
      expect(body.status).toBe('gagal');
      expect(body.message).toBe('Gagal Registrasi User email sudah terdaftar');
    });

    test('Skenario 3: Gagal registrasi dengan nama > 255 karakter', async () => {
      const longName = 'A'.repeat(300);
      const response = await app.handle(
        new Request('http://localhost/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: longName,
            email: 'long@example.com',
            password: 'password'
          })
        })
      );

      // Elysia validation returns 422 Unprocessable Entity by default for TypeBox errors
      expect(response.status).toBe(422);
    });
  });

  describe('POST /api/login (Login)', () => {
    test('Skenario 1: Sukses login dengan data valid', async () => {
      // Register user first
      await app.handle(
        new Request('http://localhost/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Rafi',
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );

      const response = await app.handle(
        new Request('http://localhost/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );

      const body = await response.json() as any;
      expect(response.status).toBe(200);
      expect(body.status).toBe('sukses');
      expect(body.data.token).toBeDefined();
    });

    test('Skenario 2: Gagal login dengan email tidak terdaftar', async () => {
      const response = await app.handle(
        new Request('http://localhost/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'unknown@example.com',
            password: 'password'
          })
        })
      );

      const body = await response.json() as any;
      expect(response.status).toBe(401);
      expect(body.status).toBe('gagal');
    });

    test('Skenario 3: Gagal login dengan password salah', async () => {
      // Register user first
      await app.handle(
        new Request('http://localhost/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Rafi',
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );

      const response = await app.handle(
        new Request('http://localhost/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'rafi@example.com',
            password: 'salah'
          })
        })
      );

      const body = await response.json() as any;
      expect(response.status).toBe(401);
      expect(body.status).toBe('gagal');
    });
  });

  describe('GET /api/users/current (Profile)', () => {
    test('Skenario 1: Sukses ambil profil dengan token valid', async () => {
      // Register and Login
      await app.handle(
        new Request('http://localhost/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Rafi',
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );

      const loginRes = await app.handle(
        new Request('http://localhost/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );
      const { data: { token } } = await loginRes.json() as any;

      const response = await app.handle(
        new Request('http://localhost/api/users/current', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      );

      const body = await response.json() as any;
      expect(response.status).toBe(200);
      expect(body.status).toBe('sukses');
      expect(body.data.email).toBe('rafi@example.com');
    });

    test('Skenario 2: Gagal ambil profil tanpa token', async () => {
      const response = await app.handle(
        new Request('http://localhost/api/users/current', {
          method: 'GET'
        })
      );

      const body = await response.json() as any;
      expect(response.status).toBe(401);
      expect(body.status).toBe('Unauthorized');
    });

    test('Skenario 3: Gagal ambil profil dengan format header salah', async () => {
      const response = await app.handle(
        new Request('http://localhost/api/users/current', {
          method: 'GET',
          headers: {
            'Authorization': 'Token sembarangan'
          }
        })
      );

      expect(response.status).toBe(401);
    });

    test('Skenario 4: Gagal ambil profil dengan token invalid', async () => {
      const response = await app.handle(
        new Request('http://localhost/api/users/current', {
          method: 'GET',
          headers: {
            'Authorization': 'Bearer invalid-token'
          }
        })
      );

      expect(response.status).toBe(401);
    });
  });

  describe('DELETE /api/users/logout (Logout)', () => {
    test('Skenario 1: Sukses logout dengan token valid', async () => {
      // Register and Login
      await app.handle(
        new Request('http://localhost/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Rafi',
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );

      const loginRes = await app.handle(
        new Request('http://localhost/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );
      const { data: { token } } = await loginRes.json() as any;

      const response = await app.handle(
        new Request('http://localhost/api/users/logout', {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      );

      const body = await response.json() as any;
      expect(response.status).toBe(200);
      expect(body.status).toBe('Ok');

      // Verify token is gone
      const checkSession = await db.select().from(sessions).where(eq(sessions.token, token));
      expect(checkSession.length).toBe(0);
    });

    test('Skenario 2: Gagal logout dengan token yang sudah dihapus sebelumnya', async () => {
      // Register and Login
      await app.handle(
        new Request('http://localhost/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Rafi',
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );

      const loginRes = await app.handle(
        new Request('http://localhost/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'rafi@example.com',
            password: 'rahasia'
          })
        })
      );
      const { data: { token } } = await loginRes.json() as any;

      // First logout
      await app.handle(
        new Request('http://localhost/api/users/logout', {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      );

      // Second logout with same token
      const response = await app.handle(
        new Request('http://localhost/api/users/logout', {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      );

      expect(response.status).toBe(401);
    });

    test('Skenario 3: Gagal logout tanpa mengirimkan token', async () => {
      const response = await app.handle(
        new Request('http://localhost/api/users/logout', {
          method: 'DELETE'
        })
      );

      expect(response.status).toBe(401);
    });
  });
});

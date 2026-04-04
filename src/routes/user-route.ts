import { Elysia, t } from 'elysia';
import { UsersService } from '../service/users-service';

export const userRoute = (app: Elysia) =>
  app
    .post('/api/users', async ({ body, set }) => {
      const result = await UsersService.registerUser(body);

      if (result.success) {
        set.status = 201;
        return {
          message: result.message,
          status: 'sukses',
          data: result.data,
        };
      } else {
          set.status = 400;
          return {
            message: result.message,
            status: 'gagal',
            data: null,
          };
      }
    }, {
      body: t.Object({
        name: t.String({ maxLength: 255 }),
        email: t.String({ format: 'email', maxLength: 255 }),
        password: t.String({ maxLength: 255 }),
      }),
      response: {
        201: t.Object({
          message: t.String(),
          status: t.String(),
          data: t.Object({
            id: t.Number(),
            name: t.String(),
            email: t.String(),
            created_at: t.Any()
          })
        }),
        400: t.Object({
          message: t.String(),
          status: t.String(),
          data: t.Null()
        })
      },
      detail: {
        tags: ['Authentication'],
        summary: 'Register a new user',
        description: 'Create a new user account with name, email, and password.'
      }
    })
    .post('/api/login', async ({ body, set }) => {
      const result = await UsersService.loginUser(body);

      if (result.success) {
        set.status = 200;
        return {
          message: result.message,
          status: 'sukses',
          data: result.data,
        };
      } else {
        set.status = 401;
        return {
          message: result.message,
          status: 'gagal',
          data: null,
        };
      }
    }, {
      body: t.Object({
        email: t.String({ format: 'email' }),
        password: t.String(),
      }),
      response: {
        200: t.Object({
          message: t.String(),
          status: t.String(),
          data: t.Object({
            token: t.String()
          })
        }),
        401: t.Object({
          message: t.String(),
          status: t.String(),
          data: t.Null()
        })
      },
      detail: {
        tags: ['Authentication'],
        summary: 'Login user',
        description: 'Authenticate user and receive a session token.'
      }
    })
    .derive(({ headers }) => {
      const authHeader = headers['authorization'];
      let token = null;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      }
      return { token };
    })
    .get('/api/users/current', async ({ token, set }) => {
      if (!token) {
        set.status = 401;
        return {
          message: 'Gagal mendapatkan data user',
          status: 'Unauthorized',
          data: null
        };
      }

      const result = await UsersService.getCurrentUser(token);

      if (result.success) {
        set.status = 200;
        return {
          message: result.message,
          status: 'sukses',
          data: result.data,
        };
      } else {
        set.status = 401;
        return {
          message: result.message,
          status: result.status || 'Unauthorized',
          data: null,
        };
      }
    }, {
      response: {
        200: t.Object({
          message: t.String(),
          status: t.String(),
          data: t.Object({
            id: t.Number(),
            name: t.String(),
            email: t.String(),
            created_at: t.Any()
          })
        }),
        401: t.Object({
          message: t.String(),
          status: t.String(),
          data: t.Null()
        })
      },
      detail: {
        tags: ['Authentication'],
        summary: 'Get current user profile',
        description: 'Retrieve the profile of the currently authenticated user using a Bearer token.'
      }
    })
    .delete('/api/users/logout', async ({ token, set }) => {
      if (!token) {
        set.status = 401;
        return {
          message: 'Gagal logout user',
          status: 'Unauthorized',
          data: null
        };
      }

      const result = await UsersService.logoutUser(token);

      if (result.success) {
        set.status = 200;
        return {
          message: result.message,
          status: 'Ok',
          data: null,
        };
      } else {
        set.status = 401;
        return {
          message: result.message,
          status: result.status || 'Unauthorized',
          data: null,
        };
      }
    }, {
      response: {
        200: t.Object({
          message: t.String(),
          status: t.String(),
          data: t.Null()
        }),
        401: t.Object({
          message: t.String(),
          status: t.String(),
          data: t.Null()
        })
      },
      detail: {
        tags: ['Authentication'],
        summary: 'Logout user',
        description: 'Invalidate the current session token.'
      }
    });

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
        name: t.String(),
        email: t.String({ format: 'email' }),
        password: t.String(),
      })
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
      })
    })
    .get('/api/users/current', async ({ headers, set }) => {
      const authHeader = headers['authorization'];
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        set.status = 401;
        return {
          message: 'Gagal mendapatkan data user',
          status: 'Unauthorized',
          data: null
        };
      }

      const token = authHeader.split(' ')[1];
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
    })
    .delete('/api/users/logout', async ({ headers, set }) => {
      const authHeader = headers['authorization'];
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        set.status = 401;
        return {
          message: 'Gagal logout user',
          status: 'Unauthorized',
          data: null
        };
      }

      const token = authHeader.split(' ')[1];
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
    });

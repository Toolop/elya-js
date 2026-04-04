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
    });

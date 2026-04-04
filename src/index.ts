import { Elysia } from 'elysia';
import { swagger } from '@elysiajs/swagger';
import { userRoute } from './routes/user-route';

export const app = new Elysia()
  .use(swagger({
    documentation: {
      info: {
        title: 'ElysiaJS User Authentication API',
        version: '1.0.0',
        description: 'API Documentation for User Management Module'
      }
    }
  }));

// Register routes
userRoute(app);

app.get('/', () => 'Hello Elysia!');

// Start listening only if not in testing environment
if (process.env.NODE_ENV !== 'test') {
  app.listen(3000);
  console.log(`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`);
}

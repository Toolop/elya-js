import { Elysia } from 'elysia';
import { userRoute } from './routes/user-route';

const app = new Elysia();

// Register routes
userRoute(app);

app
  .get('/', () => 'Hello Elysia!')
  .listen(3000);

console.log(`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`);

import { AppDataSource } from './config/database';
import app from './app';
import { env } from './config/env';

AppDataSource.initialize()
  .then(() => {
    console.log('Database connected');
    app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port}`);
    });
  })
  .catch((err: unknown) => {
    console.error('Failed to connect to database:', err);
    process.exit(1);
  });

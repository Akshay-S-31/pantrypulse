import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

await connectDB(env.MONGO_URI);
console.log('MongoDB connected');

const server = app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});

// Stop taking new requests, let the current ones finish, then close the database.
function shutdown(reason, exitCode) {
  console.log(`${reason}: shutting down`);
  server.close(async () => {
    await disconnectDB();
    process.exit(exitCode);
  });
  // Do not hang forever if a connection refuses to close.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT', 0));
process.on('SIGTERM', () => shutdown('SIGTERM', 0));
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
  shutdown('Unhandled rejection', 1);
});

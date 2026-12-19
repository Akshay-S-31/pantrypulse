import { MongoMemoryServer } from 'mongodb-memory-server';

// Runs once before all test files. Starting a server here downloads MongoDB if it is missing,
// so a slow download cannot use up the time limit of the tests themselves.
export default async function globalSetup() {
  const mongo = await MongoMemoryServer.create();
  await mongo.stop();
}


import { config } from "dotenv";
// import { drizzle } from 'drizzle-orm/neon-serverless';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "./schemas";

config({ path: ".env" }); // or .env.local

export const db = drizzle(process.env.DATABASE_URL!, {
    schema,
});

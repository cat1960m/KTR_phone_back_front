import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

import dotenv from "dotenv";
dotenv.config();

const isTest = process.env.TEST === "true";
console.log(" ------------process.env.DATABASE_URL", isTest
    ? process.env.TEST_DATABASE_URL
    : process.env.DATABASE_URL);


export const pool = new Pool({
  connectionString: isTest
    ? process.env.TEST_DATABASE_URL
    : process.env.DATABASE_URL,
});

export const db = drizzle(pool, { schema });

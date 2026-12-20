import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;

// The site runs on sample data until DATABASE_URL is set (see src/lib/data.ts).
export const db = url
  ? drizzle(postgres(url, { prepare: false }), { schema })
  : null;

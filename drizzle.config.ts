import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  dbCredentials: {
    // Only needed by commands that talk to the database (migrate, push, studio);
    // generate and check work offline.
    url: process.env.DATABASE_URL ?? "",
  },
});

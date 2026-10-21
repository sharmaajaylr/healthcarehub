import { SQLDatabase } from "encore.dev/storage/sqldb";

const db = new SQLDatabase("healthcare", {
  migrations: "./migrations",
});

export { db };

import mysql from "mysql2/promise";

const isDev = process.env.NODE_ENV !== "production";

const globalForDb = globalThis as unknown as { pool?: mysql.Pool };

export const pool =
  globalForDb.pool ??
  mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    // Local development only (127.0.0.1): lets MySQL 8 caching_sha2_password
    // fetch the RSA key without TLS. Never enabled in production.
    allowPublicKeyRetrieval: isDev || process.env.DB_ALLOW_PUBLIC_KEY === "true",
  });

if (isDev) {
  globalForDb.pool = pool;
}

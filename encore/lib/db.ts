// encore/lib/db.ts
// PostgreSQL client. The Encore runtime binds the live `sql` database client
// at deploy time and applies the migrations in ./migrations automatically.
// Services import `sql` from here; this declaration matches the runtime binding.
import type { SQLDatabase } from 'encore.dev/storage/sqldb';

/** Bound by the Encore runtime: `sql.queryAll`, `sql.queryRow`, `sql.exec`, … */
export declare const sql: SQLDatabase;

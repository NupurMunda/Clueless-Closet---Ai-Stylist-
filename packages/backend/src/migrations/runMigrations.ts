import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import pool from '../config/database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const migrations = [
  '001_create_users_table.sql',
  '002_create_user_analyses_table.sql',
  '003_create_wardrobe_items_table.sql',
  '004_create_outfits_table.sql',
  '005_create_jobs_table.sql',
  '006_add_password_reset_fields.sql',
];

async function runMigrations() {
  console.log('Running database migrations...\n');

  try {
    for (const migration of migrations) {
      const filePath = path.join(__dirname, migration);
      const sql = readFileSync(filePath, 'utf-8');

      console.log(`→ Applying ${migration}...`);
      await pool.query(sql);
      console.log(`✓ ${migration} applied successfully\n`);
    }

    console.log('✓ All migrations completed successfully!');
  } catch (error) {
    console.error('✗ Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

runMigrations().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import pool from '../config/database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function runNewMigration() {
  console.log('Running new password reset migration...\n');

  try {
    const filePath = path.join(__dirname, '006_add_password_reset_fields.sql');
    const sql = readFileSync(filePath, 'utf-8');

    console.log('→ Applying 006_add_password_reset_fields.sql...');
    await pool.query(sql);
    console.log('✓ Migration applied successfully!\n');
  } catch (error) {
    console.error('✗ Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

runNewMigration().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});

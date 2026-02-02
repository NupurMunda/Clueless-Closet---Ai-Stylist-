import pool from '../config/database.js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';

export interface User {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  photo_url: string | null;
  preferences: string | null;
  reset_token_hash: string | null;
  reset_token_expires_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface SafeUser {
  id: string;
  username: string;
  email: string;
  photo_url: string | null;
  preferences: string | null;
  created_at: Date;
  updated_at: Date;
}

export const UserModel = {
  async create(username: string, email: string, password: string): Promise<SafeUser> {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, photo_url, preferences, created_at, updated_at`,
      [username, email, hashedPassword]
    );
    return result.rows[0];
  },

  async findByEmail(email: string): Promise<User | null> {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  },

  async findById(id: string): Promise<SafeUser | null> {
    const result = await pool.query(
      `SELECT id, username, email, photo_url, preferences, created_at, updated_at
       FROM users WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  async updateProfile(id: string, updates: { photo_url?: string; preferences?: string }): Promise<SafeUser> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (updates.photo_url !== undefined) {
      fields.push(`photo_url = $${paramCount++}`);
      values.push(updates.photo_url);
    }
    if (updates.preferences !== undefined) {
      fields.push(`preferences = $${paramCount++}`);
      values.push(updates.preferences);
    }

    values.push(id);

    const result = await pool.query(
      `UPDATE users SET ${fields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING id, username, email, photo_url, preferences, created_at, updated_at`,
      values
    );
    return result.rows[0];
  },

  async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password_hash);
  },

  async createPasswordResetToken(email: string): Promise<string | null> {
    // Generate a random 32-byte token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Hash the token before storing (security best practice)
    const tokenHash = await bcrypt.hash(resetToken, 10);

    // Set expiration to 1 hour from now
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Update user with hashed token and expiration
    const result = await pool.query(
      `UPDATE users
       SET reset_token_hash = $1, reset_token_expires_at = $2
       WHERE email = $3
       RETURNING id`,
      [tokenHash, expiresAt, email]
    );

    // Return the plain token (not the hash) if user was found
    // The plain token will be sent in the email
    if (result.rows.length > 0) {
      return resetToken;
    }

    return null;
  },

  async verifyResetToken(email: string, token: string): Promise<User | null> {
    // Find user by email
    const result = await pool.query(
      `SELECT * FROM users
       WHERE email = $1
       AND reset_token_hash IS NOT NULL
       AND reset_token_expires_at IS NOT NULL`,
      [email]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const user: User = result.rows[0];

    // Check if token has expired
    if (new Date() > new Date(user.reset_token_expires_at!)) {
      // Token expired, clear it
      await pool.query(
        `UPDATE users
         SET reset_token_hash = NULL, reset_token_expires_at = NULL
         WHERE id = $1`,
        [user.id]
      );
      return null;
    }

    // Verify the token matches the hash
    const isValid = await bcrypt.compare(token, user.reset_token_hash!);

    if (!isValid) {
      return null;
    }

    return user;
  },

  async resetPassword(email: string, newPassword: string): Promise<boolean> {
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset token fields
    const result = await pool.query(
      `UPDATE users
       SET password_hash = $1,
           reset_token_hash = NULL,
           reset_token_expires_at = NULL
       WHERE email = $2
       RETURNING id`,
      [hashedPassword, email]
    );

    return result.rows.length > 0;
  },
};

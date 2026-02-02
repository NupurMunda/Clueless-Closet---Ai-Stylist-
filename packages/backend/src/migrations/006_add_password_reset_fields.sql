-- Add password reset fields to users table
-- Using DO block to make this migration idempotent
DO $$
BEGIN
    -- Add reset_token_hash column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'users' AND column_name = 'reset_token_hash'
    ) THEN
        ALTER TABLE users ADD COLUMN reset_token_hash VARCHAR(255);
    END IF;

    -- Add reset_token_expires_at column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'users' AND column_name = 'reset_token_expires_at'
    ) THEN
        ALTER TABLE users ADD COLUMN reset_token_expires_at TIMESTAMP WITH TIME ZONE;
    END IF;
END$$;

-- Create index for efficient token lookup (if not exists)
CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users(reset_token_hash);

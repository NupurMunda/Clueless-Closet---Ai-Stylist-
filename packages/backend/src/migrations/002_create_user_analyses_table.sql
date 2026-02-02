-- Create user_analyses table
CREATE TABLE IF NOT EXISTS user_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body_type VARCHAR(100),
  color_season VARCHAR(100),
  essence VARCHAR(100),
  style_roots TEXT[],
  notes TEXT,
  styling_tips TEXT[],
  celebrity_match VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id)
);

-- Create index for user_id lookups
CREATE INDEX idx_user_analyses_user_id ON user_analyses(user_id);

-- Add updated_at trigger
CREATE TRIGGER update_user_analyses_updated_at BEFORE UPDATE ON user_analyses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

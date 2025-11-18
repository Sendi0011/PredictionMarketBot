-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL UNIQUE,
  balance NUMERIC(18, 2) DEFAULT 0,
  reputation_score NUMERIC(5, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create prediction markets
CREATE TABLE prediction_markets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES users(id),
  resolution_date TIMESTAMP NOT NULL,
  resolved BOOLEAN DEFAULT FALSE,
  resolved_outcome TEXT,
  ai_confidence NUMERIC(5, 2),
  ai_analysis TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create market options (YES/NO or custom)
CREATE TABLE market_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id UUID NOT NULL REFERENCES prediction_markets(id) ON DELETE CASCADE,
  option_name TEXT NOT NULL,
  option_value NUMERIC(5, 2) DEFAULT 0,
  total_volume NUMERIC(18, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create user bets
CREATE TABLE user_bets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  market_id UUID NOT NULL REFERENCES prediction_markets(id),
  option_id UUID NOT NULL REFERENCES market_options(id),
  amount NUMERIC(18, 2) NOT NULL,
  odds NUMERIC(5, 2) NOT NULL,
  potential_payout NUMERIC(18, 2) NOT NULL,
  status TEXT DEFAULT 'open',
  settled_at TIMESTAMP,
  payout_amount NUMERIC(18, 2),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create market resolution history
CREATE TABLE market_resolutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id UUID NOT NULL REFERENCES prediction_markets(id),
  resolved_by UUID REFERENCES users(id),
  resolved_outcome TEXT NOT NULL,
  total_payouts NUMERIC(18, 2),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE prediction_markets ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_resolutions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view their own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for markets (public read, authenticated write)
CREATE POLICY "Anyone can view markets" ON prediction_markets FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create markets" ON prediction_markets FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Market creators can update their markets" ON prediction_markets FOR UPDATE USING (auth.uid() = created_by);

-- RLS Policies for market options (public read)
CREATE POLICY "Anyone can view market options" ON market_options FOR SELECT USING (true);

-- RLS Policies for user bets
CREATE POLICY "Users can view their own bets" ON user_bets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Authenticated users can place bets" ON user_bets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own bets" ON user_bets FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for market resolutions
CREATE POLICY "Anyone can view resolutions" ON market_resolutions FOR SELECT USING (true);

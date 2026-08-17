-- Enable pgcrypto for UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Monitored Emails Table
CREATE TABLE IF NOT EXISTS monitored_emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  normalized_email VARCHAR(255) NOT NULL,
  verified BOOLEAN DEFAULT false,
  verification_token VARCHAR(255),
  verification_expires_at TIMESTAMP WITH TIME ZONE,
  last_scanned_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, normalized_email)
);

-- Breach Events Table
CREATE TABLE IF NOT EXISTS breach_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  monitored_email_id UUID REFERENCES monitored_emails(id) ON DELETE CASCADE,
  breach_name VARCHAR(255) NOT NULL,
  breach_date DATE,
  detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  risk_level VARCHAR(50) DEFAULT 'Unknown',
  data_classes JSONB,
  source VARCHAR(100) DEFAULT 'XposedOrNot',
  UNIQUE(monitored_email_id, breach_name)
);

-- Alerts Table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  monitored_email_id UUID REFERENCES monitored_emails(id) ON DELETE CASCADE,
  breach_event_id UUID REFERENCES breach_events(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'Unread',
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscriptions Table
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan VARCHAR(50) DEFAULT 'Free',
  status VARCHAR(50) DEFAULT 'Active',
  stripe_customer_id VARCHAR(255),
  stripe_subscription_id VARCHAR(255),
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Set up Row Level Security (RLS)
ALTER TABLE monitored_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE breach_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Idempotent Policy Creation using DO blocks
DO $$ 
BEGIN
    -- monitored_emails policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can only see their own monitored emails') THEN
        CREATE POLICY "Users can only see their own monitored emails" 
        ON monitored_emails FOR SELECT USING (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can insert their own monitored emails') THEN
        CREATE POLICY "Users can insert their own monitored emails" 
        ON monitored_emails FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete their own monitored emails') THEN
        CREATE POLICY "Users can delete their own monitored emails" 
        ON monitored_emails FOR DELETE USING (auth.uid() = user_id);
    END IF;

    -- breach_events policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can only see breach events for their emails') THEN
        CREATE POLICY "Users can only see breach events for their emails" 
        ON breach_events FOR SELECT USING (
            EXISTS (
                SELECT 1 FROM monitored_emails 
                WHERE monitored_emails.id = breach_events.monitored_email_id 
                AND monitored_emails.user_id = auth.uid()
            )
        );
    END IF;

    -- alerts policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can only see their own alerts') THEN
        CREATE POLICY "Users can only see their own alerts" 
        ON alerts FOR SELECT USING (auth.uid() = user_id);
    END IF;

    -- subscriptions policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can see their own subscription') THEN
        CREATE POLICY "Users can see their own subscription" 
        ON subscriptions FOR SELECT USING (auth.uid() = user_id);
    END IF;
END $$;

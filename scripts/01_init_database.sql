-- Create tables for the realtor CRM system

-- Blog posts table
CREATE TABLE IF NOT EXISTS blog_posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  category VARCHAR(100),
  author VARCHAR(255),
  date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  read_time INT,
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CRM Leads table
CREATE TABLE IF NOT EXISTS crm_leads (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  status VARCHAR(50) DEFAULT 'Warm',
  property_interest VARCHAR(255),
  budget VARCHAR(100),
  source VARCHAR(100),
  notes TEXT,
  last_contact TIMESTAMP,
  next_follow_up TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Listings table (for SimplyRets data)
CREATE TABLE IF NOT EXISTS listings (
  id SERIAL PRIMARY KEY,
  mls_id VARCHAR(100) UNIQUE,
  title VARCHAR(255) NOT NULL,
  price DECIMAL(15, 2),
  location VARCHAR(500),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  beds INT,
  baths INT,
  sqft INT,
  property_type VARCHAR(100),
  description TEXT,
  image_url VARCHAR(500),
  status VARCHAR(50),
  list_date TIMESTAMP,
  synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  simplyrets_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_blog_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_leads_status ON crm_leads(status);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_mls ON listings(mls_id);
CREATE INDEX IF NOT EXISTS idx_listings_coords ON listings(latitude, longitude);

-- Open houses table
CREATE TABLE IF NOT EXISTS open_houses (
  id SERIAL PRIMARY KEY,
  listing_id INT NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_open_houses_listing ON open_houses(listing_id);
CREATE INDEX IF NOT EXISTS idx_open_houses_date ON open_houses(date);

-- Chat sessions table
CREATE TABLE IF NOT EXISTS chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id INT NOT NULL,
  listing_address TEXT,
  listing_price TEXT,
  lead_id INT,
  user_name VARCHAR(255) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  user_phone VARCHAR(20),
  inquiry_intent VARCHAR(50) DEFAULT 'general',
  preferred_contact_method VARCHAR(20) DEFAULT 'email',
  source VARCHAR(50) DEFAULT 'chat_inquiry',
  status VARCHAR(20) DEFAULT 'new',
  priority VARCHAR(20) DEFAULT 'medium',
  assigned_to VARCHAR(255),
  last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_user_message_at TIMESTAMP,
  last_agent_message_at TIMESTAMP,
  unread_for_agent INT DEFAULT 0,
  unread_for_user INT DEFAULT 0,
  next_follow_up_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'agent')),
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_listing ON chat_sessions(listing_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id, created_at);

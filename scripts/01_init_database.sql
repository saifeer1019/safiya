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

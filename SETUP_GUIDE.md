# Realtor Website Setup Guide

## Prerequisites

1. **Database Connection**: You need a Neon or Supabase PostgreSQL database
2. **SimplyRets API Key** (optional): For real MLS data, get a key at https://simplyrets.com

## Environment Variables

Add these to your `.env.local` file:

\`\`\`env
# Database
DATABASE_URL=postgresql://user:password@host/database

# SimplyRets API (optional)
SIMPLYRETS_API_KEY=your_simplyrets_api_key
\`\`\`

## Database Setup

1. **Connect your database** in the Vercel dashboard
2. **Run the migration script** to create tables:
   - Go to `/scripts/01_init_database.sql`
   - Execute this SQL in your database

## API Integration

### SimplyRets Sync

To sync listings from SimplyRets:

\`\`\`bash
curl -X POST https://your-site.com/api/simplyrets/sync
\`\`\`

This will fetch the latest listings and store them in your database.

### Available API Routes

#### Listings
- `GET /api/listings` - Get all listings
- `GET /api/listings/[id]` - Get single listing
- `POST /api/listings` - Create listing
- `PUT /api/listings/[id]` - Update listing

#### Blog Posts
- `GET /api/blog` - Get all blog posts
- `GET /api/blog/[slug]` - Get single blog post
- `POST /api/blog` - Create blog post

#### CRM Leads
- `GET /api/crm/leads` - Get all leads
- `GET /api/crm/leads/[id]` - Get single lead
- `POST /api/crm/leads` - Create lead
- `PUT /api/crm/leads/[id]` - Update lead
- `DELETE /api/crm/leads/[id]` - Delete lead

## Features Included

✅ Home page with hero and search
✅ Listings page with interactive map
✅ Blog section with articles
✅ CRM dashboard for leads
✅ Database integration
✅ SimplyRets API integration (optional)

## Next Steps

1. Add your database connection
2. Optionally add SimplyRets API key for real MLS data
3. Deploy to Vercel
4. Start managing leads and properties!

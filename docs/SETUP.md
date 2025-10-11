# Quick Setup Guide

Follow these steps to get the AI Interview Coach running:

## Prerequisites

- Node.js 18+ installed
- Yarn package manager
- Supabase account (free tier works)
- OpenRouter API key

## Step-by-Step Setup

### 1. Configure Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

```env
# Supabase (from https://app.supabase.com/project/YOUR-PROJECT/settings/api)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY=eyJxxx...

# Database URL (from Supabase > Settings > Database > Connection string)
DATABASE_URL=postgresql://postgres.xxxxx:YOUR-PASSWORD@aws-xxxxx.pooler.supabase.com:6543/postgres

# OpenRouter API Key (from https://openrouter.ai/keys)
OPENROUTER_API_KEY=sk-or-xxxxx

# Site URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 2. Install Dependencies

```bash
yarn install
```

### 3. Initialize Database

```bash
# Generate Drizzle migration files
yarn drizzle-kit generate

# Push schema to Supabase
yarn drizzle-kit push
```

You should see output like:
```
✓ Applying migrations...
✓ Migrations applied successfully
```

### 4. Verify Setup

Check that tables were created in Supabase:
1. Go to https://app.supabase.com
2. Navigate to your project
3. Click "Table Editor"
4. You should see 7 tables:
   - users
   - interview_sessions
   - questions
   - evaluations
   - follow_ups
   - feedback_reports
   - tone_reports
   - career_reports

### 5. Start Development Server

```bash
yarn dev
```

Visit http://localhost:3000 - you should see the landing page!

## Common Issues

### Issue: "DATABASE_URL is required"
**Solution**: Make sure you've created `.env.local` (not `.env`) and filled in the DATABASE_URL

### Issue: "Failed to push schema"
**Solution**:
- Check that your DATABASE_URL is correct
- Use the "connection pooling" string from Supabase (port 6543, not 5432)
- Verify your database password

### Issue: "OPENROUTER_API_KEY environment variable is required"
**Solution**:
- Get an API key from https://openrouter.ai/keys
- Add credits to your OpenRouter account ($5 minimum)
- Add the key to `.env.local`

### Issue: Models not responding
**Solution**:
- Verify OpenRouter API key is valid
- Check you have sufficient credits
- Try different models if one is rate-limited

## Testing the Application

1. **Create an Interview**:
   - Select "DevOps Engineer" as role
   - Select "Mid-Level (2-5 years)" as level
   - Click "Start Interview"

2. **Answer a Question**:
   - Type a detailed answer (at least 2-3 sentences)
   - Click "Submit Answer"
   - Wait for evaluation (~3-5 seconds)

3. **Check Evaluation**:
   - Review your score
   - Read strengths and improvements
   - Click "Next Question" or "Finish Interview"

4. **View Reports**:
   - Evaluation: Overall score + radar chart
   - Tone Analysis: Fluency, confidence, pronunciation
   - Career Advice: Personalized recommendations

## Database Inspection (Optional)

To inspect or manage database with Drizzle Studio:

```bash
yarn drizzle-kit studio
```

This opens a web UI at http://localhost:4983 where you can:
- Browse all tables
- View records
- Run queries
- Manage data

## Production Deployment

For production deployment:

1. Update `.env` variables for production
2. Build the application:
   ```bash
   yarn build
   ```
3. Start production server:
   ```bash
   yarn start
   ```

Or deploy to Vercel:
```bash
vercel deploy
```

Make sure to set environment variables in Vercel dashboard.

## Need Help?

- Check `docs/implementation.md` for detailed documentation
- Review `docs/prompt.md` for the original specification
- Check console logs for error messages
- Verify all environment variables are set correctly

## Quick Test Commands

```bash
# Check if database is accessible
yarn drizzle-kit studio

# Rebuild database (warning: deletes all data)
yarn drizzle-kit push --force

# Check TypeScript errors
yarn tsc --noEmit

# Run linter
yarn lint
```

---

**Setup Complete!** 🎉 You're ready to start using the AI Interview Coach.

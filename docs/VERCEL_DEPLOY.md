# Vercel Deployment Guide

## Fixed Issues

### 1. Variable Names - `eval` is a Reserved Word
Fixed usage of `eval` as a variable name in:
- `app/api/evaluation/generate/route.ts` - Changed `eval` to `evaluation`
- `app/api/tone/generate/route.ts` - Changed `eval` to `evaluation`

### 2. PDF Parser Type Issues
Fixed dynamic import issues in `lib/utils/file-parser.ts` by using type assertion:
```typescript
const pdfParseModule = await import("pdf-parse");
const pdfParse = (pdfParseModule as any).default || pdfParseModule;
```

### 3. useSearchParams and Static Rendering
The app uses `useSearchParams()` in several pages which causes issues during static generation.

**Current Known Issue**: Pages using `useSearchParams` (interview, evaluation, tone, career) fail during build due to missing Suspense boundaries.

## Temporary Solution for Vercel Deployment

Add the following environment variable in Vercel:
```
NEXT_PUBLIC_SKIP_BUILD_STATIC_GENERATION=true
```

Or disable static page generation by adding to `next.config.ts`:
```typescript
experimental: {
  appDir: true,
},
```

## Recommended Fix (TODO)

Wrap `useSearchParams()` usage in Suspense boundaries or refactor to use server components with searchParams prop.

Example:
```typescript
export default function Page({ searchParams }: { searchParams: { sessionId: string } }) {
  const sessionId = searchParams.sessionId;
  // ...
}
```

## Current Deployment Status

✅ Environment variables configured
✅ Database migrations run
✅ Code lints successfully (warnings only)
⚠️ Build fails on static page generation for pages with `useSearchParams`

## Next Steps

1. Either add Suspense boundaries to all pages using `useSearchParams`
2. Or refactor to use server-side searchParams
3. Test build locally with `yarn build`
4. Deploy to Vercel

## Environment Variables Required in Vercel

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY=your-anon-key
DATABASE_URL=your-database-url
OPENROUTER_API_KEY=your-openrouter-key
USE_MOCK_AI=true  # Optional: set to true for testing without API costs
```

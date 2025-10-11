# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an AI interview bot built on the Next.js and Supabase starter template. It's a full-stack application using Next.js 15+ with App Router, Supabase for authentication and backend, shadcn/ui components, and Tailwind CSS for styling.

## Development Commands

```bash
# Install dependencies (project uses yarn)
yarn install

# Run development server (uses Turbopack)
yarn dev

# Build for production
yarn build

# Start production server
yarn start

# Run linter
yarn lint
```

Development server runs on http://localhost:3000

## Environment Setup

1. Copy `.env.example` to `.env.local`
2. Add your Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL` - from Supabase project settings
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY` - from Supabase project API settings

## Architecture

### Authentication Flow

The app uses Supabase Auth with cookie-based sessions that work across the entire Next.js stack:

- **Client-side**: `lib/supabase/client.ts` - Uses `createBrowserClient` for client components
- **Server-side**: `lib/supabase/server.ts` - Uses `createServerClient` with cookie handling for Server Components, Server Actions, and Route Handlers
- **Middleware**: `middleware.ts` calls `lib/supabase/middleware.ts` which:
  - Refreshes user sessions on each request
  - Redirects unauthenticated users from protected routes to `/auth/login`
  - Must always create a new client per request (no global variables) for Fluid compute compatibility

**CRITICAL**: Never cache Supabase clients globally. Always create new instances within each function/component due to Fluid compute requirements.

### Route Structure

- `/` - Public landing page
- `/auth/*` - Authentication pages (login, sign-up, forgot-password, update-password, sign-up-success, error)
- `/protected/*` - Authenticated routes (automatically redirected via middleware if not logged in)

### Supabase Client Usage Patterns

1. **Client Components** (`"use client"`):
   ```typescript
   import { createClient } from "@/lib/supabase/client";
   const supabase = createClient();
   ```

2. **Server Components**:
   ```typescript
   import { createClient } from "@/lib/supabase/server";
   const supabase = await createClient();
   ```

3. **Server Actions**: Same as Server Components

4. **Middleware**: Has its own `updateSession` function that handles auth refresh and redirects

### Component Organization

- `components/` - Feature components (auth forms, navigation, logos)
- `components/ui/` - shadcn/ui base components (button, input, card, label, etc.)
- `components/tutorial/` - Tutorial and onboarding components
- `app/` - Next.js App Router pages and layouts
- `lib/` - Utilities and Supabase client configurations

### Styling

- Uses Tailwind CSS with shadcn/ui's "new-york" style preset
- Theme system via `next-themes` with light/dark mode support
- CSS variables defined in `app/globals.css`
- Utility function `cn()` in `lib/utils.ts` for conditional class merging
- shadcn/ui configuration in `components.json` with path aliases:
  - `@/components` for components
  - `@/lib` for utilities
  - `@/hooks` for hooks (if needed)

### TypeScript Configuration

- Uses `@/*` path alias mapping to project root
- Strict mode enabled
- Target: ES2017
- React JSX mode: `react-jsx`

## Adding shadcn/ui Components

```bash
# Install shadcn CLI and add components
npx shadcn@latest add [component-name]
```

Components are installed to `components/ui/` with the "new-york" style.

## Authentication Implementation Notes

- Login forms are client components that use `createClient()` and `router.push()` after successful auth
- Protected pages use Server Components that check `supabase.auth.getClaims()` and redirect if unauthorized
- Middleware automatically refreshes tokens and redirects unauthenticated users before pages load
- `hasEnvVars` utility in `lib/utils.ts` checks if Supabase environment variables are configured

## Key Patterns

1. **Server Client Creation**: Always `await` the `createClient()` function in server contexts
2. **Auth Check Pattern**: Use `getClaims()` instead of `getUser()` for better SSR compatibility
3. **Middleware Cookie Handling**: Never modify cookies in middleware responses without carefully following the pattern in `lib/supabase/middleware.ts`
4. **Theme Provider**: Wraps entire app in root layout with `suppressHydrationWarning` on `<html>`

# Supabase Authentication Setup

This document explains how to set up Supabase authentication for the RoamWi Dashboard.

## Prerequisites

1. A Supabase project (create one at [supabase.com](https://supabase.com))
2. Node.js and pnpm installed

## Setup Steps

### 1. Install Dependencies

The required Supabase packages are already installed:

-  `@supabase/supabase-js` - Main Supabase client
-  `@supabase/ssr` - Server-side rendering support

### 2. Environment Variables

Create a `.env.local` file in your project root with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key_here

# For admin operations (user registration scripts)
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
```

**Important Notes:**

-  Get these values from your Supabase project dashboard
-  The `NEXT_PUBLIC_` prefix makes variables available in the browser
-  The service role key should be kept secret and only used server-side

### 3. Supabase Project Configuration

In your Supabase dashboard:

1. **Go to Authentication > Settings**
2. **Update Site URL** to include your domain (e.g., `https://app.roamwi.com` for development)
3. **Configure Redirect URLs** to include:

   -  `https://app.roamwi.com/auth/confirm` (for development)
   -  `https://yourdomain.com/auth/confirm` (for production)

4. **Update Email Templates** (Authentication > Email Templates):
   -  In the "Confirm signup" template, change `{{ .ConfirmationURL }}` to:
   -  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`

### 4. User Registration

#### Option 1: Using npm scripts (Recommended)

Register a regular user:

```bash
pnpm run register-user admin@example.com password123
```

Register an admin user:

```bash
pnpm run register-admin admin@example.com password123 "John Doe"
```

#### Option 2: Direct script execution

```bash
node scripts/register-user.js admin@example.com password123
node scripts/register-admin.js admin@example.com password123 "John Doe"
```

### 5. Testing the Setup

1. Start the development server:

   ```bash
   pnpm dev
   ```

2. Navigate to `https://app.roamwi.com/login`

3. Try logging in with the credentials you registered

4. You should be redirected to the dashboard upon successful login

## File Structure

```
├── app/
│   ├── auth/confirm/route.ts    # Email confirmation handler
│   ├── error/page.tsx           # Error page for auth failures
│   └── login/
│       ├── page.tsx             # Login form
│       └── actions.ts           # Server actions for login/signup
├── utils/supabase/
│   ├── client.ts                # Browser client
│   ├── server.ts                # Server client
│   └── middleware.ts            # Auth middleware
├── middleware.ts                # Next.js middleware
└── scripts/
    ├── register-user.js         # User registration script
    └── register-admin.js        # Admin registration script
```

## Security Features

-  **Server-side authentication** - All auth logic runs on the server
-  **Automatic token refresh** - Middleware handles token refresh
-  **Protected routes** - Unauthenticated users are redirected to login
-  **Email confirmation** - Users must confirm their email (configurable)
-  **Row Level Security** - Can be implemented in Supabase for data protection

## Troubleshooting

### Common Issues

1. **"Invalid login credentials"**

   -  Check if the user exists in Supabase Auth
   -  Verify email confirmation if required
   -  Check password strength requirements

2. **"Email not confirmed"**

   -  Check Supabase Auth settings
   -  Verify email template configuration
   -  Use the registration scripts with `email_confirm: true`

3. **Middleware redirects not working**

   -  Check the middleware matcher configuration
   -  Verify environment variables are set correctly
   -  Ensure the middleware file is in the project root

4. **Environment variables not loading**
   -  Restart the development server after adding `.env.local`
   -  Check variable names (case-sensitive)
   -  Ensure `.env.local` is in the project root

### Getting Help

-  [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
-  [Next.js Middleware Documentation](https://nextjs.org/docs/app/building-your-application/routing/middleware)
-  [Supabase Community](https://github.com/supabase/supabase/discussions)

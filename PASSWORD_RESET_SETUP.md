# Password Reset Setup

This document explains how to set up the password reset feature with Supabase.

## Environment Variables

Add the following environment variable to your `.env.local` file:

```bash
NEXT_PUBLIC_SITE_URL=https://app.roamwi.com
```

For production, update this to your actual domain:

```bash
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

## Supabase Configuration

1. **Email Templates**: In your Supabase dashboard, go to Authentication > Email Templates
2. **Reset Password Template**: Customize the "Reset Password" email template if needed
3. **Site URL**: Make sure your site URL is configured in Authentication > URL Configuration

## Middleware Configuration

The middleware has been configured to allow access to password reset pages without authentication:

-  `/reset-password` - Password reset request page
-  `/reset-password/confirm` - Password reset confirmation page

This is necessary because users need to access these pages before they have a valid session.

## How It Works

1. **Password Reset Request**: User enters their email on `/reset-password`
2. **Email Sent**: Supabase sends a reset email with a secure link
3. **Link Clicked**: User clicks the link which goes to `/reset-password/confirm` with a code parameter
4. **Session Exchange**: The page component exchanges the code for a session automatically
5. **Password Update**: User can now set their new password on the same page

## Features Implemented

-  ✅ Password reset request page (`/reset-password`)
-  ✅ Password reset confirmation page (`/reset-password/confirm`)
-  ✅ Server actions for password reset and update
-  ✅ Automatic code exchange in page component
-  ✅ Form validation and error handling
-  ✅ Success states and user feedback
-  ✅ Link from login page to password reset

## Security Features

-  Session validation before allowing password updates
-  Password confirmation matching
-  Minimum password length validation
-  Secure token exchange with Supabase
-  Automatic session cleanup

## Testing

1. Start your development server: `npm run dev`
2. Navigate to `/login`
3. Click "Forgot your password?"
4. Enter a valid email address
5. Check your email for the reset link
6. Click the link and set a new password

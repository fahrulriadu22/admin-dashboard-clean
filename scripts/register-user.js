#!/usr/bin/env node

/**
 * User Registration Script for RoamWi Dashboard
 *
 * This script creates a regular user using the regular signup function
 * (same as the web interface)
 * Usage: node scripts/register-user.js <email> <password> [name]
 *
 * Make sure to set your Supabase environment variables:
 * - NEXT_PUBLIC_SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (anon key - same as web interface)
 */

const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

// Get command line arguments
const args = process.argv.slice(2);

if (args.length < 2) {
   console.error(
      "Usage: node scripts/register-user.js <email> <password> [name]"
   );
   console.error(
      'Example: node scripts/register-user.js user@roamwi.com password123 "Jane Doe"'
   );
   process.exit(1);
}

const [email, password, name = "User"] = args;

// Validate email format
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
   console.error("Error: Invalid email format");
   process.exit(1);
}

// Validate password length
if (password.length < 6) {
   console.error("Error: Password must be at least 6 characters long");
   process.exit(1);
}

// Check environment variables
if (
   !process.env.NEXT_PUBLIC_SUPABASE_URL ||
   !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
) {
   console.error("Error: Missing required environment variables");
   console.error(
      "Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in your .env.local file"
   );
   console.error("");
   console.error(
      "Note: Using the anon key for regular signup (like the web interface)"
   );
   process.exit(1);
}

// Create Supabase client with anon key (like the regular signup)
const supabase = createClient(
   process.env.NEXT_PUBLIC_SUPABASE_URL,
   process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

async function registerUser() {
   try {
      console.log(`Registering user: ${email}`);
      console.log(`Name: ${name}`);

      // Register the user using regular signup (like the web interface)
      const { data, error } = await supabase.auth.signUp({
         email: email,
         password: password,
         options: {
            data: {
               name: name,
               role: "user",
               created_by: "system",
            },
         },
      });

      if (error) {
         console.error("Error registering user:", error.message);
         process.exit(1);
      }

      console.log("✅ User registered successfully!");
      console.log(`User ID: ${data.user.id}`);
      console.log(`Email: ${data.user.email}`);
      console.log(`Name: ${data.user.user_metadata.name}`);
      console.log(`Role: ${data.user.user_metadata.role}`);
      console.log(`Created at: ${data.user.created_at}`);

      if (data.user.email_confirmed_at) {
         console.log("✅ Email confirmed - user can login immediately");
      } else {
         console.log(
            "📧 Email confirmation required - check email for confirmation link"
         );
         console.log(
            "   User will need to click the confirmation link before they can login"
         );
      }

      console.log("\n📝 User details:");
      console.log(`- Standard user access to dashboard features`);
      console.log(`- Can view their own data and transactions`);

      console.log("\n🔐 Next steps:");
      console.log("1. User should check their email for confirmation link");
      console.log("2. After confirmation, user can login to the dashboard");
      console.log("3. Consider setting up Row Level Security (RLS) policies");
   } catch (err) {
      console.error("Unexpected error:", err.message);
      process.exit(1);
   }
}

// Run the registration
registerUser();

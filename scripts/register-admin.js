#!/usr/bin/env node

/**
 * Admin User Registration Script for RoamWi Dashboard
 *
 * This script creates an admin user using the regular signup function
 * (same as the web interface) with additional metadata
 * Usage: node scripts/register-admin.js <email> <password> [name]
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
      "Usage: node scripts/register-admin.js <email> <password> [name]"
   );
   console.error(
      'Example: node scripts/register-admin.js admin@roamwi.com password123 "John Doe"'
   );
   process.exit(1);
}

const [email, password, name = "Admin User"] = args;

// Validate email format
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
   console.error("Error: Invalid email format");
   process.exit(1);
}

// Validate password length
if (password.length < 8) {
   console.error(
      "Error: Password must be at least 8 characters long for admin users"
   );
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

async function registerAdmin() {
   try {
      console.log(`Registering admin user: ${email}`);
      console.log(`Name: ${name}`);

      // Register the admin user using regular signup (like the web interface)
      const { data, error } = await supabase.auth.signUp({
         email: email,
         password: password,
         options: {
            data: {
               name: name,
               role: "admin",
               department: "Administration",
               created_by: "system",
            },
         },
      });

      if (error) {
         console.error("Error registering admin user:", error.message);
         process.exit(1);
      }

      console.log("✅ Admin user registered successfully!");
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

      console.log("\n📝 Admin user details:");
      console.log(`- Full access to all dashboard features`);
      console.log(`- Can manage users, transactions, and top-ups`);
      console.log(`- Has administrative privileges`);

      console.log("\n🔐 Security recommendations:");
      console.log("1. Change the default password on first login");
      console.log("2. Enable two-factor authentication if available");
      console.log("3. Set up proper Row Level Security (RLS) policies");
      console.log("4. Consider implementing role-based access control");
   } catch (err) {
      console.error("Unexpected error:", err.message);
      process.exit(1);
   }
}

// Run the registration
registerAdmin();

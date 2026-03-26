"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function login(formData: FormData) {
   const supabase = await createClient();

   // type-casting here for convenience
   // in practice, you should validate your inputs
   const data = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
   };

   const { error } = await supabase.auth.signInWithPassword(data);

   if (error) {
      return { error: error.message };
   }

   revalidatePath("/", "layout");
   redirect("/");
}

export async function signup(formData: FormData) {
   const supabase = await createClient();

   // type-casting here for convenience
   // in practice, you should validate your inputs
   const data = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
   };

   const { error } = await supabase.auth.signUp(data);

   if (error) {
      redirect("/error");
   }

   revalidatePath("/", "layout");
   redirect("/");
}

export async function logout() {
   const supabase = await createClient();

   const { error } = await supabase.auth.signOut();

   if (error) {
      redirect("/error");
   }

   revalidatePath("/", "layout");
   redirect("/login");
}

export async function changePassword(formData: FormData) {
   const supabase = await createClient();

   const currentPassword = formData.get("currentPassword") as string;
   const newPassword = formData.get("newPassword") as string;

   // First, verify the current password by attempting to sign in
   const {
      data: { user },
   } = await supabase.auth.getUser();

   if (!user?.email) {
      return { error: "User not authenticated" };
   }

   // Verify current password
   const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
   });

   if (verifyError) {
      return { error: "Current password is incorrect" };
   }

   // Update password
   const { error } = await supabase.auth.updateUser({
      password: newPassword,
   });

   if (error) {
      return { error: error.message };
   }

   revalidatePath("/", "layout");
   return { success: true };
}

export async function resetPassword(formData: FormData) {
   const supabase = await createClient();

   const email = formData.get("email") as string;

   if (!email) {
      return { error: "Email is required" };
   }

   const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password/confirm?code=`,
   });

   if (error) {
      return { error: error.message };
   }

   return { success: true };
}

export async function updatePassword(formData: FormData) {
   const supabase = await createClient();

   const password = formData.get("password") as string;
   const confirmPassword = formData.get("confirmPassword") as string;

   if (!password || !confirmPassword) {
      return { error: "Password and confirmation are required" };
   }

   if (password !== confirmPassword) {
      return { error: "Passwords do not match" };
   }

   if (password.length < 6) {
      return { error: "Password must be at least 6 characters long" };
   }

   const { error } = await supabase.auth.updateUser({
      password: password,
   });

   if (error) {
      return { error: error.message };
   }

   revalidatePath("/", "layout");
   return { success: true };
}

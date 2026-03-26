import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/ProfileForm";
import ChangePasswordForm from "@/components/ChangePasswordForm";
import DashboardLayout from "@/components/DashboardLayout";

export default async function ProfilePage() {
   const supabase = await createClient();

   const {
      data: { user },
   } = await supabase.auth.getUser();

   if (!user) {
      redirect("/login");
   }

   return (
      <DashboardLayout>
         <div className="space-y-8">
            {/* Page Header */}
            <div className="bg-gray-900 shadow rounded-lg">
               <div className="px-6 py-4 border-b border-gray-800">
                  <h1 className="text-2xl font-bold text-white">
                     Profile Settings
                  </h1>
                  <p className="mt-1 text-sm text-gray-400">
                     Manage your account settings and preferences
                  </p>
               </div>
            </div>

            {/* Profile Content */}
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
               {/* Profile Information - Takes 2 columns */}
               <div className="xl:col-span-3">
                  <div className="bg-gray-900 shadow rounded-lg">
                     <div className="px-6 py-4 border-b border-gray-800">
                        <h3 className="text-lg font-semibold text-white">
                           Profile Information
                        </h3>
                        <p className="mt-1 text-sm text-gray-400">
                           View and manage your account details
                        </p>
                     </div>
                     <div className="px-6 py-6">
                        <ProfileForm user={user} />
                     </div>
                  </div>
               </div>

               {/* Change Password - Takes 1 column */}
               <div className="xl:col-span-2">
                  <div className="bg-gray-900 shadow rounded-lg">
                     <div className="px-6 py-4 border-b border-gray-800">
                        <h3 className="text-lg font-semibold text-white">
                           Security
                        </h3>
                        <p className="mt-1 text-sm text-gray-400">
                           Update your password
                        </p>
                     </div>
                     <div className="px-6 py-6">
                        <ChangePasswordForm />
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </DashboardLayout>
   );
}

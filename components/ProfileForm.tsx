"use client";

import { User } from "@supabase/supabase-js";
import { Mail, User as UserIcon, Calendar, Shield } from "lucide-react";

interface ProfileFormProps {
   user: User;
}

export default function ProfileForm({ user }: ProfileFormProps) {
   const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString("en-US", {
         year: "numeric",
         month: "long",
         day: "numeric",
      });
   };

   return (
      <div className="space-y-6">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Email */}
            <div className="bg-gray-800 rounded-lg p-4">
               <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                     <div className="h-10 w-10 rounded-full bg-blue-900/30 flex items-center justify-center">
                        <Mail className="h-5 w-5 text-blue-400" />
                     </div>
                  </div>
                  <div className="flex-1 min-w-0">
                     <p className="text-sm font-medium text-gray-400">
                        Email Address
                     </p>
                     <p className="text-sm font-semibold text-white truncate">
                        {user.email}
                     </p>
                  </div>
               </div>
            </div>

            {/* Role */}
            <div className="bg-gray-800 rounded-lg p-4">
               <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                     <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <Shield className="h-5 w-5 text-purple-600" />
                     </div>
                  </div>
                  <div className="flex-1 min-w-0">
                     <p className="text-sm font-medium text-gray-400">Role</p>
                     <p className="text-sm font-semibold text-white">
                        {user.user_metadata?.role || "User"}
                     </p>
                  </div>
               </div>
            </div>

            {/* Name */}
            {user.user_metadata?.name && (
               <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                     <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                           <UserIcon className="h-5 w-5 text-green-600" />
                        </div>
                     </div>
                     <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-400">
                           Full Name
                        </p>
                        <p className="text-sm font-semibold text-white">
                           {user.user_metadata.name}
                        </p>
                     </div>
                  </div>
               </div>
            )}

            {/* Department */}
            {user.user_metadata?.department && (
               <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                     <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                           <Shield className="h-5 w-5 text-orange-600" />
                        </div>
                     </div>
                     <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-400">
                           Department
                        </p>
                        <p className="text-sm font-semibold text-white">
                           {user.user_metadata.department}
                        </p>
                     </div>
                  </div>
               </div>
            )}

            {/* Member Since */}
            <div className="bg-gray-800 rounded-lg p-4">
               <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                     <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                        <Calendar className="h-5 w-5 text-indigo-600" />
                     </div>
                  </div>
                  <div className="flex-1 min-w-0">
                     <p className="text-sm font-medium text-gray-400">
                        Member Since
                     </p>
                     <p className="text-sm font-semibold text-white">
                        {formatDate(user.created_at)}
                     </p>
                  </div>
               </div>
            </div>

            {/* Email Status */}
            <div className="bg-gray-800 rounded-lg p-4">
               <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                     <div
                        className={`h-10 w-10 rounded-full flex items-center justify-center ${
                           user.email_confirmed_at
                              ? "bg-green-100"
                              : "bg-yellow-100"
                        }`}
                     >
                        <Mail
                           className={`h-5 w-5 ${
                              user.email_confirmed_at
                                 ? "text-green-600"
                                 : "text-yellow-600"
                           }`}
                        />
                     </div>
                  </div>
                  <div className="flex-1 min-w-0">
                     <p className="text-sm font-medium text-gray-400">
                        Email Status
                     </p>
                     <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                           user.email_confirmed_at
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                        }`}
                     >
                        {user.email_confirmed_at ? "Confirmed" : "Pending"}
                     </span>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
}

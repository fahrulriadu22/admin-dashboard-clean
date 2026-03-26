"use client";

import { Lock, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { changePassword } from "@/app/login/actions";
import ErrorAlert from "./ErrorAlert";

export default function ChangePasswordForm() {
   const [currentPassword, setCurrentPassword] = useState("");
   const [newPassword, setNewPassword] = useState("");
   const [confirmPassword, setConfirmPassword] = useState("");
   const [showCurrentPassword, setShowCurrentPassword] = useState(false);
   const [showNewPassword, setShowNewPassword] = useState(false);
   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
   const [error, setError] = useState<string | null>(null);
   const [success, setSuccess] = useState<string | null>(null);
   const [isLoading, setIsLoading] = useState(false);

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError(null);
      setSuccess(null);

      // Validation
      if (newPassword !== confirmPassword) {
         setError("New passwords do not match");
         setIsLoading(false);
         return;
      }

      if (newPassword.length < 6) {
         setError("New password must be at least 6 characters long");
         setIsLoading(false);
         return;
      }

      const formData = new FormData();
      formData.append("currentPassword", currentPassword);
      formData.append("newPassword", newPassword);

      const result = await changePassword(formData);

      if (result?.error) {
         setError(result.error);
      } else {
         setSuccess("Password changed successfully!");
         setCurrentPassword("");
         setNewPassword("");
         setConfirmPassword("");
      }

      setIsLoading(false);
   };

   return (
      <form onSubmit={handleSubmit} className="space-y-4">
         {error && (
            <ErrorAlert message={error} onClose={() => setError(null)} />
         )}

         {success && (
            <div className="rounded-md bg-green-50 p-4">
               <div className="flex">
                  <div className="flex-shrink-0">
                     <svg
                        className="h-5 w-5 text-green-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                     >
                        <path
                           fillRule="evenodd"
                           d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                           clipRule="evenodd"
                        />
                     </svg>
                  </div>
                  <div className="ml-3">
                     <p className="text-sm text-green-800">{success}</p>
                  </div>
               </div>
            </div>
         )}

         {/* Current Password */}
         <div>
            <label
               htmlFor="currentPassword"
               className="block text-sm font-medium text-gray-700"
            >
               Current Password
            </label>
            <div className="mt-1 relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
               </div>
               <input
                  id="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="appearance-none block w-full pl-10 pr-10 py-2 border border-gray-600 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Enter current password"
               />
               <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
               >
                  {showCurrentPassword ? (
                     <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                     <Eye className="h-5 w-5 text-gray-400" />
                  )}
               </button>
            </div>
         </div>

         {/* New Password */}
         <div>
            <label
               htmlFor="newPassword"
               className="block text-sm font-medium text-gray-700"
            >
               New Password
            </label>
            <div className="mt-1 relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
               </div>
               <input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="appearance-none block w-full pl-10 pr-10 py-2 border border-gray-600 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Enter new password"
               />
               <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowNewPassword(!showNewPassword)}
               >
                  {showNewPassword ? (
                     <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                     <Eye className="h-5 w-5 text-gray-400" />
                  )}
               </button>
            </div>
         </div>

         {/* Confirm New Password */}
         <div>
            <label
               htmlFor="confirmPassword"
               className="block text-sm font-medium text-gray-700"
            >
               Confirm New Password
            </label>
            <div className="mt-1 relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
               </div>
               <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="appearance-none block w-full pl-10 pr-10 py-2 border border-gray-600 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Confirm new password"
               />
               <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
               >
                  {showConfirmPassword ? (
                     <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                     <Eye className="h-5 w-5 text-gray-400" />
                  )}
               </button>
            </div>
         </div>

         {/* Submit Button */}
         <div>
            <button
               type="submit"
               disabled={isLoading}
               className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
               {isLoading ? (
                  <div className="flex items-center">
                     <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                     Changing Password...
                  </div>
               ) : (
                  "Change Password"
               )}
            </button>
         </div>
      </form>
   );
}

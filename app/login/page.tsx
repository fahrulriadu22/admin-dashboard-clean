"use client";

import { Mail, Lock } from "lucide-react";
import { login } from "./actions";
import { useState } from "react";
import ErrorAlert from "@/components/ErrorAlert";

export default function LoginPage() {
   const [error, setError] = useState<string | null>(null);
   const [isLoading, setIsLoading] = useState(false);

   const handleSubmit = async (formData: FormData) => {
      setIsLoading(true);
      setError(null);

      const result = await login(formData);

      if (result?.error) {
         setError(result.error);
         setIsLoading(false);
      }
   };
   return (
      <div className="min-h-screen bg-gray-800 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
         <div className="sm:mx-auto sm:w-full sm:max-w-md">
            {/* Logo */}
            <div className="flex justify-center">
               <div className="flex items-center space-x-2">
                  <div className="h-12 w-12 rounded-lg bg-blue-600 flex items-center justify-center">
                     <span className="text-white font-bold text-xl">RW</span>
                  </div>
                  <span className="text-3xl font-bold text-white">
                     RoamWi
                  </span>
               </div>
            </div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
               Sign in to your account
            </h2>
            <p className="mt-2 text-center text-sm text-gray-400">
               Access your eSIM management dashboard
            </p>
         </div>

         <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
            <div className="bg-gray-900 py-8 px-4 shadow sm:rounded-lg sm:px-10">
               {error && (
                  <ErrorAlert message={error} onClose={() => setError(null)} />
               )}
               <form className="space-y-6" action={handleSubmit}>
                  {/* Email field */}
                  <div>
                     <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700"
                     >
                        Email address
                     </label>
                     <div className="mt-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                           <Mail className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                           id="email"
                           name="email"
                           type="email"
                           autoComplete="email"
                           required
                           className="appearance-none block w-full pl-10 pr-3 py-2 border border-gray-600 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                           placeholder="Enter your email"
                        />
                     </div>
                  </div>

                  {/* Password field */}
                  <div>
                     <label
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700"
                     >
                        Password
                     </label>
                     <div className="mt-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                           <Lock className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                           id="password"
                           name="password"
                           type="password"
                           autoComplete="current-password"
                           required
                           className="appearance-none block w-full pl-10 pr-3 py-2 border border-gray-600 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                           placeholder="Enter your password"
                        />
                     </div>
                  </div>

                  {/* Remember me and Forgot password */}
                  <div className="flex items-center justify-between">
                     <div className="flex items-center">
                        <input
                           id="remember-me"
                           name="remember-me"
                           type="checkbox"
                           className="h-4 w-4 text-blue-400 focus:ring-blue-500 border-gray-600 rounded"
                        />
                        <label
                           htmlFor="remember-me"
                           className="ml-2 block text-sm text-white"
                        >
                           Remember me
                        </label>
                     </div>

                     <div className="text-sm">
                        <a
                           href="/reset-password"
                           className="font-medium text-blue-400 hover:text-blue-500"
                        >
                           Forgot your password?
                        </a>
                     </div>
                  </div>

                  {/* Submit button */}
                  <div>
                     <button
                        type="submit"
                        disabled={isLoading}
                        className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                        {isLoading ? (
                           <div className="flex items-center">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Signing in...
                           </div>
                        ) : (
                           "Sign in"
                        )}
                     </button>
                  </div>
               </form>
            </div>
         </div>
      </div>
   );
}

import Link from "next/link";

export default function ErrorPage() {
   return (
      <div className="min-h-screen bg-gray-800 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
         <div className="sm:mx-auto sm:w-full sm:max-w-md">
            <div className="flex justify-center">
               <div className="flex items-center space-x-2">
                  <div className="h-12 w-12 rounded-lg bg-red-600 flex items-center justify-center">
                     <span className="text-white font-bold text-xl">!</span>
                  </div>
                  <span className="text-3xl font-bold text-white">
                     RoamWi
                  </span>
               </div>
            </div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
               Authentication Error
            </h2>
            <p className="mt-2 text-center text-sm text-gray-400">
               There was an error with your authentication. Please try again.
            </p>
         </div>

         <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
            <div className="bg-gray-900 py-8 px-4 shadow sm:rounded-lg sm:px-10">
               <div className="text-center">
                  <p className="text-gray-400 mb-6">
                     The authentication link may have expired or is invalid.
                  </p>
                  <Link
                     href="/login"
                     className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                     Back to Login
                  </Link>
               </div>
            </div>
         </div>
      </div>
   );
}

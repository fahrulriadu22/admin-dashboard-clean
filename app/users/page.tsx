"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import SkeletonTable from "../../components/SkeletonTable";
import SkeletonFilters from "../../components/SkeletonFilters";
import { useUsers } from "../../hooks/useApiData";
import { Search, RefreshCw } from "lucide-react";

export default function UsersPage() {
   const [searchTerm, setSearchTerm] = useState("");
   const [currentPage, setCurrentPage] = useState(1);

   // Debounced search term to prevent too many API calls
   const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

   useEffect(() => {
      const timer = setTimeout(() => {
         setDebouncedSearchTerm(searchTerm);
      }, 300); // 300ms debounce

      return () => clearTimeout(timer);
   }, [searchTerm]);

   // Memoize params to prevent infinite re-renders
   const usersParams = useMemo(
      () => ({
         page: currentPage,
         limit: 10,
         search: debouncedSearchTerm || undefined,
      }),
      [currentPage, debouncedSearchTerm]
   );

   // Use the API hook to fetch users data
   const {
      data: users,
      loading,
      error,
      pagination,
      refetch,
   } = useUsers(usersParams);

   // Use all users since we removed status filtering
   const filteredUsers = useMemo(() => {
      return users || [];
   }, [users]);

   // Handle search with debouncing
   const handleSearchChange = (value: string) => {
      setSearchTerm(value);
      setCurrentPage(1); // Reset to first page when searching
   };

   // Helper function to format balance
   const formatBalance = (balance: number | { amount: number }) => {
      const amount = typeof balance === "number" ? balance : balance.amount;
      return amount.toFixed(2);
   };

   // Helper function to render user photo
   const renderUserPhoto = (user: any) => {
      if (user.photoUrl) {
         return (
            <img
               src={user.photoUrl}
               alt={user.username}
               className="h-8 w-8 rounded-full object-cover"
               onError={(e) => {
                  // Hide the image and show fallback
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) {
                     fallback.style.display = "flex";
                  }
               }}
            />
         );
      }
      return null;
   };

   // Helper function to render fallback initials
   const renderFallbackInitials = (user: any) => {
      return (
         <div
            className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center"
            style={{ display: user.photoUrl ? "none" : "flex" }}
         >
            <span className="text-sm font-medium text-gray-700">
               {user.username.charAt(0).toUpperCase()}
            </span>
         </div>
      );
   };

   return (
      <DashboardLayout>
         <div className="space-y-6">
            {/* Page header */}
            <div className="flex items-center justify-between">
               <div>
                  <h1 className="text-2xl font-bold text-white">Users</h1>
                  <p className="text-gray-400 mt-1">
                     Manage your eSIM users and their accounts.
                  </p>
               </div>
               <button
                  onClick={refetch}
                  disabled={loading}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Refresh Users"
               >
                  <RefreshCw
                     className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  />
                  <span>{loading ? "Refreshing..." : "Refresh"}</span>
               </button>
            </div>

            {/* Error message */}
            {error && (
               <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-800">Error: {error}</p>
               </div>
            )}

            {/* Filters */}
            <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
               <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                     <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                           type="text"
                           placeholder="Search users..."
                           value={searchTerm}
                           onChange={(e) => handleSearchChange(e.target.value)}
                           className="w-full pl-10 pr-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                     </div>
                  </div>
               </div>
            </div>

            {/* Users table */}
            <div className="bg-gray-900 rounded-lg border border-gray-800 shadow-sm">
               <div className="px-6 py-4 border-b border-gray-800">
                  <h3 className="text-lg font-semibold text-white">
                     Users ({pagination?.totalCount || filteredUsers.length})
                  </h3>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full">
                     <thead className="bg-gray-800">
                        <tr>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider"></th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Username
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Full Name
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Telegram ID
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Balance
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Join Date
                           </th>
                        </tr>
                     </thead>
                     <tbody className="bg-gray-900 divide-y divide-gray-200">
                        {loading
                           ? // Loading skeleton rows
                             [...Array(5)].map((_, index) => (
                                <tr key={index} className="animate-pulse">
                                   <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="h-4 bg-gray-200 rounded w-32"></div>
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="h-4 bg-gray-200 rounded w-20"></div>
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="h-4 bg-gray-200 rounded w-16"></div>
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                                   </td>
                                </tr>
                             ))
                           : filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-800">
                                   <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="flex items-center">
                                         {renderUserPhoto(user)}
                                         {renderFallbackInitials(user)}
                                      </div>
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="text-sm font-medium text-white">
                                         {user.username}
                                      </div>
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                                      {user.fullName}
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                                      {user.telegramId}
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                                      ${formatBalance(user.balance)}
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                      {new Date(
                                         user.createdAt
                                      ).toLocaleDateString()}
                                   </td>
                                </tr>
                             ))}
                     </tbody>
                  </table>
               </div>
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
               <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
                  <div className="flex items-center justify-between">
                     <div className="text-sm text-gray-700">
                        Showing {(currentPage - 1) * 10 + 1} to{" "}
                        {Math.min(currentPage * 10, pagination.totalCount)} of{" "}
                        {pagination.totalCount} users
                     </div>
                     <div className="flex items-center space-x-2">
                        <button
                           onClick={() => setCurrentPage(currentPage - 1)}
                           disabled={!pagination.hasPrevPage}
                           className="px-3 py-2 text-sm font-medium text-gray-400 bg-gray-900 border border-gray-600 rounded-md hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                           Previous
                        </button>
                        <span className="px-3 py-2 text-sm font-medium text-gray-700">
                           Page {currentPage} of {pagination.totalPages}
                        </span>
                        <button
                           onClick={() => setCurrentPage(currentPage + 1)}
                           disabled={!pagination.hasNextPage}
                           className="px-3 py-2 text-sm font-medium text-gray-400 bg-gray-900 border border-gray-600 rounded-md hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                           Next
                        </button>
                     </div>
                  </div>
               </div>
            )}
         </div>
      </DashboardLayout>
   );
}

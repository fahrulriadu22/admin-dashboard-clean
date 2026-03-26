"use client";

import { useState, useEffect, useMemo } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import SkeletonCard from "../../components/SkeletonCard";
import SkeletonTable from "../../components/SkeletonTable";
import SkeletonFilters from "../../components/SkeletonFilters";
import { useTopups } from "../../hooks/useApiData";
import {
   Search,
   Filter,
   Plus,
   CreditCard,
   Smartphone,
   Wifi,
   RefreshCw,
} from "lucide-react";

export default function TopUpsPage() {
   const [searchTerm, setSearchTerm] = useState("");
   const [methodFilter, setMethodFilter] = useState("all");
   const [statusFilter, setStatusFilter] = useState("all");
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
   const topupsParams = useMemo(
      () => ({
         page: currentPage,
         limit: 10,
         search: debouncedSearchTerm || undefined,
         status: statusFilter !== "all" ? statusFilter : undefined,
         paymentMethod: methodFilter !== "all" ? methodFilter : undefined,
      }),
      [currentPage, debouncedSearchTerm, statusFilter, methodFilter]
   );

   // Use the real data fetching hook
   const {
      data: topups,
      loading,
      error,
      pagination,
      summary,
      refetch,
   } = useTopups(topupsParams);

   const getStatusBadge = (status: string) => {
      const styles = {
         COMPLETED: "bg-green-100 text-green-800",
         PENDING: "bg-yellow-100 text-yellow-800",
         FAILED: "bg-red-100 text-red-800",
      };

      return (
         <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
               styles[status as keyof typeof styles]
            }`}
         >
            {status}
         </span>
      );
   };

   const getMethodIcon = (method: string) => {
      switch (method) {
         case "CREDIT_CARD":
            return <CreditCard className="h-4 w-4" />;
         case "PAYPAL":
            return <Smartphone className="h-4 w-4" />;
         case "BANK_TRANSFER":
            return <Wifi className="h-4 w-4" />;
         case "CRYPTO":
            return <div className="h-4 w-4 rounded-full bg-orange-500"></div>;
         default:
            return <CreditCard className="h-4 w-4" />;
      }
   };

   // Handle search with debouncing
   const handleSearchChange = (value: string) => {
      setSearchTerm(value);
      setCurrentPage(1); // Reset to first page when searching
   };

   return (
      <DashboardLayout>
         <div className="space-y-6">
            {/* Page header */}
            <div className="flex items-center justify-between">
               <div>
                  <h1 className="text-2xl font-bold text-white">Top-ups</h1>
                  <p className="text-gray-400 mt-1">
                     Manage eSIM top-ups and data plans.
                  </p>
               </div>
               <div className="flex items-center space-x-2">
                  <button
                     onClick={() => refetch()}
                     disabled={loading}
                     className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                     title="Refresh Topups"
                  >
                     <RefreshCw
                        className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                     />
                     <span>{loading ? "Refreshing..." : "Refresh"}</span>
                  </button>
               </div>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
               <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
                  <div className="flex items-center justify-between">
                     <div>
                        <p className="text-sm font-medium text-gray-400">
                           Total Top-ups
                        </p>
                        <p className="text-2xl font-semibold text-white mt-1">
                           {summary?.totalTopups?.toLocaleString() || "0"}
                        </p>
                        <p className="text-sm text-gray-400 mt-1">All time</p>
                     </div>
                     <div className="p-3 rounded-lg bg-blue-50 text-blue-400">
                        <Plus className="h-6 w-6" />
                     </div>
                  </div>
               </div>
               <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
                  <div className="flex items-center justify-between">
                     <div>
                        <p className="text-sm font-medium text-gray-400">
                           Revenue
                        </p>
                        <p className="text-2xl font-semibold text-white mt-1">
                           ${summary?.totalRevenue?.toLocaleString() || "0"}
                        </p>
                        <p className="text-sm text-gray-400 mt-1">
                           Total revenue
                        </p>
                     </div>
                     <div className="p-3 rounded-lg bg-green-50 text-green-600">
                        <CreditCard className="h-6 w-6" />
                     </div>
                  </div>
               </div>
               <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
                  <div className="flex items-center justify-between">
                     <div>
                        <p className="text-sm font-medium text-gray-400">
                           Success Rate
                        </p>
                        <p className="text-2xl font-semibold text-white mt-1">
                           {summary?.successRate?.toFixed(1) || "0"}%
                        </p>
                        <p className="text-sm text-gray-400 mt-1">
                           Completion rate
                        </p>
                     </div>
                     <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600">
                        <Smartphone className="h-6 w-6" />
                     </div>
                  </div>
               </div>
               <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
                  <div className="flex items-center justify-between">
                     <div>
                        <p className="text-sm font-medium text-gray-400">
                           Avg. Amount
                        </p>
                        <p className="text-2xl font-semibold text-white mt-1">
                           $
                           {summary?.averageTopupAmount
                              ? Number(summary.averageTopupAmount).toFixed(2)
                              : "0.00"}
                        </p>
                        <p className="text-sm text-gray-400 mt-1">
                           Average per topup
                        </p>
                     </div>
                     <div className="p-3 rounded-lg bg-purple-50 text-purple-600">
                        <Wifi className="h-6 w-6" />
                     </div>
                  </div>
               </div>
            </div>

            {/* Filters */}
            <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
               <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                     <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                           type="text"
                           placeholder="Search by reference ID, user name, or email..."
                           value={searchTerm}
                           onChange={(e) => handleSearchChange(e.target.value)}
                           className="w-full pl-10 pr-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                     </div>
                  </div>
                  <div className="flex items-center space-x-2">
                     <Filter className="h-4 w-4 text-gray-400" />
                     <select
                        value={methodFilter}
                        onChange={(e) => setMethodFilter(e.target.value)}
                        className="border border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                     >
                        <option value="all">All Methods</option>
                        <option value="CREDIT_CARD">Credit Card</option>
                        <option value="PAYPAL">PayPal</option>
                        <option value="BANK_TRANSFER">Bank Transfer</option>
                        <option value="CRYPTO">Crypto</option>
                     </select>
                  </div>
                  <div className="flex items-center space-x-2">
                     <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                     >
                        <option value="all">All Status</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="PENDING">Pending</option>
                        <option value="FAILED">Failed</option>
                     </select>
                  </div>
               </div>
            </div>

            {/* Error state */}
            {error && (
               <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center">
                     <div className="text-red-600">
                        <p className="font-medium">Error loading topups</p>
                        <p className="text-sm">{error}</p>
                     </div>
                  </div>
               </div>
            )}

            {/* Top-ups table */}
            <div className="bg-gray-900 rounded-lg border border-gray-800 shadow-sm">
               <div className="px-6 py-4 border-b border-gray-800">
                  <h3 className="text-lg font-semibold text-white">
                     Top-up History ({Array.isArray(topups) ? topups.length : 0}
                     )
                  </h3>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full">
                     <thead className="bg-gray-800">
                        <tr>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Reference ID
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              User
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Payer Email
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Amount
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Method
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Status
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Date
                           </th>
                        </tr>
                     </thead>
                     <tbody className="bg-gray-900 divide-y divide-gray-200">
                        {loading ? (
                           // Loading skeleton rows
                           [...Array(5)].map((_, index) => (
                              <tr key={index} className="animate-pulse">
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
                                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                                 </td>
                              </tr>
                           ))
                        ) : Array.isArray(topups) && topups.length > 0 ? (
                           topups.map((topup) => (
                              <tr key={topup.id} className="hover:bg-gray-800">
                                 <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                    {topup.referenceId}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                                    <div className="flex items-center space-x-3">
                                       {topup.user.photoUrl && (
                                          <img
                                             src={topup.user.photoUrl}
                                             alt={topup.user.fullName}
                                             className="h-8 w-8 rounded-full"
                                          />
                                       )}
                                       <div>
                                          <div className="font-medium text-white">
                                             {topup.user.fullName}
                                          </div>
                                          <div className="text-sm text-gray-400">
                                             @{topup.user.username}
                                          </div>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                                    {topup.payerEmail || "N/A"}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                    ${topup.amount.toFixed(2)}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                    <div className="flex items-center space-x-2">
                                       {getMethodIcon(topup.paymentMethod)}
                                       <span>{topup.paymentMethod}</span>
                                    </div>
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap">
                                    {getStatusBadge(topup.status)}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                    {new Date(
                                       topup.createdAt
                                    ).toLocaleDateString()}
                                 </td>
                              </tr>
                           ))
                        ) : (
                           <tr>
                              <td
                                 colSpan={7}
                                 className="px-6 py-8 text-center text-gray-400"
                              >
                                 {loading
                                    ? "Loading topups..."
                                    : "No topups found"}
                              </td>
                           </tr>
                        )}
                     </tbody>
                  </table>
               </div>
            </div>
         </div>
      </DashboardLayout>
   );
}

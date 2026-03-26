"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import SkeletonTable from "../../components/SkeletonTable";
import SkeletonFilters from "../../components/SkeletonFilters";
import { useOrders } from "../../hooks/useApiData";
import {
   Search,
   Filter,
   Download,
   Calendar,
   DollarSign,
   RefreshCw,
} from "lucide-react";

export default function TransactionsPage() {
   const [searchTerm, setSearchTerm] = useState("");
   const [statusFilter, setStatusFilter] = useState("all");
   const [dateFilter, setDateFilter] = useState("all");
   const [amountFilter, setAmountFilter] = useState("all");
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
   const ordersParams = useMemo(
      () => ({
         page: currentPage,
         limit: 10,
         search: debouncedSearchTerm || undefined,
         status: statusFilter !== "all" ? statusFilter : undefined,
      }),
      [currentPage, debouncedSearchTerm, statusFilter]
   );

   // Use the API hook to fetch orders data
   const {
      data: orders,
      loading,
      error,
      pagination,
      summary,
      refetch,
   } = useOrders(ordersParams);

   // Filter orders based on date and amount (since API doesn't have these filters)
   const filteredOrders = useMemo(() => {
      if (!orders) return [];

      return orders.filter((order) => {
         const matchesDate =
            dateFilter === "all" ||
            (dateFilter === "today" &&
               new Date(order.createdAt).toDateString() ===
                  new Date().toDateString()) ||
            (dateFilter === "week" &&
               new Date(order.createdAt) >=
                  new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
            (dateFilter === "month" &&
               new Date(order.createdAt) >=
                  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));

         const matchesAmount =
            amountFilter === "all" ||
            (amountFilter === "low" && order.amount < 20) ||
            (amountFilter === "medium" &&
               order.amount >= 20 &&
               order.amount < 50) ||
            (amountFilter === "high" && order.amount >= 50);

         return matchesDate && matchesAmount;
      });
   }, [orders, dateFilter, amountFilter]);

   const getStatusBadge = (status: string) => {
      const styles = {
         COMPLETED: "bg-green-900/30 text-green-400",
         PENDING: "bg-yellow-900/30 text-yellow-400",
         FAILED: "bg-red-900/30 text-red-400",
      };

      return (
         <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
               styles[status as keyof typeof styles] ||
               "bg-gray-100 text-gray-800"
            }`}
         >
            {status.toLowerCase()}
         </span>
      );
   };

   const formatAmount = (amount: number) => {
      return (
         <span className="font-medium text-white">${amount.toFixed(2)}</span>
      );
   };

   // Handle search with debouncing
   const handleSearchChange = (value: string) => {
      setSearchTerm(value);
      setCurrentPage(1); // Reset to first page when searching
   };

   // Helper function to get flag URL from country code
   const getFlagUrl = (countryCode: string) => {
      return `https://flagsapi.com/${countryCode.toUpperCase()}/flat/64.png`;
   };

const renderPackageWithFlag = (order: any) => {
   // Cek apakah order.package ada
   const pkg = order.package;
   
   if (!pkg) {
      return (
         <div className="flex items-center space-x-3">
            <div className="h-6 w-8 bg-gray-200 rounded-sm border border-gray-700 flex items-center justify-center">
               <span className="text-xs font-medium text-gray-400">-</span>
            </div>
            <div>
               <div className="font-medium text-gray-400">No package</div>
               <div className="text-gray-400">-</div>
            </div>
         </div>
      );
   }

   return (
      <div className="flex items-center space-x-3">
         <div className="relative">
            <img
               src={getFlagUrl(pkg.countryCode)}
               alt={`${pkg.countryCode} flag`}
               className="h-6 w-8 object-cover rounded-sm border border-gray-700"
               onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  const parent = target.parentElement;
                  if (parent) {
                     parent.innerHTML = `
                        <div class="h-6 w-8 bg-gray-200 rounded-sm border border-gray-700 flex items-center justify-center">
                           <span class="text-xs font-medium text-gray-400">${pkg.countryCode}</span>
                        </div>
                     `;
                  }
               }}
            />
         </div>
         <div>
            <div className="font-medium">{pkg.name}</div>
            <div className="text-gray-400">{pkg.code}</div>
         </div>
      </div>
   );
};

   return (
      <DashboardLayout>
         <div className="space-y-6">
            {/* Page header */}
            <div className="flex items-center justify-between">
               <div>
                  <h1 className="text-2xl font-bold text-white">Orders</h1>
                  <p className="text-gray-400 mt-1">
                     View and manage all order history.
                  </p>
               </div>
               <div className="flex items-center space-x-2">
                  <button
                     onClick={refetch}
                     disabled={loading}
                     className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                     title="Refresh Transactions"
                  >
                     <RefreshCw
                        className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                     />
                     <span>{loading ? "Refreshing..." : "Refresh"}</span>
                  </button>
               </div>
            </div>

            {/* Error message */}
            {error && (
               <div className="bg-red-900/30 border border-red-800 rounded-lg p-4">
                  <p className="text-red-400">Error: {error}</p>
               </div>
            )}

            {/* Summary cards */}
            {summary && (
               <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                     <div className="text-2xl font-bold text-white">
                        {summary.totalOrders}
                     </div>
                     <div className="text-sm text-gray-400">Total Orders</div>
                  </div>
                  <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                     <div className="text-2xl font-bold text-green-600">
                        {summary.statusBreakdown?.completed || 0}
                     </div>
                     <div className="text-sm text-gray-400">Completed</div>
                  </div>
                  <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                     <div className="text-2xl font-bold text-yellow-600">
                        {summary.statusBreakdown?.pending || 0}
                     </div>
                     <div className="text-sm text-gray-400">Pending</div>
                  </div>
                  <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                     <div className="text-2xl font-bold text-red-600">
                        {summary.statusBreakdown?.failed || 0}
                     </div>
                     <div className="text-sm text-gray-400">Failed</div>
                  </div>
               </div>
            )}

            {/* Filters */}
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="lg:col-span-2">
                     <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                           type="text"
                           placeholder="Search orders..."
                           value={searchTerm}
                           onChange={(e) => handleSearchChange(e.target.value)}
                           className="w-full pl-10 pr-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                     </div>
                  </div>
                  <div className="flex items-center space-x-2">
                     <Filter className="h-4 w-4 text-gray-400" />
                     <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full"
                     >
                        <option value="all">All Status</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="PENDING">Pending</option>
                        <option value="FAILED">Failed</option>
                     </select>
                  </div>
                  <div className="flex items-center space-x-2">
                     <Calendar className="h-4 w-4 text-gray-400" />
                     <select
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="border border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full"
                     >
                        <option value="all">All Time</option>
                        <option value="today">Today</option>
                        <option value="week">This Week</option>
                        <option value="month">This Month</option>
                     </select>
                  </div>
                  <div className="flex items-center space-x-2">
                     <DollarSign className="h-4 w-4 text-gray-400" />
                     <select
                        value={amountFilter}
                        onChange={(e) => setAmountFilter(e.target.value)}
                        className="border border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full"
                     >
                        <option value="all">All Amounts</option>
                        <option value="low">Under $20</option>
                        <option value="medium">$20 - $50</option>
                        <option value="high">Over $50</option>
                     </select>
                  </div>
               </div>
            </div>

            {/* Orders table */}
            <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-sm">
               <div className="px-6 py-4 border-b border-gray-700">
                  <h3 className="text-lg font-semibold text-white">
                     Order History (
                     {pagination?.totalCount || filteredOrders.length})
                  </h3>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full">
                     <thead className="bg-gray-700/50">
                        <tr>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Order No
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              User
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Package
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Amount
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Payment Method
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Status
                           </th>
                           <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Date
                           </th>
                        </tr>
                     </thead>
                     <tbody className="bg-gray-800 divide-y divide-gray-200">
                        {loading
                           ? // Loading skeleton rows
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
                                </tr>
                             ))
                           : filteredOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-700/50">
                                   <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                      {order.orderNo}
                                   </td>
<td className="px-6 py-4 whitespace-nowrap text-sm text-white">
   <div>
      {order.user.username ? (
         <>
            <div className="font-medium">
               @{order.user.username}
            </div>
            <div className="text-xs text-gray-400">
               ID: {order.telegramId}
            </div>
         </>
      ) : (
         <div className="font-mono text-sm">
            {order.telegramId || order.user.name}
         </div>
      )}
   </div>
</td>
                                   <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                                      {renderPackageWithFlag(order)}
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap text-sm">
                                      {formatAmount(order.amount)}
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                      {order.paymentMethod}
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap">
                                      {getStatusBadge(order.status)}
                                   </td>
                                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                      {new Date(
                                         order.createdAt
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
               <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                  <div className="flex items-center justify-between">
                     <div className="text-sm text-gray-700">
                        Showing {(currentPage - 1) * 10 + 1} to{" "}
                        {Math.min(currentPage * 10, pagination.totalCount)} of{" "}
                        {pagination.totalCount} orders
                     </div>
                     <div className="flex items-center space-x-2">
                        <button
                           onClick={() => setCurrentPage(currentPage - 1)}
                           disabled={!pagination.hasPrevPage}
                           className="px-3 py-2 text-sm font-medium text-gray-400 bg-gray-800 border border-gray-600 rounded-md hover:bg-gray-700/50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                           Previous
                        </button>
                        <span className="px-3 py-2 text-sm font-medium text-gray-700">
                           Page {currentPage} of {pagination.totalPages}
                        </span>
                        <button
                           onClick={() => setCurrentPage(currentPage + 1)}
                           disabled={!pagination.hasNextPage}
                           className="px-3 py-2 text-sm font-medium text-gray-400 bg-gray-800 border border-gray-600 rounded-md hover:bg-gray-700/50 disabled:opacity-50 disabled:cursor-not-allowed"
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

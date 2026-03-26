"use client";

import { useOrders } from "../hooks/useApiData";
import { RefreshCw } from "lucide-react";

export default function RecentTransactions() {
   const {
      data: orders,
      loading,
      error,
      refetch,
   } = useOrders({
      page: 1,
      limit: 5,
   });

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
               "bg-gray-700 text-gray-400"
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

   if (loading) {
      return (
         <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-700">
               <h3 className="text-lg font-semibold text-white">
                  Recent Transactions
               </h3>
            </div>
            <div className="p-6">
               <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                     <div
                        key={i}
                        className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg animate-pulse"
                     >
                        <div className="flex items-center space-x-4">
                           <div className="h-10 w-10 bg-gray-600 rounded-full"></div>
                           <div className="space-y-2">
                              <div className="h-4 bg-gray-600 rounded w-32"></div>
                              <div className="h-3 bg-gray-600 rounded w-24"></div>
                           </div>
                        </div>
                        <div className="text-right space-y-2">
                           <div className="h-4 bg-gray-600 rounded w-16"></div>
                           <div className="h-3 bg-gray-600 rounded w-20"></div>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </div>
      );
   }

   if (error) {
      return (
         <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-700">
               <h3 className="text-lg font-semibold text-white">
                  Recent Transactions
               </h3>
            </div>
            <div className="p-6">
               <div className="text-center">
                  <p className="text-red-400 mb-4">
                     Error loading transactions
                  </p>
                  <button
                     onClick={refetch}
                     className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 mx-auto"
                  >
                     <RefreshCw className="h-4 w-4" />
                     <span>Retry</span>
                  </button>
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-sm">
         <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
               Recent Transactions
            </h3>
            <div className="flex items-center space-x-2">
               <a
                  href="/transactions"
                  className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
               >
                  View All
               </a>
               <button
                  onClick={refetch}
                  className="text-gray-400 hover:text-gray-300 transition-colors"
                  title="Refresh"
               >
                  <RefreshCw className="h-4 w-4" />
               </button>
            </div>
         </div>
         <div className="p-6">
            {orders && orders.length > 0 ? (
               <div className="space-y-4">
                  {orders.map((order) => (
                     <div
                        key={order.id}
                        className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
                     >
                        <div className="flex items-center space-x-4">
                           <div className="flex-shrink-0">
                              <div className="h-10 w-10 rounded-full bg-blue-900/30 flex items-center justify-center">
                                 <span className="text-sm font-medium text-blue-400">
                                    {(order.user?.username || order.user?.telegramId || '?').charAt(0)}
                                 </span>
                              </div>
                           </div>
                           <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2">
                                 <p className="text-sm font-medium text-white truncate">
                                    {order.user?.username ? `@${order.user.username}` : (order.user?.telegramId || 'Unknown')}
                                 </p>
                                 {getStatusBadge(order.status)}
                              </div>
                              {order.user?.username && (
                                 <p className="text-xs text-gray-400 truncate">
                                    ID: {order.user.telegramId}
                                 </p>
                              )}
                              <p className="text-sm text-gray-400 truncate">
                                 {order.package?.name || '-'}
                              </p>
                           </div>
                        </div>
                        <div className="flex items-center space-x-4">
                           <div className="text-right">
                              <p className="text-sm font-medium text-white">
                                 {formatAmount(order.amount)}
                              </p>
                              <p className="text-xs text-gray-400">
                                 {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                           </div>
                        </div>
                     </div>
                  ))}
               </div>
            ) : (
               <div className="text-center py-8">
                  <p className="text-gray-400">No recent transactions found</p>
               </div>
            )}
         </div>
      </div>
   );
}

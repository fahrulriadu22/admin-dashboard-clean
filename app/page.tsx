"use client";

import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import RecentTransactions from "../components/RecentTransactions";
import TopUpChart from "../components/TopUpChart";
import { useDashboardData } from "../hooks/useDashboardData";
import {
   ShoppingCart,
   DollarSign,
   RefreshCw,
   TrendingUp,
   Package,
} from "lucide-react";

export default function Home() {
   const { data, loading, error, refetch } = useDashboardData();

   return (
      <DashboardLayout>
         <div className="space-y-6">
            {/* Page header */}
            <div className="flex items-center justify-between">
               <div>
                  <h1 className="text-2xl font-bold text-white">
                     Dashboard
                  </h1>
                  <p className="text-gray-400 mt-1">
                     Welcome back! Here's what's happening with your eSIM
                     business.
                  </p>
               </div>
               <button
                  onClick={refetch}
                  disabled={loading}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Refresh Dashboard"
               >
                  <RefreshCw
                     className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  />
                  <span>{loading ? "Refreshing..." : "Refresh"}</span>
               </button>
            </div>

            {/* Stats grid */}
            {loading ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, i) => (
                     <div
                        key={i}
                        className="bg-gray-900 rounded-lg border border-gray-800 shadow-sm p-6 animate-pulse"
                     >
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                     </div>
                  ))}
               </div>
            ) : error ? (
               <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                  <div className="text-red-800">
                     <h3 className="font-semibold">
                        Error loading dashboard data
                     </h3>
                     <p className="text-sm mt-1">{error}</p>
                  </div>
               </div>
            ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard
                     title="Total Orders"
                     value={data?.summary?.totalOrders?.toLocaleString() || "0"}
                     change={`${
                        data?.summary?.orderSuccessRate || 0
                     }% success rate`}
                     changeType="positive"
                     icon={ShoppingCart}
                     iconColor="text-blue-400"
                  />
                  <StatCard
                     title="Total Revenue"
                     value={`$${
                        data?.summary?.totalRevenue?.toLocaleString() || "0"
                     }`}
                     change="Order revenue"
                     changeType="positive"
                     icon={DollarSign}
                     iconColor="text-green-600"
                  />
                  <StatCard
                     title="Average Order Value"
                     value={`$${
                        data?.summary?.averageOrderValue?.toFixed(2) || "0.00"
                     }`}
                     change="Per order"
                     changeType="positive"
                     icon={TrendingUp}
                     iconColor="text-purple-600"
                  />
                  <StatCard
                     title="Packages Sold"
                     value={
                        data?.summary?.packagesSold?.toLocaleString() || "0"
                     }
                     change="Total packages"
                     changeType="positive"
                     icon={Package}
                     iconColor="text-emerald-600"
                  />
               </div>
            )}

            {/* Charts and tables grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               <TopUpChart />
               <RecentTransactions />
            </div>
         </div>
      </DashboardLayout>
   );
}

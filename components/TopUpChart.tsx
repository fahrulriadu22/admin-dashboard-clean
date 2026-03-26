"use client";

import {
   BarChart,
   Bar,
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   ResponsiveContainer,
} from "recharts";
import { useDashboardData } from "../hooks/useDashboardData";

export default function TopUpChart() {
   const { data, loading, error } = useDashboardData();

   const chartData =
      data?.dailyTopupData?.map((item) => ({
         day: new Date(item.date).toLocaleDateString("en-US", {
            weekday: "short",
         }),
         amount: item.amount,
         count: item.count,
      })) || [];

   if (loading) {
      return (
         <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-700">
               <h3 className="text-lg font-semibold text-white">
                  Top-up Summary
               </h3>
               <p className="text-sm text-gray-400 mt-1">
                  Daily top-up amounts for the past week
               </p>
            </div>
            <div className="p-6">
               <div className="h-80 flex items-center justify-center">
                  <div className="text-gray-400">Loading chart data...</div>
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
                  Top-up Summary
               </h3>
               <p className="text-sm text-gray-400 mt-1">
                  Daily top-up amounts for the past week
               </p>
            </div>
            <div className="p-6">
               <div className="h-80 flex items-center justify-center">
                  <div className="text-red-400">
                     Error loading chart data: {error}
                  </div>
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-sm">
         <div className="px-6 py-4 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white">
               Top-up Summary
            </h3>
            <p className="text-sm text-gray-400 mt-1">
               Daily top-up amounts for the past week
            </p>
         </div>
         <div className="p-6">
            <div className="h-80">
               {chartData.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                     <div className="text-gray-400 text-center">
                        <p>No topup data available</p>
                        <p className="text-sm mt-1">
                           Data will appear here once topups are recorded
                        </p>
                     </div>
                  </div>
               ) : (
                  <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                        <YAxis
                           stroke="#94a3b8"
                           fontSize={12}
                           tickFormatter={(value) => `$${value}`}
                        />
                        <Tooltip
                           formatter={(
                              value: number,
                              name: string,
                              props: any
                           ) => [
                              `$${value}`,
                              name === "amount" ? "Amount" : "Count",
                           ]}
                           labelStyle={{ color: "#f1f5f9" }}
                           contentStyle={{
                              backgroundColor: "#1e293b",
                              border: "1px solid #334155",
                              borderRadius: "8px",
                              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.3)",
                           }}
                        />
                        <Bar
                           dataKey="amount"
                           fill="#3b82f6"
                           radius={[4, 4, 0, 0]}
                        />
                     </BarChart>
                  </ResponsiveContainer>
               )}
            </div>
         </div>
      </div>
   );
}

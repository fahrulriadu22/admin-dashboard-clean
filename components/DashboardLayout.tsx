"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

interface DashboardLayoutProps {
   children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
   const [sidebarOpen, setSidebarOpen] = useState(false);

   return (
      <div className="flex h-screen bg-gray-900">
         {/* Mobile sidebar overlay */}
         {sidebarOpen && (
            <div
               className="fixed inset-0 z-40 lg:hidden bg-black/50"
               onClick={() => setSidebarOpen(false)}
            />
         )}

         {/* Sidebar */}
         <div
            className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
               sidebarOpen ? "translate-x-0" : "-translate-x-full"
            } bg-gray-900 border-r border-gray-800`}
         >
            <Sidebar onClose={() => setSidebarOpen(false)} />
         </div>

         {/* Main content */}
         <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
            <Header onMenuClick={() => setSidebarOpen(true)} />
            <main className="flex-1 overflow-y-auto p-6 bg-gray-900">
               {children}
            </main>
         </div>
      </div>
   );
}

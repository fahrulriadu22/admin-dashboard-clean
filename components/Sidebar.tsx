"use client";

import {
   LayoutDashboard,
   Users,
   CreditCard,
   PlusCircle,
   LogOut,
   X,
   User,
   Package,
   RefreshCw,
   Tag,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCurrentUser } from "../hooks/useCurrentUser";

interface SidebarProps {
   onClose?: () => void;
}

const navigation = [
   { name: "Dashboard", href: "/", icon: LayoutDashboard },
   { name: "Users", href: "/users", icon: Users },
   { name: "Transactions", href: "/transactions", icon: CreditCard },
   { name: "Top-ups", href: "/topups", icon: PlusCircle },
   // Menu Packages untuk eSIM
   { 
      name: "Packages", 
      href: "/packages", 
      icon: Package,
      badge: "eSIM" 
   },
   { 
      name: "Promo Codes", 
      href: "/promos", 
      icon: Tag,
      badge: "New" 
   },
];

export default function Sidebar({ onClose }: SidebarProps) {
   const pathname = usePathname();
   const { user, loading } = useCurrentUser();

   // Get user display name
   const getUserDisplayName = () => {
      if (!user) return "Loading...";

      return (
         user.user_metadata?.full_name ||
         user.user_metadata?.name ||
         user.email?.split("@")[0] ||
         "User"
      );
   };

   // Get user initials for avatar
   const getUserInitials = () => {
      if (!user) return "U";

      const name =
         user.user_metadata?.full_name ||
         user.user_metadata?.name ||
         user.email?.split("@")[0] ||
         "User";
      return name
         .split(" ")
         .map((n) => n[0])
         .join("")
         .toUpperCase()
         .slice(0, 2);
   };

   return (
<div className="flex h-full w-full flex-col bg-gray-900 border-r border-gray-800">
   {/* Logo */}
   <div className="flex h-16 items-center justify-between px-6 border-b border-gray-800">
      <div className="flex items-center space-x-2">
         <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">RW</span>
         </div>
         <span className="text-xl font-semibold text-white">RoamWi</span>
      </div>
      {/* Close button for mobile */}
      {onClose && (
         <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-md text-gray-400 hover:text-gray-300 hover:bg-gray-800"
         >
            <X className="h-6 w-6" />
         </button>
      )}
   </div>

   {/* Navigation */}
   <nav className="flex-1 px-4 py-6 space-y-2">
      {navigation.map((item) => {
         const isActive = pathname === item.href;
         return (
            <Link
               key={item.name}
               href={item.href}
               className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                     ? "bg-blue-900/30 text-blue-400 border-r-2 border-blue-500"
                     : "text-gray-300 hover:bg-gray-800 hover:text-white"
               }`}
            >
               <div className="flex items-center space-x-3">
                  <item.icon className="h-5 w-5" />
                  <span>{item.name}</span>
               </div>
               {item.badge && (
                  <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">
                     {item.badge}
                  </span>
               )}
            </Link>
         );
      })}
   </nav>

   {/* User section */}
   <div className="border-t border-gray-800 p-4">
      <div className="flex items-center space-x-3">
         <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
            {loading ? (
               <User className="h-4 w-4 text-white" />
            ) : (
               <span className="text-white text-sm font-medium">
                  {getUserInitials()}
               </span>
            )}
         </div>
         <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
               {getUserDisplayName()}
            </p>
            <p className="text-xs text-gray-400 truncate">
               {user?.email || "Admin"}
            </p>
         </div>
      </div>
      <div className="mt-3">
         <button className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors">
            <LogOut className="h-4 h-4" />
            <span>Sign out</span>
         </button>
      </div>
   </div>
</div>
   );
}

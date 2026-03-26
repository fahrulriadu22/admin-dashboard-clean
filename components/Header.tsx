"use client";

import { Bell, ChevronDown, User, Menu, LogOut, Moon, Sun } from "lucide-react";
import { useState, useEffect } from "react";
import { logout } from "@/app/login/actions";
import Link from "next/link";
import { useCurrentUser } from "../hooks/useCurrentUser";

interface HeaderProps {
   onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
   const [isProfileOpen, setIsProfileOpen] = useState(false);
   const { user, loading } = useCurrentUser();
   const [isDark, setIsDark] = useState(false);
   const [mounted, setMounted] = useState(false);

   useEffect(() => {
      setMounted(true);
      // Cek localStorage atau preferensi sistem
      const savedTheme = localStorage.getItem('theme');
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
         document.documentElement.classList.add('dark');
         setIsDark(true);
      } else {
         document.documentElement.classList.remove('dark');
         setIsDark(false);
      }
   }, []);

   const toggleTheme = () => {
      const html = document.documentElement;
      if (html.classList.contains('dark')) {
         html.classList.remove('dark');
         localStorage.setItem('theme', 'light');
         setIsDark(false);
         console.log('🌞 Light mode');
      } else {
         html.classList.add('dark');
         localStorage.setItem('theme', 'dark');
         setIsDark(true);
         console.log('🌙 Dark mode');
      }
   };

   const handleLogout = async () => {
      await logout();
   };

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

   if (!mounted) return null;

   return (
      <header className="bg-gray-900 dark:bg-gray-900 border-b border-gray-800 dark:border-gray-800 px-6 py-4">
         <div className="flex items-center justify-between">
            {/* Mobile menu button */}
            <button
               onClick={onMenuClick}
               className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-400 hover:bg-gray-700 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            >
               <Menu className="h-6 w-6" />
            </button>

            {/* Right side */}
            <div className="flex items-center space-x-4 ml-auto">
               {/* Manual Theme Toggle */}
               <button
                  onClick={toggleTheme}
                  className="p-2 text-gray-400 hover:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-800 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
               >
                  {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
               </button>

               {/* Notifications */}
               <button className="relative p-2 text-gray-400 hover:text-gray-400 hover:bg-gray-800 dark:hover:bg-gray-800 rounded-lg transition-colors">
                  <Bell className="h-5 w-5" />
                  <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
               </button>

               {/* Profile dropdown */}
               <div className="relative">
                  <button
                     onClick={() => setIsProfileOpen(!isProfileOpen)}
                     className="flex items-center space-x-2 p-2 hover:bg-gray-800 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  >
                     <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
                        {loading ? (
                           <User className="h-4 w-4 text-white" />
                        ) : (
                           <span className="text-white text-sm font-medium">
                              {getUserInitials()}
                           </span>
                        )}
                     </div>
                     <ChevronDown className="h-4 w-4 text-gray-400" />
                  </button>

                  {/* Dropdown menu */}
                  {isProfileOpen && (
                     <div className="absolute right-0 mt-2 w-48 bg-gray-900 dark:bg-gray-900 rounded-lg shadow-lg border border-gray-800 dark:border-gray-800 py-1 z-50">
                        <Link
                           href="/profile"
                           className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-800 dark:hover:bg-gray-800"
                           onClick={() => setIsProfileOpen(false)}
                        >
                           <User className="h-4 w-4 mr-2" />
                           Profile
                        </Link>
                        <hr className="my-1 border-gray-800 dark:border-gray-800" />
                        <button
                           onClick={handleLogout}
                           className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-800 dark:hover:bg-gray-800 text-left"
                        >
                           <LogOut className="h-4 w-4 mr-2" />
                           Sign out
                        </button>
                     </div>
                  )}
               </div>
            </div>
         </div>
      </header>
   );
}

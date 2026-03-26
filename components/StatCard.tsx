import { LucideIcon } from "lucide-react";

interface StatCardProps {
   title: string;
   value: string | number;
   change?: string;
   changeType?: "positive" | "negative" | "neutral";
   icon: LucideIcon;
   iconColor?: string;
}

export default function StatCard({
   title,
   value,
   change,
   changeType = "neutral",
   icon: Icon,
   iconColor = "text-blue-400",
}: StatCardProps) {
   const changeColor = {
      positive: "text-green-400",
      negative: "text-red-400",
      neutral: "text-gray-400",
   }[changeType];

   return (
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6 shadow-sm">
         <div className="flex items-center justify-between">
            <div>
               <p className="text-sm font-medium text-gray-400">{title}</p>
               <p className="text-2xl font-semibold text-white mt-1">
                  {value}
               </p>
               {change && (
                  <p className={`text-sm mt-1 ${changeColor}`}>{change}</p>
               )}
            </div>
            <div className={`p-3 rounded-lg bg-gray-700 ${iconColor}`}>
               <Icon className="h-6 w-6" />
            </div>
         </div>
      </div>
   );
}

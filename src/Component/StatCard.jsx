import React from "react";

export function StatCard({ title, value, icon }) {
    return (
        <div className="
      p-6 rounded-xl 
      bg-gray-100/40 dark:bg-cyan-900/20
      border border-gray-200 dark:border-cyan-800/50
      backdrop-blur-sm
      shadow-sm
      w-full
      transition-all hover:shadow-md hover:scale-[1.02]
    ">
            <div className="flex justify-between items-start">
                <h3 className="
          text-sm font-medium 
          text-gray-500 dark:text-cyan-100/80
          uppercase tracking-wider
        ">
                    {title}
                </h3>
                {icon && (
                    <div className="
            p-2 rounded-lg
            bg-white/50 dark:bg-cyan-900/30
            text-gray-600 dark:text-cyan-300
          ">
                        {icon}
                    </div>
                )}
            </div>

            <p className="
        mt-4
        text-4xl font-bold 
        text-gray-800 dark:text-cyan-50
        tracking-tight
      ">
                {value}
            </p>
        </div>
    );
}
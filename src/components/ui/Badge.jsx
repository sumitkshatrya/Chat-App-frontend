import React from "react";

const variants = {
  primary: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  secondary: "bg-slate-800 text-slate-300 border-slate-700",
  success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  warning: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  danger: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  ai: "bg-purple-500/15 text-purple-300 border-purple-500/30",
};

export const Badge = ({ children, variant = "primary", className = "" }) => {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

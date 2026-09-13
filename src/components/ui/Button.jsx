import React from "react";

const variants = {
  primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm border-transparent",
  secondary: "bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700",
  outline: "bg-transparent hover:bg-slate-800/60 text-slate-200 border-slate-700",
  ghost: "bg-transparent hover:bg-slate-800/50 text-slate-300 border-transparent",
  danger: "bg-rose-600 hover:bg-rose-700 text-white border-transparent",
  ai: "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white hover:opacity-95 shadow-md border-transparent",
};

const sizes = {
  xs: "px-2 py-1 text-xs rounded-md gap-1",
  sm: "px-3 py-1.5 text-xs font-medium rounded-lg gap-1.5",
  md: "px-4 py-2 text-sm font-medium rounded-lg gap-2",
  lg: "px-5 py-2.5 text-base font-medium rounded-xl gap-2.5",
};

export const Button = ({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  icon: Icon,
  type = "button",
  onClick,
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center border transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {Icon && <Icon className="size-4 shrink-0" />}
      {children}
    </button>
  );
};

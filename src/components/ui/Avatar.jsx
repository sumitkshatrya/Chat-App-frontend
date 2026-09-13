import React from "react";

const sizeClasses = {
  xs: "size-6 text-xs",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-xl",
};

const statusColors = {
  online: "bg-emerald-500 ring-slate-950",
  away: "bg-amber-500 ring-slate-950",
  dnd: "bg-rose-500 ring-slate-950",
  offline: "bg-slate-500 ring-slate-950",
};

export const Avatar = ({
  src,
  name = "User",
  status = null,
  size = "md",
  className = "",
}) => {
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className={`relative inline-block shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizeClasses[size]} rounded-full object-cover border border-slate-700/50 bg-slate-800`}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 font-semibold text-white flex items-center justify-center border border-slate-700/50`}
        >
          {initials}
        </div>
      )}

      {status && (
        <span
          className={`absolute bottom-0 right-0 size-3 rounded-full ring-2 ${statusColors[status] || statusColors.offline}`}
          title={`Status: ${status}`}
        />
      )}
    </div>
  );
};

"use client";

import { useEffect } from "react";
import { useGetUser, logout } from "@/hooks/auth/useAuth";
import { AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function UserStatusAlert() {
  const { data } = useGetUser();
  const user = data?.user;

  useEffect(() => {
    if (user?.status === "Banned") {
      logout();
    }
  }, [user?.status]);

  if (!user || user.status === "Active" || user.status === "Banned") return null;

  return (
    <div className="w-full mb-6">
      <div className={cn(
        "flex items-start gap-3 p-4 rounded-xl shadow-sm w-full",
        user.status === "Suspended" ? "bg-soft-yellow  text-bronze" : 
        "bg-blue-50 border-blue-200 text-blue-900"
      )}>
        {user.status === "Suspended" && <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />}
        {user.status !== "Suspended" && <Info className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />}
        
        <div className="flex flex-col gap-1">
          
          <p className=" sm:text-sm text-xs font-medium text-bronze">
     
            Vos activités sont temporairement suspendues en raison de : <span className="font-semibold">{user.suspendReason}</span>. Cette suspension restera en vigueur jusqu’à la fin de l’examen.
          </p>
        </div>
      </div>
    </div>
  );
}

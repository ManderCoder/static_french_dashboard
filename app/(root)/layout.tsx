"use client";


import { Sidebar } from "@/components/sidebar";
import { UserStatusAlert } from "@/components/user-status-alert";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {




  return (
    <div className="flex h-[100dvh] min-h-0 w-full overflow-hidden bg-dark-green supports-[height:100dvh]:h-[100dvh]">
      <Sidebar />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden bg-white pt-[calc(4rem+env(safe-area-inset-top,0px)+10px)] pb-[max(1rem,env(safe-area-inset-bottom,0px))] [-webkit-overflow-scrolling:touch] sm:px-2 sm:pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] lg:ml-[280px] lg:my-3 lg:mr-3 lg:rounded-3xl lg:px-0 lg:pb-8 lg:pt-8">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <UserStatusAlert />
          {children}
        </div>
      </main>
    </div>
  );
}

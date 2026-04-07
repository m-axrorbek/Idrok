import { Outlet } from "react-router-dom";
import AppSidebar from "@/components/layout/AppSidebar";
import DashboardHeader from "@/components/layout/DashboardHeader";
import GradientBackdrop from "@/components/shared/GradientBackdrop";

export default function DashboardLayout() {
  return (
    <div className="relative min-h-screen overflow-x-clip px-2.5 py-2.5 min-[360px]:px-4 min-[360px]:py-4">
      <GradientBackdrop />
      <div className="mx-auto flex w-full max-w-[1440px] items-start gap-3 min-[360px]:gap-4">
        <AppSidebar />
        <div className="min-w-0 flex-1">
          <DashboardHeader />
          <main className="min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

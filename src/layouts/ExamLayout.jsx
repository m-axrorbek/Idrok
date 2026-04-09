import { Outlet } from "react-router-dom";
import GradientBackdrop from "@/components/shared/GradientBackdrop";

export default function ExamLayout() {
  return (
    <div className="relative min-h-screen overflow-x-clip px-2.5 py-2.5 min-[360px]:px-4 min-[360px]:py-4">
      <GradientBackdrop />
      <main className="relative mx-auto w-full max-w-[1200px] min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
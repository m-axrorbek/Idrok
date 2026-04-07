import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProtectedRoute({ allowedRoles }) {
  const { currentUser, isReady } = useAuth();
  const location = useLocation();

  if (!isReady) {
    return (
      <div className="min-h-screen px-4 py-10">
        <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[280px_1fr]">
          <Skeleton className="h-[calc(100vh-5rem)] rounded-[32px]" />
          <Skeleton className="h-[calc(100vh-5rem)] rounded-[32px]" />
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

import { Suspense, lazy } from "react";
import { AnimatePresence } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import ScrollToTop from "@/components/shared/ScrollToTop";
import useLanguage from "@/hooks/useLanguage";
import { Card, CardContent } from "@/components/ui/card";

const DashboardLayout = lazy(() => import("@/layouts/DashboardLayout"));
const ExamLayout = lazy(() => import("@/layouts/ExamLayout"));
const LandingPage = lazy(() => import("@/pages/LandingPage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/RegisterPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const PracticePage = lazy(() => import("@/pages/PracticePage"));
const ExamPage = lazy(() => import("@/pages/ExamPage"));
const ResultsPage = lazy(() => import("@/pages/ResultsPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

function RouteFallback() {
  const { t } = useLanguage();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl items-center justify-center px-4 py-10">
      <Card className="w-full rounded-[28px] min-[360px]:rounded-[32px]">
        <CardContent className="p-8 text-center min-[360px]:p-10">
          <p className="text-xs uppercase tracking-[0.3em] text-primary/80">BilimScore</p>
          <h2 className="mt-4 font-display text-3xl font-semibold">{t("common.loadingRouteTitle")}</h2>
          <p className="mt-3 text-muted-foreground">{t("common.loadingRouteDescription")}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/results" element={<ResultsPage />} />
          </Route>
          <Route element={<ExamLayout />}>
            <Route path="/exam/:category" element={<ExamPage />} />
          </Route>
        </Route>
        <Route path="/home" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <AnimatedRoutes />
      </Suspense>
    </BrowserRouter>
  );
}
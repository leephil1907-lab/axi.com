import { useEffect, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TickerBar } from "@/components/TickerBar";
import { PageTransition } from "@/components/motion";
import { AccountDialogsProvider } from "@/components/AccountDialogs";
import HomePage from "@/pages/HomePage";
import MarketsPage from "@/pages/MarketsPage";
import TradingPage from "@/pages/TradingPage";
import ProductsPage from "@/pages/ProductsPage";
import ForexPage from "@/pages/ForexPage";
import CryptocurrencyPage from "@/pages/CryptocurrencyPage";
import PlatformsPage from "@/pages/PlatformsPage";
import AxiSelectPage from "@/pages/AxiSelectPage";
import EducationPage from "@/pages/EducationPage";
import AboutPage from "@/pages/AboutPage";
import AccountPage from "@/pages/AccountPage";
import SupportPage from "@/pages/SupportPage";
import LegalPage from "@/pages/LegalPage";
import NotFoundPage from "@/pages/NotFoundPage";
import AdminPage from "@/pages/AdminPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

function MarketingLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <TickerBar />
      <Navbar />
      <main className="flex-1">
        <PageTransition key={pathname}>{children}</PageTransition>
      </main>
      <Footer />
    </div>
  );
}

const marketing = (page: ReactNode) => <MarketingLayout>{page}</MarketingLayout>;

/**
 * Twelve primary routes plus legal documents:
 * / · /markets · /trading · /products · /forex · /cryptocurrency ·
 * /platforms · /axi-select · /education · /about · /account · /support
 * plus the standalone /admin console.
 */
export default function App() {
  return (
    <AccountDialogsProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={marketing(<HomePage />)} />
        <Route path="/markets" element={marketing(<MarketsPage />)} />
        <Route path="/trading" element={marketing(<TradingPage />)} />
        <Route path="/products" element={marketing(<ProductsPage />)} />
        <Route path="/forex" element={marketing(<ForexPage />)} />
        <Route path="/cryptocurrency" element={marketing(<CryptocurrencyPage />)} />
        <Route path="/platforms" element={marketing(<PlatformsPage />)} />
        <Route path="/axi-select" element={marketing(<AxiSelectPage />)} />
        <Route path="/education" element={marketing(<EducationPage />)} />
        <Route path="/about" element={marketing(<AboutPage />)} />
        <Route path="/account" element={marketing(<AccountPage />)} />
        <Route path="/support" element={marketing(<SupportPage />)} />
        <Route path="/support/:slug" element={marketing(<LegalPage />)} />

        {/* The admin console is separate from the public site: no navbar, no footer. */}
        <Route path="/admin" element={<AdminPage />} />

        {/* Legacy URLs kept alive as redirects so old links never 404. */}
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/auth" element={<Navigate to="/account" replace />} />
        <Route path="/login" element={<Navigate to="/account" replace />} />
        <Route path="/dashboard" element={<Navigate to="/account" replace />} />
        <Route path="/accounts" element={<Navigate to="/account" replace />} />
        <Route path="/learn" element={<Navigate to="/education" replace />} />
        <Route path="/fees" element={<Navigate to="/trading" replace />} />
        <Route path="/funding" element={<Navigate to="/support" replace />} />
        <Route path="/tools" element={<Navigate to="/products" replace />} />
        <Route path="/copy-trading" element={<Navigate to="/axi-select" replace />} />

        <Route path="*" element={marketing(<NotFoundPage />)} />
      </Routes>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            borderRadius: "12px",
            border: "1px solid var(--line)",
            fontFamily: "Inter, sans-serif",
            fontSize: "13px",
          },
        }}
      />
    </AccountDialogsProvider>
  );
}

import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import { LangProvider } from "@/i18n";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SmoothScroll, scrollToId } from "@/components/SmoothScroll";
import Home from "@/pages/Home";
import { NewsList, NewsDetail } from "@/pages/News";
import Admin from "@/pages/Admin";
import { SignInPage, SignUpPage } from "@/pages/AuthPages";
import { STATIC_PREVIEW } from "@/lib/api";

const PublicLayout = ({ children }) => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) { const t = setTimeout(() => scrollToId(hash.slice(1)), 300); return () => clearTimeout(t); }
    window.__lenis?.scrollTo(0, { immediate: true });
    return undefined;
  }, [pathname, hash]);
  return (<><Header />{children}<Footer /></>);
};

function App() {
  return (
    <div className="App">
      <LangProvider>
        <BrowserRouter basename={process.env.PUBLIC_URL}>
          <SmoothScroll />
          <Routes>
            <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
            <Route path="/actualites" element={<PublicLayout><NewsList /></PublicLayout>} />
            <Route path="/actualites/:id" element={<PublicLayout><NewsDetail /></PublicLayout>} />
            {!STATIC_PREVIEW && (
              <>
                <Route path="/admin" element={<ClerkAuthProvider><Admin /></ClerkAuthProvider>} />
                <Route path="/sign-in/*" element={<ClerkAuthProvider><SignInPage /></ClerkAuthProvider>} />
                <Route path="/sign-up/*" element={<ClerkAuthProvider><SignUpPage /></ClerkAuthProvider>} />
              </>
            )}
          </Routes>
          <Toaster position="top-center" richColors />
        </BrowserRouter>
      </LangProvider>
    </div>
  );
}

export default App;

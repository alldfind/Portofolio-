
import { useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import ProtectedRoute from "./admin/components/ProtectedRoute";
import Login from "./admin/pages/Login";
import Dashboard from "./admin/pages/Dashboard";
import AdminLayout from "./admin/layouts/AdminLayout";
import Projects from "./admin/pages/Projects";
import Certificates from "./admin/pages/Certificates";
import TechStack from "./admin/pages/TechStack";
import Comments from "./admin/pages/Comments";
import FurinaChats from "./admin/pages/FurinaChats";
import Settings from "./admin/pages/Settings";

import FurinaCompanion2D from "./components/FurinaCompanion2D";
import WelcomeIntro from "./components/WelcomeIntro";
import Navbar from "./components/Navbar";
import BubbleBackground from "./components/BubbleBackground";
import Home from "./components/Home";
import About from "./components/About";
import StatsSection from "./components/StatsSection";
import Portfolio from "./components/Portfolio";
import ProjectDetailPage from "./components/ProjectDetailPage";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

// =========================================
// PUBLIC HOME
// =========================================

function PublicHome() {
  const location = useLocation();
  const navigate = useNavigate();

  // Restore posisi scroll ketika kembali dari halaman detail project.
  useEffect(() => {
    if (!location.state?.restorePortfolioScroll) return;

    const savedPosition = sessionStorage.getItem(
      "portfolioScrollPosition"
    );

    if (savedPosition === null) return;

    const frameId = requestAnimationFrame(() => {
      window.scrollTo(0, Number(savedPosition));
      sessionStorage.removeItem("portfolioScrollPosition");

      navigate("/", {
        replace: true,
        state: null,
      });
    });

    return () => cancelAnimationFrame(frameId);
  }, [location.state, navigate]);

  return (
    <>
      {/* SECTION 1 - HOME */}
      <Home />

      {/* SECTION 2 - ABOUT */}
      <About />

      {/* SECTION 3 - STATISTICS */}
      <StatsSection />

      {/* SECTION 4 - PORTFOLIO */}
      <Portfolio />

      {/* SECTION 5 - CONTACT */}
      <section
        id="contact-background"
        className="relative isolate overflow-hidden"
      >
        <BubbleBackground />

        <div className="relative z-10">
          <Contact />
        </div>
      </section>
    </>
  );
}

// =========================================
// MAIN APP
// =========================================

export default function App() {
  const location = useLocation();

  const isAdminPath = location.pathname.startsWith("/admin");

  const isProjectDetailPath = /^\/projects\/[^/]+\/?$/.test(
    location.pathname
  );

  // =========================================
  // ADMIN ROUTING
  // =========================================

  if (isAdminPath) {
    return (
      <Routes>
        <Route path="/admin/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="projects" element={<Projects />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="tech-stack" element={<TechStack />} />
            <Route path="comments" element={<Comments />} />

            {/* FURINA CHAT MANAGEMENT */}
            <Route
              path="furina-chats"
              element={<FurinaChats />}
            />

            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>

        <Route
          path="/admin/*"
          element={<Navigate to="/admin" replace />}
        />
      </Routes>
    );
  }

  // =========================================
  // PUBLIC PORTFOLIO ROUTING
  // =========================================

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#101B32] text-[#E8E8E3]">

      {/* WELCOME INTRO */}
      <WelcomeIntro />

      {/* NAVBAR */}
      {!isProjectDetailPath && <Navbar />}

      {/* PUBLIC ROUTES */}
      <Routes>
        <Route path="/" element={<PublicHome />} />

        <Route
          path="/projects/:slug"
          element={<ProjectDetailPage />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

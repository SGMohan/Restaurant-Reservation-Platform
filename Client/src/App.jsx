import { lazy, Suspense } from "react";
import {
  useNavigate,
  Route,
  Routes,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import Navbar from "./Components/Navbar";
import Home from "./pages/Home";
import Footer from "./Components/Footer";
import NetworkBanner from "./Components/NetworkBanner";
import { PageFallback } from "./Components/SmartLoader";
import { Toaster } from "react-hot-toast";
import { useApp } from "./Context/AppContext";

// Lazy-load secondary routes and modals to shrink the initial bundle
const Restaurants = lazy(() => import("./pages/Restaurants"));
const DiningDetails = lazy(() => import("./pages/DiningDetails"));
const AllReviews = lazy(() => import("./pages/AllReviews"));
const MyBookings = lazy(() => import("./pages/MyBookings"));
const ResetPassword = lazy(() => import("./Components/ResetPassword"));
const RestaurantRegister = lazy(() => import("./Components/RestaurantRegister"));
const Layout = lazy(() => import("./pages/admin/Layout"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const Manage = lazy(() => import("./pages/admin/Manage"));
const AddDining = lazy(() => import("./pages/admin/AddDining"));
const AuthModal = lazy(() => import("./Components/AuthModal"));
const AIAssistant = lazy(() => import("./Components/AIAssistant"));
const Loader = lazy(() => import("./Components/Loader"));

/**
 * Main App component that handles routing and overall layout
 * Manages authentication modal and route protection
 */
const App = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showRegister } = useApp();

  const isOwnerPath = location.pathname.includes("owner");
  const isAuthPath = ["/login", "/forgot-password", "/reset-password"].includes(
    location.pathname
  );

  const shouldOpenAuthModal = searchParams.get("openAuth") === "true";
  const authView = searchParams.get("view") || "login";
  const resetSuccess = location.state?.resetSuccess;
  const resetEmail = location.state?.email;

  return (
    <div className="min-h-screen flex flex-col">
      <Toaster />
      <NetworkBanner />

      {!isAuthPath && !isOwnerPath && <Navbar />}

      {showRegister && (
        <Suspense fallback={null}>
          <RestaurantRegister />
        </Suspense>
      )}

      <main className="flex-grow">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/restaurants" element={<Restaurants />} />
            <Route path="/dinings/:_id" element={<DiningDetails />} />
            <Route path="/reviews/dinings/:id" element={<AllReviews />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/loader/:nextUrl" element={<Loader />} />

            {/* Owner/Admin Routes */}
            <Route path="/owner" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="add-dining" element={<AddDining />} />
              <Route path="manage" element={<Manage />} />
            </Route>
          </Routes>
        </Suspense>
      </main>

      {!isOwnerPath && !isAuthPath && <Footer />}

      {shouldOpenAuthModal && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={shouldOpenAuthModal}
            onClose={() => navigate("/", { replace: true })}
            initialView={authView}
            resetSuccess={resetSuccess}
            resetEmail={resetEmail}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <AIAssistant />
      </Suspense>
    </div>
  );
};

export default App;

import React, { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Loader } from "lucide-react";
import { Toaster } from "react-hot-toast";

import { useAuthStore } from "./store/useAuthStore";
import { useThemeStore } from "./store/useThemeStore";
import { AppLayout } from "./components/layout/AppLayout";

import HomePage from "./pages/HomePage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";
import AiPage from "./pages/AiPage";
import SavedPage from "./pages/SavedPage";
import NotificationsPage from "./pages/NotificationsPage";
import TasksPage from "./pages/TasksPage";
import FilesPage from "./pages/FilesPage";
import FriendsPage from "./pages/FriendsPage";
import StatusPage from "./pages/StatusPage";
import ReelsPage from "./pages/ReelsPage";
import DiscoverPage from "./pages/DiscoverPage";
import FeedPage from "./pages/FeedPage";
import CommunitiesPage from "./pages/CommunitiesPage";
import EventsPage from "./pages/EventsPage";
import CreatorStudioPage from "./pages/CreatorStudioPage";
import PrivacyCenter from "./pages/PrivacyCenter";
import AdminPage from "./pages/AdminPage";

const App = () => {
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();
  const { theme } = useThemeStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth && !authUser) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950 text-indigo-400">
        <div className="flex flex-col items-center gap-3">
          <Loader className="size-10 animate-spin" />
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">Loading NEXUS Connect...</span>
        </div>
      </div>
    );
  }

  return (
    <div data-theme={theme} className="bg-slate-950 min-h-screen text-slate-100">
      <Routes>
        <Route
          path="/"
          element={
            authUser ? (
              <AppLayout>
                <HomePage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/feed"
          element={
            authUser ? (
              <AppLayout>
                <FeedPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/discover"
          element={
            authUser ? (
              <AppLayout>
                <DiscoverPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/communities"
          element={
            authUser ? (
              <AppLayout>
                <CommunitiesPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/events"
          element={
            authUser ? (
              <AppLayout>
                <EventsPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/creator"
          element={
            authUser ? (
              <AppLayout>
                <CreatorStudioPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/privacy"
          element={
            authUser ? (
              <AppLayout>
                <PrivacyCenter />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/admin"
          element={
            authUser ? (
              <AppLayout>
                <AdminPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/reels"
          element={
            authUser ? (
              <AppLayout>
                <ReelsPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/status"
          element={
            authUser ? (
              <AppLayout>
                <StatusPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/friends"
          element={
            authUser ? (
              <AppLayout>
                <FriendsPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/ai"
          element={
            authUser ? (
              <AppLayout>
                <AiPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/tasks"
          element={
            authUser ? (
              <AppLayout>
                <TasksPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/files"
          element={
            authUser ? (
              <AppLayout>
                <FilesPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/saved"
          element={
            authUser ? (
              <AppLayout>
                <SavedPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/notifications"
          element={
            authUser ? (
              <AppLayout>
                <NotificationsPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/settings"
          element={
            authUser ? (
              <AppLayout>
                <SettingsPage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/profile"
          element={
            authUser ? (
              <AppLayout>
                <ProfilePage />
              </AppLayout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route path="/signup" element={!authUser ? <SignUpPage /> : <Navigate to="/" />} />
        <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" />} />
      </Routes>

      <Toaster position="top-right" toastOptions={{ style: { background: "#0f172a", color: "#f8fafc", border: "1px solid #1e293b" } }} />
    </div>
  );
};

export default App;

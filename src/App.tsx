import { Navigate, Route, Routes } from "react-router-dom"

import RootLayout from "@/app/layout"
import ExplorePage from "@/app/explore/page"
import FeedPage from "@/app/feed/page"
import LoginPage from "@/app/login/page"
import ProfilePage from "@/app/profile/page"
import RegisterPage from "@/app/register/page"
import SearchPage from "@/app/search/page"
import { ProtectedRoute } from "@/components/auth/protected-route"

function App() {
  return (
    <RootLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/feed"
          element={
            <ProtectedRoute>
              <FeedPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/explore"
          element={
            <ProtectedRoute>
              <ExplorePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/messages"
          element={<Navigate to="/feed" replace />}
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <SearchPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </RootLayout>
  )
}

export default App

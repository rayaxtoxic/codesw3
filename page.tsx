"use client"

import { useState } from "react"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import AuthPage from "@/components/auth/AuthPage"
import Navbar from "@/components/layout/Navbar"
import HomePage from "@/components/user/HomePage"
import CreateTeamPage from "@/components/user/CreateTeamPage"
import WalletPage from "@/components/user/WalletPage"
import MyTeamsPage from "@/components/user/MyTeamsPage"
import AdminPanel from "@/components/admin/AdminPanel"

// All pages in the user app
type Page = "home" | "create-team" | "wallet" | "myteams" | "profile"

function AppContent() {
  const { user, loading } = useAuth()
  const [page, setPage] = useState<Page>("home")
  const [routeData, setRouteData] = useState<Record<string, string>>({})

  // Unified navigate handler used by every component
  const navigate = (target: string, data?: Record<string, string>) => {
    setRouteData(data || {})
    setPage(target as Page)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground text-lg font-medium">Loading FantasyPro11...</p>
        </div>
      </div>
    )
  }

  if (!user) return <AuthPage />
  if (user.role === "admin") return <AdminPanel />

  return (
    <div className="min-h-screen bg-background">
      <Navbar currentPage={page} onNavigate={navigate} />
      <main className="pb-6">
        {page === "home" && <HomePage onNavigate={navigate} />}
        {page === "create-team" && (
          <CreateTeamPage
            matchId={routeData.matchId || ""}
            contestId={routeData.contestId || ""}
            onNavigate={navigate}
          />
        )}
        {page === "wallet" && <WalletPage onBack={() => navigate("home")} />}
        {page === "myteams" && <MyTeamsPage onBack={() => navigate("home")} />}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

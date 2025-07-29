import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import BottomNavigation from "@/components/BottomNavigation";
import HomePage from "@/pages/HomePage";
import MyPlansPage from "@/pages/MyPlansPage";
import CreatePage from "@/pages/CreatePage";
import ChatPage from "@/pages/ChatPage";
import ProfilePage from "@/pages/ProfilePage";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <ProtectedRoute>
      <div className="max-w-md mx-auto bg-unalon-100 relative min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex justify-between items-center p-4 border-b border-unalon-300 bg-unalon-100 fixed top-0 left-0 right-0 max-w-md mx-auto z-20">
          <span className="font-black text-2xl text-unalon-900 unalon-logo">unalon</span>
          <div className="flex items-center space-x-4">
            <button className="text-unalon-700 hover:text-unalon-400 transition-colors duration-200 active:scale-95 transition-transform duration-100 ease-out">
              <span className="material-icons">search</span>
            </button>
            <button className="text-unalon-700 hover:text-unalon-400 transition-colors duration-200 active:scale-95 transition-transform duration-100 ease-out">
              <span className="material-icons">notifications_none</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow pt-20 pb-20">
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/my-plans" component={MyPlansPage} />
            <Route path="/create" component={CreatePage} />
            <Route path="/chat" component={ChatPage} />
            <Route path="/profile" component={ProfilePage} />
            <Route component={NotFound} />
          </Switch>
        </main>

        {/* Bottom Navigation */}
        <BottomNavigation />
      </div>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

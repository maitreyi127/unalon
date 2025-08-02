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
import NotificationsPage from "@/pages/NotificationsPage";
import NotFound from "@/pages/not-found";
import { useState } from "react";
import { useLocation } from "wouter";

function Router() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [, setLocation] = useLocation();

  return (
    <ProtectedRoute>
      <div className="max-w-md mx-auto bg-unalon-100 relative min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex justify-between items-center p-4 border-b border-unalon-300 bg-unalon-100 fixed top-0 left-0 right-0 max-w-md mx-auto z-20">
          <span className="font-black text-2xl text-unalon-900 unalon-logo">unalon</span>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setShowSearch(!showSearch)}
              className="text-unalon-700 hover:text-unalon-400 transition-colors duration-200 active:scale-95 transition-transform duration-100 ease-out"
            >
              <span className="material-icons">search</span>
            </button>
            <button 
              onClick={() => setLocation('/notifications')}
              className="text-unalon-700 hover:text-unalon-400 transition-colors duration-200 active:scale-95 transition-transform duration-100 ease-out"
            >
              <span className="material-icons">notifications_none</span>
            </button>
            <button 
              onClick={() => setLocation('/profile')}
              className="text-unalon-700 hover:text-unalon-400 transition-colors duration-200 active:scale-95 transition-transform duration-100 ease-out"
            >
              <span className="material-icons">person</span>
            </button>
          </div>
        </header>

        {/* Search Bar */}
        {showSearch && (
          <div className="fixed top-20 left-0 right-0 max-w-md mx-auto z-30 bg-white border-b border-unalon-300 p-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search activities, locations, or people..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-unalon-300 rounded-full focus:outline-none focus:ring-2 focus:ring-unalon-400 bg-unalon-50"
                autoFocus
              />
              <span className="material-icons absolute left-3 top-1/2 transform -translate-y-1/2 text-unalon-500 text-sm">
                search
              </span>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-unalon-500 hover:text-unalon-700"
                >
                  <span className="material-icons text-sm">close</span>
                </button>
              )}
            </div>
            {searchQuery && (
              <div className="mt-2 bg-white border border-unalon-200 rounded-lg shadow-lg">
                <div className="p-2 text-xs text-unalon-500 border-b border-unalon-200">Suggestions</div>
                <div className="p-2 hover:bg-unalon-50 cursor-pointer flex items-center gap-2">
                  <span className="material-icons text-sm text-unalon-600">location_on</span>
                  <span className="text-sm">Golden Gate Park</span>
                </div>
                <div className="p-2 hover:bg-unalon-50 cursor-pointer flex items-center gap-2">
                  <span className="material-icons text-sm text-unalon-600">person</span>
                  <span className="text-sm">Coffee enthusiasts</span>
                </div>
                <div className="p-2 hover:bg-unalon-50 cursor-pointer flex items-center gap-2">
                  <span className="material-icons text-sm text-unalon-600">event</span>
                  <span className="text-sm">Outdoor activities</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main Content */}
        <main className="flex-grow pt-20 pb-20">
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/my-plans" component={MyPlansPage} />
            <Route path="/create" component={HomePage} />
            <Route path="/chat" component={ChatPage} />
            <Route path="/profile" component={ProfilePage} />
            <Route path="/notifications" component={NotificationsPage} />
            <Route component={NotFound} />
          </Switch>
        </main>

        {/* Create Activity Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <CreatePage onClose={() => setShowCreateModal(false)} />
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        <BottomNavigation onCreateClick={() => setShowCreateModal(true)} />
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

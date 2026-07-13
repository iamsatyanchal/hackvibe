import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
// import { SpeechRecognitionProvider } from 'react-speech-recognition';
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Dashboard from "./pages/Dashboard";
import AddHackathon from "./pages/AddHackathon";
import HackathonDetail from "./pages/HackathonDetail";
import Hackathons from "./pages/Hackathons";
import EventCalendar from "./pages/EventCalendar";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import SavedIdeas from "./pages/SavedIdeas";
import SavedIdeaDetail from "./pages/SavedIdeaDetail";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import GenerateIdeas from "./pages/GenerateIdeas";

// Add ScrollToTop component
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        {/* <SpeechRecognitionProvider> */}
          <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop /> {/* Add this line */}
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/hackathon" element={
                <ProtectedRoute>
                  <Hackathons />
                </ProtectedRoute>
              } />
              <Route path="/calendar" element={
                <ProtectedRoute>
                  <EventCalendar />
                </ProtectedRoute>
              } />
              <Route path="/add-hackathon" element={
                <ProtectedRoute>
                  <AddHackathon />
                </ProtectedRoute>
              } />
              <Route path="/hackathon/:id" element={
                <ProtectedRoute>
                  <HackathonDetail />
                </ProtectedRoute>
              } />
              <Route path="/hackathon/:id/:hackathonTitle" element={
                <ProtectedRoute>
                  <HackathonDetail />
                </ProtectedRoute>
              } />
              <Route path="/projects" element={<Dashboard />} />
              <Route path="/generate" element={<ProtectedRoute><GenerateIdeas /></ProtectedRoute>} />
              <Route path="/saved" element={
                <ProtectedRoute>
                  <SavedIdeas />
                </ProtectedRoute>
              } />
              <Route path="/saved/:ideaName" element={
                <ProtectedRoute>
                  <SavedIdeaDetail />
                </ProtectedRoute>
              } />

              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
        {/* </SpeechRecognitionProvider> */}
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;

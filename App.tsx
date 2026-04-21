import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Meals from "./pages/Meals";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";
import Exercises from "./pages/Exercises";
import NotFound from "./pages/NotFound";
import { DeepLinkListener } from "@/components/DeepLinkListener";

const queryClient = new QueryClient();

 import { MaintenanceScreen } from "@/components/MaintenanceScreen";
 import { useState, useEffect } from "react";
 
 const App = () => {
   const [appEnabled, setAppEnabled] = useState<boolean | null>(null);
   const [maintenanceMessage, setMaintenanceMessage] = useState<string>("");
 
   useEffect(() => {
     // Check app status via edge function
     const checkMaintenanceStatus = async () => {
       try {
         const response = await fetch(
           `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/check-app-status`,
           {
             method: "POST",
             headers: {
               "Content-Type": "application/json",
             },
           }
         );
         
         if (response.ok) {
           const data = await response.json();
           setAppEnabled(data.app_enabled);
           setMaintenanceMessage(data.maintenance_message || "");
         } else {
           // If edge function fails, assume app is enabled to avoid blocking users
           setAppEnabled(true);
         }
       } catch (error) {
         console.error("Failed to check app status:", error);
         // If edge function fails, assume app is enabled to avoid blocking users
         setAppEnabled(true);
       }
     };
 
     checkMaintenanceStatus();
 
     // Poll every 30 seconds to check status
     const interval = setInterval(checkMaintenanceStatus, 30000);
 
     return () => {
       clearInterval(interval);
     };
   }, []);
 
   // Show loading while checking maintenance status
   if (appEnabled === null) {
     return (
       <div className="min-h-screen bg-background flex items-center justify-center">
         <p className="text-muted-foreground">Loading...</p>
       </div>
     );
   }
 
   // Show maintenance screen if app is disabled
   if (!appEnabled) {
     return <MaintenanceScreen message={maintenanceMessage} />;
   }
 
   // Show normal app
   return (
     <QueryClientProvider client={queryClient}>
       <ThemeProvider>
         <TooltipProvider>
           <Toaster />
           <Sonner />
           <BrowserRouter>
             <DeepLinkListener />
             <Routes>
               <Route path="/" element={<Index />} />
               <Route path="/login" element={<Login />} />
               <Route path="/signup" element={<Signup />} />
               <Route path="/forgot-password" element={<ForgotPassword />} />
               <Route path="/reset-password" element={<ResetPassword />} />
               <Route path="/onboarding" element={<Onboarding />} />
               <Route path="/dashboard" element={<Dashboard />} />
               <Route path="/meals" element={<Meals />} />
               <Route path="/chat" element={<Chat />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/exercises" element={<Exercises />} />
               {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
               <Route path="*" element={<NotFound />} />
             </Routes>
           </BrowserRouter>
         </TooltipProvider>
       </ThemeProvider>
     </QueryClientProvider>
   );
 };

export default App;

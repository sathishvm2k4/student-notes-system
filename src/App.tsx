import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { NotesProvider } from "@/contexts/NotesContext";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Menu from "./pages/Menu";
import Contact from "./pages/Contact";
import Logout from "./pages/Logout";
import Profile from '@/pages/Profile';
import Starlight from "./pages/Starlight";
import LittleHelper from "./pages/LittleHelper";


 
import Sem1 from '@/pages/semesters/sem-1';
import Sem2 from '@/pages/semesters/sem-2';
import Sem3 from '@/pages/semesters/sem-3';
import Sem4 from '@/pages/semesters/sem-4';
import Sem5 from '@/pages/semesters/sem-5';
import Sem6 from '@/pages/semesters/sem-6';
import Sem7 from '@/pages/semesters/sem-7';
import Sem8 from '@/pages/semesters/sem-8';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <NotesProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/logout" element={<Logout />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
             <Route path="/starlight" element={<Starlight />} />
             <Route path="/profile" element={<Profile />} />
             <Route path="/little-helper" element={<LittleHelper />} />
              


             <Route path="/menu/:branch/:scheme/sem-1" element={<Sem1 />} />
  <Route path="/menu/:branch/:scheme/sem-2" element={<Sem2 />} />
  <Route path="/menu/:branch/:scheme/sem-3" element={<Sem3 />} />
  <Route path="/menu/:branch/:scheme/sem-4" element={<Sem4 />} />
  <Route path="/menu/:branch/:scheme/sem-5" element={<Sem5 />} />
  <Route path="/menu/:branch/:scheme/sem-6" element={<Sem6 />} />
  <Route path="/menu/:branch/:scheme/sem-7" element={<Sem7 />} />
  <Route path="/menu/:branch/:scheme/sem-8" element={<Sem8 />} />
            
          </Routes>
        </BrowserRouter>
      </NotesProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

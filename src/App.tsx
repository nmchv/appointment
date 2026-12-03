import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Home } from "@/pages/Home";
import { About } from "@/pages/About";
import { Directions } from "@/pages/Directions";
import { DirectionDetail } from "@/pages/DirectionDetail";
import { Schedule } from "@/pages/Schedule";
import { Services } from "@/pages/Services";
import { Reviews } from "@/pages/Reviews";
import { Faq } from "@/pages/Faq";
import { Notifications } from "@/pages/Notifications";
import { Contact } from "@/pages/Contact";
import { NotFound } from "@/pages/NotFound";
import { Admin } from "@/pages/Admin";

export function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/directions" element={<Directions />} />
            <Route path="/directions/:id" element={<DirectionDetail />} />
            <Route path="/schedule" element={<Schedule />} />
            <Route path="/services" element={<Services />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

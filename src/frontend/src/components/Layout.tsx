import { Outlet } from "@tanstack/react-router";
import CartPanel from "./CartPanel";
import Footer from "./Footer";
import Navbar from "./Navbar";

export default function Layout() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartPanel />
    </div>
  );
}

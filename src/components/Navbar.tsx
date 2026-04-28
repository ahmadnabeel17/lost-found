"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { LogOut, User, Package, PlusCircle, MessageSquare, Radar } from "lucide-react";
import { motion } from "framer-motion";

export default function Navbar() {
  const authState = useAuth();
  const user = authState?.user;
  const profile = authState?.profile;
  const loading = authState?.loading;

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="sticky top-0 z-50 glass border-b border-outline/10 px-6 py-4 flex items-center justify-between"
    >
      <Link href="/" className="flex items-center gap-3 group">
        <motion.img 
          whileHover={{ rotate: -10, scale: 1.1 }}
          src="/new-college-logo.jpeg" alt="GIET Logo" className="w-10 h-10 object-contain rounded-full bg-white transition-transform shadow-md" 
        />
        <span className="font-bold text-primary text-xl tracking-tight group-hover:text-primary/80 transition-colors">Campus Reconnect</span>
      </Link>

      <div className="hidden md:flex items-center gap-8 text-secondary font-medium">
        <Link href="/browse" className="hover:text-primary transition-colors">Browse</Link>
        <Link href="/report" className="hover:text-primary transition-colors">Report Item</Link>
        {user && <Link href="/messages" className="hover:text-primary transition-colors flex items-center gap-1">
          <MessageSquare className="w-4 h-4" />
          Messages
        </Link>}
      </div>

      <div className="flex items-center gap-4">
        {loading ? (
          <div className="flex gap-2">
            <div className="w-10 h-10 bg-primary/10 animate-pulse rounded-full"></div>
            <div className="w-24 h-10 bg-primary/10 animate-pulse rounded-md"></div>
          </div>
        ) : user ? (
          <div className="flex items-center gap-5">
            <Link href="/report" className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 hover:scale-105 transition-all shadow-lg shadow-primary/20">
              <PlusCircle className="w-4 h-4" />
              Get Started
            </Link>
            
            <div className="h-6 w-px bg-outline/10"></div>
            
            <Link 
              href="/dashboard" 
              className="w-10 h-10 bg-primary/5 border border-primary/10 rounded-full flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-sm"
              title={profile?.name || "My Account"}
            >
              <User className="w-5 h-5" />
            </Link>
            
            <button
              onClick={handleLogout}
              className="w-10 h-10 flex items-center justify-center text-secondary hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link href="/login" className="px-5 py-2.5 text-primary text-sm font-bold hover:bg-primary/5 rounded-xl transition-colors">
              Login
            </Link>
            <Link href="/register" className="px-6 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 hover:scale-105 transition-all shadow-lg shadow-primary/20">
              Get Started
            </Link>
          </div>
        )}
      </div>
    </motion.nav>
  );
}

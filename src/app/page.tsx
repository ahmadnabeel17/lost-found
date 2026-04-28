"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Search, CheckCircle, ArrowRight, Shield, PlusCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect } from "react";

function LiveActivity() {
  const [activities, setActivities] = useState([
    { id: 1, type: "found", item: "Blue Dell Laptop", location: "C-Block", time: "2m ago" },
    { id: 2, type: "lost", item: "iPhone 13 Case", location: "Cafeteria", time: "5m ago" },
    { id: 3, type: "found", item: "Student ID", location: "Library", time: "12m ago" },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setActivities(prev => {
        const last = prev[prev.length - 1];
        return [{ ...last, id: Date.now() }, ...prev.slice(0, 2)];
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence mode="popLayout">
        {activities.map((activity) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass px-4 py-3 rounded-xl border border-primary/10 flex items-center gap-3 shadow-sm"
          >
            <div className={`w-2 h-2 rounded-full animate-pulse ${activity.type === 'found' ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-orange-500 shadow-[0_0_8px_#f97316]'}`}></div>
            <div className="flex-grow">
              <p className="text-xs font-bold text-primary truncate">{activity.item}</p>
              <p className="text-[10px] text-secondary">{activity.location} • {activity.time}</p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function LandingPage() {
  const authState = useAuth();
  const user = authState?.user;
  const loading = authState?.loading;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative py-12 px-4 sm:py-16 sm:px-6 lg:py-24 overflow-hidden">
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-10 sm:gap-16">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex-1 text-center lg:text-left w-full"
            >
              <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold text-primary leading-tight mb-5 sm:mb-8 tracking-tight">
                Find what you lost. <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary/60 to-primary">Return what you found.</span>
              </h1>
              <p className="text-base sm:text-lg md:text-2xl text-secondary mb-8 sm:mb-12 max-w-2xl leading-relaxed">
                The official digital lost & found portal for GIET. A centralized platform designed to streamline recovery through community trust.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 justify-center lg:justify-start">
                {!loading && !user ? (
                  <>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Link href="/register" className="w-full sm:w-auto px-6 sm:px-12 py-4 sm:py-5 bg-primary text-white font-black rounded-2xl hover:shadow-2xl hover:shadow-primary/30 transition-all flex items-center justify-center gap-3 text-base sm:text-lg">
                        Get Started
                        <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
                      </Link>
                    </motion.div>
                    <Link href="/login" className="w-full sm:w-auto px-6 sm:px-12 py-4 sm:py-5 bg-white border-2 border-primary/10 text-primary font-bold rounded-2xl hover:bg-primary/5 transition-all flex items-center justify-center gap-2 text-base sm:text-lg">
                      Login
                    </Link>
                  </>
                ) : (
                  <>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Link href="/report" className="w-full sm:w-auto px-6 sm:px-12 py-4 sm:py-5 bg-primary text-white font-black rounded-2xl hover:shadow-2xl hover:shadow-primary/30 transition-all flex items-center justify-center gap-3 group text-base sm:text-lg">
                        Report an Item
                        <PlusCircle className="w-5 h-5 sm:w-6 sm:h-6 group-hover:rotate-90 transition-transform" />
                      </Link>
                    </motion.div>
                    <Link href="/browse" className="w-full sm:w-auto px-6 sm:px-12 py-4 sm:py-5 bg-white border-2 border-primary/10 text-primary font-bold rounded-2xl hover:bg-primary/5 transition-all flex items-center justify-center gap-2 text-base sm:text-lg">
                      Browse Gallery
                      <Search className="w-5 h-5 sm:w-6 sm:h-6" />
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, rotate: 2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: [0, 0.71, 0.2, 1.01] }}
              className="flex-1 w-full max-w-xl relative"
            >
              <div className="relative group">
                {/* Premium Decorative Orbs */}
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/5 rounded-full blur-[100px] animate-pulse"></div>
                <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-primary/10 rounded-full blur-[100px] animate-pulse delay-700"></div>
                
                <div className="relative glass rounded-2xl sm:rounded-[40px] border border-primary/10 shadow-[0_32px_64px_-16px_rgba(0,30,64,0.2)] overflow-hidden aspect-video flex items-center justify-center bg-black/5 backdrop-blur-md premium-glow">
                  <video 
                    src="/video/hero-animation.webm" 
                    autoPlay 
                    loop 
                    muted 
                    playsInline
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                  />
                  
                  {/* Premium Badge Overlay */}
                  <div className="absolute top-3 left-3 sm:top-6 sm:left-6 glass px-3 py-2 sm:px-6 sm:py-3 rounded-xl sm:rounded-2xl border border-white/20 shadow-xl flex items-center gap-2 sm:gap-3 backdrop-blur-xl animate-bounce-slow">
                    <div className="w-3 h-3 bg-green-500 rounded-full shadow-[0_0_12px_#22c55e] animate-pulse"></div>
                    <span className="text-[10px] sm:text-xs font-black text-primary uppercase tracking-[0.12em] sm:tracking-[0.2em]">Live Match Engine</span>
                  </div>

                  {/* Live Activity Side Panel */}
                  <div className="absolute bottom-6 right-6 w-56 hidden md:block">
                    <LiveActivity />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-14 sm:py-20 bg-surface">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10 sm:mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">How It Works</h2>
              <p className="text-secondary max-w-2xl mx-auto">
                Our streamlined process ensures that lost items are matched with their owners using advanced campus verification protocols.
              </p>
            </div>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { icon: PlusCircle, title: "1. Report", desc: "Upload a photo and description of the lost or found item to our secure database." },
                { icon: Search, title: "2. Match", desc: "Our system scans for similarities between reported lost and found items in real-time." },
                { icon: Shield, title: "3. Verify", desc: "Submit security questions or proof of ownership to ensure the item goes to the right hands." },
                { icon: CheckCircle, title: "4. Recover", desc: "Arrange a safe pickup at the central Security Hub or department office." }
              ].map((step, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex flex-col items-center text-center group"
                >
                  <div className="w-20 h-20 bg-background border border-primary/10 rounded-[30px] flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-sm group-hover:shadow-2xl group-hover:shadow-primary/30 group-hover:-translate-y-2">
                    <step.icon className="w-10 h-10 text-primary group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="font-bold text-primary text-lg mb-3 tracking-tight">{step.title}</h3>
                  <p className="text-sm text-secondary leading-relaxed px-4 opacity-80 group-hover:opacity-100 transition-opacity">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-14 sm:py-20 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto glass rounded-3xl p-6 sm:p-10 md:p-16 text-center border border-primary/5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full -ml-32 -mb-32"></div>
            
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold text-primary mb-4 sm:mb-6">Lost your ID or Keys?</h2>
            <p className="text-base sm:text-lg text-secondary mb-8 sm:mb-10 max-w-xl mx-auto">
              Don&apos;t panic. Thousands of items are turned in every month. Start your search now and get back to what matters.
            </p>

            <Link href="/browse" className="px-10 py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary-container transition-all shadow-xl inline-block">
              Search Now
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-primary text-white py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-10 sm:gap-12">
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <img src="/new-college-logo.jpeg" alt="GIET Logo" className="w-10 h-10 object-contain bg-white rounded-full shadow-md" />
              <span className="font-bold text-xl tracking-tight">Campus Reconnect</span>
            </div>
            <p className="text-white/70 max-w-sm mb-6">
              Official Lost & Found initiative of Global Institute of Engineering & Technology. Building a more helpful campus community.
            </p>
            <p className="text-sm text-white/50">© 2024 University Student Services. Institutional Trust & Clarity.</p>
          </div>
          
          <div>
            <h4 className="font-bold mb-6">Quick Links</h4>
            <ul className="space-y-4 text-white/70 text-sm">
              <li><Link href="/browse" className="hover:text-white transition-colors">Browse Items</Link></li>
              <li><Link href="/report" className="hover:text-white transition-colors">Report Item</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">My Profile</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-6">Legal & Support</h4>
            <ul className="space-y-4 text-white/70 text-sm">
              <li><Link href="#" className="hover:text-white transition-colors">Campus Privacy</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Student Code of Conduct</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Support Desk</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Accessibility</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}

"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Package, Search, CheckCircle, ArrowRight, Shield, Clock, PlusCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

export default function LandingPage() {
  const authState = useAuth();
  const user = authState?.user;
  const loading = authState?.loading;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative py-24 px-6 overflow-hidden">
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-16">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex-1 text-center lg:text-left"
            >
              <h1 className="text-5xl md:text-7xl font-extrabold text-primary leading-tight mb-8 tracking-tight">
                Find what you lost. <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary/60 to-primary">Return what you found.</span>
              </h1>
              <p className="text-xl md:text-2xl text-secondary mb-12 max-w-2xl leading-relaxed">
                The official digital lost & found portal for GIET. A centralized platform designed to streamline recovery through community trust.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start">
                {!loading && !user ? (
                  <>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Link href="/register" className="px-12 py-5 bg-primary text-white font-black rounded-2xl hover:shadow-2xl hover:shadow-primary/30 transition-all flex items-center justify-center gap-3 text-lg">
                        Get Started
                        <ArrowRight className="w-6 h-6" />
                      </Link>
                    </motion.div>
                    <Link href="/login" className="px-12 py-5 bg-white border-2 border-primary/10 text-primary font-bold rounded-2xl hover:bg-primary/5 transition-all flex items-center justify-center gap-2 text-lg">
                      Login
                    </Link>
                  </>
                ) : (
                  <>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Link href="/report" className="px-12 py-5 bg-primary text-white font-black rounded-2xl hover:shadow-2xl hover:shadow-primary/30 transition-all flex items-center justify-center gap-3 group text-lg">
                        Report an Item
                        <PlusCircle className="w-6 h-6 group-hover:rotate-90 transition-transform" />
                      </Link>
                    </motion.div>
                    <Link href="/browse" className="px-12 py-5 bg-white border-2 border-primary/10 text-primary font-bold rounded-2xl hover:bg-primary/5 transition-all flex items-center justify-center gap-2 text-lg">
                      Browse Gallery
                      <Search className="w-6 h-6" />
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
                
                <div className="relative glass rounded-[40px] border border-primary/10 shadow-[0_32px_64px_-16px_rgba(0,30,64,0.2)] overflow-hidden aspect-video flex items-center justify-center bg-black/5 backdrop-blur-md">
                  <video 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-1000"
                  >
                    <source src="/video/hero-animation.webm" type="video/webm" />
                  </video>
                  
                  {/* Premium Badge Overlay */}
                  <div className="absolute top-6 left-6 glass px-6 py-3 rounded-2xl border border-white/20 shadow-xl flex items-center gap-3 backdrop-blur-xl animate-bounce-slow">
                    <div className="w-3 h-3 bg-green-500 rounded-full shadow-[0_0_12px_#22c55e] animate-pulse"></div>
                    <span className="text-xs font-black text-primary uppercase tracking-[0.2em]">Live Match Engine</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 bg-surface">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">How It Works</h2>
              <p className="text-secondary max-w-2xl mx-auto">
                Our streamlined process ensures that lost items are matched with their owners using advanced campus verification protocols.
              </p>
            </div>
            
            <div className="grid md:grid-cols-4 gap-8">
              {[
                { icon: PlusCircle, title: "1. Report", desc: "Upload a photo and description of the lost or found item to our secure database." },
                { icon: Search, title: "2. Match", desc: "Our system scans for similarities between reported lost and found items in real-time." },
                { icon: Shield, title: "3. Verify", desc: "Submit security questions or proof of ownership to ensure the item goes to the right hands." },
                { icon: CheckCircle, title: "4. Recover", desc: "Arrange a safe pickup at the central Security Hub or department office." }
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center text-center group">
                  <div className="w-16 h-16 bg-background border border-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                    <step.icon className="w-8 h-8 text-primary group-hover:text-white" />
                  </div>
                  <h3 className="font-bold text-primary mb-2">{step.title}</h3>
                  <p className="text-sm text-secondary leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-6">
          <div className="max-w-4xl mx-auto glass rounded-3xl p-10 md:p-16 text-center border border-primary/5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full -ml-32 -mb-32"></div>
            
            <h2 className="text-3xl md:text-5xl font-bold text-primary mb-6">Lost your ID or Keys?</h2>
            <p className="text-lg text-secondary mb-10 max-w-xl mx-auto">
              Don&apos;t panic. Thousands of items are turned in every month. Start your search now and get back to what matters.
            </p>

            <Link href="/browse" className="px-10 py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary-container transition-all shadow-xl inline-block">
              Search Now
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-primary text-white py-12 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center">
                <Package className="text-primary w-5 h-5" />
              </div>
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

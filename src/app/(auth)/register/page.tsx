"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider, safeGetDoc, signInWithGoogle } from "@/lib/firebase";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Package, ArrowLeft, User, Mail, Phone, Lock, Radar } from "lucide-react";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "student" as "student" | "admin",
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const id = toast.loading("Creating authentication...");
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;
      toast.loading("Setting up your profile...", { id });

      // Save additional profile info to Firestore
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        createdAt: serverTimestamp(),
      });

      toast.success("Account created successfully!", { id });
      router.replace("/");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to create account";
      toast.error(message, { id });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const result = await signInWithGoogle();
      if (!result) return; // Means redirect fallback was triggered
      
      const user = result.user;

      // Check if profile exists
      const userDoc = await safeGetDoc(doc(db, "users", user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          phone: user.phoneNumber || "",
          role: "student",
          createdAt: new Date(),
        });
      }

      toast.success("Logged in with Google!");
      router.replace("/");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Google sign-in failed";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-secondary hover:text-primary transition-colors">
        <ArrowLeft className="w-5 h-5" />
        Back to Home
      </Link>

      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg p-2 border border-outline/10 overflow-hidden">
            <img src="/new-college-logo.jpeg" alt="GIET Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-primary">Join Campus Reconnect</h1>
          <p className="text-secondary mt-2">Help GIET community stay connected.</p>
        </div>

        <div className="glass rounded-3xl p-8 border border-primary/5 shadow-2xl">
          <form onSubmit={handleRegister} className="space-y-6">
            <Input
              label="Full Name"
              placeholder="Enter your name"
              required
              icon={<User className="w-4 h-4" />}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              placeholder="yourname@gmail.com"
              required
              icon={<Mail className="w-4 h-4" />}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="Phone Number"
              placeholder="+91 XXXXX XXXXX"
              required
              icon={<Phone className="w-4 h-4" />}
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              required
              icon={<Lock className="w-4 h-4" />}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-primary">Role</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: "student" })}
                  className={`py-2 px-4 rounded-md text-sm font-bold border transition-all ${
                    formData.role === "student"
                      ? "bg-primary text-white border-primary shadow-md"
                      : "bg-white text-secondary border-outline/20 hover:border-primary/50"
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: "admin" })}
                  className={`py-2 px-4 rounded-md text-sm font-bold border transition-all ${
                    formData.role === "admin"
                      ? "bg-primary text-white border-primary shadow-md"
                      : "bg-white text-secondary border-outline/20 hover:border-primary/50"
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full py-4 text-lg" disabled={loading}>
              {loading ? "Creating Account..." : "Register Now"}
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-outline/10"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-secondary">Or continue with</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="w-full py-4 flex items-center justify-center gap-3 bg-white"
            onClick={handleGoogleSignIn}
            disabled={loading}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Join with Google
          </Button>

          <p className="text-center mt-8 text-secondary text-sm">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-bold hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

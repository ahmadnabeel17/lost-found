"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db, safeGetDoc } from "@/lib/firebase";

import { UserProfile } from "@/types";

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let profileUnsubscribe: (() => void) | null = null;

    // Handle redirect result if user was redirected back from Google sign in
    const handleRedirectResult = async () => {
      try {
        const { getRedirectResult } = await import('firebase/auth');
        const { doc, setDoc } = await import('firebase/firestore');
        const result = await getRedirectResult(auth);
        if (result?.user) {
          const user = result.user;
          // Check if profile exists
          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await safeGetDoc(userDocRef);
          if (!userDoc.exists()) {
            setDoc(userDocRef, {
              uid: user.uid,
              name: user.displayName,
              email: user.email,
              phone: user.phoneNumber || "",
              role: "student",
              createdAt: new Date(),
            }).catch((err) => console.error("Profile creation error:", err));
          }
        }
      } catch (error) {
        console.error("Error getting redirect result:", error);
      }
    };
    
    handleRedirectResult();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      // Clean up previous listener
      if (profileUnsubscribe) {
        profileUnsubscribe();
        profileUnsubscribe = null;
      }

      if (user) {
        const docRef = doc(db, "users", user.uid);
        
        // Use onSnapshot for real-time updates and better offline resilience
        profileUnsubscribe = onSnapshot(docRef, 
          (docSnap) => {
            if (docSnap.exists()) {
              setProfile(docSnap.data() as UserProfile);
            }
            setLoading(false);
          },
          (error) => {
            console.error("Profile snapshot error:", error);
            // If snapshot fails (e.g. permissions), still stop loading
            setLoading(false);
          }
        );
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribe();
      if (profileUnsubscribe) profileUnsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

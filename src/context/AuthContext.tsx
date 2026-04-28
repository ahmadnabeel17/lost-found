"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db, ensureUserProfile } from "@/lib/firebase";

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
    const isOfflineError = (error: unknown) =>
      typeof error === "object" &&
      error !== null &&
      "message" in error &&
      String(error.message).toLowerCase().includes("client is offline");

    let profileUnsubscribe: (() => void) | null = null;
    let loadingTimer: ReturnType<typeof setTimeout> | null = null;

    // Handle redirect result if user was redirected back from Google sign in
    const handleRedirectResult = async () => {
      try {
        const { getRedirectResult } = await import('firebase/auth');
        const result = await getRedirectResult(auth);
        if (result?.user) {
          await ensureUserProfile({
            uid: result.user.uid,
            name: result.user.displayName,
            email: result.user.email,
            phone: result.user.phoneNumber,
            role: "student",
          });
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
        void ensureUserProfile({
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          phone: user.phoneNumber,
          role: "student",
        }).catch((error) => {
          if (isOfflineError(error)) return;
          console.error("Failed to ensure profile:", error);
        });

        const docRef = doc(db, "users", user.uid);

        loadingTimer = setTimeout(() => {
          setLoading(false);
        }, 6000);
        
        // Use onSnapshot for real-time updates and better offline resilience
        profileUnsubscribe = onSnapshot(docRef, 
          (docSnap) => {
            if (loadingTimer) {
              clearTimeout(loadingTimer);
              loadingTimer = null;
            }
            if (docSnap.exists()) {
              setProfile(docSnap.data() as UserProfile);
            } else {
              setProfile(null);
            }
            setLoading(false);
          },
          (error) => {
            console.error("Profile snapshot error:", error);
            // If snapshot fails (e.g. permissions), still stop loading
            if (loadingTimer) {
              clearTimeout(loadingTimer);
              loadingTimer = null;
            }
            setLoading(false);
          }
        );
      } else {
        if (loadingTimer) {
          clearTimeout(loadingTimer);
          loadingTimer = null;
        }
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      if (loadingTimer) clearTimeout(loadingTimer);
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

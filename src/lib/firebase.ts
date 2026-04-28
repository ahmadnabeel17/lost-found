import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect } from "firebase/auth";
import { getFirestore, enableMultiTabIndexedDbPersistence, doc, getDoc, getDocFromCache, getDocs, getDocsFromCache, setDoc, type DocumentReference, type Query } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyD9ODOc2Ly1hj6H--CO0eeJ22GfS1zACc4",
  authDomain: "my-website-82f0c.firebaseapp.com",
  projectId: "my-website-82f0c",
  storageBucket: "my-website-82f0c.firebasestorage.app",
  messagingSenderId: "346923463882",
  appId: "1:346923463882:web:07c4704b8875c3b9a9f033"
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

/**
 * Enhanced Google Sign In that handles popup blockers.
 */
export async function signInWithGoogle() {
  try {
    return await signInWithPopup(auth, googleProvider);
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "auth/popup-blocked") {
      console.log("Popup blocked, falling back to redirect...");
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw error;
  }
}


// Enable offline persistence
if (typeof window !== "undefined") {
  // Use simple persistence in dev to avoid multi-tab lock issues during HMR
  enableMultiTabIndexedDbPersistence(db).catch((err) => {
    if (err.code === "failed-precondition") {
      console.warn("Firestore persistence failed: Multiple tabs using incompatible persistence");
    } else if (err.code === "unimplemented") {
      console.warn("Firestore persistence failed: Browser not supported");
    }
  });
}

/**
 * Robust document fetcher that handles offline states.
 * Tries to get from server first, then falls back to cache.
 */
export async function safeGetDoc<T>(docRef: DocumentReference<T>) {
  try {
    // Try server first
    return await getDoc(docRef);
  } catch (error: unknown) {
    // If it fails (connection lost, timeout, etc), try cache
    try {
      const cachedDoc = await getDocFromCache(docRef);
      const message = error instanceof Error ? error.message : "Unknown error";
      console.log(`Served ${docRef.id} from cache due to: ${message}`);
      return cachedDoc;
    } catch {
      // If not in cache either, check if it's just an offline error
      if (isFirestoreOfflineError(error)) {
        console.warn(`[Offline] Could not fetch ${docRef.id} from server or cache.`);
      } else {
        console.error(`Failed to fetch ${docRef.id} from server and cache:`, error);
      }
      throw error;
    }
  }
}

/**
 * Robust query fetcher that handles offline states.
 * Tries to get from server first, then falls back to cache.
 */
export async function safeGetDocs<T>(q: Query<T>) {
  try {
    // Try server first
    return await getDocs(q);
  } catch (error: unknown) {
    // If it fails (connection lost, timeout, etc), try cache
    try {
      const cachedSnapshot = await getDocsFromCache(q);
      const message = error instanceof Error ? error.message : "Unknown error";
      console.log("Served query from cache due to:", message);
      return cachedSnapshot;
    } catch {
      if (isFirestoreOfflineError(error)) {
        console.warn(`[Offline] Could not fetch query from server or cache.`);
      } else {
        console.error("Failed to fetch query from server and cache:", error);
      }
      throw error;
    }
  }
}

type EnsureProfileInput = {
  uid: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: "student" | "admin";
};

function isFirestoreOfflineError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const maybeCode = "code" in error ? String(error.code) : "";
  const maybeMessage = "message" in error ? String(error.message).toLowerCase() : "";
  return maybeCode === "unavailable" || maybeMessage.includes("client is offline");
}

export async function withTimeout<T>(promise: Promise<T>, timeoutMs = 8000): Promise<T> {
  return await Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => {
        reject(new Error("Request timed out. Please check your connection and try again."));
      }, timeoutMs);
    }),
  ]);
}

export async function ensureUserProfile(input: EnsureProfileInput) {
  try {
    const userDocRef = doc(db, "users", input.uid);
    const existing = await safeGetDoc(userDocRef);

    if (existing.exists()) return;

    await setDoc(
      userDocRef,
      {
        uid: input.uid,
        name: input.name || "User",
        email: input.email || "",
        phone: input.phone || "",
        role: input.role || "student",
        createdAt: new Date(),
      },
      { merge: true }
    );
  } catch (error: unknown) {
    if (isFirestoreOfflineError(error)) {
      // Offline mode is expected sometimes; profile can be synced once reconnected.
      return;
    }
    throw error;
  }
}

export { app, auth, db, storage, googleProvider };

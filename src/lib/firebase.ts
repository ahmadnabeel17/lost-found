import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult } from "firebase/auth";
import { getFirestore, enableMultiTabIndexedDbPersistence, doc, getDoc, getDocFromCache, getDocFromServer, getDocs, getDocsFromCache, setDoc } from "firebase/firestore";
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
  } catch (error: any) {
    if (error.code === 'auth/popup-blocked') {
      console.log("Popup blocked, falling back to redirect...");
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw error;
  }
}


// Enable offline persistence (Multi-tab)
if (typeof window !== "undefined") {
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
export async function safeGetDoc(docRef: any) {
  try {
    // Try server first
    return await getDoc(docRef);
  } catch (error: any) {
    // If it fails (connection lost, timeout, etc), try cache
    try {
      const cachedDoc = await getDocFromCache(docRef);
      console.log(`Served ${docRef.id} from cache due to: ${error.message}`);
      return cachedDoc;
    } catch (cacheError) {
      // If not in cache either, throw the original server error
      console.error(`Failed to fetch ${docRef.id} from server and cache:`, error);
      throw error;
    }
  }
}

/**
 * Robust query fetcher that handles offline states.
 * Tries to get from server first, then falls back to cache.
 */
export async function safeGetDocs(q: any) {
  try {
    // Try server first
    return await getDocs(q);
  } catch (error: any) {
    // If it fails (connection lost, timeout, etc), try cache
    try {
      const cachedSnapshot = await getDocsFromCache(q);
      console.log("Served query from cache due to:", error.message);
      return cachedSnapshot;
    } catch (cacheError) {
      // If not in cache either, throw the original server error
      console.error("Failed to fetch query from server and cache:", error);
      throw error;
    }
  }
}

export { app, auth, db, storage, googleProvider };

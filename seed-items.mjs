// seed-items.mjs  — run with: node seed-items.mjs
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD9ODOc2Ly1hj6H--CO0eeJ22GfS1zACc4",
  authDomain: "my-website-82f0c.firebaseapp.com",
  projectId: "my-website-82f0c",
  storageBucket: "my-website-82f0c.firebasestorage.app",
  messagingSenderId: "346923463882",
  appId: "1:346923463882:web:07c4704b8875c3b9a9f033"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

const fakeItems = [
  {
    title: "Blue Dell Laptop Bag",
    description: "A medium-sized blue Dell laptop bag with a broken zipper on the side pocket. Has a red keychain attached.",
    category: "Electronics",
    location: "Cafeteria, Block C",
    date: "2026-04-25",
    type: "lost",
    contactPreference: "chat",
    imageUrl: "",
    userId: "demo-seed",
    status: "active",
    returned: false,
  },
  {
    title: "Student ID Card - Ravi Kumar",
    description: "Found a student ID card belonging to Ravi Kumar, CSE department, 3rd year. Card number visible on front.",
    category: "ID cards",
    location: "Library, 2nd Floor",
    date: "2026-04-26",
    type: "found",
    contactPreference: "email",
    imageUrl: "",
    userId: "demo-seed",
    status: "active",
    returned: false,
  },
  {
    title: "Gray Bluetooth Earbuds (boAt)",
    description: "Lost gray boAt Airdopes earbuds in their white charging case. Last seen in lab 302 during programming class.",
    category: "Electronics",
    location: "Computer Lab 302, Block A",
    date: "2026-04-27",
    type: "lost",
    contactPreference: "phone",
    imageUrl: "",
    userId: "demo-seed",
    status: "active",
    returned: false,
  },
  {
    title: "Engineering Mathematics Textbook",
    description: "Found a thick Engineering Mathematics book by R.K. Jain. Name 'Priya S.' written inside the cover.",
    category: "Books",
    location: "Canteen Seating Area",
    date: "2026-04-27",
    type: "found",
    contactPreference: "chat",
    imageUrl: "",
    userId: "demo-seed",
    status: "active",
    returned: false,
  },
  {
    title: "Silver Metal Water Bottle",
    description: "Lost a silver Milton steel water bottle with a blue cap. Has a 'GIET 2024' sticker on the side.",
    category: "Accessories",
    location: "Sports Ground, Near Bleachers",
    date: "2026-04-28",
    type: "lost",
    contactPreference: "chat",
    imageUrl: "",
    userId: "demo-seed",
    status: "active",
    returned: false,
  },
  {
    title: "Black Leather Wallet",
    description: "Found a black bifold leather wallet near the main gate. Contains some cash and a bus pass — no ID found.",
    category: "Accessories",
    location: "Main Gate Security Desk",
    date: "2026-04-28",
    type: "found",
    contactPreference: "chat",
    imageUrl: "",
    userId: "demo-seed",
    status: "active",
    returned: false,
  },
];

async function seed() {
  console.log("Seeding fake items into Firestore...\n");
  for (const item of fakeItems) {
    try {
      const ref = await addDoc(collection(db, "items"), {
        ...item,
        createdAt: serverTimestamp(),
      });
      console.log(`✓ Added: "${item.title}" (${item.type}) → ID: ${ref.id}`);
    } catch (err) {
      console.error(`✗ Failed to add "${item.title}":`, err.message);
    }
  }
  console.log("\n✅ Seeding complete!");
  process.exit(0);
}

seed();

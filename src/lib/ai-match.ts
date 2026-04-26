import { collection, query, where } from "firebase/firestore";
import { db, safeGetDocs } from "./firebase";
import { ItemReport } from "@/types";

export async function findMatches(item: { title: string; category: string; type: "lost" | "found" }) {
  const targetType = item.type === "lost" ? "found" : "lost";
  
  // Basic matching: Same category and different type
  const q = query(
    collection(db, "items"),
    where("category", "==", item.category),
    where("type", "==", targetType),
    where("status", "==", "active")
  );

  const snapshot = await safeGetDocs(q);
  const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));

  // Simple keyword matching
  const itemKeywords = item.title.toLowerCase().split(" ");
  
  const scoredResults = results.map((res) => {
    const itemData = res as ItemReport;
    let score = 0;
    const resTitle = itemData.title.toLowerCase();
    itemKeywords.forEach(word => {
      if (word.length > 3 && resTitle.includes(word)) score += 1;
    });
    return { ...itemData, score };
  });

  return scoredResults
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

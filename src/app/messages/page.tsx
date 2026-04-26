"use client";

import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot, orderBy, doc } from "firebase/firestore";
import { db, safeGetDoc } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { MessageSquare, User, ChevronRight, Clock } from "lucide-react";
import Link from "next/link";

export default function MessagesListPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "conversations"),
      where("participants", "array-contains", user.uid),
      orderBy("updatedAt", "desc")
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      try {
        const convos = await Promise.all(
          snapshot.docs.map(async (d) => {
            const data = d.data() as any;
            const otherUserId = data.participants.find((p: string) => p !== user.uid);
            
            // Fetch metadata with safeGetDoc
            let otherUserDoc = null;
            let itemDoc = null;
            
            try {
              otherUserDoc = await safeGetDoc(doc(db, "users", otherUserId));
            } catch (e) { console.warn("Failed to fetch other user", e); }
            
            try {
              if (data.itemId) {
                itemDoc = await safeGetDoc(doc(db, "items", data.itemId));
              }
            } catch (e) { console.warn("Failed to fetch item", e); }
            
            return {
              id: d.id,
              ...data,
              otherUser: otherUserDoc?.exists() ? otherUserDoc.data() : null,
              item: itemDoc?.exists() ? itemDoc.data() : null,
            };
          })
        );
        setConversations(convos);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching conversations:", error);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-4xl mx-auto py-12 px-6">
        <h1 className="text-4xl font-bold text-primary mb-8">Messages</h1>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(n => <div key={n} className="h-24 bg-white animate-pulse rounded-2xl"></div>)}
          </div>
        ) : conversations.length > 0 ? (
          <div className="glass rounded-3xl border border-primary/5 shadow-xl overflow-hidden">
            <div className="divide-y divide-outline/5">
              {conversations.map((convo) => (
                <Link 
                  key={convo.id} 
                  href={`/messages/${convo.participants.find((p: string) => p !== user?.uid)}?itemId=${convo.itemId}`}
                  className="flex items-center gap-6 p-6 hover:bg-primary/5 transition-all group"
                >
                  <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xl shrink-0 group-hover:scale-110 transition-transform">
                    {convo.otherUser?.name?.[0] || "?"}
                  </div>
                  
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-bold text-primary text-lg truncate">{convo.otherUser?.name || "Unknown User"}</h3>
                      <span className="text-xs text-secondary flex items-center gap-1 shrink-0">
                        {convo.updatedAt && (convo.updatedAt as any).toDate ? new Date((convo.updatedAt as any).toDate()).toLocaleDateString() : "Just now"}
                      </span>
                    </div>
                    <p className="text-sm text-secondary line-clamp-1 mb-2 italic">
                      Re: {convo.item?.title || "Item Report"}
                    </p>
                    <p className="text-secondary truncate text-sm">
                      {convo.lastMessage || "Click to start conversation"}
                    </p>
                  </div>
                  
                  <ChevronRight className="w-5 h-5 text-secondary/30 group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-20 text-center">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="w-10 h-10 text-secondary/30" />
            </div>
            <h3 className="text-xl font-bold text-primary">No messages yet</h3>
            <p className="text-secondary mt-2">When you contact someone about an item, messages will appear here.</p>
          </div>
        )}
      </main>
    </div>
  );
}

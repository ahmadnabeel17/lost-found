"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp, setDoc, doc } from "firebase/firestore";
import { db, safeGetDoc } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Send, ArrowLeft, Package, MessageSquare } from "lucide-react";
import { UserProfile, ItemReport, Message } from "@/types";

import toast from "react-hot-toast";

function ChatPageInner() {
  const { id: otherUserId } = useParams();
  const searchParams = useSearchParams();
  const itemId = searchParams.get("itemId");
  const router = useRouter();
  const { user } = useAuth();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
  const [item, setItem] = useState<ItemReport | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const conversationId = [user?.uid, otherUserId].sort().join("_") + (itemId ? `_${itemId}` : "");

  useEffect(() => {
    if (!user || !otherUserId) return;

    // Fetch other user profile
    safeGetDoc(doc(db, "users", otherUserId as string)).then(d => {
      if (d.exists()) setOtherUser(d.data() as UserProfile);
    }).catch(e => console.warn("Error fetching user (offline?):", e));

    // Fetch item details
    if (itemId) {
      safeGetDoc(doc(db, "items", itemId)).then(d => {
        if (d.exists()) setItem({ id: d.id, ...d.data() as ItemReport });
      }).catch(e => console.warn("Error fetching item (offline?):", e));
    }

    // Subscribe to messages
    const q = query(
      collection(db, "messages"),
      where("conversationId", "==", conversationId),
      orderBy("timestamp", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() as Message }));
      setMessages(msgs);
      setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    });

    return () => unsubscribe();
  }, [user, otherUserId, conversationId, itemId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      // Add message
      await addDoc(collection(db, "messages"), {
        conversationId,
        senderId: user.uid,
        content: newMessage,
        timestamp: serverTimestamp(),
      });

      // Create or Update conversation metadata
      await setDoc(doc(db, "conversations", conversationId), {
        participants: [user.uid, otherUserId],
        itemId: itemId || null,
        lastMessage: newMessage,
        updatedAt: serverTimestamp(),
      }, { merge: true });

      setNewMessage("");
    } catch (e) {
      toast.error("Error sending message");
    }
  };

  if (!user) return null;

  return (
    <div className="h-screen bg-background flex flex-col">
      <Navbar />
      
      <div className="flex-grow flex flex-col max-w-4xl mx-auto w-full p-6 overflow-hidden">
        {/* Chat Header */}
        <div className="glass rounded-3xl p-4 border border-primary/10 shadow-sm flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button onClick={() => router.back()} className="p-2 hover:bg-primary/5 rounded-full text-secondary transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold">
              {otherUser?.name?.[0] || "?"}
            </div>
            <div>
              <h3 className="font-bold text-primary">{otherUser?.name || "Loading..."}</h3>
              <p className="text-xs text-secondary italic">Re: {item?.title || "Item"}</p>
            </div>
          </div>
          {itemId && (
            <Link href={`/browse/${itemId}`} className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-xl text-primary text-xs font-bold hover:bg-primary/10 transition-all">
              <Package className="w-4 h-4" />
              View Item
            </Link>
          )}
        </div>

        {/* Messages Container */}
        <div className="flex-grow glass rounded-3xl border border-primary/5 shadow-inner overflow-y-auto p-6 space-y-4 mb-6 scrollbar-thin scrollbar-thumb-primary/10">
          {messages.length > 0 ? (
            messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.senderId === user.uid ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] p-4 rounded-2xl text-sm shadow-sm ${
                  msg.senderId === user.uid 
                    ? "bg-primary text-white rounded-tr-none" 
                    : "bg-white text-secondary rounded-tl-none border border-outline/5"
                }`}>
                  <p>{msg.content}</p>
                  <p className={`text-[10px] mt-1 text-right opacity-50`}>
                    {msg.timestamp && (msg.timestamp as any).toDate ? (msg.timestamp as any).toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Sending..."}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-secondary/30">
              <MessageSquare className="w-12 h-12 mb-2" />
              <p className="text-sm">Start your conversation about this item.</p>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSendMessage} className="flex gap-4">
          <input
            type="text"
            placeholder="Type your message..."
            className="flex-grow px-6 py-4 bg-white border border-outline/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <Button type="submit" className="w-16 rounded-2xl flex items-center justify-center p-0 shrink-0">
            <Send className="w-6 h-6" />
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-secondary">Loading chat...</div>}>
      <ChatPageInner />
    </Suspense>
  );
}

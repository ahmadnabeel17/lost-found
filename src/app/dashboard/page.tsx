"use client";

import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot, orderBy, doc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Package, MessageSquare, Trash2, Edit, ExternalLink, Shield, PlusCircle, CheckCircle } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

import { findMatches } from "@/lib/ai-match";

function SuggestedMatches({ lostItem }: { lostItem: any }) {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    findMatches(lostItem).then(res => {
      setMatches(res);
      setLoading(false);
    }).catch(e => {
      console.error("Error finding matches:", e);
      setLoading(false);
    });
  }, [lostItem]);

  if (loading || matches.length === 0) return null;

  return (
    <div className="bg-white border border-primary/10 rounded-2xl p-6 shadow-md">
      <p className="text-xs font-bold text-secondary mb-3 uppercase tracking-wider">For: {lostItem.title}</p>
      <div className="space-y-4">
        {matches.map(match => (
          <Link key={match.id} href={`/browse/${match.id}`} className="flex items-center gap-3 p-2 hover:bg-primary/5 rounded-xl transition-all border border-transparent hover:border-primary/10">
            <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden shrink-0">
              {match.imageUrl ? <img src={match.imageUrl} className="w-full h-full object-cover" /> : <Package className="w-5 h-5 m-2.5 text-secondary/30" />}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-primary truncate">{match.title}</p>
              <p className="text-[10px] text-secondary">{match.location}</p>
            </div>
            <div className="ml-auto w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {

  const { user, profile, loading: authLoading } = useAuth();
  const [myItems, setMyItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    let q = query(
      collection(db, "items"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    // If admin, show all items
    if (profile?.role === "admin") {
      q = query(collection(db, "items"), orderBy("createdAt", "desc"));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const itemsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data() as any,
      }));
      setMyItems(itemsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, profile]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this report?")) return;
    try {
      await deleteDoc(doc(db, "items", id));
      toast.success("Report deleted successfully");
    } catch (error) {
      toast.error("Error deleting report");
    }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <div className="min-h-screen flex items-center justify-center">Please log in to view your dashboard.</div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto py-12 px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold text-primary mb-2">
              Welcome, {profile?.name || "User"}
              {profile?.role === "admin" && <span className="ml-3 px-3 py-1 bg-red-100 text-red-600 text-xs font-bold rounded-full vertical-middle">ADMIN</span>}
            </h1>
            <p className="text-secondary">Manage your reported items and view messages.</p>
          </div>
          <Link href="/report">
            <Button className="gap-2 px-8">
              <PlusCircle className="w-5 h-5" />
              Report New Item
            </Button>
          </Link>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-12">
          <div className="glass p-8 rounded-3xl border border-primary/5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                <Package className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-secondary uppercase tracking-widest">Reports</span>
            </div>
            <h3 className="text-3xl font-bold text-primary">{myItems.length}</h3>
            <p className="text-sm text-secondary mt-1">Total items posted</p>
          </div>
          
          <div className="glass p-8 rounded-3xl border border-primary/5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-green-100 rounded-2xl text-green-600">
                <CheckCircle className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-secondary uppercase tracking-widest">Recovered</span>
            </div>
            <h3 className="text-3xl font-bold text-primary">{myItems.filter(i => i.returned).length}</h3>
            <p className="text-sm text-secondary mt-1">Items successfully returned</p>
          </div>

          <div className="glass p-8 rounded-3xl border border-primary/5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-red-100 rounded-2xl text-red-600">
                <MessageSquare className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-secondary uppercase tracking-widest">Activity</span>
            </div>
            <h3 className="text-3xl font-bold text-primary">Active</h3>
            <p className="text-sm text-secondary mt-1">Check your messages</p>
          </div>
        </div>

        {/* AI Matches Section */}
        {myItems.some(i => i.type === "lost" && !i.returned) && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <Shield className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold text-primary">AI Suggested Matches</h2>
              <span className="px-2 py-0.5 bg-primary text-white text-[10px] font-bold rounded">BETA</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myItems
                .filter(item => item.type === "lost" && !item.returned)
                .map(lostItem => (
                  <SuggestedMatches key={lostItem.id} lostItem={lostItem} />
                ))}
            </div>
          </div>
        )}

        {/* Items Table/List */}

        <div className="glass rounded-3xl border border-primary/5 shadow-xl overflow-hidden">
          <div className="p-8 border-b border-outline/5 bg-primary/5">
            <h2 className="text-xl font-bold text-primary">
              {profile?.role === "admin" ? "All Campus Reports" : "My Reported Items"}
            </h2>
          </div>
          
          {loading ? (
            <div className="p-12 text-center text-secondary">Loading items...</div>
          ) : myItems.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs font-bold text-secondary uppercase tracking-widest bg-gray-50/50">
                    <th className="px-8 py-4">Item</th>
                    <th className="px-8 py-4">Category</th>
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4">Date Reported</th>
                    <th className="px-8 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline/5">
                  {myItems.map((item) => (
                    <tr key={item.id} className="hover:bg-primary/5 transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                            {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-cover" /> : <Package className="w-6 h-6 m-3 text-secondary/30" />}
                          </div>
                          <div>
                            <p className="font-bold text-primary line-clamp-1">{item.title}</p>
                            <p className="text-xs text-secondary flex items-center gap-1">
                              <span className={item.type === "lost" ? "text-orange-500" : "text-green-500"}>{(item.type ?? "unknown").toUpperCase()}</span>
                              • {item.location}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm text-secondary">{item.category}</td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          item.returned ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}>
                          {item.returned ? "Returned" : "Active"}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-sm text-secondary">
                        {item.createdAt && (item.createdAt as any).toDate ? new Date((item.createdAt as any).toDate()).toLocaleDateString() : "Just now"}
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link href={`/browse/${item.id}`}>
                            <button className="p-2 text-primary hover:bg-white rounded-lg shadow-sm transition-all" title="View Detail">
                              <ExternalLink className="w-4 h-4" />
                            </button>
                          </Link>
                          <button 
                            onClick={() => handleDelete(item.id)}
                            className="p-2 text-red-500 hover:bg-white rounded-lg shadow-sm transition-all" 
                            title="Delete Report"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-20 text-center">
              <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="w-10 h-10 text-secondary/30" />
              </div>
              <h3 className="text-xl font-bold text-primary">No reports yet</h3>
              <p className="text-secondary mt-2">Any items you report will appear here.</p>
              <Link href="/report">
                <Button variant="outline" className="mt-8">Report your first item</Button>
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

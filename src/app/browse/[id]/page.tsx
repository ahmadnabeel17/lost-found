"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import { db, auth, safeGetDoc } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { MapPin, Calendar, Tag, Package, User, MessageSquare, Phone, Mail, QrCode, CheckCircle, ArrowLeft } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";

export default function ItemDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, profile } = useAuth();
  const [item, setItem] = useState<any>(null);
  const [poster, setPoster] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      if (!id) return;
      try {
        const itemDoc = await safeGetDoc(doc(db, "items", id as string));
        if (itemDoc.exists()) {
          const itemData = itemDoc.data() as any;
          if (itemData) {
            setItem({ id: itemDoc.id, ...itemData });
            
            // Fetch poster profile
            try {
              const posterDoc = await safeGetDoc(doc(db, "users", itemData.userId));
              if (posterDoc.exists()) {
                setPoster(posterDoc.data());
              }
            } catch (e) {
              console.warn("Poster profile fetch failed (offline?)", e);
            }
          }
        } else {
          toast.error("Item not found");
          router.push("/browse");
        }
      } catch (error: any) {
        console.error("Error fetching details:", error);
        if (error.code === "unavailable" || error.message?.includes("offline")) {
          toast.error("You are offline. Showing cached data if available.");
        } else {
          toast.error("Error fetching details");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id, router]);

  const handleMarkAsReturned = async () => {
    if (!user || (user.uid !== item.userId && profile?.role !== "admin")) return;
    
    try {
      await updateDoc(doc(db, "items", id as string), {
        status: "returned",
        returned: true
      });
      setItem({ ...item, status: "returned", returned: true });
      toast.success("Item marked as returned!");
    } catch (error) {
      toast.error("Error updating status");
    }
  };

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  if (!item) return null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />
      
      <main className="max-w-6xl mx-auto py-12 px-6">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-secondary hover:text-primary transition-colors mb-8">
          <ArrowLeft className="w-5 h-5" />
          Back to Browse
        </button>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left: Image & QR */}
          <div className="space-y-8">
            <div className="glass rounded-3xl overflow-hidden border border-outline/10 shadow-2xl relative aspect-square">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-secondary/20 bg-gray-50">
                  <Package className="w-32 h-32" />
                </div>
              )}
              <div className="absolute top-6 right-6">
                <span className={`px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wider shadow-lg ${
                  item.type === "lost" ? "bg-orange-100 text-orange-600" : "bg-green-100 text-green-600"
                }`}>
                  {item.type}
                </span>
              </div>
            </div>

            <div className="bg-primary/5 rounded-3xl p-8 border border-primary/10 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-primary mb-2">Item QR Code</h3>
                <p className="text-sm text-secondary">Scan to view item details instantly.</p>
              </div>
              <button 
                onClick={() => setShowQR(!showQR)}
                className="p-4 bg-white rounded-2xl border border-primary/10 shadow-sm hover:shadow-md transition-all text-primary"
              >
                <QrCode className="w-8 h-8" />
              </button>
            </div>

            {showQR && (
              <div className="glass rounded-3xl p-8 border border-primary/10 flex flex-col items-center text-center animate-in fade-in zoom-in duration-300">
                <div className="p-6 bg-white rounded-3xl shadow-inner mb-6">
                  <QRCodeSVG value={window.location.href} size={200} />
                </div>
                <p className="text-sm text-secondary font-medium">Attach this QR to your belongings for easy identification.</p>
              </div>
            )}
          </div>

          {/* Right: Details & Contact */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-primary/60 font-bold uppercase tracking-widest text-xs">
                <Tag className="w-4 h-4" />
                {item.category}
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-primary leading-tight">{item.title}</h1>
              
              <div className="flex flex-wrap gap-6 pt-4">
                <div className="flex items-center gap-2 text-secondary">
                  <MapPin className="w-5 h-5 text-primary" />
                  <span className="font-medium">{item.location}</span>
                </div>
                <div className="flex items-center gap-2 text-secondary">
                  <Calendar className="w-5 h-5 text-primary" />
                  <span className="font-medium">{item.date ? new Date(item.date).toLocaleDateString() : "N/A"}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-primary">Description</h3>
              <p className="text-secondary leading-relaxed text-lg bg-white p-6 rounded-2xl border border-outline/5 shadow-sm">
                {item.description}
              </p>
            </div>

            <div className="glass rounded-3xl p-8 border border-primary/5 shadow-xl space-y-6">
              <div className="flex items-center gap-4 pb-6 border-b border-outline/10">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xl">
                  {poster?.name?.[0] || "?"}
                </div>
                <div>
                  <p className="text-sm text-secondary">Posted by</p>
                  <h4 className="font-bold text-primary text-lg">{poster?.name || "Unknown User"}</h4>
                </div>
              </div>

              {item.status === "returned" ? (
                <div className="bg-green-100 text-green-700 p-6 rounded-2xl flex items-center gap-4">
                  <CheckCircle className="w-8 h-8" />
                  <div>
                    <p className="font-bold">Item Returned</p>
                    <p className="text-sm">This item has been successfully recovered.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="font-bold text-primary">Contact Poster</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Button 
                      className="gap-2 h-14" 
                      onClick={() => user ? router.push(`/messages/${item.userId}?itemId=${item.id}`) : toast.error("Please login to message")}
                    >
                      <MessageSquare className="w-5 h-5" />
                      Send Message
                    </Button>
                    
                    {item.contactPreference === "phone" && poster?.phone && (
                      <Button variant="outline" className="gap-2 h-14" onClick={() => window.location.href = `tel:${poster.phone}`}>
                        <Phone className="w-5 h-5" />
                        Call Now
                      </Button>
                    )}
                    
                    {item.contactPreference === "email" && poster?.email && (
                      <Button variant="outline" className="gap-2 h-14" onClick={() => window.location.href = `mailto:${poster.email}`}>
                        <Mail className="w-5 h-5" />
                        Send Email
                      </Button>
                    )}
                  </div>

                  {(user?.uid === item.userId || profile?.role === "admin") && (
                    <Button 
                      variant="secondary" 
                      className="w-full mt-4 h-14" 
                      onClick={handleMarkAsReturned}
                    >
                      Mark as Returned
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

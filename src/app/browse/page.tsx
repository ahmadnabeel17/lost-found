"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Navbar from "@/components/Navbar";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Search, Filter, MapPin, Calendar, Tag, Package, ChevronRight } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = ["All", "Electronics", "ID cards", "Books", "Accessories", "Others"];

export default function BrowseItemsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedType, setSelectedType] = useState<"all" | "lost" | "found">("all");

  useEffect(() => {
    const q = query(collection(db, "items"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const itemsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data() as any,
      }));
      setItems(itemsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredItems = items.filter((item) => {
    const title = (item.title ?? "").toLowerCase();
    const description = (item.description ?? "").toLowerCase();
    const matchesSearch = title.includes(searchTerm.toLowerCase()) ||
                         description.includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesType = selectedType === "all" || item.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto py-12 px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div className="space-y-4 max-w-xl">
            <h1 className="text-4xl font-bold text-primary">Browse Gallery</h1>
            <p className="text-secondary">Search through lost and found items across the GIET campus.</p>
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary group-focus-within:text-primary transition-colors w-5 h-5" />
              <input
                type="text"
                placeholder="Search items by name or description..."
                className="w-full pl-12 pr-4 py-4 bg-white border border-outline/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <div className="flex p-1 bg-white border border-outline/10 rounded-xl shadow-sm">
              {["all", "lost", "found"].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type as any)}
                  className={`px-6 py-2 rounded-lg text-sm font-bold capitalize transition-all ${
                    selectedType === type ? "bg-primary text-white" : "text-secondary hover:bg-primary/5"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-3 mb-12 overflow-x-auto pb-4 no-scrollbar">
          <Filter className="w-5 h-5 text-secondary shrink-0 mr-2" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all border ${
                selectedCategory === cat
                  ? "bg-primary text-white border-primary shadow-md"
                  : "bg-white text-secondary border-outline/10 hover:border-primary/50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="h-96 bg-white animate-pulse rounded-3xl border border-outline/10"></div>
            ))}
          </div>
        ) : filteredItems.length > 0 ? (
          <motion.div 
            layout
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.1 }
              }
            }}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
          >
            <AnimatePresence>
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    show: { opacity: 1, y: 0 }
                  }}
                  whileHover={{ y: -5 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="group bg-white rounded-3xl overflow-hidden border border-outline/10 hover:border-primary/30 hover:shadow-2xl transition-all flex flex-col h-full relative"
                >
                  <div className="absolute top-4 right-4 z-10">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      item.type === "lost" ? "bg-orange-100 text-orange-600" : "bg-green-100 text-green-600"
                    }`}>
                      {item.type}
                    </span>
                  </div>
                  
                  <div className="relative h-56 bg-gray-100 overflow-hidden">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-secondary/30">
                        <Package className="w-16 h-16" />
                      </div>
                    )}
                  </div>
                  
                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center gap-2 text-xs text-secondary/60 mb-3">
                      <Tag className="w-3 h-3" />
                      {item.category}
                    </div>
                    <h3 className="font-bold text-primary text-xl mb-3 line-clamp-1">{item.title}</h3>
                    <p className="text-secondary text-sm line-clamp-2 mb-6 flex-grow">{item.description}</p>
                    
                    <div className="space-y-3 pt-4 border-t border-outline/5">
                      <div className="flex items-center gap-2 text-sm text-secondary">
                        <MapPin className="w-4 h-4 text-primary/50" />
                        <span className="line-clamp-1">{item.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-secondary">
                        <Calendar className="w-4 h-4 text-primary/50" />
                        <span>{item.date ? new Date(item.date).toLocaleDateString() : "N/A"}</span>
                      </div>
                    </div>
                    
                    <Link href={`/browse/${item.id}`} className="mt-6 w-full py-3 bg-background group-hover:bg-primary group-hover:text-white text-primary text-center font-bold rounded-xl border border-primary/10 group-hover:border-primary transition-all flex items-center justify-center gap-2">
                      View Details
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="py-20 text-center">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-10 h-10 text-secondary/30" />
            </div>
            <h3 className="text-2xl font-bold text-primary">No items found</h3>
            <p className="text-secondary mt-2">Try adjusting your filters or search terms.</p>
            <Button variant="outline" className="mt-8" onClick={() => {setSearchTerm(""); setSelectedCategory("All"); setSelectedType("all");}}>
              Clear All Filters
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

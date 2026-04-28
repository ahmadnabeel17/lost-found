"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Camera, MapPin, Calendar, Info, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

const CATEGORIES = ["Electronics", "ID cards", "Books", "Accessories", "Others"];
const REQUEST_TIMEOUT_MS = 15000;

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => {
      reject(new Error(message));
    }, timeoutMs)),
  ]);
}

export default function ReportItemPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Please log in to report an item.");
      router.replace("/login");
    }
  }, [authLoading, user, router]);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Electronics",
    location: "",
    date: "",
    type: "lost" as "lost" | "found",
    contactPreference: "chat" as "chat" | "email" | "phone",
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to report an item.");
      return;
    }

    setLoading(true);
    try {
      let imageUrl = "";
      if (image) {
        const imageRef = ref(storage, `items/${Date.now()}_${image.name}`);
        await withTimeout(
          uploadBytes(imageRef, image),
          REQUEST_TIMEOUT_MS,
          "Image upload is taking too long. Please check your network and try again."
        );
        imageUrl = await withTimeout(
          getDownloadURL(imageRef),
          REQUEST_TIMEOUT_MS,
          "Unable to fetch uploaded image URL. Please try again."
        );
      }

      const itemData = {
        ...formData,
        imageUrl,
        userId: user.uid,
        status: "active",
        returned: false,
        createdAt: serverTimestamp(),
      };

      await withTimeout(
        addDoc(collection(db, "items"), itemData),
        REQUEST_TIMEOUT_MS,
        "Saving report is taking too long. Please try again."
      );
      toast.success("Item reported successfully!");
      router.push("/browse");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      toast.error(`Failed to report item: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-4xl mx-auto py-12 px-6">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-primary mb-4">Report an Item</h1>
          <p className="text-secondary max-w-xl mx-auto">
            Fill in the details below to help us match your item with its owner.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Form Side */}
          <div className="md:col-span-2 space-y-8">
            <div className="glass rounded-3xl p-8 border border-primary/5 shadow-xl">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Type Selection */}
                <div className="flex p-1 bg-background rounded-xl border border-outline/10">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: "lost" })}
                    className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                      formData.type === "lost" ? "bg-primary text-white shadow-md" : "text-secondary hover:bg-primary/5"
                    }`}
                  >
                    I Lost Something
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: "found" })}
                    className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                      formData.type === "found" ? "bg-primary text-white shadow-md" : "text-secondary hover:bg-primary/5"
                    }`}
                  >
                    I Found Something
                  </button>
                </div>

                <Input
                  label="Item Title"
                  placeholder="e.g. Blue Dell Laptop Bag"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-primary">Category</label>
                  <select
                    className="w-full px-4 py-2.5 bg-white border border-outline/20 rounded-md focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <Input
                    label="Location"
                    placeholder="e.g. Cafeteria, Block C"
                    required
                    icon={<MapPin className="w-4 h-4" />}
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                  <Input
                    label="Date"
                    type="date"
                    required
                    icon={<Calendar className="w-4 h-4" />}
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-primary">Description</label>
                  <textarea
                    className="w-full px-4 py-2.5 bg-white border border-outline/20 rounded-md focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none min-h-[120px]"
                    placeholder="Describe the item in detail (brand, color, special marks...)"
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-primary">Contact Preference</label>
                  <div className="flex gap-4">
                    {["chat", "email", "phone"].map((pref) => (
                      <label key={pref} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="radio"
                          name="contact"
                          checked={formData.contactPreference === pref}
                          onChange={() =>
                            setFormData({
                              ...formData,
                              contactPreference: pref as "chat" | "email" | "phone",
                            })
                          }
                          className="text-primary focus:ring-primary"
                        />
                        <span className="text-sm text-secondary capitalize group-hover:text-primary transition-colors">{pref}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <Button type="submit" className="w-full py-4 text-lg" disabled={loading}>
                  {loading ? "Posting Report..." : "Submit Report"}
                </Button>
              </form>
            </div>
          </div>

          {/* Image & Tips Side */}
          <div className="space-y-8">
            {/* Image Upload */}
            <div className="glass rounded-3xl p-8 border border-primary/5 shadow-xl">
              <h3 className="font-bold text-primary mb-6 flex items-center gap-2">
                <Camera className="w-5 h-5" />
                Upload Image
              </h3>
              <div className="relative group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="block w-full h-48 border-2 border-dashed border-outline/20 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  {preview ? (
                    <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-2xl" />
                  ) : (
                    <>
                      <Camera className="w-10 h-10 text-secondary/40 mb-2 group-hover:scale-110 transition-transform" />
                      <span className="text-sm text-secondary">Click to upload photo</span>
                    </>
                  )}
                </label>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-primary/5 rounded-3xl p-8 border border-primary/10">
              <h3 className="font-bold text-primary mb-4 flex items-center gap-2">
                <Info className="w-5 h-5" />
                Helpful Tips
              </h3>
              <ul className="space-y-3 text-sm text-secondary">
                <li className="flex gap-2">
                  <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                  Be specific about location (room number, floor).
                </li>
                <li className="flex gap-2">
                  <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                  Upload clear photos of the item from different angles.
                </li>
                <li className="flex gap-2">
                  <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                  Mention unique marks or stickers.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

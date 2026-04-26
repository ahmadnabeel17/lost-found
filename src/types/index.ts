export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: "student" | "admin";
  createdAt: unknown;
}

export interface ItemReport {
  id?: string;
  title: string;
  description: string;
  category: string;
  location: string;
  date: string;
  type: "lost" | "found";
  contactPreference: "chat" | "email" | "phone";
  imageUrl: string;
  userId: string;
  status: "active" | "returned";
  returned: boolean;
  createdAt: unknown;
}

export interface Message {
  id?: string;
  conversationId: string;
  senderId: string;
  content: string;
  timestamp: unknown;
}

export interface Conversation {
  id?: string;
  participants: string[];
  itemId: string;
  lastMessage: string;
  updatedAt: unknown;
}

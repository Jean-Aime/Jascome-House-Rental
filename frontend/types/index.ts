export type PropertyStatus = 'for-sale' | 'for-rent' | 'sold' | 'rented';
export type PropertyType =
  | 'apartment'
  | 'house'
  | 'villa'
  | 'land'
  | 'commercial'
  | 'office'
  | 'studio';
export type ListingStatus = 'published' | 'pending' | 'draft' | 'archived';

export interface PropertyImage {
  id: string;
  url: string;
  alt: string;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  status: PropertyStatus;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  landSize: number;
  parking: number;
  furnished: boolean;
  garden: boolean;
  pool: boolean;
  security: boolean;
  verified: boolean;
  featured: boolean;
  views: number;
  district: string;
  sector: string;
  address: string;
  lat: number;
  lng: number;
  images: PropertyImage[];
  amenities: string[];
  agentId: string;
  createdAt: string;
  listingStatus: ListingStatus;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  bio: string;
  agency: string;
  verified: boolean;
  rating: number;
  reviewCount: number;
  listingsCount: number;
  specialization: string[];
  joinedAt: string;
}

export interface Developer {
  id: string;
  name: string;
  logo: string;
  description: string;
  projectsCount: number;
  verified: boolean;
  website: string;
}

export interface Location {
  id: string;
  name: string;
  district: string;
  propertyCount: number;
  image: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  avatar: string;
  content: string;
  rating: number;
}

export type UserRole = 'buyer' | 'seller' | 'agent' | 'developer' | 'admin' | 'seeker';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  phone?: string;
  verified: boolean;
}

export type NotificationType =
  | 'appointment.NewRequest'
  | 'appointment.confirmed'
  | 'appointment.cancelled'
  | 'appointment.completed'
  | 'message.new'
  | 'favorite.new'
  | 'property.verified'
  | 'property.featured'
  | 'document.approved'
  | 'document.rejected'
  | 'verification.approved'
  | 'verification.rejected'
  | 'system';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  read: boolean;
  link: string | null;
  created_at: string;
}

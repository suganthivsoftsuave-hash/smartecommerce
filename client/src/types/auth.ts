export type UserRole = "admin" | "user";

export type UserDetails = {
  id?: number;
  userId?: number;
  phone?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postalCode?: string | null;
};

export type User = {
  id: number;
  name: string;
  email: string;
  profileImage?: string | null;
  profileImageUrl?: string | null;
  details?: UserDetails | null;
  role: UserRole;
  createdAt: string;
};

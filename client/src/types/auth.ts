export type User = {
  _id: string;
  name: string;
  email: string;
  profilePicture?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type AuthResponse = {
  token: string;
  user: User;
  expiresAt?: number;
};

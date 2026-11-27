import type { CardDesign } from "./lib/card-design";

export interface LoyaltyCard {
  id: string; // card id or slug
  programSlug: string;
  establishmentName: string;
  titularName: string;
  category?: string;
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  iconType?: string;
  design?: CardDesign;
  currentStamps: number;
  totalStampsRequired: number;
  rewardName: string;
  rewardDescription?: string;
  token: string;
  shortCode: string;
  status: 'active' | 'completed' | 'redeemed';
  joinedAt: string;
  updatedAt: string;
}

export interface CustomerProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  phone?: string;
  totalStampsEarned: number;
  totalRewardsUnlocked: number;
  level: string; // 'Iniciante' | 'Explorador' | 'VIP Ouro' | 'Lenda'
}

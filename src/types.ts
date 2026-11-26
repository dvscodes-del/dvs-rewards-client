export interface LoyaltyCard {
  id: string; // card id or slug
  programSlug: string;
  establishmentName: string;
  titularName: string;
  category?: string;
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  iconType?: string; // 'burger' | 'coffee' | 'pizza' | 'cutlery' | 'star' | 'gift'
  currentStamps: number;
  totalStampsRequired: number;
  rewardName: string;
  rewardDescription?: string;
  token: string; // customer unique card token (e.g. 36 char or 8-char code)
  shortCode: string; // 8-char redemption/stamping code (e.g. DVS-8492)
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

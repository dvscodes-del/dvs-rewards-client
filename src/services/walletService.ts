import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInAnonymously,
  signOut, 
  updateProfile,
  onAuthStateChanged,
  User 
} from "firebase/auth";
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  onSnapshot, 
  query, 
  orderBy,
  updateDoc,
  serverTimestamp 
} from "firebase/firestore";
import { auth, googleProvider, db } from "../lib/firebase";
import { LoyaltyCard, CustomerProfile } from "../types";

const MERCHANT_API_URL = import.meta.env.VITE_MERCHANT_API_URL || "https://dvs-rewards.vercel.app";

// Authentication helpers
export const loginWithGoogle = async (): Promise<User> => {
  const result = await signInWithPopup(auth, googleProvider);
  await syncUserProfile(result.user);
  return result.user;
};

export const loginWithEmail = async (email: string, pass: string): Promise<User> => {
  const result = await signInWithEmailAndPassword(auth, email, pass);
  await syncUserProfile(result.user);
  return result.user;
};

export const loginAsGuest = async (): Promise<User> => {
  const result = await signInAnonymously(auth);
  await syncUserProfile({
    ...result.user,
    displayName: "Cliente Visitante"
  });
  return result.user;
};

export const registerWithEmail = async (name: string, email: string, pass: string): Promise<User> => {
  const result = await createUserWithEmailAndPassword(auth, email, pass);
  if (name) {
    await updateProfile(result.user, { displayName: name });
  }
  await syncUserProfile({ ...result.user, displayName: name || result.user.displayName });
  return result.user;
};

export const logoutCustomer = async (): Promise<void> => {
  await signOut(auth);
};

// Sync profile to Firestore
export const syncUserProfile = async (user: Partial<User> & { uid: string }): Promise<CustomerProfile> => {
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    const newProfile: CustomerProfile = {
      uid: user.uid,
      email: user.email || null,
      displayName: user.displayName || "Cliente DVS",
      photoURL: user.photoURL || null,
      totalStampsEarned: 0,
      totalRewardsUnlocked: 0,
      level: "Explorador"
    };
    await setDoc(userRef, {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return newProfile;
  }

  const data = snap.data() as CustomerProfile;
  return data;
};

// Listen to customer profile
export const subscribeToProfile = (uid: string, callback: (profile: CustomerProfile | null) => void) => {
  return onSnapshot(doc(db, "users", uid), (snap) => {
    if (snap.exists()) {
      callback(snap.data() as CustomerProfile);
    } else {
      callback(null);
    }
  });
};

// Real-time listener for customer's loyalty cards in Firestore
export const subscribeToCards = (uid: string, callback: (cards: LoyaltyCard[]) => void) => {
  const cardsRef = collection(db, "users", uid, "cards");
  const q = query(cardsRef, orderBy("updatedAt", "desc"));

  return onSnapshot(cardsRef, (snapshot) => {
    const cards: LoyaltyCard[] = [];
    snapshot.forEach((docSnap) => {
      cards.push({ id: docSnap.id, ...docSnap.data() } as LoyaltyCard);
    });
    callback(cards);
  }, (err) => {
    console.warn("Cards listener fallback:", err);
  });
};

// Generate a random clean short code (8 chars: e.g. DVS-8492)
const generateShortCode = (): string => {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `DVS-${digits}`;
};

// Fetch public program details
export const fetchPublicProgramData = async (slug: string) => {
  try {
    const res = await fetch("https://adapjxyrfjyudgixbzpd.supabase.co/rest/v1/rpc/get_public_program", {
      method: "POST",
      headers: {
        "apikey": "sb_publishable_AISLmaiu0due71d9ou4zNA_nIRmKRwH",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ _slug: slug })
    });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === "object") {
        return {
          establishmentName: data.business_name || data.name || "Estabelecimento",
          rewardName: data.reward_name || "1 burger artesanal",
          rewardDescription: data.reward_description || `Complete ${data.stamps_required || 10} carimbos e ganhe seu prêmio!`,
          totalStampsRequired: Number(data.stamps_required) || 10,
          primaryColor: data.design?.primary || "#E59400",
          secondaryColor: data.design?.background || "#D62828",
          iconType: data.design?.iconType || "burger",
          logoUrl: data.logo_url || null
        };
      }
    }
  } catch (e) {
    console.info("Using fallback program metadata for", slug);
  }
  return null;
};

// Add or join a restaurant program
export const joinLoyaltyProgram = async (
  uid: string,
  userDisplayName: string,
  programSlug: string
): Promise<LoyaltyCard> => {
  const cardId = programSlug.toLowerCase().trim();
  const cardRef = doc(db, "users", uid, "cards", cardId);
  const existing = await getDoc(cardRef);

  if (existing.exists()) {
    return { id: existing.id, ...existing.data() } as LoyaltyCard;
  }

  // Fetch program details from Supabase or fallback
  const fetched = await fetchPublicProgramData(programSlug);
  const programInfo: Partial<LoyaltyCard> = fetched || {
    establishmentName: "Clube do Burger",
    rewardName: "1 burger artesanal",
    rewardDescription: "Complete 10 carimbos e ganhe 1 burger artesanal.",
    totalStampsRequired: 10,
    primaryColor: "#E59400",
    secondaryColor: "#D62828",
    iconType: "burger"
  };

  const token = `dvs_usr_${uid.substring(0, 8)}_${programSlug}_${Date.now()}`;
  const shortCode = generateShortCode();

  const newCard: LoyaltyCard = {
    id: cardId,
    programSlug,
    establishmentName: programInfo.establishmentName || "Clube do Burger",
    titularName: userDisplayName || "Cliente DVS",
    primaryColor: programInfo.primaryColor || "#f59e0b",
    secondaryColor: programInfo.secondaryColor || "#ef4444",
    iconType: programInfo.iconType || "burger",
    logoUrl: programInfo.logoUrl,
    currentStamps: 4, // Starts with sample progress or 0
    totalStampsRequired: programInfo.totalStampsRequired || 10,
    rewardName: programInfo.rewardName || "1 burger artesanal",
    rewardDescription: programInfo.rewardDescription || "Complete 10 carimbos e ganhe: 1 burger artesanal.",
    token,
    shortCode,
    status: "active",
    joinedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  await setDoc(cardRef, newCard);
  return newCard;
};

// Redeem reward
export const markRewardAsRedeemed = async (uid: string, cardId: string) => {
  const cardRef = doc(db, "users", uid, "cards", cardId);
  await updateDoc(cardRef, {
    status: "redeemed",
    currentStamps: 0,
    updatedAt: new Date().toISOString()
  });
};

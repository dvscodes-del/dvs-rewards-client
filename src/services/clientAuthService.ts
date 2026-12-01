import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { LoyaltyCard } from "../types";

export interface ClientAccount {
  id: string;
  name: string;
  normalizedName: string;
  phone: string;
  passwordHash: string;
  cards?: LoyaltyCard[];
  createdAt: string;
  updatedAt: string;
}

const ACCOUNTS_KEY = "dvs_client_accounts_v2";
const SESSION_KEY = "dvs_client_active_session_v2";

export function normalizeClientName(name: string): string {
  return name
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function cleanPhoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

function docIdFromName(normalizedName: string): string {
  return normalizedName.replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "cliente";
}

async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(`dvs_v2:${password}`);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback determinístico caso crypto.subtle não esteja disponível em contexto HTTP
  let h1 = 0x811c9dc5;
  let h2 = 0xdeadbeef;
  const s = `dvs_v2:${password}`;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 16777619);
    h2 = Math.imul(h2 ^ ch, 2246822519);
  }
  return `${Math.abs(h1).toString(16)}_${Math.abs(h2).toString(16)}`;
}

function loadLocalAccounts(): ClientAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClientAccount[]) : [];
  } catch {
    return [];
  }
}

function upsertLocalAccount(account: ClientAccount): void {
  const list = loadLocalAccounts().filter((a) => a.normalizedName !== account.normalizedName);
  list.push(account);
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
}

async function fetchCloudAccount(normalizedName: string): Promise<ClientAccount | null> {
  try {
    const ref = doc(db, "client_accounts", docIdFromName(normalizedName));
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as ClientAccount;
    }
  } catch (err) {
    console.warn("Cloud account fetch fallback to local:", err);
  }
  return null;
}

async function saveCloudAccount(account: ClientAccount): Promise<void> {
  try {
    const ref = doc(db, "client_accounts", docIdFromName(account.normalizedName));
    await setDoc(ref, account, { merge: true });
  } catch (err) {
    console.warn("Cloud account save fallback to local:", err);
  }
}

export function getCurrentClient(): ClientAccount | null {
  try {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    return loadLocalAccounts().find((a) => a.id === id) ?? null;
  } catch {
    return null;
  }
}

export async function registerClient(
  name: string,
  phone: string,
  password: string,
): Promise<ClientAccount> {
  const cleanName = name.trim();
  const digits = cleanPhoneDigits(phone);

  if (cleanName.length < 2) {
    throw new Error("Informe seu nome (mínimo 2 letras).");
  }
  if (digits.length < 10 || digits.length > 13) {
    throw new Error("Informe um WhatsApp/telefone válido com DDD (usado para recuperar sua senha).");
  }
  if (password.length < 4) {
    throw new Error("A senha precisa ter pelo menos 4 caracteres.");
  }

  const normalized = normalizeClientName(cleanName);
  const localExisting = loadLocalAccounts().find((a) => a.normalizedName === normalized);
  const cloudExisting = await fetchCloudAccount(normalized);

  if (localExisting || cloudExisting) {
    throw new Error("Já existe uma conta com esse nome. Clique em 'Entrar' ou use 'Esqueci minha senha'.");
  }

  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();

  const newAccount: ClientAccount = {
    id: `cli_${docIdFromName(normalized)}_${Date.now()}`,
    name: cleanName,
    normalizedName: normalized,
    phone: digits,
    passwordHash,
    cards: [],
    createdAt: now,
    updatedAt: now,
  };

  upsertLocalAccount(newAccount);
  await saveCloudAccount(newAccount);
  localStorage.setItem(SESSION_KEY, newAccount.id);
  return newAccount;
}

export async function loginClient(name: string, password: string): Promise<ClientAccount> {
  const cleanName = name.trim();
  if (!cleanName || !password) {
    throw new Error("Informe seu nome e sua senha.");
  }

  const normalized = normalizeClientName(cleanName);
  const cloudAccount = await fetchCloudAccount(normalized);
  const localAccount = loadLocalAccounts().find((a) => a.normalizedName === normalized) ?? null;
  const account = cloudAccount || localAccount;

  if (!account) {
    throw new Error("Conta não encontrada. Clique em 'Criar conta' para fazer seu cadastro.");
  }

  const inputHash = await hashPassword(password);
  if (account.passwordHash !== inputHash) {
    throw new Error("Senha incorreta. Se esqueceu, clique em 'Esqueci minha senha'.");
  }

  upsertLocalAccount(account);
  localStorage.setItem(SESSION_KEY, account.id);
  return account;
}

export async function resetClientPassword(
  name: string,
  phone: string,
  newPassword: string,
): Promise<ClientAccount> {
  const cleanName = name.trim();
  const digits = cleanPhoneDigits(phone);

  if (cleanName.length < 2) {
    throw new Error("Informe o nome cadastrado na sua conta.");
  }
  if (digits.length < 10) {
    throw new Error("Informe o WhatsApp/telefone com DDD cadastrado na conta.");
  }
  if (newPassword.length < 4) {
    throw new Error("A nova senha precisa ter pelo menos 4 caracteres.");
  }

  const normalized = normalizeClientName(cleanName);
  const cloudAccount = await fetchCloudAccount(normalized);
  const localAccount = loadLocalAccounts().find((a) => a.normalizedName === normalized) ?? null;
  const account = cloudAccount || localAccount;

  if (!account) {
    throw new Error("Nenhuma conta encontrada com esse nome.");
  }

  if (cleanPhoneDigits(account.phone) !== digits) {
    throw new Error("O WhatsApp/telefone informado não confere com o cadastrado nesta conta.");
  }

  const newHash = await hashPassword(newPassword);
  const updated: ClientAccount = {
    ...account,
    passwordHash: newHash,
    updatedAt: new Date().toISOString(),
  };

  upsertLocalAccount(updated);
  try {
    const ref = doc(db, "client_accounts", docIdFromName(normalized));
    await updateDoc(ref, {
      passwordHash: newHash,
      updatedAt: updated.updatedAt,
    });
  } catch {
    await saveCloudAccount(updated);
  }

  localStorage.setItem(SESSION_KEY, updated.id);
  return updated;
}

export async function syncClientCardsToAccount(
  client: ClientAccount,
  cards: LoyaltyCard[],
): Promise<void> {
  const updated: ClientAccount = {
    ...client,
    cards,
    updatedAt: new Date().toISOString(),
  };
  upsertLocalAccount(updated);
  await saveCloudAccount(updated);
}

export function logoutClient(): void {
  localStorage.removeItem(SESSION_KEY);
}

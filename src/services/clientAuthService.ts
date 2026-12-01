export interface ClientAccount {
  id: string;
  name: string;
  normalizedName: string;
  password: string;
  createdAt: string;
}

const ACCOUNTS_KEY = "dvs_client_accounts_v1";
const SESSION_KEY = "dvs_client_active_session_v1";

export function normalizeClientName(name: string): string {
  return name
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function loadAccounts(): ClientAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClientAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: ClientAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getCurrentClient(): ClientAccount | null {
  try {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    return loadAccounts().find((a) => a.id === id) ?? null;
  } catch {
    return null;
  }
}

export function registerClient(name: string, password: string): ClientAccount {
  const cleanName = name.trim();
  if (cleanName.length < 2) {
    throw new Error("Informe seu nome (mínimo 2 letras).");
  }
  if (password.length < 4) {
    throw new Error("A senha precisa ter pelo menos 4 caracteres.");
  }

  const normalized = normalizeClientName(cleanName);
  const accounts = loadAccounts();
  if (accounts.some((a) => a.normalizedName === normalized)) {
    throw new Error("Já existe uma conta com esse nome. Clique em 'Entrar' para acessar.");
  }

  const newAccount: ClientAccount = {
    id: `cli_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    normalizedName: normalized,
    password,
    createdAt: new Date().toISOString(),
  };

  accounts.push(newAccount);
  saveAccounts(accounts);
  localStorage.setItem(SESSION_KEY, newAccount.id);
  return newAccount;
}

export function loginClient(name: string, password: string): ClientAccount {
  const cleanName = name.trim();
  if (!cleanName || !password) {
    throw new Error("Informe seu nome e sua senha.");
  }

  const normalized = normalizeClientName(cleanName);
  const accounts = loadAccounts();
  const found = accounts.find((a) => a.normalizedName === normalized);

  if (!found) {
    throw new Error("Conta não encontrada. Clique em 'Criar conta' para fazer seu cadastro.");
  }
  if (found.password !== password) {
    throw new Error("Senha incorreta. Tente novamente.");
  }

  localStorage.setItem(SESSION_KEY, found.id);
  return found;
}

export function logoutClient(): void {
  localStorage.removeItem(SESSION_KEY);
}

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || "https://adapjxyrfjyudgixbzpd.supabase.co";
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_AISLmaiu0due71d9ou4zNA_nIRmKRwH";

export interface RealPublicProgram {
  id: string;
  slug: string;
  name: string;
  business_name: string;
  logo_url: string | null;
  stamps_required: number;
  reward_name: string;
  reward_description: string;
  rules: string;
  design?: {
    primary?: string;
    background?: string;
    text?: string;
    icon?: string;
    logoUrl?: string | null;
  };
}

export interface RealCardData {
  token: string;
  stamps: number;
  rewards_earned: number;
  last_stamp_at: string | null;
  created_at: string;
  customer_first_name: string;
  pending_code: string | null;
  business_name: string;
  logo_url: string | null;
  program: {
    slug: string;
    name: string;
    stamps_required: number;
    reward_name: string;
    reward_description: string;
    rules: string;
    design?: {
      primary?: string;
      background?: string;
      text?: string;
      icon?: string;
      logoUrl?: string | null;
    };
  };
}

async function callRpc<T>(fnName: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let parsed: unknown = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }

  if (!res.ok) {
    const errObj = parsed as { message?: string; hint?: string } | null;
    throw new Error(errObj?.message || `Erro ao chamar ${fnName} (${res.status})`);
  }

  return parsed as T;
}

/**
 * Gera uma chave numérica determinística (11 dígitos) a partir do identificador do cliente
 * para compatibilidade com a RPC enroll_customer(_slug, _name, _phone) sem pedir telefone/email.
 */
export function clientIdentifierToPhoneKey(normalizedName: string, password: string): string {
  const input = `${normalizedName.trim().toLowerCase()}:${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0xdeadbeef;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 16777619);
    h2 = Math.imul(h2 ^ ch, 2246822519);
  }
  const combined = `${Math.abs(h1).toString().padStart(6, "0")}${Math.abs(h2).toString().padStart(6, "0")}`.slice(0, 11);
  return `00${combined}`;
}

export async function fetchRealPublicProgram(slug: string): Promise<RealPublicProgram | null> {
  try {
    const data = await callRpc<RealPublicProgram | null>("get_public_program", {
      _slug: slug.trim().toLowerCase(),
    });
    if (!data || typeof data !== "object" || !data.slug) return null;
    return data;
  } catch (err) {
    console.warn("fetchRealPublicProgram failed:", err);
    return null;
  }
}

export async function enrollCustomerReal(
  slug: string,
  name: string,
  phoneKey: string,
): Promise<string> {
  const token = await callRpc<string>("enroll_customer", {
    _slug: slug.trim().toLowerCase(),
    _name: name.trim(),
    _phone: phoneKey,
  });
  if (!token || typeof token !== "string") {
    throw new Error("Não foi possível gerar o cartão no servidor.");
  }
  return token;
}

export async function fetchRealCardByToken(token: string): Promise<RealCardData | null> {
  try {
    const data = await callRpc<RealCardData | null>("get_card_by_token", {
      _token: token.trim(),
    });
    if (!data || typeof data !== "object" || !data.token) return null;
    return data;
  } catch (err) {
    console.warn("fetchRealCardByToken failed:", err);
    return null;
  }
}

export async function requestRealRedemption(token: string): Promise<string> {
  const code = await callRpc<string>("request_redemption", {
    _token: token.trim(),
  });
  if (!code || typeof code !== "string") {
    throw new Error("Não foi possível gerar o código de resgate.");
  }
  return code;
}

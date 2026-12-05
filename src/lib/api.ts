"use client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const TOKEN_KEY = "ikhan.token";

export function getToken() {
  return typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

export class AuthError extends Error {}

/** 관리 API 호출. 401/403 이면 토큰을 지우고 AuthError. */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (res.status === 401 || res.status === 403) {
    setToken(null);
    throw new AuthError("unauthorized");
  }
  if (!res.ok) {
    throw new Error(`${res.status} ${await res.text()}`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export async function login(email: string, password: string) {
  const res = await api<{ token: string; email: string; name: string; role: string }>("/admin/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(res.token);
  return res;
}

/** 프론트 사이트 캐시 갱신 요청 (설정된 경우에만). */
export async function revalidateFront(tags: string[]) {
  const url = process.env.NEXT_PUBLIC_FRONT_REVALIDATE_URL;
  const secret = process.env.NEXT_PUBLIC_FRONT_REVALIDATE_SECRET;
  if (!url || !secret) return;
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-revalidate-secret": secret },
    body: JSON.stringify({ tags }),
  }).catch(() => undefined);
}

// ---------- 타입 (ikhan-api 의 Admin DTO) ----------

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
}

export interface Material {
  id: number | null;
  code: string;
  nameKo: string;
  nameEn: string | null;
  descriptionKo: string | null;
  descriptionEn: string | null;
  coverImageUrl: string | null;
  sortOrder: number;
}

export type FabricStatus = "ON_SALE" | "SOLD_OUT" | "HIDDEN";

export interface Fabric {
  id: number | null;
  sku: string;
  materialId: number | null;
  nameKo: string;
  nameEn: string | null;
  descriptionKo: string | null;
  descriptionEn: string | null;
  composition: string | null;
  widthCm: number | null;
  weightGsm: number | null;
  grade: "A" | "B";
  defectNoteKo: string | null;
  defectNoteEn: string | null;
  colors: string | null;
  moq: string | null;
  priceNote: string | null;
  status: FabricStatus;
  showDomestic: boolean;
  showExport: boolean;
  rollsInStock: number;
}

export interface Lot {
  id: number | null;
  inboundId: number | null;
  color: string | null;
  rollCount: number;
  lengthYd: number | null;
  weightKg: number | null;
  warehouseZone: string | null;
  status: "IN_STOCK" | "RESERVED" | "SHIPPED";
}

export interface Inbound {
  id: number | null;
  arrivedOn: string;
  titleKo: string;
  titleEn: string | null;
  noteKo: string | null;
  noteEn: string | null;
  published: boolean;
}

export interface Media {
  id: number | null;
  url: string;
  kind: "IMAGE" | "VIDEO";
  altKo: string | null;
  altEn: string | null;
  ownerType: "FABRIC" | "INBOUND" | "PAGE";
  ownerKey: string;
  sortOrder: number;
}

export type InquiryStatus = "NEW" | "CONTACTED" | "QUOTED" | "CLOSED";

export interface Inquiry {
  id: number;
  site: "DOMESTIC" | "EXPORT";
  type: "CONSULT" | "QUOTE" | "SAMPLE";
  name: string;
  company: string | null;
  country: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  message: string | null;
  fabricSkus: string | null;
  quantity: string | null;
  shippingAddress: string | null;
  status: InquiryStatus;
  memo: string | null;
  createdAt: string;
}

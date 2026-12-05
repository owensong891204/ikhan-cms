"use client";

import { useState } from "react";
import { api, type Inquiry, type InquiryStatus, type Page } from "@/lib/api";
import { inputCls, PageTitle } from "@/components/ui";
import { useAdminData } from "@/components/useAdminData";

const STATUS: Record<InquiryStatus, string> = { NEW: "신규", CONTACTED: "연락함", QUOTED: "견적 보냄", CLOSED: "종료" };
const TYPE: Record<Inquiry["type"], string> = { CONSULT: "상담", QUOTE: "견적", SAMPLE: "샘플" };

export default function InquiriesPage() {
  const [filter, setFilter] = useState<InquiryStatus | "">("");
  const { data, setData } = useAdminData<Page<Inquiry>>(`/admin/inquiries?size=100${filter ? `&status=${filter}` : ""}`);

  async function patch(id: number, body: Partial<Pick<Inquiry, "status" | "memo">>) {
    const updated = await api<Inquiry>(`/admin/inquiries/${id}`, { method: "PATCH", body: JSON.stringify(body) });
    if (data) setData({ ...data, items: data.items.map((i) => (i.id === id ? updated : i)) });
  }

  return (
    <>
      <PageTitle
        action={
          <select value={filter} onChange={(e) => setFilter(e.target.value as InquiryStatus | "")} className="rounded-md border border-neutral-300 px-3 py-2 text-sm">
            <option value="">전체</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        }
      >
        문의함 ({data?.total ?? 0})
      </PageTitle>
      <ul className="grid gap-3">
        {data?.items.map((i) => (
          <li key={i.id} className="grid gap-3 rounded-lg border border-neutral-200 bg-white p-4 text-sm sm:grid-cols-[1fr_220px]">
            <div>
              <p className="text-xs text-neutral-500">
                {new Date(i.createdAt).toLocaleString("ko-KR")} · {i.site === "EXPORT" ? "해외" : "국내"} · {TYPE[i.type]}
              </p>
              <p className="font-semibold">
                {i.name} {i.company && <span className="font-normal text-neutral-500">({i.company}{i.country ? `, ${i.country}` : ""})</span>}
              </p>
              <p className="text-neutral-600">{[i.phone, i.whatsapp && `WhatsApp ${i.whatsapp}`, i.email].filter(Boolean).join(" · ")}</p>
              {i.fabricSkus && <p className="text-neutral-600">품목: {i.fabricSkus}{i.quantity && ` · 수량 ${i.quantity}`}</p>}
              {i.message && <p className="mt-2 whitespace-pre-wrap">{i.message}</p>}
              {i.shippingAddress && <p className="mt-1 text-neutral-500">배송지: {i.shippingAddress}</p>}
            </div>
            <div className="grid content-start gap-2">
              <select value={i.status} onChange={(e) => patch(i.id, { status: e.target.value as InquiryStatus })} className={inputCls}>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <textarea defaultValue={i.memo ?? ""} placeholder="내부 메모" rows={3} className={inputCls} onBlur={(e) => e.target.value !== (i.memo ?? "") && patch(i.id, { memo: e.target.value })} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

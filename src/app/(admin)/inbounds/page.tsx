"use client";

import { useState } from "react";
import { api, revalidateFront, type Inbound } from "@/lib/api";
import { Button, Field, inputCls, PageTitle } from "@/components/ui";
import { useAdminData } from "@/components/useAdminData";

export default function InboundsPage() {
  const { data, reload } = useAdminData<Inbound[]>("/admin/inbounds");
  const [form, setForm] = useState({ arrivedOn: new Date().toISOString().slice(0, 10), titleKo: "", titleEn: "", noteKo: "" });

  async function create() {
    await api("/admin/inbounds", { method: "POST", body: JSON.stringify({ ...form, published: true }) });
    setForm({ ...form, titleKo: "", titleEn: "", noteKo: "" });
    await reload();
    await revalidateFront(["inbounds"]);
  }

  async function togglePublished(i: Inbound) {
    await api(`/admin/inbounds/${i.id}`, { method: "PUT", body: JSON.stringify({ ...i, published: !i.published }) });
    await reload();
    await revalidateFront(["inbounds"]);
  }

  return (
    <>
      <PageTitle>이번 주 입고</PageTitle>
      <div className="mb-8 grid gap-4 rounded-lg border border-neutral-200 bg-white p-6 sm:grid-cols-2">
        <Field label="입고일"><input type="date" value={form.arrivedOn} onChange={(e) => setForm({ ...form, arrivedOn: e.target.value })} className={inputCls} /></Field>
        <Field label="제목 (한국어)"><input value={form.titleKo} onChange={(e) => setForm({ ...form, titleKo: e.target.value })} placeholder="ITY 무지 12색 300롤 입고" className={inputCls} /></Field>
        <Field label="제목 (영어)"><input value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className={inputCls} /></Field>
        <Field label="메모"><input value={form.noteKo} onChange={(e) => setForm({ ...form, noteKo: e.target.value })} className={inputCls} /></Field>
        <div className="sm:col-span-2"><Button onClick={create} disabled={!form.titleKo}>입고 등록</Button></div>
      </div>
      <p className="mb-3 text-sm text-neutral-500">입고된 원단은 원단 수정 화면의 재고 로트에서 연결합니다.</p>
      <ul className="grid gap-2">
        {data?.map((i) => (
          <li key={i.id} className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 text-sm">
            <div>
              <p className="text-xs text-neutral-500">{i.arrivedOn}</p>
              <p className="font-medium">{i.titleKo}</p>
            </div>
            <Button variant="ghost" onClick={() => togglePublished(i)}>{i.published ? "공개중" : "숨김"}</Button>
          </li>
        ))}
      </ul>
    </>
  );
}

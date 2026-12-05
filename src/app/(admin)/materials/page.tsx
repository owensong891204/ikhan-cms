"use client";

import { useState } from "react";
import { api, revalidateFront, type Material } from "@/lib/api";
import { Button, inputCls, PageTitle } from "@/components/ui";
import { useAdminData } from "@/components/useAdminData";

export default function MaterialsPage() {
  const { data, reload } = useAdminData<Material[]>("/admin/materials");
  const [form, setForm] = useState({ code: "", nameKo: "", nameEn: "", sortOrder: 100 });

  async function save(m: Material) {
    await api(`/admin/materials/${m.id}`, { method: "PUT", body: JSON.stringify(m) });
    await revalidateFront(["materials"]);
  }

  async function create() {
    await api("/admin/materials", { method: "POST", body: JSON.stringify(form) });
    setForm({ code: "", nameKo: "", nameEn: "", sortOrder: 100 });
    await reload();
    await revalidateFront(["materials"]);
  }

  return (
    <>
      <PageTitle>소재</PageTitle>
      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100 text-left text-neutral-600">
            <tr><th className="p-3">코드</th><th className="p-3">한국어</th><th className="p-3">영어</th><th className="p-3">순서</th></tr>
          </thead>
          <tbody>
            {data?.map((m) => (
              <tr key={m.id} className="border-t border-neutral-100">
                <td className="p-3 font-mono">{m.code}</td>
                <td className="p-2"><input defaultValue={m.nameKo} className={inputCls} onBlur={(e) => save({ ...m, nameKo: e.target.value })} /></td>
                <td className="p-2"><input defaultValue={m.nameEn ?? ""} className={inputCls} onBlur={(e) => save({ ...m, nameEn: e.target.value })} /></td>
                <td className="p-2"><input type="number" defaultValue={m.sortOrder} className={inputCls} onBlur={(e) => save({ ...m, sortOrder: Number(e.target.value) })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="코드 (예: TENCEL)" className={inputCls} />
        <input value={form.nameKo} onChange={(e) => setForm({ ...form, nameKo: e.target.value })} placeholder="한국어 이름" className={inputCls} />
        <input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} placeholder="영어 이름" className={inputCls} />
        <Button onClick={create} disabled={!form.code || !form.nameKo}>추가</Button>
      </div>
    </>
  );
}

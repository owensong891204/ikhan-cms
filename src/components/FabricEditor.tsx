"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, revalidateFront, type Fabric, type Lot, type Material, type Media } from "@/lib/api";
import { Button, Field, inputCls, PageTitle } from "@/components/ui";
import { useAdminData } from "@/components/useAdminData";

const EMPTY: Fabric = {
  id: null, sku: "", materialId: null, nameKo: "", nameEn: null, descriptionKo: null, descriptionEn: null,
  composition: null, widthCm: null, weightGsm: null, grade: "B", defectNoteKo: null, defectNoteEn: null,
  colors: null, moq: null, priceNote: null, status: "ON_SALE", showDomestic: true, showExport: true, rollsInStock: 0,
};

export function FabricEditor({ id }: { id: number | null }) {
  const router = useRouter();
  const materials = useAdminData<Material[]>("/admin/materials");
  const loaded = useAdminData<Fabric>(id ? `/admin/fabrics/${id}` : null);
  const [draft, setDraft] = useState<Fabric | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const f = draft ?? loaded.data ?? (id ? null : EMPTY);
  if (!f) return <p className="text-neutral-500">불러오는 중...</p>;

  const set = <K extends keyof Fabric>(k: K, v: Fabric[K]) => setDraft({ ...f, [k]: v });
  const text = (k: keyof Fabric) => ({
    value: (f[k] as string | number | null) ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, (e.target.value || null) as never),
    className: inputCls,
  });

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const saved = await api<Fabric>(id ? `/admin/fabrics/${id}` : "/admin/fabrics", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(f),
      });
      await revalidateFront(["fabrics", `fabric:${saved.sku}`]);
      setDraft(null);
      if (!id) router.replace(`/fabrics/${saved.id}`);
      else await loaded.reload();
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!id || !window.confirm(`${f!.sku} 를 삭제할까요?`)) return;
    await api(`/admin/fabrics/${id}`, { method: "DELETE" });
    await revalidateFront(["fabrics"]);
    router.replace("/fabrics");
  }

  return (
    <>
      <PageTitle action={id && <Button variant="danger" onClick={remove}>삭제</Button>}>
        {id ? `원단 수정 · ${f.sku}` : "원단 등록"}
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="grid gap-4 rounded-lg border border-neutral-200 bg-white p-6 sm:grid-cols-2">
          <Field label="SKU (품번)"><input {...text("sku")} required /></Field>
          <Field label="소재">
            <select className={inputCls} value={f.materialId ?? ""} onChange={(e) => set("materialId", Number(e.target.value) || null)}>
              <option value="">선택</option>
              {materials.data?.map((m) => <option key={m.id} value={m.id!}>{m.nameKo}</option>)}
            </select>
          </Field>
          <Field label="이름 (한국어)"><input {...text("nameKo")} /></Field>
          <Field label="이름 (영어)"><input {...text("nameEn")} /></Field>
          <Field label="설명 (한국어)"><textarea rows={3} {...text("descriptionKo")} /></Field>
          <Field label="설명 (영어)"><textarea rows={3} {...text("descriptionEn")} /></Field>
          <Field label="혼용률" hint="예: Poly 95% / Span 5%"><input {...text("composition")} /></Field>
          <Field label="색상" hint="쉼표로 구분: Black, Navy, Ivory"><input {...text("colors")} /></Field>
          <Field label="폭 (cm)"><input type="number" {...text("widthCm")} onChange={(e) => set("widthCm", e.target.value ? Number(e.target.value) : null)} /></Field>
          <Field label="중량 (g/m²)"><input type="number" {...text("weightGsm")} onChange={(e) => set("weightGsm", e.target.value ? Number(e.target.value) : null)} /></Field>
          <Field label="등급">
            <select className={inputCls} value={f.grade} onChange={(e) => set("grade", e.target.value as Fabric["grade"])}>
              <option value="B">B급</option>
              <option value="A">A급</option>
            </select>
          </Field>
          <Field label="최소 주문"><input {...text("moq")} /></Field>
          <Field label="B급 사유 (한국어)"><input {...text("defectNoteKo")} /></Field>
          <Field label="B급 사유 (영어)"><input {...text("defectNoteEn")} /></Field>
          <Field label="가격 안내" hint="비워두면 '문의'로 표시"><input {...text("priceNote")} /></Field>
          <Field label="상태">
            <select className={inputCls} value={f.status} onChange={(e) => set("status", e.target.value as Fabric["status"])}>
              <option value="ON_SALE">판매중</option>
              <option value="SOLD_OUT">소진</option>
              <option value="HIDDEN">숨김</option>
            </select>
          </Field>
          <div className="flex gap-6 text-sm sm:col-span-2">
            <label className="flex items-center gap-2"><input type="checkbox" checked={f.showDomestic} onChange={(e) => set("showDomestic", e.target.checked)} /> 국내 쇼룸에 노출</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={f.showExport} onChange={(e) => set("showExport", e.target.checked)} /> 해외 사이트에 노출</label>
          </div>
          {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
          <div className="sm:col-span-2">
            <Button onClick={save} disabled={saving || !f.sku || !f.nameKo || !f.materialId}>{saving ? "저장 중..." : "저장"}</Button>
          </div>
        </div>
        {id && (
          <div className="grid content-start gap-6">
            <PhotoPanel fabricId={id} />
            <LotPanel fabricId={id} />
          </div>
        )}
      </div>
    </>
  );
}

function PhotoPanel({ fabricId }: { fabricId: number }) {
  const { data, reload } = useAdminData<Media[]>(`/admin/media?ownerType=FABRIC&ownerKey=${fabricId}`);
  const [url, setUrl] = useState("");

  async function add() {
    // TODO: R2 업로드 URL 발급(/admin/media/upload-url) 연결 후 휴대폰 카메라로 바로 올리기
    await api("/admin/media", {
      method: "POST",
      body: JSON.stringify({ url, kind: "IMAGE", ownerType: "FABRIC", ownerKey: String(fabricId), sortOrder: (data?.length ?? 0) * 10 }),
    });
    setUrl("");
    await reload();
    await revalidateFront(["fabrics"]);
  }

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-4">
      <h2 className="mb-3 font-semibold">사진</h2>
      <div className="mb-3 grid grid-cols-3 gap-2">
        {data?.map((m) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={m.id} src={m.url} alt="" className="aspect-square rounded object-cover" />
        ))}
      </div>
      <div className="flex gap-2">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="이미지 URL" className={inputCls} />
        <Button variant="ghost" onClick={add} disabled={!url}>추가</Button>
      </div>
    </section>
  );
}

function LotPanel({ fabricId }: { fabricId: number }) {
  const { data, reload } = useAdminData<Lot[]>(`/admin/fabrics/${fabricId}/lots`);
  const [color, setColor] = useState("");
  const [rolls, setRolls] = useState("");
  const [zone, setZone] = useState("");

  async function add() {
    await api(`/admin/fabrics/${fabricId}/lots`, {
      method: "POST",
      body: JSON.stringify({ color: color || null, rollCount: Number(rolls) || 0, warehouseZone: zone || null, status: "IN_STOCK" }),
    });
    setColor("");
    setRolls("");
    setZone("");
    await reload();
  }

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-4">
      <h2 className="mb-3 font-semibold">재고 로트</h2>
      <ul className="mb-3 grid gap-1 text-sm">
        {data?.map((l) => (
          <li key={l.id} className="flex justify-between">
            <span>{l.color ?? "-"} · {l.warehouseZone ?? "-"}</span>
            <span>{l.rollCount}롤 {l.status !== "IN_STOCK" && `(${l.status})`}</span>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-3 gap-2">
        <input value={color} onChange={(e) => setColor(e.target.value)} placeholder="색상" className={inputCls} />
        <input value={rolls} onChange={(e) => setRolls(e.target.value)} placeholder="롤 수" type="number" className={inputCls} />
        <input value={zone} onChange={(e) => setZone(e.target.value)} placeholder="구역" className={inputCls} />
      </div>
      <Button variant="ghost" className="mt-2 w-full" onClick={add} disabled={!rolls}>로트 추가</Button>
    </section>
  );
}

"use client";

import { api, revalidateFront } from "@/lib/api";
import { Field, inputCls, PageTitle } from "@/components/ui";
import { useAdminData } from "@/components/useAdminData";

interface Entry {
  key: string;
  locale: string;
  value: string;
}

/** 프론트에서 읽는 문구 키. 빈 값이면 프론트 기본 문구가 쓰인다. */
const KEYS: { key: string; label: string; locales: string[] }[] = [
  { key: "hero.title", label: "메인 제목", locales: ["ko", "en"] },
  { key: "hero.subtitle", label: "메인 부제", locales: ["ko", "en"] },
  { key: "stats.containers_per_week", label: "주간 컨테이너 출고 수 (해외)", locales: ["en"] },
  { key: "stats.warehouse_m2", label: "창고 면적 m² (해외)", locales: ["en"] },
  { key: "stats.materials", label: "보유 소재 종류 수 (해외)", locales: ["en"] },
  { key: "stats.years", label: "업력 (해외)", locales: ["en"] },
];

export default function ContentPage() {
  const { data, reload } = useAdminData<Entry[]>("/admin/site-content");
  const value = (key: string, locale: string) => data?.find((e) => e.key === key && e.locale === locale)?.value ?? "";

  async function save(key: string, locale: string, v: string) {
    if (v === value(key, locale) || !v) return;
    await api(`/admin/site-content/${key}`, { method: "PUT", body: JSON.stringify({ locale, value: v }) });
    await reload();
    await revalidateFront(["site-content"]);
  }

  if (!data) return null;
  return (
    <>
      <PageTitle>사이트 문구</PageTitle>
      <div className="grid gap-6 rounded-lg border border-neutral-200 bg-white p-6">
        {KEYS.map((k) => (
          <div key={k.key} className="grid gap-3 sm:grid-cols-2">
            {k.locales.map((loc) => (
              <Field key={loc} label={`${k.label} · ${loc === "ko" ? "한국어" : "영어"}`}>
                <input defaultValue={value(k.key, loc)} onBlur={(e) => save(k.key, loc, e.target.value)} className={inputCls} />
              </Field>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

"use client";

import Link from "next/link";
import type { Fabric, Page } from "@/lib/api";
import { PageTitle } from "@/components/ui";
import { useAdminData } from "@/components/useAdminData";

const STATUS: Record<Fabric["status"], string> = { ON_SALE: "판매중", SOLD_OUT: "소진", HIDDEN: "숨김" };

export default function FabricsPage() {
  const { data, error } = useAdminData<Page<Fabric>>("/admin/fabrics?size=200");
  return (
    <>
      <PageTitle
        action={
          <Link href="/fabrics/new" className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white">
            원단 등록
          </Link>
        }
      >
        원단 ({data?.total ?? 0})
      </PageTitle>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100 text-left text-neutral-600">
            <tr>
              <th className="p-3">SKU</th>
              <th className="p-3">이름</th>
              <th className="p-3">색상</th>
              <th className="p-3">재고(롤)</th>
              <th className="p-3">상태</th>
              <th className="p-3">노출</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map((f) => (
              <tr key={f.id} className="border-t border-neutral-100">
                <td className="p-3">
                  <Link href={`/fabrics/${f.id}`} className="font-medium underline">
                    {f.sku}
                  </Link>
                </td>
                <td className="p-3">{f.nameKo}</td>
                <td className="p-3 text-neutral-500">{f.colors}</td>
                <td className="p-3">{f.rollsInStock}</td>
                <td className="p-3">{STATUS[f.status]}</td>
                <td className="p-3 text-neutral-500">
                  {[f.showDomestic && "국내", f.showExport && "해외"].filter(Boolean).join(" · ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

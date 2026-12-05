"use client";

import { useParams } from "next/navigation";
import { FabricEditor } from "@/components/FabricEditor";

/** /fabrics/new 은 새 원단, /fabrics/123 은 수정. */
export default function FabricEditPage() {
  const { id } = useParams<{ id: string }>();
  return <FabricEditor id={id === "new" ? null : Number(id)} />;
}

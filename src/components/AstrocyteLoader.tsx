"use client";

import dynamic from "next/dynamic";

const Astrocyte3D = dynamic(
  () => import("@/components/features/astrocyte/Astrocyte3D"),
  { ssr: false }
);

export default function AstrocyteLoader() {
  return <Astrocyte3D />;
}

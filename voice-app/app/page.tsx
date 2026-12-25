import { connection } from "next/server";
import { Suspense } from "react";
import { publicConfig } from "@/lib/config";
import { CallApp } from "./CallApp";

async function Call() {
  await connection(); // read the IDs at request time, not at build time
  return <CallApp config={publicConfig()} />;
}

export default function Page() {
  return (
    <Suspense>
      <Call />
    </Suspense>
  );
}

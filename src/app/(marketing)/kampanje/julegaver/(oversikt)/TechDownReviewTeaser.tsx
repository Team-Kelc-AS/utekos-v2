import "server-only";

import Image from "next/image";
import { io } from "next/dist/server/request/io";
import { getJudgeMePreview } from "@/lib/products/judgeme";

export async function TechDownReviewTeaser() {
  // Omtalene kan falle tilbake til en kort cache, som på produktsiden.
  await io();
  const rating = await getJudgeMePreview("gid://shopify/Product/9240112693496");

  return (
    <a href="#kundeomtaler" className="grid justify-items-end gap-1 text-right text-xs leading-tight hover:underline">
      {rating && rating.count > 0 && (
        <>
          <span className="relative whitespace-nowrap text-base leading-none tracking-wider text-muted-foreground" aria-hidden="true">
            <span>★★★★★</span>
            <span className="absolute top-0 left-0 overflow-hidden whitespace-nowrap text-[#df661a]" style={{ width: `${rating.average / 5 * 100}%` }}>★★★★★</span>
          </span>
          <span>
            <strong>{rating.average.toLocaleString("nb-NO", { maximumFractionDigits: 2 })} av 5</strong>
            {" · "}
            {rating.count} {rating.count === 1 ? "kundeomtale" : "kundeomtaler"}
          </span>
        </>
      )}
      <Image src="/logo-judgme.svg" alt="Judge.me" width={1187} height={224} className="h-auto w-22" />
      <span className="sr-only">Les kundeomtalene</span>
    </a>
  );
}

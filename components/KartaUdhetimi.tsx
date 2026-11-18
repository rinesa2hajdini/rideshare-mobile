

import Link from "next/link";
import type { Udhetim } from "@/lib/udhetimet";
import { ButoniFavorite } from "@/components/ButoniFavorite";

export function KartaUdhetimi({
  udhetim,
  fillimishtRuajtur,
}: {
  udhetim: Udhetim;
  fillimishtRuajtur: boolean;
}) {
  return (
    <article className="trip-card">
      <h2>
        {udhetim.nisja} – {udhetim.destinacioni}
      </h2>

      <p>Ora: {udhetim.ora}</p>
      <p>Vendtakimi: {udhetim.vendtakimi}</p>
      <p>Vende të lira: {udhetim.vende}</p>

      <ButoniFavorite
        udhetimId={udhetim.id}
        fillimishtRuajtur={fillimishtRuajtur}
      />

      <Link
        className="action"
        href={`/udhetimi/${udhetim.id}`}
      >
        Shiko detajet
      </Link>
    </article>
  );
}

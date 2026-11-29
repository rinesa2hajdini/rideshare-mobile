
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export const instant = false;

export default async function KerkesaPage({
  params,
}: {
  params: Promise<{ kerkesaID: string }>;
}) {
  const { kerkesaID } = await params;

  if (!/^\d+$/.test(kerkesaID)) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  const profili = await profiliIm();

  if (!session?.user || !profili) {
    return (
      <main className="app-shell">
        <h1>Kërkesa ime</h1>
        <p>Duhet të kyçesh për ta parë këtë kërkesë.</p>
        <Link href="/panel">Kthehu te paneli</Link>
      </main>
    );
  }

  const sql = getSql();

  const rows = await sql`
    SELECT
      k.id,
      k.udhetim_id,
      k.vendtakimi,
      k.statusi,
      k.krijuar_me,
      u.nisja,
      u.destinacioni,
      u.ora
    FROM kerkesat k
    JOIN udhetimet u
      ON u.id = k.udhetim_id
    WHERE k.id = ${kerkesaID}
      AND k.udhetar_id = ${profili.id}
  `;

  if (rows.length === 0) {
    notFound();
  }

  const kerkesa = rows[0];

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">DETAJET E KËRKESËS</p>

        <h1>Kërkesa #{kerkesa.id}</h1>

        <p>
          Udhëtimi: {kerkesa.nisja} – {kerkesa.destinacioni}
        </p>

        <p>Ora: {kerkesa.ora}</p>

        <p>Vendtakimi: {kerkesa.vendtakimi}</p>

        <p>
          Statusi: <strong>{kerkesa.statusi}</strong>
        </p>

        <Link className="action" href="/panel">
          Kthehu te njoftimet
        </Link>
      </section>
    </main>
  );
}
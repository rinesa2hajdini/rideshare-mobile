
import Link from "next/link";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";
import ZgjedhVendtakimin from "@/components/ZgjedhVendtakimin";

export const instant = false;

export default async function Kerkesa({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let udhetim;

  try {
    udhetim = await gjejUdhetimin(id);
  } catch {
    return (
      <main>
        <section className="hero">
          <h1>RideShare</h1>
          <p role="alert">
            Nuk u lidhëm me databazën. Provo përsëri.
          </p>
          <a className="action" href={`/udhetimi/${id}/kerkesa`}>
            Provo përsëri
          </a>
        </section>
      </main>
    );
  }

  if (!udhetim) {
    notFound();
  }

  return (
    <main>
      <section className="hero">
        <p className="eyebrow">KËRKESË PËR REZERVIM</p>
        <h1>Kërko një vend</h1>

        <p>
          Udhëtimi: {udhetim.nisja} – {udhetim.destinacioni}
        </p>
        <p>Ora: {udhetim.ora}</p>

<ZgjedhVendtakimin udhetimId={udhetim.id} />
        <Link className="action" href={`/udhetimi/${id}`}>
          Kthehu te detajet
        </Link>
      </section>
    </main>
  );
}
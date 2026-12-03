
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Kerkesa = {
  id: number;
  udhetim_id: string;
  udhetar_id: string;
  vendtakimi: string;
  statusi: "ne pritje" | "pranuar";
  krijuar_me: string;
};

export default function FaqjaShoferit({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [udhetimId, setUdhetimId] = useState("");
  const [kerkesat, setKerkesat] = useState<Kerkesa[]>([]);
  const [mesazhi, setMesazhi] = useState("");
  const [vende, setVende] = useState<number | null>(null);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [dukePranuar, setDukePranuar] = useState<number | null>(null);

  useEffect(() => {
    let aktiv = true;

    params.then(({ id }) => {
      if (aktiv) setUdhetimId(id);
    });

    return () => {
      aktiv = false;
    };
  }, [params]);

  const lexoKerkesat = useCallback(async () => {
    if (!udhetimId) return;

    try {
      const pergjigjja = await fetch(
        `/api/kerkesat/${udhetimId}`,
        { cache: "no-store" }
      );

      const teDhenat = await pergjigjja.json();

      if (!pergjigjja.ok) {
        setMesazhi(teDhenat.error ?? "Nuk mund të lexohen kërkesat.");
        setDukeNgarkuar(false);
        return;
      }

      setKerkesat(teDhenat.kerkesat);
      setVende(teDhenat.vende);
      setMesazhi("");
    } catch {
      setMesazhi("Po rilidhemi. Provo përsëri.");
    } finally {
      setDukeNgarkuar(false);
    }
  }, [udhetimId]);

  useEffect(() => {
    if (!udhetimId) return;

    lexoKerkesat();

    const intervali = setInterval(() => {
      lexoKerkesat();
    }, 5000);

    return () => clearInterval(intervali);
  }, [udhetimId, lexoKerkesat]);

  async function pranoKerkesen(kerkesaId: number) {
    setDukePranuar(kerkesaId);
    setMesazhi("");

    try {
      const pergjigjja = await fetch(
        `/api/kerkesat/${udhetimId}/prano`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ kerkesaId }),
        }
      );

      const teDhenat = await pergjigjja.json();

      if (!pergjigjja.ok) {
        setMesazhi(teDhenat.error ?? "Kërkesa nuk u pranua.");
        await lexoKerkesat();
        return;
      }

      setMesazhi("Kërkesa u pranua me sukses!");
      await lexoKerkesat();
    } catch {
      setMesazhi("Nuk mund të lidhemi me serverin.");
    } finally {
      setDukePranuar(null);
    }
  }

  return (
    <main>
      <section className="hero">
        <p className="eyebrow">PANELI I SHOFERIT</p>
        <h1>Kërkesat për udhëtimin</h1>

        <p>Udhëtimi: {udhetimId}</p>
        <p>Kontroll automatik çdo 5 sekonda.</p>
        <p>Vende të lira: {vende ?? "Duke u ngarkuar..."}</p>

        {mesazhi && (
          <p role="status" aria-live="polite">
            {mesazhi}
          </p>
        )}

        {dukeNgarkuar ? (
          <p>Duke ngarkuar kërkesat...</p>
        ) : kerkesat.length === 0 ? (
          <p>Nuk ka ende kërkesa për këtë udhëtim.</p>
        ) : (
          kerkesat.map((kerkesa) => (
            <article key={kerkesa.id} className="location-picker">
              <h2>Kërkesa #{kerkesa.id}</h2>

              <p>Udhëtari: {kerkesa.udhetar_id}</p>
              <p>Vendtakimi: {kerkesa.vendtakimi}</p>
              <p>Statusi: {kerkesa.statusi}</p>

              {kerkesa.statusi === "ne pritje" && (
                <button
                  type="button"
                  className="action"
                  onClick={() => pranoKerkesen(kerkesa.id)}
                  disabled={dukePranuar !== null}
                >
                  {dukePranuar === kerkesa.id
                    ? "Duke pranuar..."
                    : "Prano kërkesën"}
                </button>
              )}
            </article>
          ))
        )}

        <Link className="action" href={`/udhetimi/${udhetimId}`}>
          Kthehu te udhëtimi
        </Link>
      </section>
    </main>
  );
}


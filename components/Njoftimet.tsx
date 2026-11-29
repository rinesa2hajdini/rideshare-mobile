
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Njoftim = {
  id: number;
  kerkesa_id: number;
  lloji: "pranuar" | "refuzuar";
  created_at: string;
  read_at: string | null;
  udhetim_id: string | number;
  vendtakimi: string;
  statusi: string;
};

export default function Njoftimet() {
  const [njoftimet, setNjoftimet] = useState<Njoftim[]>([]);
  const [tePalexuara, setTePalexuara] = useState(0);
  const [mesazhi, setMesazhi] = useState("");
  const [njoftimIRi, setNjoftimIRi] = useState("");
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [dukeHapur, setDukeHapur] = useState<number | null>(null);

  const ngarkimiFillestar = useRef(true);
  const idTeNjoftimeve = useRef<Set<number>>(new Set());

  const lexoNjoftimet = useCallback(async () => {
    try {
      const pergjigjja = await fetch("/api/njoftimet", {
        cache: "no-store",
      });

      const teDhenat = await pergjigjja.json();

      if (!pergjigjja.ok) {
        setMesazhi(teDhenat.error ?? "Njoftimet nuk mund të lexohen.");
        return;
      }

      const lista: Njoftim[] = teDhenat.njoftimet ?? [];

      if (!ngarkimiFillestar.current) {
        const teReja = lista.filter(
          (njoftim) => !idTeNjoftimeve.current.has(njoftim.id)
        );

        if (teReja.length > 0) {
          setNjoftimIRi("Ke një njoftim të ri!");
        }
      }

      idTeNjoftimeve.current = new Set(
        lista.map((njoftim) => njoftim.id)
      );

      ngarkimiFillestar.current = false;

      setNjoftimet(lista);
      setTePalexuara(teDhenat.tePalexuara ?? 0);
      setMesazhi("");
    } catch {
      setMesazhi("Po rilidhemi. Njoftimet do të ngarkohen përsëri.");
    } finally {
      setDukeNgarkuar(false);
    }
  }, []);

  useEffect(() => {
    lexoNjoftimet();

    const intervali = setInterval(lexoNjoftimet, 5000);

    return () => clearInterval(intervali);
  }, [lexoNjoftimet]);

  async function hapNjoftimin(njoftim: Njoftim) {
    if (dukeHapur !== null) return;

    setDukeHapur(njoftim.id);
    setMesazhi("");

    try {
      const pergjigjja = await fetch(
        `/api/njoftimet/${njoftim.id}`,
        { method: "PATCH" }
      );

      const teDhenat = await pergjigjja.json();

      if (!pergjigjja.ok) {
        setMesazhi(teDhenat.error ?? "Njoftimi nuk mund të hapet.");
        return;
      }

      const kerkesaId = teDhenat.njoftimi?.kerkesa_id;

      if (!kerkesaId) {
        setMesazhi("Serveri nuk ktheu ID-në e kërkesës.");
        return;
      }

      await lexoNjoftimet();

      window.location.href = `/kerkesa/${kerkesaId}`;
    } catch {
      setMesazhi("Nuk mund të lidhemi me serverin. Provo përsëri.");
    } finally {
      setDukeHapur(null);
    }
  }

  return (
    <section className="hero">
      <h2>Njoftimet e mia</h2>

      <p>
        Njoftime të palexuara: <strong>{tePalexuara}</strong>
      </p>

      {njoftimIRi && (
        <p role="status" aria-live="polite">
          {njoftimIRi}
        </p>
      )}

      {mesazhi && (
        <p role="alert">
          {mesazhi}
        </p>
      )}

      {dukeNgarkuar ? (
        <p>Duke ngarkuar njoftimet...</p>
      ) : njoftimet.length === 0 ? (
        <p>Nuk ke ende njoftime.</p>
      ) : (
        njoftimet.map((njoftim) => (
          <article className="location-picker" key={njoftim.id}>
            <h3>
              {njoftim.lloji === "pranuar"
                ? "Kërkesa jote u pranua!"
                : "Përditësim për kërkesën tënde"}
            </h3>

            <p>Kërkesa #{njoftim.kerkesa_id}</p>
            <p>Vendtakimi: {njoftim.vendtakimi}</p>
            <p>Statusi: {njoftim.statusi}</p>

            <p>
              {njoftim.read_at ? "E lexuar" : "E palexuar"}
            </p>

            <button
              type="button"
              className="action"
              onClick={() => hapNjoftimin(njoftim)}
              disabled={dukeHapur !== null}
            >
              {dukeHapur === njoftim.id
                ? "Duke hapur..."
                : "Hap njoftimin"}
            </button>
          </article>
        ))
      )}
    </section>
  );
}
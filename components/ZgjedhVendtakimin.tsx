
"use client";

import { useCallback, useEffect, useState } from "react";

type Kerkesa = {
  id: number;
  statusi: "ne pritje" | "pranuar";
  vendtakimi: string;
};

export default function ZgjedhVendtakimin({
  udhetimId,
}: {
  udhetimId: string;
}) {
  const [vendtakimi, setVendtakimi] = useState("");
  const [mesazhi, setMesazhi] = useState("");
  const [dukeKerkuar, setDukeKerkuar] = useState(false);
  const [kerkesa, setKerkesa] = useState<Kerkesa | null>(null);
  const [vende, setVende] = useState<number | null>(null);
  const [poRilidhemi, setPoRilidhemi] = useState(false);

  const lexoStatusin = useCallback(async () => {
    try {
      const pergjigjja = await fetch(
        `/api/kerkesat/${udhetimId}/status`,
        { cache: "no-store" }
      );

      if (!pergjigjja.ok) {
        throw new Error("Nuk mund të lexohet statusi.");
      }

      const teDhenat = await pergjigjja.json();

      setVende(teDhenat.vende);

      if (teDhenat.kerkesa) {
        setKerkesa(teDhenat.kerkesa);
        setVendtakimi(teDhenat.kerkesa.vendtakimi);

        localStorage.setItem(
          `kerkesa-${udhetimId}`,
          JSON.stringify({
            kerkesa: teDhenat.kerkesa,
            vende: teDhenat.vende,
          })
        );
      }

      setPoRilidhemi(false);
    } catch {
      setPoRilidhemi(true);
    }
  }, [udhetimId]);

  useEffect(() => {
    const eRuajtura = localStorage.getItem(`kerkesa-${udhetimId}`);

    if (eRuajtura) {
      try {
        const teDhenat = JSON.parse(eRuajtura);
        setKerkesa(teDhenat.kerkesa);
        setVendtakimi(teDhenat.kerkesa?.vendtakimi ?? "");
        setVende(teDhenat.vende ?? null);
      } catch {
        localStorage.removeItem(`kerkesa-${udhetimId}`);
      }
    }

    lexoStatusin();

    const intervali = setInterval(lexoStatusin, 5000);

    return () => clearInterval(intervali);
  }, [udhetimId, lexoStatusin]);

  function perdorVendndodhjen() {
    if (!navigator.geolocation) {
      setMesazhi(
        "Shfletuesi nuk e mbështet vendndodhjen. Shkruaje vendtakimin manualisht."
      );
      return;
    }

    setDukeKerkuar(true);
    setMesazhi("Duke kërkuar vendndodhjen...");

    navigator.geolocation.getCurrentPosition(
      (pozita) => {
        const { latitude, longitude } = pozita.coords;

        setVendtakimi(
          `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
        );

        setMesazhi("Vendndodhja u mor me sukses.");
        setDukeKerkuar(false);
      },
      (gabimi) => {
        if (gabimi.code === 1) {
          setMesazhi(
            "Leja për vendndodhje u refuzua. Shkruaje vendtakimin manualisht."
          );
        } else if (gabimi.code === 2) {
          setMesazhi(
            "Vendndodhja nuk mund të përcaktohet. Provo manualisht."
          );
        } else {
          setMesazhi(
            "Kërkesa për vendndodhje mori shumë kohë. Provo përsëri."
          );
        }

        setDukeKerkuar(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  }

  async function dergoKerkesen() {
    if (!vendtakimi.trim()) {
      setMesazhi("Zgjidhe ose shkruaje vendtakimin.");
      return;
    }

    setDukeKerkuar(true);
    setMesazhi("Duke dërguar kërkesën...");

    try {
      const pergjigjja = await fetch("/api/kerkesat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          udhetimId,
          vendtakimi: vendtakimi.trim(),
        }),
      });

      const teDhenat = await pergjigjja.json();

      if (!pergjigjja.ok) {
        setMesazhi(
          teDhenat.error ?? "Kërkesa nuk u ruajt."
        );
        return;
      }

      setKerkesa(teDhenat.kerkesa);
      setMesazhi("Kërkesa u ruajt me sukses!");

      localStorage.setItem(
        `kerkesa-${udhetimId}`,
        JSON.stringify({
          kerkesa: teDhenat.kerkesa,
          vende,
        })
      );

      await lexoStatusin();
    } catch {
      setMesazhi(
        "Nuk mund të lidhemi me serverin. Provo përsëri."
      );
      setPoRilidhemi(true);
    } finally {
      setDukeKerkuar(false);
    }
  }

  return (
    <div className="location-picker">
      <h2>Vendtakimi</h2>

      {poRilidhemi && (
        <p role="status" aria-live="polite">
          Po rilidhemi... Po shfaqet gjendja e fundit e ruajtur.
        </p>
      )}

      {kerkesa ? (
        <>
          <h2>Statusi i kërkesës</h2>
          <p>
            Kërkesa: <strong>{kerkesa.statusi}</strong>
          </p>
          <p>
            Vendtakimi: <strong>{kerkesa.vendtakimi}</strong>
          </p>
          <p>
            Vende të lira:{" "}
            <strong>{vende === null ? "Duke kontrolluar..." : vende}</strong>
          </p>
          <p>Kontroll automatik çdo 5 sekonda.</p>
        </>
      ) : (
        <>
          <button
            type="button"
            className="action"
            onClick={perdorVendndodhjen}
            disabled={dukeKerkuar || poRilidhemi}
          >
            {dukeKerkuar
              ? "Duke kërkuar..."
              : "Përdor vendndodhjen time"}
          </button>

          <p>Ose shkruaje vendtakimin manualisht:</p>

          <input
            type="text"
            value={vendtakimi}
            onChange={(e) => setVendtakimi(e.target.value)}
            placeholder="Shkruaj vendtakimin..."
            aria-label="Vendtakimi"
            maxLength={200}
          />

          {vende !== null && (
            <p>Vende të lira: <strong>{vende}</strong></p>
          )}

          <button
            type="button"
            className="action"
            onClick={dergoKerkesen}
            disabled={dukeKerkuar || !vendtakimi.trim() || vende === 0}
          >
            {dukeKerkuar ? "Duke dërguar..." : "Dërgo kërkesën"}
          </button>
        </>
      )}

      {mesazhi && (
        <p role="status" aria-live="polite">
          {mesazhi}
        </p>
      )}
    </div>
  );
}

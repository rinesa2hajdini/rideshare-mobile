
"use client";

import { useState } from "react";

export function ButoniFavorite({
  udhetimId,
  fillimishtRuajtur = false,
}: {
  udhetimId: string;
  fillimishtRuajtur?: boolean;
}) {
  const [ruajtur, setRuajtur] = useState(fillimishtRuajtur);
  const [dukeRuajtur, setDukeRuajtur] = useState(false);
  const [gabim, setGabim] = useState("");

  async function ndryshoFavorite() {
    if (dukeRuajtur) return;

    const gjendjaVjeter = ruajtur;
    const gjendjaRe = !gjendjaVjeter;

    setRuajtur(gjendjaRe);
    setDukeRuajtur(true);
    setGabim("");

    try {
      const response = await fetch("/api/favorite", {
        method: gjendjaRe ? "POST" : "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ udhetimId }),
      });

      if (response.status === 401) {
        throw new Error(
          "Duhet të kyçesh me GitHub për të ruajtur udhëtimet."
        );
      }

      if (!response.ok) {
        throw new Error("Veprimi dështoi. Provo përsëri.");
      }
    } catch (error) {
      setRuajtur(gjendjaVjeter);
      setGabim(
        error instanceof Error
          ? error.message
          : "Veprimi dështoi. Provo përsëri."
      );
    } finally {
      setDukeRuajtur(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={ndryshoFavorite}
        disabled={dukeRuajtur}
        aria-pressed={ruajtur}
      >
        {dukeRuajtur
          ? "Duke u ruajtur..."
          : ruajtur
            ? "♥ Ruajtur te të preferuarat"
            : "♡ Ruaj udhëtimin te të preferuarat"}
      </button>

      {gabim && (
        <div role="alert">
          <p>{gabim}</p>
          <button
            type="button"
            onClick={ndryshoFavorite}
            disabled={dukeRuajtur}
          >
            Provo përsëri
          </button>
        </div>
      )}
    </div>
  );
}

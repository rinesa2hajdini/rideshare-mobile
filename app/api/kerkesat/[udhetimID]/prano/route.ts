
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ udhetimID: string }> }
) {
  try {
    // 1. Kontrollo sesionin dhe profilin
    const session = await getServerSession(authOptions);
    const profili = await profiliIm();

    if (!session?.user || !profili) {
      return NextResponse.json(
        { error: "Duhet të kyçesh." },
        { status: 401 }
      );
    }

    if (profili.roli !== "shofer") {
      return NextResponse.json(
        { error: "Vetëm shoferi mund ta pranojë kërkesën." },
        { status: 403 }
      );
    }

    // 2. ID e udhëtimit ruhet si tekst
    const { udhetimID } = await params;

    if (
      typeof udhetimID !== "string" ||
      !udhetimID.trim() ||
      udhetimID.length > 100
    ) {
      return NextResponse.json(
        { error: "ID-ja e udhëtimit nuk është valide." },
        { status: 400 }
      );
    }

    // 3. Lexo dhe valido të dhënat
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Të dhënat e kërkesës nuk janë valide." },
        { status: 400 }
      );
    }

    const rawId = body.kerkesaId;

    const kerkesaId =
      typeof rawId === "number"
        ? rawId
        : typeof rawId === "string" && /^\d+$/.test(rawId)
          ? Number(rawId)
          : NaN;

    if (!Number.isSafeInteger(kerkesaId) || kerkesaId < 1) {
      return NextResponse.json(
        { error: "ID-ja e kërkesës nuk është valide." },
        { status: 400 }
      );
    }

    const sql = getSql();

    // 4. Pranimi dhe zbritja e vendit në një query atomik
    const rows = await sql`
      WITH udhetimi AS MATERIALIZED (
        SELECT id
        FROM udhetimet
        WHERE id = ${udhetimID}
          AND shofer_id = ${profili.id}
          AND vende > 0
        FOR UPDATE
      ),

      kerkesa_ne_pritje AS MATERIALIZED (
        SELECT id, udhetim_id, udhetar_id
        FROM kerkesat
        WHERE id = ${kerkesaId}
          AND udhetim_id IN (
            SELECT id FROM udhetimi
          )
          AND statusi = 'ne pritje'
        FOR UPDATE
      ),

      zbrit_vend AS (
        UPDATE udhetimet
        SET vende = vende - 1
        WHERE id IN (
          SELECT udhetim_id
          FROM kerkesa_ne_pritje
        )
          AND vende > 0
        RETURNING id, vende
      ),

      prano_kerkesen AS (
        UPDATE kerkesat
        SET statusi = 'pranuar'
        WHERE id IN (
          SELECT id
          FROM kerkesa_ne_pritje
        )
          AND udhetim_id IN (
            SELECT id
            FROM zbrit_vend
          )
          AND statusi = 'ne pritje'
        RETURNING id, udhetim_id, udhetar_id, statusi
      ),

      krijo_njoftimin AS (
        INSERT INTO njoftimet (
          kerkesa_id,
          marresi_id,
          lloji
        )
        SELECT
          p.id,
          p.udhetar_id,
          'pranuar'
        FROM prano_kerkesen p
        ON CONFLICT (kerkesa_id) DO NOTHING
        RETURNING id
      )

      SELECT
        p.id,
        p.statusi,
        z.vende,
        (
          SELECT COUNT(*)
          FROM krijo_njoftimin
        ) AS njoftime_te_reja
      FROM prano_kerkesen p
      JOIN zbrit_vend z
        ON z.id = p.udhetim_id
    `;

    // 5. Kontrollo rezultatin e databazës
    if (rows.length === 0) {
      return NextResponse.json(
        {
          error:
            "Kërkesa nuk mund të pranohet. Mund të jetë pranuar më parë, nuk të përket ty ose nuk ka vende të lira.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      sukses: true,
      kerkesa: rows[0],
    });

  } catch (error) {
    console.error(
      "Gabim gjatë pranimit të kërkesës:",
      error
    );

    return NextResponse.json(
      { error: "Kërkesa nuk mund të pranohet." },
      { status: 500 }
    );
  }
}

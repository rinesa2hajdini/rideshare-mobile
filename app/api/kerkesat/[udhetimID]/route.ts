

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ udhetimID: string }> }
) {
  try {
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
        { error: "Vetëm shoferi mund t'i shohë këto kërkesa." },
        { status: 403 }
      );
    }

    const { udhetimID } = await params;
    const sql = getSql();

    const udhetimet = await sql`
      SELECT id, vende
      FROM udhetimet
      WHERE id = ${udhetimID}
        AND shofer_id = ${profili.id}
    `;

    if (udhetimet.length === 0) {
      return NextResponse.json(
        { error: "Udhëtimi nuk u gjet ose nuk të përket ty." },
        { status: 404 }
      );
    }

    const kerkesat = await sql`
      SELECT
        id,
        udhetim_id,
        udhetar_id,
        vendtakimi,
        statusi,
        krijuar_me
      FROM kerkesat
      WHERE udhetim_id = ${udhetimID}
      ORDER BY krijuar_me DESC
    `;

    return NextResponse.json({
      kerkesat,
      vende: udhetimet[0].vende
    });

  } catch (error) {
    console.error("Gabim gjatë leximit të kërkesave:", error);

    return NextResponse.json(
      { error: "Kërkesat nuk mund të lexohen." },
      { status: 500 }
    );
  }
}

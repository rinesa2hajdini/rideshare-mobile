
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

    const { udhetimID } = await params;
    const sql = getSql();

    const udhetimet = await sql`
      SELECT id, vende
      FROM udhetimet
      WHERE id = ${udhetimID}
    `;

    if (udhetimet.length === 0) {
      return NextResponse.json(
        { error: "Udhëtimi nuk u gjet." },
        { status: 404 }
      );
    }

    const kerkesat = await sql`
      SELECT id, statusi, vendtakimi
      FROM kerkesat
      WHERE udhetim_id = ${udhetimID}
        AND udhetar_id = ${profili.id}
      LIMIT 1
    `;

    return NextResponse.json(
      {
        kerkesa: kerkesat[0] ?? null,
        vende: udhetimet[0].vende
      },
      {
        headers: { "Cache-Control": "no-store" }
      }
    );
  } catch (error) {
    console.error("Gabim gjatë leximit të statusit:", error);

    return NextResponse.json(
      { error: "Statusi nuk mund të lexohet." },
      { status: 500 }
    );
  }
}

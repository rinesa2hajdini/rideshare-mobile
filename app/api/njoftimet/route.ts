
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export async function GET(request: Request) {
  request.headers.get("cookie");

  try {
    const session = await getServerSession(authOptions);    const profili = await profiliIm();

    if (!session?.user || !profili) {
      return NextResponse.json(
        { error: "Duhet të kyçesh." },
        { status: 401 }
      );
    }

    const sql = getSql();

    const rows = await sql`
      SELECT
        n.id,
        n.kerkesa_id,
        n.lloji,
        n.created_at,
        n.read_at,
        k.udhetim_id,
        k.vendtakimi,
        k.statusi
      FROM njoftimet n
      JOIN kerkesat k
        ON k.id = n.kerkesa_id
      WHERE n.marresi_id = ${profili.id}
      ORDER BY n.created_at DESC
    `;

    const tePalexuara = rows.filter(
      (njoftim) => njoftim.read_at === null
    ).length;

    return NextResponse.json({
      njoftimet: rows,
      tePalexuara,
    });

  } catch (error) {
    console.error("Gabim gjatë leximit të njoftimeve:", error);

    return NextResponse.json(
      { error: "Njoftimet nuk mund të lexohen." },
      { status: 500 }
    );
  }
}

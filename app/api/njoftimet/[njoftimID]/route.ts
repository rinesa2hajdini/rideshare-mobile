

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ njoftimID: string }> }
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

    const { njoftimID } = await params;

    if (!/^\d+$/.test(njoftimID)) {
      return NextResponse.json(
        { error: "ID-ja e njoftimit nuk është valide." },
        { status: 400 }
      );
    }

    const sql = getSql();

    const rows = await sql`
      UPDATE njoftimet AS n
      SET read_at = COALESCE(n.read_at, NOW())
      FROM kerkesat AS k
      WHERE n.id = ${njoftimID}
        AND n.marresi_id = ${profili.id}
        AND k.id = n.kerkesa_id
        AND k.udhetar_id = n.marresi_id
      RETURNING
        n.id,
        n.kerkesa_id,
        n.read_at,
        k.udhetim_id
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Njoftimi nuk u gjet ose nuk ke leje ta hapësh." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      sukses: true,
      njoftimi: rows[0],
    });

  } catch (error) {
    console.error("Gabim gjatë leximit të njoftimit:", error);

    return NextResponse.json(
      { error: "Njoftimi nuk mund të shënohet si i lexuar." },
      { status: 500 }
    );
  }
}

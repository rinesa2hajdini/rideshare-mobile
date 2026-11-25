
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const profili = await profiliIm();

    if (!session?.user || !profili) {
      return NextResponse.json(
        { error: "Duhet të kyçesh për të dërguar kërkesë." },
        { status: 401 }
      );
    }

    if (profili.roli !== "udhetar") {
      return NextResponse.json(
        { error: "Vetëm udhëtarët mund të dërgojnë kërkesa." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const udhetimId = String(body.udhetimId ?? "");
    const vendtakimi = String(body.vendtakimi ?? "").trim();

    if (!/^[123]$/.test(udhetimId) || !vendtakimi || vendtakimi.length > 200) {
      return NextResponse.json(
        { error: "Të dhënat e kërkesës nuk janë valide." },
        { status: 400 }
      );
    }

    const sql = getSql();

    const udhetimet = await sql`
      SELECT id
      FROM udhetimet
      WHERE id = ${udhetimId}
        AND vende > 0
    `;

    if (udhetimet.length === 0) {
      return NextResponse.json(
        { error: "Udhëtimi nuk ka vende të lira." },
        { status: 409 }
      );
    }

    const rows = await sql`
      INSERT INTO kerkesat (
        udhetim_id,
        udhetar_id,
        vendtakimi
      )
      VALUES (
        ${udhetimId},
        ${profili.id},
        ${vendtakimi}
      )
      ON CONFLICT (udhetim_id, udhetar_id) DO NOTHING
      RETURNING id, udhetim_id, vendtakimi, statusi
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Ke dërguar tashmë kërkesë për këtë udhëtim." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { kerkesa: rows[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error("Gabim gjatë ruajtjes së kërkesës:", error);

    return NextResponse.json(
      { error: "Kërkesa nuk u ruajt. Provo përsëri." },
      { status: 500 }
    );
  }
}

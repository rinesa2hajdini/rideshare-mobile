
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSql } from "@/lib/db";


// GET - Lexon të preferuarat e përdoruesit
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !(session.user as { id?: string }).id) {
      return NextResponse.json(
        { error: "Duhet të kyçesh me GitHub." },
        { status: 401 }
      );
    }

    const githubId = (session.user as { id: string }).id;
    const sql = getSql();

    const rows = await sql`
      SELECT udhetim_id
      FROM udhetimet_favorit
      WHERE github_id = ${githubId}
    `;

    return NextResponse.json({
      favoritet: rows.map((row) => String(row.udhetim_id)),
    });
  } catch {
    return NextResponse.json(
      { error: "Favoritet nuk mund të lexohen." },
      { status: 503 }
    );
  }
}

// POST - Ruaj një udhëtim te të preferuarat
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !(session.user as { id?: string }).id) {
      return NextResponse.json(
        { error: "Duhet të kyçesh me GitHub." },
        { status: 401 }
      );
    }

    const githubId = (session.user as { id: string }).id;
    const body = await request.json();
    const udhetimId = String(body.udhetimId ?? "");

    if (!udhetimId) {
      return NextResponse.json(
        { error: "ID e udhëtimit mungon." },
        { status: 400 }
      );
    }

    const sql = getSql();

    const rows = await sql`
      INSERT INTO udhetimet_favorit (github_id, udhetim_id)
      SELECT ${githubId}, id
      FROM udhetimet
      WHERE id = ${udhetimId}
      ON CONFLICT (github_id, udhetim_id) DO NOTHING
      RETURNING udhetim_id
    `;

    if (rows.length === 0) {
      const existing = await sql`
        SELECT id
        FROM udhetimet
        WHERE id = ${udhetimId}
      `;

      if (existing.length === 0) {
        return NextResponse.json(
          { error: "Udhëtimi nuk u gjet." },
          { status: 404 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Udhëtimi nuk mund të ruhet. Provo përsëri." },
      { status: 503 }
    );
  }
}

// DELETE - Largo një udhëtim nga të preferuarat
export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !(session.user as { id?: string }).id) {
      return NextResponse.json(
        { error: "Duhet të kyçesh me GitHub." },
        { status: 401 }
      );
    }

    const githubId = (session.user as { id: string }).id;
    const body = await request.json();
    const udhetimId = String(body.udhetimId ?? "");

    if (!udhetimId) {
      return NextResponse.json(
        { error: "ID e udhëtimit mungon." },
        { status: 400 }
      );
    }

    const sql = getSql();

    await sql`
      DELETE FROM udhetimet_favorit
      WHERE github_id = ${githubId}
      AND udhetim_id = ${udhetimId}
    `;

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Udhëtimi nuk mund të largohet." },
      { status: 503 }
    );
  }
}

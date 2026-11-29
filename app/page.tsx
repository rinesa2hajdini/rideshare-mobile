
import Link from "next/link";
import { KartaUdhetimi } from "@/components/KartaUdhetimi";
import { HyrjaGitHub } from "@/components/HyrjaGitHub";
import { lexoUdhetimet, type Udhetim } from "@/lib/udhetimet";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSql } from "@/lib/db";

export const instant = false;

export default async function Home() {
  let udhetimet: Udhetim[];

  try {
    udhetimet = await lexoUdhetimet();
  } catch {
    return (
      <main>
        <h1>RideShare</h1>
        <HyrjaGitHub />
        <p role="alert">
          Nuk u lidhëm me databazën. Provo përsëri.
        </p>
        <a className="action" href="/">
          Provo përsëri
        </a>
      </main>
    );
  }

  let favoritet: string[] = [];

  try {
    const session = await getServerSession(authOptions);
    const githubId = (
      session?.user as { id?: string } | undefined
    )?.id;

    if (githubId) {
      const sql = getSql();

      const rows = await sql`
        SELECT udhetim_id
        FROM udhetimet_favorit
        WHERE github_id = ${githubId}
      `;

      favoritet = rows.map((row) => String(row.udhetim_id));
    }
  } catch {
    favoritet = [];
  }

  return (
    <main>
      <h1>RideShare · Udhëtimet për AAB</h1>
      <HyrjaGitHub />

      <p>
        <Link className="action" href="/panel">
          Njoftimet e mia
        </Link>
      </p>

      <p>Burimi: Neon · të dhëna fiktive për ushtrime</p>

      {udhetimet.length === 0 ? (
        <p>Nuk ka udhëtime për momentin.</p>
      ) : (
        <div className="trip-list">
          {udhetimet.map((udhetim: Udhetim) => (
            <KartaUdhetimi
              key={udhetim.id}
              udhetim={udhetim}
              fillimishtRuajtur={favoritet.includes(udhetim.id)}
            />
          ))}
        </div>
      )}
    </main>
  );
}


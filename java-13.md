# Java 13 – Gjashtë matje me Lighthouse

## 1. Faqja dhe konfigurimi

- Faqja e matur: `http://localhost:3000/`
- Faqja: Homepage – Udhëtimet për AAB.
- Mjeti: Lighthouse 13.6.0.
- Shfletuesi: Chromium 159.0.0.0.
- Pajisja e simuluar: Moto G Power.
- Rrjeti: Slow 4G.
- Mënyra: Navigation – Mobile – Performance.
- Serveri: Next.js në production mode (`npm.cmd run start`).

Janë realizuar tri matje para ndryshimit dhe tri matje pas ndryshimit, duke ruajtur të njëjtin konfigurim.

## 2. Matjet para ndryshimit

| Matja | Performance | FCP | LCP | TBT | CLS | Speed Index |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 97 | 0.6 s | 0.6 s | 210 ms | 0 | 1.0 s |
| 2 | 97 | 0.6 s | 0.6 s | 170 ms | 0 | 3.3 s |
| 3 | 95 | 0.6 s | 0.6 s | 220 ms | 0 | 3.3 s |
| **Mediana** | **97** | **0.6 s** | **0.6 s** | **210 ms** | **0** | **3.3 s** |

## 3. Ndryshimi i realizuar

Në `app/page.tsx` u optimizua marrja e të dhënave duke përdorur `Promise.all()` për ekzekutimin paralel të dy operacioneve të pavarura:

- Marrja e udhëtimeve nga databaza.
- Marrja e sesionit të përdoruesit.

Ky ndryshim synon të zvogëlojë pritjen gjatë ngarkimit të faqes. Struktura e JSX dhe funksionalitetet ekzistuese u ruajtën.

Pas ndryshimit, projekti u kontrollua me `npm.cmd run build` dhe build përfundoi me sukses.

## 4. Matjet pas ndryshimit

| Matja | Performance | FCP | LCP | TBT | CLS | Speed Index |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 97 | 0.6 s | 0.6 s | 210 ms | 0 | 1.1 s |
| 2 | 99 | 0.6 s | 0.6 s | 120 ms | 0 | 1.0 s |
| 3 | 98 | 0.6 s | 0.6 s | 150 ms | 0 | 1.1 s |
| **Mediana** | **98** | **0.6 s** | **0.6 s** | **150 ms** | **0** | **1.1 s** |

## 5. Krahasimi i rezultateve

| Metrika | Para | Pas |
|---|---:|---:|
| Performance | 97 | 98 |
| FCP | 0.6 s | 0.6 s |
| LCP | 0.6 s | 0.6 s |
| TBT | 210 ms | 150 ms |
| CLS | 0 | 0 |
| Speed Index | 3.3 s | 1.1 s |

Rezultatet tregojnë se mediana e Performance u rrit nga 97 në 98. TBT u zvogëlua me 60 ms, ndërsa Speed Index u përmirësua nga 3.3 s në 1.1 s. FCP, LCP dhe CLS mbetën të pandryshuara.

Ndryshimi përmirësoi disa rezultate të matjes, por nuk solli ndryshim të matur në LCP.

## 6. Testimi i regresionit

U testua pranimi i një kërkese për udhëtimin `java12-test`.

- Para pranimit kishte 1 vend të lirë.
- Kërkesa testuese #5 u pranua me sukses.
- Statusi u ndryshua nga `ne pritje` në `pranuar`.
- Numri i vendeve u zvogëlua nga 1 në 0.
- Pas pranimit, butoni `Prano` nuk u shfaq më.
- Pas kontrollit në Neon, numri i vendeve mbeti 0.
- Kërkesa vazhdoi të kishte statusin `pranuar`.
- Për kërkesën #5 u krijua vetëm një njoftim në tabelën `njoftimet`.

Testimi me një llogari të dytë të autentikuar nuk u realizua, për shkak se nuk ishte në dispozicion një llogari tjetër GitHub për testim.

## 7. Përfundimi

U realizuan gjashtë matje Lighthouse, tri para dhe tri pas optimizimit. Ndryshimi në `app/page.tsx` ruajti funksionalitetin e faqes dhe build përfundoi me sukses.

Rezultatet treguan përmirësim në medianën e Performance, TBT dhe Speed Index, ndërsa LCP dhe CLS mbetën të pandryshuara. Testimi i regresionit konfirmoi pranimin e kërkesës, ruajtjen e numrit të vendeve dhe krijimin e vetëm një njoftimi.
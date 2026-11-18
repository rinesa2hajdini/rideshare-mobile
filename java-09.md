
# RideShare — Java 9

## Çfarë ndërtova

Ndërtova funksionalitetin për ruajtjen dhe largimin e udhëtimeve nga të preferuarat. Përdoruesi duhet të jetë i kyçur me GitHub. Gjendja e butonit ndryshon menjëherë, ndërsa në rast dështimi rikthehet në gjendjen paraprake. Të dhënat ruhen në databazën Neon.

## Provat që bëra

### Prova 1: Ruajtja e suksesshme mbetet pas rifreskimit.

Hapat: U kyça me GitHub, ruajta udhëtimin e parë dhe rifreskova faqen.

Rezultati i pritur: Udhëtimi mbetet i ruajtur edhe pas rifreskimit.

Çfarë ndodhi: Testi kaloi. Udhëtimi mbeti i ruajtur pas rifreskimit.

### Prova 2: Gabimi i serverit nuk lë një sukses të rremë në ekran.

Hapat: E ndala përkohësisht serverin dhe provova të ruaj një udhëtim.

Rezultati i pritur: Butoni kthehet në gjendjen paraprake dhe shfaqet mesazhi i gabimit.

Çfarë ndodhi: Testi kaloi. U shfaq mesazhi "Failed to fetch", butoni u kthye në gjendjen paraprake dhe u shfaq opsioni "Provo përsëri".

### Prova 3: Klikimet e përsëritura nuk krijojnë kopje.

Hapat: Provova përsëri ruajtjen e një udhëtimi që ishte tashmë i ruajtur.

Rezultati i pritur: Nuk krijohen kopje të të njëjtit favorit.

Çfarë ndodhi: Butoni funksionoi normalisht. Databaza ka kufizimin UNIQUE për kombinimin e përdoruesit dhe udhëtimit, ndërsa butoni çaktivizohet gjatë kërkesës.

## Ku gjendet puna

Folderi kryesor i projektit RideShare.

File-t kryesorë:
- components/ButoniFavorite.tsx
- components/KartaUdhetimi.tsx
- app/api/favorite/route.ts
- app/page.tsx

Databaza: Neon PostgreSQL, tabela udhetimet_favorit.

Demonstrimi është testuar lokalisht në localhost:3000.

## Çfarë mbetet për përmirësim

Mesazhi "Failed to fetch" mund të paraqitet në gjuhën shqipe, në mënyrë që përdoruesi ta kuptojë më lehtë gabimin.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Përdora AI për udhëzime gjatë implementimit, kontrollimin e gabimeve dhe përgatitjen e testeve. Funksionalitetin e verifikova vetë duke ruajtur dhe larguar udhëtime, rifreskuar faqen, provuar pa kyçje dhe ndalur serverin për të simuluar dështimin.

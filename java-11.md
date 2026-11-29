# Java 11 – Njoftimet e personalizuara

## 1. Qëllimi

Qëllimi i kësaj jave ishte krijimi i një sistemi njoftimesh të personalizuara në aplikacionin RideShare.

Kur shoferi pranon një kërkesë, sistemi ruan një njoftim për udhëtarin përkatës. Udhëtari mund ta hapë njoftimin dhe të shohë detajet e kërkesës.

## 2. Implementimi

Gjatë kësaj jave u realizuan këto funksionalitete:

- Krijimi dhe ruajtja e njoftimit në databazën Neon.
- Ruajtja e ID-së së kërkesës dhe marrësit të njoftimit.
- Përdorimi i datës automatike të krijimit (`created_at`).
- Përdorimi i `read_at` për të dalluar njoftimet e lexuara nga ato të palexuara.
- Shfaqja e njoftimeve në panelin personal.
- Numërimi i njoftimeve të palexuara.
- Kontrolli automatik i njoftimeve çdo 5 sekonda.
- Shfaqja e një mesazhi kur vjen një njoftim i ri.
- Hapja e njoftimit dhe ridrejtimi te detajet e kërkesës.
- Shënimi i njoftimit si i lexuar vetëm pas konfirmimit nga serveri.
- Parandalimi i krijimit të njoftimeve të dyfishta për të njëjtën kërkesë.

Serveri kontrollon sesionin dhe përcakton marrësin nga të dhënat e kërkesës.

## 3. File-t kryesorë

- `app/api/kerkesat/[udhetimID]/prano/route.ts` – pranimi i kërkesës dhe krijimi i njoftimit.
- `app/api/njoftimet/route.ts` – leximi i njoftimeve.
- `app/api/njoftimet/[njoftimID]/route.ts` – shënimi i njoftimit si i lexuar.
- `app/kerkesa/[kerkesaID]/page.tsx` – faqja me detajet e kërkesës.
- `components/Njoftimet.tsx` – shfaqja dhe menaxhimi i njoftimeve.
- `app/panel/page.tsx` – paneli personal.

## 4. Testimi

U testuan këto funksionalitete:

1. Krijimi i një njoftimi testues në Neon.
2. Shfaqja e njoftimit në panelin personal.
3. Shfaqja e numrit të njoftimeve të palexuara.
4. Shënimi i njoftimit si i lexuar.
5. Ndryshimi i numrit të njoftimeve të palexuara nga 1 në 0.
6. Hapja e faqes me detajet e kërkesës.
7. Hapja e përsëritur e të njëjtit njoftim pa krijuar njoftim të ri.
8. Kontrolli në Neon që ekziston vetëm një njoftim dhe që data e leximit është ruajtur.

Të gjitha këto kontrolle kaluan.

**Shënim:** Testimi i listimit, leximit dhe hapjes u realizua me të dhëna testuese të futura përkohësisht në Neon. Pranimi i kërkesës përmes llogarisë së shoferit nuk u testua nga fillimi deri në fund me një llogari të dytë.

Pas testimit, të dhënat testuese u fshinë dhe u verifikua se databaza kishte 0 kërkesa dhe 0 njoftime.

## 5. Përfundimi

Java 11 mundësoi krijimin e një sistemi për njoftime personale, me ruajtje në databazë, numërim të njoftimeve të palexuara dhe hapje të detajeve të kërkesës.

Njoftimet ruhen në server dhe mund të hapen përsëri pa krijuar kopje të reja.
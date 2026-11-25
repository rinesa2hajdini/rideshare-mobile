# RideShare — Java 10
## Ruajtja e kërkesave dhe sinkronizimi automatik

### 1. Qëllimi

Qëllimi i Javës 10 ishte ndërtimi i sistemit për dërgimin, ruajtjen dhe pranimin e kërkesave për rezervimin e vendeve në udhëtimet e RideShare.

Të dhënat ruhen në databazën Neon dhe aplikacioni kontrollon automatikisht ndryshimet e statusit të kërkesës.

### 2. Çfarë u realizua?

- U krijua tabela `kerkesat` në databazën Neon.
- Kërkesat ruhen me ID të udhëtarit, ID të udhëtimit, vendtakimin dhe statusin.
- U krijua API për dërgimin e kërkesave.
- U krijua API për shfaqjen e kërkesave te shoferi.
- U krijua API për pranimin e kërkesave.
- U krijua API për kontrollimin e statusit të kërkesës.
- U implementua kontrollimi automatik çdo 5 sekonda.
- U implementua ruajtja lokale e gjendjes së fundit me `localStorage`.
- U implementua njoftimi për humbjen dhe rikthimin e lidhjes me internetin.

### 3. Testimet

#### Testi 1 — Dërgimi i kërkesës

**Hapat:**
1. U hap udhëtimi Fushë Kosovë – AAB.
2. U zgjodh vendtakimi Stacioni i autobuseve.
3. U dërgua kërkesa për rezervim.

**Pritshmëria:** Kërkesa të ruhet në databazë.

**Rezultati:** Kërkesa u ruajt me sukses dhe u shfaq te paneli i shoferit me statusin `ne pritje`.

#### Testi 2 — Pranimi i kërkesës

**Hapat:**
1. U hap paneli i shoferit.
2. U shfaq kërkesa e udhëtarit.
3. U shtyp butoni për pranimin e kërkesës.

**Pritshmëria:** Statusi të ndryshojë në `pranuar` dhe numri i vendeve të zvogëlohet.

**Rezultati:** Statusi ndryshoi në `pranuar`. Numri i vendeve të lira ndryshoi nga 1 në 0 dhe butoni për pranimin e kërkesës nuk u shfaq më.

#### Testi 3 — Sinkronizimi automatik

**Hapat:**
1. U hap faqja e kërkesës.
2. U kontrollua statusi pas pranimit nga shoferi.

**Pritshmëria:** Ndryshimet të shfaqen automatikisht pa rifreskuar faqen manualisht.

**Rezultati:** Statusi i kërkesës u shfaq si `pranuar`, ndërsa kontrollimi automatik vazhdoi çdo 5 sekonda.

#### Testi 4 — Funksionimi pa internet

**Hapat:**
1. U çaktivizua lidhja me internetin përmes opsionit Offline në shfletues.
2. U kontrollua gjendja e kërkesës.
3. U aktivizua përsëri lidhja me internetin.

**Pritshmëria:** Aplikacioni të shfaqë gjendjen e fundit të ruajtur dhe të rilidhet pas rikthimit të internetit.

**Rezultati:** Gjatë mungesës së internetit u shfaq mesazhi `Po rilidhemi... Po shfaqet gjendja e fundit e ruajtur.` Statusi, vendtakimi dhe numri i vendeve mbetën të dukshme. Pas rikthimit të internetit, mesazhi u largua dhe kontrollimi automatik vazhdoi.

### 4. Përfundimi

Gjatë Javës 10 u realizua ruajtja e kërkesave në databazën Neon, pranimi i tyre nga shoferi dhe sinkronizimi automatik i statusit.

Gjithashtu, u testua funksionimi pa internet dhe rikthimi i lidhjes, duke ruajtur gjendjen e fundit të kërkesës në pajisje.

Këto funksionalitete përbëjnë bazën e sistemit të rezervimit në aplikacionin RideShare.
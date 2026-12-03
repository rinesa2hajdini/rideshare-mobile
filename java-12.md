# Java 12 – Pranimi i vlefshëm dhe kontrolli i vendeve

## Qëllimi
Të sigurohet që vetëm shoferi i autorizuar mund të pranojë kërkesa dhe që numri i vendeve të lira të përditësohet saktë.

## Implementimi
- Kontrollohet sesioni dhe profili i përdoruesit.
- Vetëm shoferi i udhëtimit mund ta pranojë kërkesën.
- Kontrollohen ID-të dhe të dhënat e kërkesës.
- Pranimi dhe zbritja e vendit realizohen në një operacion SQL me kontrolle dhe bllokim të rreshtave.
- Kërkesat e pranuara më parë ose pa vende të lira refuzohen.
- Njoftimi krijohet vetëm për kërkesën e pranuar.
- Paneli i shoferit rifreskon statuset dhe numrin e vendeve të lira.

## Testimi
U përdorën të dhëna fiktive në Neon:
- Udhëtimi: `java12-test-02`
- Kërkesa #3: u pranua me sukses (`200`).
- Vendet e lira: nga 1 në 0.
- Kërkesa #4: u refuzua sepse nuk kishte vende (`409`).
- Kërkesa #4 mbeti në pritje.
- Kërkesa #3 kishte 1 njoftim.
- Kërkesa #4 kishte 0 njoftime.
- Profili i shoferit u rikthye në rolin fillestar `udhetar`.
- Të dhënat fiktive të testimit u fshinë.

## Ndërtimi
Komanda `npm.cmd run build` përfundoi me sukses.

## Përfundim
Kontrollet e pranimit, autorizimit, vendeve të lira dhe krijimit të njoftimeve u testuan me sukses. Testi i njëkohshëm i dy kërkesave për vendin e fundit nuk u krye veçmas.
> **ISKLJUČENO 21.12.2026.** Meta-in put za programere nije moguć (Facebook nalog deaktiviran). Objave idu preko Buffer-a, bez Facebook-a; uputstvo je u aplikaciji: `objave/BUFFER - uputstvo.md`. GitHub pokretanje „Instagram objave" je isključeno; program je ostavljen ovde ako zatreba kasnije.

# FormZen: automatske objave na Instagramu

GitHub svakog sata pogleda `objave/raspored.json` i objavi na Instagramu sve čije je vreme došlo. Šta je objavljeno beleži u `objave/objavljeno.json`, pa se ništa ne objavi dvaput. Claude priprema slike, klipove, tekstove i raspored, a ti ih samo odobriš.

Podešavanje se radi **jednom**, oko 30 minuta, najlakše na računaru u pregledaču (Chrome). Meta povremeno menja nazive dugmadi; ako nešto ne nađeš, napravi snimak ekrana i pošalji ga Claude-u.

**Ključ nikad ne šalji u razgovor, mejl ili poruku.** Upisuje se samo u GitHub, u „tajne" (korak 6).

---

## Korak 1. Instagram kao profesionalni nalog (2 min, na telefonu)

1. Otvori Instagram i uđi na nalog **formzen**.
2. Dodirni svoju sliku profila dole desno, pa **☰** gore desno.
3. **Tip naloga i alatke** (Account type and tools).
   - Ako piše **„Pređi na lični nalog"**, nalog je već profesionalni. Pređi na korak 2.
   - Ako piše **„Pređi na profesionalni nalog"**, dodirni ga.
4. Kategorija: „Aplikacija" ili „Zdravlje/lepota" ili „Fitnes". Dalje.
5. Tip: **Biznis**. Dalje do kraja; kontakt podatke možeš da preskočiš.
6. Proveri da je nalog **javan** (☰ → Privatnost naloga → „Privatni nalog" isključeno).

## Korak 2. Poslovni portfolio (3 min, na računaru)

Meta traži da aplikacija pripada „poslovnom portfoliju" (business portfolio). Besplatno je.

1. Otvori **business.facebook.com** i prijavi se svojim Facebook nalogom.
2. Ako te odmah pita da napraviš portfolio: klikni **Napravi poslovni portfolio** (Create a business portfolio).
   Ako ne pita: gore levo klikni na ime/meni → **Napravi poslovni portfolio**.
3. Popuni:
   - Ime portfolija: **FormZen**
   - Tvoje ime i prezime
   - Poslovni mejl: **podrska@formzen.app** (stiže ti u Gmail)
4. **Napravi** (Create). Potvrdi mejl ako Meta pošalje link.
5. Ako traži da dodaš Facebook stranicu, to **nije obavezno**: preskoči.

## Korak 3. Meta aplikacija (5 min)

1. Otvori **developers.facebook.com** → gore desno **Moje aplikacije** (My Apps).
   - Prvi put te pita da se registruješ kao programer: prihvati uslove, potvrdi broj telefona ili mejl. Besplatno je.
2. Klikni **Napravi aplikaciju** (Create App).
3. **Podaci o aplikaciji:** ime `FormZen objave`, mejl `podrska@formzen.app`. Dalje.
4. **Slučajevi upotrebe (Use cases):** izaberi **Upravljanje porukama i sadržajem na Instagramu** (Manage messaging & content on Instagram). Dalje.
5. **Poslovni portfolio (Business):** izaberi **FormZen** iz koraka 2. Dalje.
6. Pregled → **Napravi aplikaciju** (Create app). Može da traži tvoju Facebook lozinku.

Aplikacija ostaje u **razvojnom režimu** (Development). Tako treba: objavljuješ samo na svoj nalog, pa Meta-in pregled nije potreban.

## Korak 4. Instagram nalog kao tester (5 min)

1. U aplikaciji levo: **Slučajevi upotrebe** (Use cases) → kod „Manage messaging & content on Instagram" klikni **Prilagodi** (Customize).
2. Otvori karticu **API setup with Unified login**.
3. **Korak 1 na toj strani (Configure):** klikni **Create new configuration** (Napravi novu konfiguraciju).
   - Ime: `objave`
   - Vrsta ključa: **System-user access token** ako je ponuđeno
   - Trajanje ključa (expiration): **Never** (ne ističe), ako je ponuđeno
   - Dozvole (permissions): ostavi podrazumevane; obavezno da bude čekirano **instagram_content_publish** i **instagram_basic**
   - Sačuvaj (Create / Save)
4. **Korak 2 na toj strani (Generate access tokens):** klikni **Add account** i upiši **formzen** kao **Instagram Tester**.
5. Prihvati poziv na Instagramu, **u pregledaču na računaru**:
   instagram.com → prijavi se kao formzen → **Podešavanja** → **Dozvole za veb-sajtove** (Website permissions) → **Aplikacije i veb-sajtovi** → **Pozivi za testere** (Tester invites) → **Prihvati**.

## Korak 5. Ključ (2 min)

1. Vrati se na developers.facebook.com, ista strana (API setup with Unified login), korak „Generate access tokens".
2. Pored naloga formzen klikni **Generate token**.
3. Otvara se prozor: prijavi se na Instagram (ili Facebook) i **dozvoli** pristup aplikaciji FormZen objave.
4. Pojavi se dugačak niz slova i brojeva. **Kopiraj ga ceo** (dugme za kopiranje pored njega). Meta ga pokazuje **samo jednom**.
5. Ako piše i kada ključ ističe, zapamti to i javi Claude-u (samo datum, ne ključ).

## Korak 6. Ključ u GitHub (2 min)

1. Otvori **github.com/fitposaomil1-dotcom/fitposaomil1-dotcom.github.io**.
2. Gore **Settings** (Podešavanja) → levo **Secrets and variables** → **Actions**.
3. Zeleno dugme **New repository secret**.
4. **Name:** `IG_TOKEN` (tačno ovako, velikim slovima)
   **Secret:** nalepi ključ iz koraka 5.
5. **Add secret**. GitHub ga posle nikome ne prikazuje, ni tebi.

## Korak 7. Proba (1 min)

1. Isti sajt → gore kartica **Actions**.
2. Levo **Instagram objave** → desno **Run workflow** → u polje „rad" upiši `nalog` → zeleno **Run workflow**.
3. Sačekaj minut i osveži stranicu. Klikni poslednji red → **objave** → **Proveri nalog**.
   - Zeleno i piše **„Ključ radi. Nalog: @formzen. Vrsta ključa: nova (ne ističe)."**: gotovo je. Javi Claude-u.
   - Crveno: pošalji Claude-u snimak ekrana te poruke (u njoj nema ključa).

---

## Samo ako ključ ističe (vrsta „stara, 60 dana")

Ako proba napiše „stara (60 dana…)", GitHub mora da ga produžava sam svakog ponedeljka. Za to mu treba još jedna dozvola:

1. github.com → slika profila gore desno → **Settings** → skroz dole levo **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Ime: `FormZen objave`. Expiration: najduže ponuđeno.
3. Repository access: **Only select repositories** → `fitposaomil1-dotcom.github.io`.
4. Permissions → Repository permissions → **Secrets** → **Read and write**. Ništa drugo.
5. **Generate token**, kopiraj, pa ga sačuvaj kao tajnu kao u koraku 6, pod imenom `GH_TAJNE`.

---

## Raspored (ovo menja Claude)

`objave/raspored.json`:

```json
{ "objave": [
  { "id": "lansiranje", "kada": "2026-12-31T19:00:00+01:00", "tip": "slika",
    "fajlovi": ["2026-12/lansiranje.jpg"], "opis": "Tekst objave… #FormZen" }
]}
```

- `tip`: `slika`, `karusel` (2 do 10 slika ili klipova), `reel` (.mp4) ili `prica`.
- `fajlovi`: putanje unutar foldera `objave/` (slike samo JPG). Moraju biti na sajtu pre vremena objave.
- `kada`: srpsko vreme sa `+01:00`. GitHub proverava jednom na sat, oko 7 minuta posle punog sata, a ponekad kasni do pola sata.
- Objava koja zakasni više od 48 sati se preskače, da posle prekida ne izađe sve odjednom.
- Provera: `node objave/objavi.mjs proveri`.

## Ako nešto ne radi
- GitHub ti pošalje mejl kad objava ne uspe. Prosledi Claude-u snimak crvenog reda iz kartice Actions.
- Ključ prestaje da radi ako ukloniš aplikaciju iz portfolija ili prebaciš Instagram nalog u drugi portfolio. Tada ponovi korake 5 i 6.

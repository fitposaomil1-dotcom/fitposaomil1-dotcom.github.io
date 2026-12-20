# FormZen: automatske objave na Instagramu

GitHub svakog sata pogleda `objave/raspored.json` i objavi na Instagramu sve čije je vreme došlo. Šta je objavljeno beleži u `objave/objavljeno.json`, pa se ništa ne objavi dvaput. Ponedeljkom sam produži pristupni ključ još 60 dana, tako da ne ističe.

Ti jednom podesiš naloge (koraci ispod). Posle toga Claude priprema mesečni paket: slike, klipove, tekstove i raspored. Ti samo odobriš.

## Jednom: podešavanje (oko 20 minuta)

**Ključeve nikad ne šalji u razgovor.** Upisuješ ih samo u GitHub, u „tajne".

### 1. Instagram kao profesionalni nalog
U Instagram aplikaciji: Profil → ☰ → **Tip naloga i alatke** → **Pređi na profesionalni nalog** → **Biznis**, kategorija „Aplikacija" ili „Fitnes". Facebook stranica **nije potrebna**.

### 2. Meta aplikacija za objavljivanje
1. Otvori **developers.facebook.com** i prijavi se Facebook nalogom. Ako traži, registruj se kao programer (besplatno).
2. **Moje aplikacije** → **Napravi aplikaciju**. Ime: `FormZen objave`. Slučaj upotrebe: **upravljanje porukama i sadržajem na Instagramu** (Instagram API).
3. U aplikaciji otvori **Instagram** → **Podešavanje API-ja uz Instagram prijavu** (API setup with Instagram business login).
4. Kod „Generiši pristupne ključeve" dodaj Instagram nalog **formzen** i klikni **Generiši ključ**. Prijavi se na Instagram i dozvoli pristup.
5. Kopiraj ključ koji se pokaže (dugačak niz slova i brojeva). Odmah idi na korak 3.

Aplikacija može da ostane u razvojnom režimu, a Meta-in pregled nije potreban, jer objavljuješ samo na svoj nalog.

### 3. Ključ u GitHub
1. Otvori github.com/fitposaomil1-dotcom/fitposaomil1-dotcom.github.io → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
2. Ime: `IG_TOKEN`, vrednost: ključ iz koraka 2. Sačuvaj.

### 4. Dozvola da GitHub sam produžava ključ
1. github.com → slika profila → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Ime: `FormZen objave`. Rok: najduži ponuđeni. Repository access: **Only select repositories** → `fitposaomil1-dotcom.github.io`.
3. Permissions → Repository → **Secrets: Read and write**. Ništa drugo.
4. Generiši, kopiraj, pa ga sačuvaj kao novu tajnu kao u koraku 3, pod imenom `GH_TAJNE`.

### 5. Proba
GitHub → kartica **Actions** → **Instagram objave** → **Run workflow** → rad: `nalog` → **Run**. Za minut treba da piše „Ključ radi. Nalog: @formzen". Javi Claude-u kad je zeleno.

## Raspored (ovo menja Claude)

`objave/raspored.json`:

```json
{ "objave": [
  { "id": "lansiranje", "kada": "2026-12-31T19:00:00+01:00", "tip": "slika",
    "fajlovi": ["2026-12/lansiranje.jpg"], "opis": "Tekst objave… #FormZen" }
]}
```

- `tip`: `slika`, `karusel` (2 do 10 slika ili klipova), `reel` (.mp4) ili `prica`.
- `fajlovi`: putanje unutar foldera `objave/` (slike samo JPG). Sajt ih mora imati pre vremena objave.
- `kada`: srpsko vreme sa `+01:00`. GitHub proverava jednom na sat, oko 7 minuta posle punog sata, a ponekad kasni do pola sata.
- Objava koja zakasni više od 48 sati (npr. ključ nije radio) se preskače, da posle prekida ne izađe sve odjednom.
- Provera pre slanja: `node objave/objavi.mjs proveri`.

## Ako nešto ne radi
- GitHub ti pošalje mejl kad objava ne uspe. Otvori Actions i pogledaj crveni red ili ga prosledi Claude-u.
- Ako ključ istekne (npr. 60 dana bez produžavanja), ponovi korak 2.4–2.5 i korak 3.
- Instagram dozvoljava najviše 50 objava preko programa za 24 sata. Mi objavljujemo 2–3 nedeljno.

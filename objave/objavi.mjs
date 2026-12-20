// FormZen: automatske objave na Instagramu.
// Pokreće ga GitHub (.github/workflows/instagram.yml) svakog sata.
// Čita objave/raspored.json i objavljuje sve čije je vreme došlo, a još nisu objavljene.
// Šta je objavljeno beleži u objave/objavljeno.json.
//
// Ručno:  node objave/objavi.mjs proveri   -> proverava raspored i da li su slike na sajtu (bez ključa)
//         node objave/objavi.mjs nalog     -> proverava ključ (IG_TOKEN) i ispisuje ime naloga
//         node objave/objavi.mjs objavi    -> objavljuje ono čije je vreme došlo
//         node objave/objavi.mjs osvezi    -> produžava ključ još 60 dana i ispisuje novi (za GitHub tajnu)
import { readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const SAJT = 'https://formzen.app/objave/';
const API = 'https://graph.instagram.com';
const KASNJENJE_MAX_SATI = 48; // objava starija od ovoga se preskače (da se posle prekida ne objavi sve odjednom)
const TOKEN = process.env.IG_TOKEN || '';

const citaj = (f, d) => (existsSync(join(DIR, f)) ? JSON.parse(readFileSync(join(DIR, f), 'utf8')) : d);
const raspored = citaj('raspored.json', { objave: [] }).objave;
const objavljeno = citaj('objavljeno.json', {});
const sacuvaj = () => writeFileSync(join(DIR, 'objavljeno.json'), JSON.stringify(objavljeno, null, 2) + '\n');
const spava = (ms) => new Promise((r) => setTimeout(r, ms));
const url = (f) => (/^https?:\/\//.test(f) ? f : SAJT + f.split('/').map(encodeURIComponent).join('/'));
const jeVideo = (f) => /\.(mp4|mov)$/i.test(f);

function greskeRasporeda() {
  const g = [];
  const ids = new Set();
  raspored.forEach((o, i) => {
    const n = `objava ${i + 1} (${o.id || 'bez id'})`;
    if (!o.id) g.push(`${n}: nema "id"`);
    if (ids.has(o.id)) g.push(`${n}: "id" se ponavlja`);
    ids.add(o.id);
    if (!o.kada || Number.isNaN(Date.parse(o.kada))) g.push(`${n}: "kada" nije ispravan datum, npr. 2026-12-31T19:00:00+01:00`);
    if (!['slika', 'karusel', 'reel', 'prica'].includes(o.tip)) g.push(`${n}: "tip" mora biti slika, karusel, reel ili prica`);
    const f = o.fajlovi || [];
    if (!f.length) g.push(`${n}: nema fajlova`);
    if (o.tip === 'karusel' && (f.length < 2 || f.length > 10)) g.push(`${n}: karusel ima 2 do 10 fajlova`);
    if (o.tip !== 'karusel' && f.length > 1) g.push(`${n}: samo karusel ima više fajlova`);
    if (o.tip === 'reel' && !jeVideo(f[0] || '')) g.push(`${n}: reel mora biti .mp4`);
    f.forEach((x) => { if (/\.png$/i.test(x)) g.push(`${n}: Instagram prima samo JPG slike, ne PNG (${x})`); });
    if ((o.opis || '').length > 2200) g.push(`${n}: opis je duži od 2200 znakova`);
    if (((o.opis || '').match(/#/g) || []).length > 30) g.push(`${n}: više od 30 haštagova`);
  });
  return g;
}

async function ig(put, params = {}, metod = 'GET') {
  const p = new URLSearchParams({ ...params, access_token: TOKEN });
  const r = await fetch(`${API}/${put}${metod === 'GET' ? '?' + p : ''}`, metod === 'GET' ? {} : { method: metod, body: p });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Instagram ${put}: ${j.error?.message || r.status}`);
  return j;
}

async function cekajKontejner(id) {
  for (let i = 0; i < 60; i++) {
    const { status_code: s } = await ig(id, { fields: 'status_code' });
    if (s === 'FINISHED') return;
    if (s === 'ERROR' || s === 'EXPIRED') throw new Error(`Instagram nije prihvatio fajl (status ${s})`);
    await spava(10000);
  }
  throw new Error('Instagram predugo obrađuje fajl');
}

async function kontejner(uid, o) {
  const f = o.fajlovi;
  if (o.tip === 'karusel') {
    const deca = [];
    for (const x of f) {
      const d = await ig(`${uid}/media`, jeVideo(x) ? { media_type: 'VIDEO', video_url: url(x), is_carousel_item: 'true' } : { image_url: url(x), is_carousel_item: 'true' }, 'POST');
      await cekajKontejner(d.id);
      deca.push(d.id);
    }
    return ig(`${uid}/media`, { media_type: 'CAROUSEL', children: deca.join(','), caption: o.opis || '' }, 'POST');
  }
  if (o.tip === 'reel') return ig(`${uid}/media`, { media_type: 'REELS', video_url: url(f[0]), caption: o.opis || '', share_to_feed: 'true' }, 'POST');
  if (o.tip === 'prica') return ig(`${uid}/media`, jeVideo(f[0]) ? { media_type: 'STORIES', video_url: url(f[0]) } : { media_type: 'STORIES', image_url: url(f[0]) }, 'POST');
  return ig(`${uid}/media`, { image_url: url(f[0]), caption: o.opis || '' }, 'POST');
}

async function proveri() {
  const g = greskeRasporeda();
  for (const o of raspored) {
    for (const x of o.fajlovi || []) {
      const r = await fetch(url(x), { method: 'HEAD' }).catch(() => null);
      if (!r || !r.ok) g.push(`${o.id}: fajl još nije na sajtu: ${url(x)}`);
    }
  }
  const sad = Date.now();
  for (const o of [...raspored].sort((a, b) => Date.parse(a.kada) - Date.parse(b.kada))) {
    const st = objavljeno[o.id] ? 'objavljeno' : Date.parse(o.kada) <= sad ? 'na redu' : 'čeka';
    console.log(`${o.kada}  ${o.tip.padEnd(7)} ${o.id.padEnd(28)} ${st}`);
  }
  if (g.length) { console.log('\nPROBLEMI:\n- ' + g.join('\n- ')); process.exit(1); }
  console.log('\nRaspored je u redu.');
}

async function objavi() {
  const g = greskeRasporeda();
  if (g.length) throw new Error('Raspored ima greške:\n- ' + g.join('\n- '));
  const sad = Date.now();
  const naRedu = raspored.filter((o) => !objavljeno[o.id] && Date.parse(o.kada) <= sad);
  if (!naRedu.length) return console.log('Ništa nije na redu.');
  if (!TOKEN) throw new Error('Nema ključa IG_TOKEN');
  const { user_id: uid, username } = await ig('me', { fields: 'user_id,username' });
  console.log(`Nalog: @${username}`);
  let pao = false;
  for (const o of naRedu) {
    if (sad - Date.parse(o.kada) > KASNJENJE_MAX_SATI * 3600e3) {
      objavljeno[o.id] = { preskoceno: new Date().toISOString(), razlog: `kasni više od ${KASNJENJE_MAX_SATI} h` };
      console.log(`Preskočeno (prekasno): ${o.id}`);
      continue;
    }
    try {
      const k = await kontejner(uid, o);
      await cekajKontejner(k.id);
      const p = await ig(`${uid}/media_publish`, { creation_id: k.id }, 'POST');
      objavljeno[o.id] = { objavljeno: new Date().toISOString(), instagram_id: p.id };
      console.log(`Objavljeno: ${o.id}`);
    } catch (e) {
      pao = true;
      console.log(`GREŠKA kod ${o.id}: ${e.message}`);
    }
    sacuvaj();
  }
  if (pao) process.exit(1);
}

async function nalog() {
  if (!TOKEN) throw new Error('Nema ključa IG_TOKEN');
  const me = await ig('me', { fields: 'user_id,username,account_type' });
  console.log(`Ključ radi. Nalog: @${me.username} (${me.account_type})`);
  const lim = await ig(`${me.user_id}/content_publishing_limit`, { fields: 'quota_usage,config' }).catch(() => null);
  if (lim?.data?.[0]) console.log(`Objava preko programa u poslednja 24 h: ${lim.data[0].quota_usage} od ${lim.data[0].config?.quota_total ?? '?'}`);
}

async function osvezi() {
  if (!TOKEN) throw new Error('Nema ključa IG_TOKEN');
  const r = await fetch(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(TOKEN)}`);
  const j = await r.json();
  if (!r.ok || !j.access_token) throw new Error('Ključ nije produžen: ' + (j.error?.message || r.status));
  console.log(`Ključ produžen za ${Math.round(j.expires_in / 86400)} dana.`);
  // Novi ključ ide samo u fajl koji GitHub odmah upisuje u tajnu; nikad se ne ispisuje.
  if (process.env.GITHUB_ENV) { console.log(`::add-mask::${j.access_token}`); appendFileSync(process.env.GITHUB_ENV, `NOVI_IG_TOKEN=${j.access_token}\n`); }
}

const rad = { proveri, objavi, nalog, osvezi }[process.argv[2] || 'proveri'];
if (!rad) { console.log('Upotreba: node objave/objavi.mjs proveri|nalog|objavi|osvezi'); process.exit(2); }
rad().catch((e) => { console.error(e.message); process.exit(1); });

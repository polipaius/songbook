// node --test test/   (prende le funzioni dalla pagina, tra i titoli ACCORDI e VIEW, e tra UNIONE e SYNC)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const pezzo = (a, b) => html.slice(html.indexOf('/* ============================ ' + a), html.indexOf('/* ============================ ' + b));
const A = new Function(pezzo('ACCORDI', 'VIEW') + ';return {inRighe,inChordPro,mettiAccordo,renderLyrics,hasChords,eRigaAccordi};')();
const dati = JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8'));

test('aprire e salvare senza toccare niente lascia ogni canzone identica', () => {
  for (const s of dati.songs) { const o = new Map(); assert.equal(A.inChordPro(A.inRighe(s.body, o), o), s.body, s.id); }
});

test('gli accordi stanno sulla riga sopra, alla colonna giusta', () => {
  assert.equal(A.inRighe('[C]I see you [F]clear,'), 'C         F\nI see you clear,');
  assert.equal(A.inChordPro('C         F\nI see you clear,'), '[C]I see you [F]clear,');
  assert.equal(A.inChordPro('Am\nlift'), '[Am]lift');
  assert.equal(A.inChordPro('  G\nlifting'), 'li[G]fting');
});

test('cambiare una riga non tocca le altre', () => {
  const o = new Map(), body = '[Am]I [G]am\n[Am] uno due';
  const righe = A.inRighe(body, o);
  assert.equal(righe, 'Am G\nI am\nAm\n uno due');
  assert.equal(A.inChordPro(righe.replace('due', 'tre'), o), '[Am]I [G]am\n[Am] uno tre');
  assert.equal(A.inChordPro(righe), '[Am]I [G]am\n[Am] uno due'); // stretti: tornano sulla loro parola
});

test('accordi oltre la fine della riga, da soli, e prima di una sezione', () => {
  assert.equal(A.inChordPro('Am      G\nciao'), '[Am]ciao    [G]');
  assert.equal(A.inRighe('[Am]ciao    [G]'), 'Am      G\nciao');
  assert.equal(A.inChordPro('Am  G  C\n\n[Chorus]\nF\n[Verse 2]'), '[Am]  [G]  [C]\n\n[Chorus]\n[F]\n[Verse 2]');
  assert.match(A.renderLyrics('[Am]  [G]  [C]'), /soloacc/);
  assert.match(A.renderLyrics('[C]Hello [G]'), /chorded/); // prima diventava il titolo di una sezione
  assert.match(A.renderLyrics('[Verse 1]'), /class="sec">Verse 1</);
});

test('le parole normali non diventano accordi', () => {
  for (const l of ['I am', 'A new day', 'Do you see', 'E poi', '']) assert.equal(A.eRigaAccordi(l), false, l);
  for (const l of ['Am', 'Am  G/B   F#m7 Cadd9', '  Bb']) assert.equal(A.eRigaAccordi(l), true, l);
  assert.equal(A.hasChords('Chords: Am, Dm\n\nciao'), false);
});

test('tocco sulla parola: mette, cambia, toglie', () => {
  const t = 'I see you clear';
  let r = A.mettiAccordo(t, 13, 'F'); // dentro «clear»
  assert.deepEqual(r, { testo: '          F\nI see you clear', pos: 22 });
  assert.equal(r.testo.slice(r.pos), 'clear');
  r = A.mettiAccordo(r.testo, 12 + 5, 'C'); // fine di «see»
  assert.equal(r.testo, '  C       F\nI see you clear');
  assert.equal(r.testo.slice(r.pos), 'see you clear');
  r = A.mettiAccordo(r.testo, r.testo.length, 'G'); // in fondo alla riga: cambia F in G
  assert.equal(r.testo, '  C       G\nI see you clear');
  r = A.mettiAccordo(r.testo, 3, 'C'); // cursore sulla riga degli accordi, sopra «see»: lo toglie
  assert.equal(r.testo, '          G\nI see you clear');
  r = A.mettiAccordo(r.testo, r.testo.length, 'G');
  assert.equal(r.testo, t); assert.equal(t.slice(r.pos), 'clear');
  assert.equal(A.mettiAccordo('[Verse 1]\n', 3, 'G'), null);
  assert.equal(A.mettiAccordo('', 0, 'G'), null);
});

test('sul telefono si va a capo tra le parole', () => {
  const h = A.renderLyrics('[Am] You stood li[G]fting up');
  assert.equal((h.match(/class="w"/g) || []).length, 4);
  assert.match(h, /<span class="ch stretto">Am<\/span><span class="ly"> You /);
  assert.match(h, /li<\/span><\/span><span class="seg"><span class="ch stretto">G</);
  assert.match(A.renderLyrics('[Am]I [Dm]am here'), /class="ch">Am<.*class="ch stretto">Dm</); // stretti: il primo tiene il suo posto
});

/* ---------- unione tra dispositivi ---------- */
const U = new Function(pezzo('UNIONE', 'SYNC') + ';return {differenze,applicaOps,perse,primoCollegamento};')();
const c = (id, body, agg) => ({ id, lang: 'en', title: id, body, ...(agg ? { agg } : {}) });
const st = (songs, playlists = []) => ({ songs, playlists });

test('differenze e applicaOps si corrispondono', () => {
  const da = st([c('a', '1'), c('b', '2')], [{ id: 'p', name: 'P', songIds: ['a'] }]);
  const a = st([c('n', 'x'), c('a', '1'), c('b', '3')], [{ id: 'p', name: 'P', songIds: ['b', 'a'] }]);
  assert.equal(U.differenze(da, da).length, 0);
  assert.deepEqual(U.applicaOps(da, U.differenze(da, a)), a);
  assert.deepEqual(U.applicaOps(a, U.differenze(a, da)), da);
});

test('primo collegamento: le modifiche di qui salgono, niente si perde e niente si cancella', () => {
  const partenza = st([c('a', '1'), c('b', '2'), c('d', '4')]);
  const online = st([c('a', '1'), c('b', 'online'), c('d', 'online')]);
  const qui = st([c('nuova', 'x'), c('a', '[Am]1'), c('b', '[G]2')]); // d non c'è, qui
  const ops = U.primoCollegamento(partenza, qui, online, 'z');
  assert.deepEqual(ops.map(o => [o.op, o.doc.id, o.doc.title, o.doc.body]), [
    ['canzone', 'nuova', 'nuova', 'x'], ['canzone', 'a', 'a', '[Am]1'], ['canzone', 'b-z', 'b (altra versione)', '[G]2'],
  ]);
  assert.deepEqual(U.primoCollegamento(partenza, partenza, online, 'z'), []);
});

test('archiviare è una modifica come le altre, e non crea doppioni al primo collegamento', () => {
  const arch = (s, v = true) => ({ ...s, archiviata: v });
  const da = st([c('a', '1'), c('b', '2')]), a = st([arch(c('a', '1')), c('b', '2')]);
  assert.deepEqual(U.differenze(da, a), [{ op: 'canzone', doc: arch(c('a', '1')) }]);
  assert.equal(U.differenze(a, st([arch(c('a', '1'), false), c('b', '2')])).length, 1);
  assert.equal(U.differenze(da, st([arch(c('a', '1'), false), c('b', '2')])).length, 0); // mai archiviata = ripristinata
  const online = st([c('a', '[Am]1', 9), c('b', '2')]);
  assert.deepEqual(U.primoCollegamento(da, a, online, 'z'), [{ op: 'canzone', doc: arch(c('a', '[Am]1', 9)) }]);
});

test('una modifica persa online viene rimandata, una sola volta', () => {
  const base = st([c('a', 'mia', 5), c('b', 'vecchia', 3)]);
  assert.deepEqual(U.perse(base, st([c('a', 'prima', 2), c('b', 'altra', 9)]), []).map(o => o.doc.body), ['mia']);
  assert.deepEqual(U.perse(base, st([c('a', 'prima', 2)]), [{ op: 'canzone', doc: { id: 'a' } }]), []);
  assert.deepEqual(U.perse(base, st([c('a', 'mia', 6), c('b', 'x', 3)]), []), []);
});

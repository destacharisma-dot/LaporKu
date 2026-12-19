/* ===== LaporKu – script.js ===== */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Data ---------- */
const KEY = 'laporku.v1';
const SEED = [
  {id:1,title:'Jalan berlubang di depan SDN 3 Gamalama',cat:'Jalan Rusak',loc:'Toboko',addr:'Jl. Pertamina, Toboko',date:'12 Des 2026',st:'Diproses',
   desc:'Lubang cukup dalam dan sering membuat pengendara motor terjatuh, terutama saat hujan.',times:['12 Des, 09.12','14 Des, 13.40'],
   reply:'Laporan sudah kami terima dan tim PUPR akan melakukan perbaikan dalam 3 hari kerja.'},
  {id:2,title:'Lampu jalan mati sejak seminggu lalu',cat:'Penerangan',loc:'Sasa',addr:'Jl. Sasa Raya, Sasa',date:'10 Des 2026',st:'Menunggu',
   desc:'Jalan menjadi gelap dan rawan kecelakaan saat malam hari.',times:['10 Des, 19.30']},
  {id:3,title:'Sampah menumpuk di pinggir pasar',cat:'Sampah',loc:'Gambesi',addr:'Pasar Gambesi',date:'28 Nov 2026',st:'Selesai',
   desc:'Sampah belum diangkut beberapa hari dan mulai berbau.',times:['28 Nov, 08.05','29 Nov, 10.15','30 Nov, 16.00']},
  {id:4,title:'Pipa air bocor di Jl. Pertamina',cat:'Air Bersih',loc:'Ngade',addr:'Jl. Pertamina, Ngade',date:'20 Nov 2026',st:'Selesai',
   desc:'Air terus mengalir ke jalan dan membuat aliran air warga kecil.',times:['20 Nov, 07.40','21 Nov, 09.00','22 Nov, 15.30']}
];
const STEPS = ['Laporan diterima','Sedang diproses petugas','Selesai ditangani'];
const REPLY = {
  Menunggu:'Laporan kamu sudah masuk dan menunggu verifikasi petugas.',
  Diproses:'Laporan sudah kami terima dan sedang ditangani petugas terkait.',
  Selesai:'Laporan sudah selesai ditangani. Terima kasih sudah melapor.'
};

let data = load();
let user = {name:'User', email:'user@email.com'};
let filter = 'Semua';
let photoURL = '';

function load(){
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v) && v.length) return v; } catch(e){}
  return JSON.parse(JSON.stringify(SEED));
}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(data.map(({img, ...r}) => r))); } catch(e){} }

/* ---------- Navigasi antar layar ---------- */
const NAV = ['home','list','profile'];
function go(name){
  $$('.screen').forEach(s => s.classList.remove('active'));
  const el = $('#s-' + name);
  el.classList.add('active');
  const hasNav = NAV.includes(name);
  el.classList.toggle('has-nav', hasNav);
  $('#bnav').hidden = !hasNav;
  $$('#bnav [data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === name));
  const body = $('.body', el); if (body) body.scrollTop = 0;
  if (name === 'home') renderHome();
  if (name === 'list') renderList();
  if (name === 'profile') renderProfile();
}

/* ---------- Tampilan ---------- */
const card = c => `
  <button class="card item" data-id="${c.id}">
    <div class="row"><span>${esc(c.cat)}</span><span class="badge b-${c.st}">${c.st}</span></div>
    <b>${esc(c.title)}</b>
    <div class="meta"><svg class="i"><use href="#i-pin"/></svg>${esc(c.loc)} • ${esc(c.date)}</div>
  </button>`;

function renderHome(){
  $('#greet').textContent = 'Halo, ' + user.name.split(' ')[0];
  $('#home-list').innerHTML = data.slice(0, 2).map(card).join('') || '<p class="empty">Belum ada pengaduan.</p>';
}
function renderList(){
  const rows = data.filter(c => filter === 'Semua' || c.st === filter);
  $('#full-list').innerHTML = rows.map(card).join('') ||
    `<p class="empty">Belum ada pengaduan ${filter === 'Semua' ? '' : 'dengan status ' + filter.toLowerCase()}.<br>Buat pengaduan baru dari Beranda.</p>`;
  $$('#chips .chip').forEach(b => b.classList.toggle('on', b.dataset.filter === filter));
}
function renderDetail(id){
  const c = data.find(x => x.id === id); if (!c) return;
  const done = {Menunggu:1, Diproses:2, Selesai:3}[c.st];
  const photo = c.img ? `<img src="${c.img}" alt="Foto bukti">` : '<svg class="i xl"><use href="#i-camera"/></svg>';
  $('#detail').innerHTML = `
    <div class="photo">${photo}</div>
    <div class="row-between"><small class="muted">${esc(c.cat)}</small><span class="badge b-${c.st}">${c.st}</span></div>
    <h2 style="font-size:19px">${esc(c.title)}</h2>
    <div class="meta"><svg class="i"><use href="#i-pin"/></svg>${esc(c.addr || c.loc)} • ${esc(c.date)}</div>
    <p>${esc(c.desc || 'Tidak ada deskripsi.')}</p>
    <h3>Status Penanganan</h3>
    <div class="steps">${STEPS.map((s, i) => `
      <div class="step ${i < done ? '' : 'todo'}"><span class="dot"><svg class="i"><use href="#i-check"/></svg></span>
        <div><b>${s}</b><small>${i < done ? esc((c.times || [])[i] || c.date) : 'Menunggu'}</small></div></div>`).join('')}
    </div>
    <div class="reply"><b>Tanggapan Petugas</b>${esc(c.reply || REPLY[c.st])}</div>`;
  go('detail');
}
function renderProfile(){
  $('#p-name').textContent = user.name;
  $('#p-mail').textContent = user.email;
  $('#p-ava').textContent = user.name.charAt(0).toUpperCase();
  $('#st-all').textContent = data.length;
  $('#st-proc').textContent = data.filter(c => c.st === 'Diproses').length;
  $('#st-done').textContent = data.filter(c => c.st === 'Selesai').length;
}

/* ---------- Pesan singkat ---------- */
let tt;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Klik (satu pintu untuk semua tombol) ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  let x;
  if ((x = t.closest('[data-cat]'))) { resetForm(); $('#f-cat').value = x.dataset.cat; return go('form'); }
  if ((x = t.closest('[data-go]'))) { if (x.dataset.go === 'form') resetForm(); return go(x.dataset.go); }
  if ((x = t.closest('[data-id]'))) return renderDetail(+x.dataset.id);
  if ((x = t.closest('[data-filter]'))) { filter = x.dataset.filter; return renderList(); }
  if ((x = t.closest('[data-toast]'))) return toast(x.dataset.toast);
});

/* ---------- Login, Daftar & Kode Verifikasi ---------- */
let pending = null;   // data sementara sebelum kode dibenarkan
let kode = '';
const emailOk = v => /^\S+@\S+\.\S+$/.test(v);

function kirimKode(p){
  pending = p;
  kode = String(Math.floor(100000 + Math.random() * 900000)); // 6 digit acak
  $('#v-mail').textContent = p.email;
  $('#v-sim').textContent = 'Mode simulasi (tanpa server email): kode kamu ' + kode;
  $('#v-code').value = ''; $('#v-err').textContent = '';
  go('verify');
  $('#v-code').focus();
}

$('#btn-login').addEventListener('click', () => {
  const email = $('#l-email').value.trim();
  if (!emailOk(email)) return ($('#l-err').textContent = 'Masukkan email yang valid, contoh: nama@email.com');
  $('#l-err').textContent = '';
  kirimKode({name: email.split('@')[0], email});
});

$('#btn-register').addEventListener('click', () => {
  const name = $('#r-name').value.trim(), email = $('#r-email').value.trim();
  if (!name) return ($('#r-err').textContent = 'Nama lengkap belum diisi.');
  if (!emailOk(email)) return ($('#r-err').textContent = 'Masukkan email yang valid, contoh: nama@email.com');
  $('#r-err').textContent = '';
  kirimKode({name, email});
});

$('#btn-verify').addEventListener('click', () => {
  if ($('#v-code').value.trim() !== kode) return ($('#v-err').textContent = 'Kode salah. Periksa lagi atau kirim ulang kode.');
  user = pending;
  go('home');
});
$('#btn-resend').addEventListener('click', () => kirimKode(pending));
$('#btn-logout').addEventListener('click', () => go('login'));

/* ---------- Form pengaduan ---------- */
function resetForm(){
  ['f-title','f-desc','f-loc'].forEach(i => $('#' + i).value = '');
  $('#f-cat').value = ''; $('#f-photo').value = ''; $('#f-err').textContent = '';
  photoURL = ''; $('#upload-img').hidden = true; $('#upload-empty').hidden = false;
}
$('#f-photo').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  if (f.size > 5 * 1024 * 1024) { e.target.value = ''; return ($('#f-err').textContent = 'Ukuran foto maksimal 5 MB.'); }
  $('#f-err').textContent = '';
  photoURL = URL.createObjectURL(f);
  $('#upload-img').src = photoURL; $('#upload-img').hidden = false; $('#upload-empty').hidden = true;
});
$('#btn-send').addEventListener('click', () => {
  const title = $('#f-title').value.trim(), cat = $('#f-cat').value, loc = $('#f-loc').value.trim(), err = $('#f-err');
  if (!title) return (err.textContent = 'Judul pengaduan belum diisi.');
  if (!cat) return (err.textContent = 'Pilih kategori dulu.');
  if (!loc) return (err.textContent = 'Lokasi kejadian belum diisi.');
  const now = new Date();
  const date = now.toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'});
  const clock = now.toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'}).replace(':', '.');
  data.unshift({id: Date.now(), title, cat, loc: loc.split(',').pop().trim(), addr: loc, date, st: 'Menunggu',
    desc: $('#f-desc').value.trim(), times: [date.split(' ').slice(0, 2).join(' ') + ', ' + clock], img: photoURL});
  save(); filter = 'Semua';
  go('list'); toast('Pengaduan terkirim');
});

/* ---------- Reset data contoh ---------- */
$('#btn-reset').addEventListener('click', () => {
  data = JSON.parse(JSON.stringify(SEED)); save(); renderProfile(); toast('Data contoh dikembalikan');
});

go('splash');

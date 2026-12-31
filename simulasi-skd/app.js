"use strict";
/* Lazy load bank soal: BANK_MANIFEST (daftar file chunk, jumlah soal, dan
   topik per bagian) di-inject build-deploy.py. Bank bagian hanya diunduh
   saat sesi/detail riwayat membutuhkannya, bukan di start screen. */
var BANK_MANIFEST = {"TWK":{"count":695,"files":["bank-twk-1.js","bank-twk-2.js","bank-twk-3.js","bank-twk-4.js","bank-twk-5.js","bank-twk-6.js","bank-twk-7.js","bank-twk-8.js"],"vars":["__BANK_TWK_1","__BANK_TWK_2","__BANK_TWK_3","__BANK_TWK_4","__BANK_TWK_5","__BANK_TWK_6","__BANK_TWK_7","__BANK_TWK_8"],"topics":[{"name":"Pancasila","count":116},{"name":"UUD 1945","count":112},{"name":"NKRI","count":99},{"name":"Bhinneka Tunggal Ika","count":95},{"name":"Nasionalisme & Bela Negara","count":112},{"name":"Bahasa Indonesia","count":93},{"name":"Integritas","count":68}]},"TIU":{"count":786,"files":["bank-tiu-1.js","bank-tiu-2.js","bank-tiu-3.js","bank-tiu-4.js","bank-tiu-5.js","bank-tiu-6.js","bank-tiu-7.js"],"vars":["__BANK_TIU_1","__BANK_TIU_2","__BANK_TIU_3","__BANK_TIU_4","__BANK_TIU_5","__BANK_TIU_6","__BANK_TIU_7"],"topics":[{"name":"Penalaran Induktif","count":204},{"name":"Perbandingan Kuantitatif","count":111},{"name":"Numerik","count":198},{"name":"Penalaran Deduktif","count":76},{"name":"Kemampuan Verbal","count":47},{"name":"Figural Serial","count":50},{"name":"Figural Analogi","count":50},{"name":"Figural Matriks","count":50}]},"TKP":{"count":1089,"files":["bank-tkp-1.js","bank-tkp-2.js","bank-tkp-3.js","bank-tkp-4.js","bank-tkp-5.js","bank-tkp-6.js","bank-tkp-7.js","bank-tkp-8.js","bank-tkp-9.js","bank-tkp-10.js","bank-tkp-11.js","bank-tkp-12.js","bank-tkp-13.js","bank-tkp-14.js"],"vars":["__BANK_TKP_1","__BANK_TKP_2","__BANK_TKP_3","__BANK_TKP_4","__BANK_TKP_5","__BANK_TKP_6","__BANK_TKP_7","__BANK_TKP_8","__BANK_TKP_9","__BANK_TKP_10","__BANK_TKP_11","__BANK_TKP_12","__BANK_TKP_13","__BANK_TKP_14"],"topics":[{"name":"Pelayanan Publik","count":186},{"name":"Profesionalisme","count":183},{"name":"Jejaring Kerja","count":184},{"name":"Sosial Budaya","count":179},{"name":"Adaptasi TIK","count":180},{"name":"Anti Radikalisme","count":177}]},"TRYOUT":{"count":35,"files":["bank-tryout.js"],"vars":["__TRYOUT_TIU_VOL2"],"topics":[]}};
var BANKS = {TWK:null, TIU:null, TKP:null};
var SECTIONS = {
  TWK:{label:"TWK", full:"Tes Wawasan Kebangsaan", count:30, minutes:30, pg:65,  max:150, weighted:false},
  TIU:{label:"TIU", full:"Tes Intelegensia Umum",  count:35, minutes:35, pg:80,  max:175, weighted:false},
  TKP:{label:"TKP", full:"Tes Karakteristik Pribadi", count:45, minutes:30, pg:166, max:225, weighted:true}
};
var SECTION_ORDER = ["TWK","TIU","TKP"];
var TRYOUT_TIU_VOL2 = null;
var LETTERS = ["A","B","C","D","E"];

function $(id){return document.getElementById(id);}
/* Acak sungguhan tiap sesi: crypto bila tersedia, Math.random sebagai cadangan. */
function randFloat(){
  try{
    if(window.crypto && window.crypto.getRandomValues){
      var buf=new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0]/4294967296;
    }
  }catch(e){}
  return Math.random();
}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(randFloat()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function fmtTime(sec){sec=Math.max(0,Math.round(sec));var m=Math.floor(sec/60),s=sec%60;return m+":"+(s<10?"0":"")+s;}
/* ---------- lazy load bank per bagian ---------- */
var bankPromises = {};
var bankAttempts = {};
function bankLabel(key){ return key==="TRYOUT" ? "Try Out TIU Vol. 2" : key; }
function loadScriptFile(src, attempt){
  return new Promise(function(resolve, reject){
    var el = document.createElement("script");
    el.src = attempt>0 ? src+"?retry="+attempt+"-"+Date.now() : src;
    el.onload = function(){ resolve(); };
    el.onerror = function(){ el.remove(); reject(new Error(src)); };
    document.head.appendChild(el);
  });
}
function loadBank(key){
  if(key==="TRYOUT" && TRYOUT_TIU_VOL2) return Promise.resolve(TRYOUT_TIU_VOL2);
  if(key!=="TRYOUT" && BANKS[key]) return Promise.resolve(BANKS[key]);
  if(bankPromises[key]) return bankPromises[key];
  var man = BANK_MANIFEST[key];
  if(!man) return Promise.reject(new Error("manifest "+key));
  bankAttempts[key] = (bankAttempts[key]||0) + 1;
  var attempt = bankAttempts[key];
  bankPromises[key] = Promise.all(man.files.map(function(f){ return loadScriptFile(f, attempt-1); }))
    .then(function(){
      var items = [];
      man.vars.forEach(function(v){
        if(!Array.isArray(window[v])) throw new Error(v);
        items = items.concat(window[v]);
      });
      if(items.length !== man.count) throw new Error(key+" "+items.length+"/"+man.count);
      if(key==="TRYOUT") TRYOUT_TIU_VOL2 = items; else BANKS[key] = items;
      delete bankPromises[key];
      return items;
    })
    .catch(function(err){ delete bankPromises[key]; throw err; });
  return bankPromises[key];
}
function ensureBanks(keys){
  return Promise.all(keys.map(loadBank));
}
var loadBusy = false;
function setLoadStatus(text){
  var el = $("load-status");
  if(!el) return;
  if(text){ el.innerHTML = '<span class="spinner" aria-hidden="true"></span>'+esc(text); el.classList.remove("hidden"); }
  else el.classList.add("hidden");
}
/* Jalankan aksi yang butuh bank: tampilkan status memuat, dan bila unduhan
   gagal (mis. offline sebelum bank pernah dibuka) tampilkan dialog error
   dengan tombol Coba lagi. Sesi tidak pernah mulai dengan bank parsial. */
function withBanks(keys, label, action){
  if(loadBusy) return;
  var need = keys.filter(function(k){ return k==="TRYOUT" ? !TRYOUT_TIU_VOL2 : !BANKS[k]; });
  if(!need.length){ action(); return; }
  loadBusy = true;
  var startBtn = $("btn-start");
  var startHTML = startBtn ? startBtn.innerHTML : "";
  if(startBtn){ startBtn.disabled = true; startBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span>Memuat bank soal\u2026'; }
  setLoadStatus("Memuat bank "+need.map(bankLabel).join(", ")+"\u2026");
  ensureBanks(keys).then(function(){
    loadBusy = false;
    setLoadStatus(null);
    if(startBtn){ startBtn.disabled = false; startBtn.innerHTML = startHTML; }
    action();
  }).catch(function(){
    loadBusy = false;
    setLoadStatus(null);
    if(startBtn){ startBtn.disabled = false; startBtn.innerHTML = startHTML; }
    showDialog("Bank soal belum bisa dimuat",
      "Bank soal "+need.map(bankLabel).join(", ")+" belum bisa diunduh. Periksa koneksi internet kamu, lalu coba lagi. "+
      "Bagian yang sudah pernah dibuka di perangkat ini tetap bisa dipakai offline.",
      "Coba lagi",
      function(){ withBanks(keys, label, action); },
      "Batal");
  });
}
/* ---------- icons (Lucide-style inline SVG) ---------- */
var ICON_PATHS = {
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  play:'<path d="m6 3 14 9-14 9V3z"/>',
  hash:'<path d="M4 9h16"/><path d="M4 15h16"/><path d="M10 3 8 21"/><path d="m16 3-2 18"/>',
  landmark:'<path d="M3 22h18"/><path d="M6 18v-7M10 18v-7M14 18v-7M18 18v-7"/><path d="m12 2 8 5H4l8-5z"/>',
  calc:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  "check-circle":'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  "x-circle":'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  dashed:'<circle cx="12" cy="12" r="10" stroke-dasharray="4 4"/>',
  bulb:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  filter:'<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  "chevron-left":'<path d="m15 18-6-6 6-6"/>',
  trash:'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'
};
var SECTION_ICONS = {TWK:"landmark", TIU:"calc", TKP:"users"};
function icon(name, size){
  size = size || 16;
  return '<svg class="ic" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON_PATHS[name]+'</svg>';
}


/* ---------- sampling: topic-balanced, acak tiap sesi, anti-repeat antar sesi ----------
   Riwayat id soal yang sudah muncul disimpan per bagian (localStorage, dengan
   cadangan memori bila storage diblokir). Soal yang belum pernah muncul diambil
   duluan; soal lama hanya dipakai lagi bila bank bagian itu sudah habis, dan
   yang paling lama tidak muncul didahulukan. Begitu seluruh bank satu bagian
   sudah terpakai, riwayat direset menyisakan soal sesi terakhir, jadi sesi
   berikutnya tetap menghindari soal yang baru saja dikerjakan. */
var SEEN_KEY = "simulasi-skd-seen-v1";
var seenCache = null;
function loadSeen(){
  if(seenCache) return seenCache;
  seenCache = {TWK:[], TIU:[], TKP:[]};
  try{
    var raw = window.localStorage.getItem(SEEN_KEY);
    if(raw){
      var parsed = JSON.parse(raw);
      SECTION_ORDER.forEach(function(sec){
        if(!parsed || !Array.isArray(parsed[sec])) return;
        if(!BANKS[sec]){ seenCache[sec] = parsed[sec].slice(); return; }
        var valid = {};
        BANKS[sec].forEach(function(q){ valid[q.id] = true; });
        var kept = {};
        seenCache[sec] = parsed[sec].filter(function(id){
          if(!valid[id] || kept[id]) return false;
          kept[id] = true;
          return true;
        });
      });
    }
  }catch(e){}
  return seenCache;
}
function saveSeen(){
  try{ window.localStorage.setItem(SEEN_KEY, JSON.stringify(seenCache)); }catch(e){}
}
function recordSeen(sec, picked){
  var pickedIds = picked.map(function(q){ return q.id; });
  var seen = loadSeen()[sec].filter(function(id){ return pickedIds.indexOf(id) < 0; })
    .concat(pickedIds);
  if(seen.length >= BANKS[sec].length) seen = pickedIds.slice();
  loadSeen()[sec] = seen;
  saveSeen();
}
/* Pisahkan pool: yang belum pernah muncul (diacak), dan yang sudah muncul
   dari yang paling lama tidak terlihat, dengan jitter acak agar tidak kaku. */
function freshParts(sec, pool){
  var seen = loadSeen()[sec], rank = {};
  seen.forEach(function(id, i){ rank[id] = i; });
  var unseen = [], seenQs = [];
  pool.forEach(function(q){
    if(rank[q.id] === undefined) unseen.push(q); else seenQs.push(q);
  });
  /* Opsi-mirip (field mirip) diundi berbobot 9:1 di TWK/TKP agar mayoritas
     sesi berasal dari pool yang tidak bisa ditebak dari opsi terpanjang. */
  unseen.sort(function(a,b){
    var wa=(sec!=="TIU"&&a.mirip)?9:1, wb=(sec!=="TIU"&&b.mirip)?9:1;
    return Math.pow(randFloat(),1/wb)-Math.pow(randFloat(),1/wa);
  });
  var jitter = Math.max(4, seen.length * 0.3), key = {};
  seenQs.forEach(function(q){ key[q.id] = rank[q.id] + randFloat() * jitter; });
  seenQs.sort(function(a, b){ return key[a.id] - key[b.id]; });
  return {unseen:unseen, seen:seenQs, rank:rank};
}
function sampleSection(sec, n){
  var bank = BANKS[sec], byTopic = {}, topics = [];
  bank.forEach(function(q){ if(!byTopic[q.topik]){byTopic[q.topik]=[];topics.push(q.topik);} byTopic[q.topik].push(q); });
  var alloc = topics.map(function(t){
    var exact = n * byTopic[t].length / bank.length;
    return {topic:t, take:Math.floor(exact), frac:exact-Math.floor(exact)};
  });
  /* TIU menyerupai ujian nyata: figural (serial/analogi/matriks) dipatok
     9 dari 35 soal (3 per tipe), sisanya proporsional topik non-figural. */
  if(sec==="TIU" && n>=20){
    var figTopics=topics.filter(function(t){return t.indexOf("Figural")===0;});
    var nonFig=topics.filter(function(t){return t.indexOf("Figural")!==0;});
    var nonTotal=nonFig.reduce(function(s,t){return s+byTopic[t].length;},0);
    alloc.forEach(function(a){
      if(figTopics.indexOf(a.topic)>=0){ a.take=3; a.frac=0; }
      else { var ex=(n-9)*byTopic[a.topic].length/nonTotal; a.take=Math.floor(ex); a.frac=ex-Math.floor(ex); }
    });
  }
  var assigned = alloc.reduce(function(s,a){return s+a.take;},0);
  alloc.slice().sort(function(a,b){return b.frac-a.frac;}).forEach(function(a){
    if(assigned<n && a.take<byTopic[a.topic].length){a.take++;assigned++;}
  });
  alloc.forEach(function(a){ a.parts = freshParts(sec, byTopic[a.topic]); });
  var totalUnseen = alloc.reduce(function(s,a){ return s + a.parts.unseen.length; }, 0);
  var picked = [];
  if(totalUnseen >= n){
    /* Cukup soal baru: sesi ini murni soal yang belum pernah muncul. Bila satu
       topik kehabisan soal baru, jatahnya digeser ke topik yang masih punya
       surplus, jadi komposisi tetap kurang lebih seimbang. */
    alloc.forEach(function(a){ a.take = Math.min(a.take, a.parts.unseen.length); });
    var deficit = n - alloc.reduce(function(s,a){ return s + a.take; }, 0);
    while(deficit > 0){
      var surplus = alloc.filter(function(a){ return a.take < a.parts.unseen.length; });
      if(!surplus.length) break;
      var totalSurplus = surplus.reduce(function(s,a){ return s + (a.parts.unseen.length - a.take); }, 0);
      var roll = randFloat() * totalSurplus, chosen = surplus[surplus.length - 1];
      for(var i = 0; i < surplus.length; i++){
        roll -= surplus[i].parts.unseen.length - surplus[i].take;
        if(roll < 0){ chosen = surplus[i]; break; }
      }
      chosen.take++;
      deficit--;
    }
    alloc.forEach(function(a){ picked = picked.concat(a.parts.unseen.slice(0, a.take)); });
  } else {
    /* Bank hampir habis: ambil semua soal baru, sisanya diisi soal lama yang
       paling lama tidak muncul. */
    var seenPool = [];
    alloc.forEach(function(a){
      picked = picked.concat(a.parts.unseen);
      a.parts.seen.forEach(function(q){ seenPool.push({q:q, rank:a.parts.rank[q.id]}); });
    });
    var jitter = Math.max(4, loadSeen()[sec].length * 0.3);
    seenPool.forEach(function(x){ x.key = x.rank + randFloat() * jitter; });
    seenPool.sort(function(a, b){ return a.key - b.key; });
    picked = picked.concat(seenPool.slice(0, n - picked.length).map(function(x){ return x.q; }));
  }
  recordSeen(sec, picked);
  return shuffle(picked);
}
/* Latihan per topik memakai semua soal topik itu: yang belum pernah muncul
   tampil duluan, sisanya diacak, jadi urutannya beda tiap sesi. */
function sampleTopic(sec, topic){
  var pool = BANKS[sec].filter(function(q){ return q.topik === topic; });
  var seen = loadSeen()[sec], rank = {};
  seen.forEach(function(id, i){ rank[id] = i; });
  var unseen = [], seenQs = [];
  pool.forEach(function(q){
    if(rank[q.id] === undefined) unseen.push(q); else seenQs.push(q);
  });
  var ordered = shuffle(unseen).concat(shuffle(seenQs));
  recordSeen(sec, ordered);
  return ordered;
}
function prepare(q, sec, keepOrder){
  var order = keepOrder ? [0,1,2,3,4] : shuffle([0,1,2,3,4]);
  var item = {
    id:q.id, section:sec, topik:q.topik, soal:q.soal, pembahasan:q.pembahasan,
    pilihan:order.map(function(i){return q.pilihan[i];}), gambar:q.gambar||null, order:order,
    answer:null, flagged:false, locked:false
  };
  if(SECTIONS[sec].weighted){
    item.skor = order.map(function(i){return q.skor[i];});
    item.best = item.skor.indexOf(5);
  } else {
    item.kunci = order.indexOf(q.kunci);
  }
  return item;
}
function earned(item){
  if(item.answer===null) return 0;
  return SECTIONS[item.section].weighted ? item.skor[item.answer] : (item.answer===item.kunci ? 5 : 0);
}
function isMax(item){
  if(item.answer===null) return false;
  return SECTIONS[item.section].weighted ? item.skor[item.answer]===5 : item.answer===item.kunci;
}


/* ---------- riwayat pengerjaan (localStorage, terpisah dari seen-history) ----------
   Setiap sesi yang dikumpulkan (penuh, per bagian, try out, latihan topik)
   dicatat dari angka yang sama persis dengan layar hasil. Maksimal 50 entri,
   terbaru di atas; menghapus riwayat tidak menyentuh SEEN_KEY anti-repeat. */
var HISTORY_KEY = "simulasi-skd-history-v1";
var HISTORY_MAX = 50;
function loadHistory(){
  try{
    var raw = window.localStorage.getItem(HISTORY_KEY);
    var parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  }catch(e){ return []; }
}
function saveHistory(list){
  /* Quota-safe: kalau localStorage penuh, buang detail entri tertua dulu,
     lalu entri tertua; penyimpanan sesi baru tidak boleh gagal/crash. */
  list = list.slice(0, HISTORY_MAX);
  for(var attempt=0; attempt<200; attempt++){
    try{
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
      return true;
    }catch(e){
      var stripped=false;
      for(var i=list.length-1;i>=0;i--){
        if(list[i] && list[i].detail){ delete list[i].detail; stripped=true; break; }
      }
      if(stripped) continue;
      if(list.length>1){ list.pop(); continue; }
      return false;
    }
  }
  return false;
}
function recordHistory(entry){
  var list = loadHistory();
  list.unshift(entry);
  saveHistory(list);
}
function fmtHistDate(ts){
  var d = new Date(ts);
  if(isNaN(d.getTime())) return "";
  var date = d.toLocaleDateString("id-ID", {day:"numeric", month:"short", year:"numeric"});
  var hh = ("0"+d.getHours()).slice(-2), mm = ("0"+d.getMinutes()).slice(-2);
  return date+" · "+hh+"."+mm;
}
function histMeta(e){
  var meta = [];
  if(e.sections && e.sections.length>1){
    meta.push(e.sections.map(function(st){ return st.sec+" "+st.score; }).join(" · "));
  } else if(e.mode==="topic"){
    meta.push(e.correct+"/"+e.totalItems+" maksimal");
  } else if(e.sections && e.sections.length===1 && SECTIONS[e.sections[0].sec] && SECTIONS[e.sections[0].sec].weighted){
    meta.push(e.correct+"/"+e.totalItems+" skor 5");
  } else {
    meta.push(e.correct+"/"+e.totalItems+" benar");
  }
  if(e.durationSec) meta.push(fmtTime(e.durationSec));
  return meta.join(" · ");
}
function renderHistory(){
  var list = loadHistory();
  var section = $("history-section");
  section.classList.toggle("hidden", list.length===0);
  if(list.length===0){ $("history-list").innerHTML=""; return; }
  $("history-count").textContent = list.length+" sesi";
  var rows = list.map(function(e, idx){
    var d = new Date(e.ts);
    var date = isNaN(d.getTime()) ? "" : d.toLocaleDateString("id-ID", {day:"numeric", month:"short"});
    var time = isNaN(d.getTime()) ? "" : '<span class="hist-year">'+d.getFullYear()+" · </span>"+("0"+d.getHours()).slice(-2)+"."+("0"+d.getMinutes()).slice(-2);
    var badge = e.pass===null || e.pass===undefined ? '<span class="hist-nostatus">—</span>'
      : '<span class="badge '+(e.pass?"ok":"no")+'">'+icon(e.pass?"check":"x",13)+(e.pass?"Lulus":"Belum lulus")+'</span>';
    return '<tr class="hist-row" tabindex="0" role="button" data-hist-idx="'+idx+'" '+
      'aria-label="Buka detail '+esc(e.label)+', skor '+e.score+' dari '+e.max+'">'+
      '<td class="hist-date">'+esc(date)+'<small>'+time+'</small></td>'+
      '<td class="hist-modecell"><span class="hist-mode">'+esc(e.label)+'</span>'+
      '<span class="hist-meta">'+esc(histMeta(e))+'</span></td>'+
      '<td class="hist-scorecell"><span class="hist-score">'+e.score+'<small> / '+e.max+'</small></span></td>'+
      '<td class="hist-statuscell">'+badge+'</td></tr>';
  }).join("");
  $("history-list").innerHTML =
    '<table class="hist-table"><thead><tr>'+
    '<th scope="col">Tanggal</th><th scope="col">Mode</th>'+
    '<th scope="col" class="hist-num">Skor</th><th scope="col">Status</th>'+
    '</tr></thead><tbody>'+rows+'</tbody></table>';
  $("history-list").querySelectorAll(".hist-row").forEach(function(row){
    var open = function(){ openHistoryDetail(Number(row.getAttribute("data-hist-idx"))); };
    row.addEventListener("click", open);
    row.addEventListener("keydown", function(ev){
      if(ev.key==="Enter" || ev.key===" "){ ev.preventDefault(); open(); }
    });
  });
}
/* Rekonstruksi item review dari detail tersimpan ([bagian, id, jawabanAsli]).
   Teks soal/opsi/kunci/pembahasan diambil dari bank saat dibuka; id yang
   sudah tidak ada di bank tampil sebagai soal tidak tersedia, tidak crash. */
function historyItems(entry){
  if(!entry.detail || !Array.isArray(entry.detail.items)) return null;
  var source = entry.mode==="tryout" ? {TIU:TRYOUT_TIU_VOL2} : BANKS;
  var byId = {};
  Object.keys(source).forEach(function(sec){
    byId[sec] = {};
    source[sec].forEach(function(q){ byId[sec][q.id] = q; });
  });
  return entry.detail.items.map(function(d){
    var sec=d[0], id=d[1], ans=d[2];
    var q = byId[sec] && byId[sec][id];
    if(!q || !SECTIONS[sec]){
      return {id:id, section:SECTIONS[sec]?sec:"TIU", topik:"", soal:"", pembahasan:"",
              pilihan:[], gambar:null, order:[0,1,2,3,4], answer:null, flagged:false,
              locked:true, missing:true, wasAnswered:ans!==null && ans!==undefined && ans>=0};
    }
    var item = prepare(q, sec, true);
    item.answer = (ans===null || ans===undefined || ans<0) ? null : ans;
    item.locked = true;
    return item;
  });
}
function entrySection(entry){
  if(entry.section && SECTIONS[entry.section]) return entry.section;
  if(entry.mode==="tryout") return "TIU";
  if(entry.sections && entry.sections.length===1) return entry.sections[0].sec;
  var m = /^(?:Simulasi|Latihan) (TWK|TIU|TKP)/.exec(entry.label||"");
  return m ? m[1] : "TIU";
}
function openHistoryDetail(idx){
  var entry = loadHistory()[idx];
  if(!entry) return;
  var keys = [];
  if(entry.detail && Array.isArray(entry.detail.items)){
    if(entry.mode==="tryout") keys = ["TRYOUT"];
    else entry.detail.items.forEach(function(d){ if(keys.indexOf(d[0])<0) keys.push(d[0]); });
  }
  withBanks(keys, "detail riwayat", function(){ openHistoryDetailLoaded(entry); });
}
function openHistoryDetailLoaded(entry){
  var items = historyItems(entry);
  var hasDetail = items !== null;
  if(!hasDetail) items = [];
  var topic = entry.topic || null;
  if(!topic && entry.mode==="topic"){
    var tm = /^Latihan (?:TWK|TIU|TKP) · (.+)$/.exec(entry.label||"");
    topic = tm ? tm[1] : null;
  }
  session = {mode:entry.mode, section:entrySection(entry), topic:topic, items:items,
             idx:0, limitSec:null, startedAt:entry.ts, timerId:null, finished:true};
  var stats = (entry.sections||[]).map(function(st){
    return {sec:st.sec, score:st.score, max:st.max, pg:st.pg, pass:st.pass,
            correct:st.correct||0, wrong:st.wrong||0, empty:st.empty||0};
  });
  renderResultScreen({
    fromHistory:true, hasDetail:hasDetail,
    modeLabel:(entry.label||"Sesi")+" · "+fmtHistDate(entry.ts),
    total:entry.score, totalMax:entry.max, stats:stats,
    correct:entry.correct||0, wrong:entry.wrong||0, empty:entry.empty||0,
    usedSec:entry.durationSec||0
  });
}

/* ---------- state ---------- */
var selMode = "full", selSection = "TWK", selTopic = null;
var session = null; // {mode, section, topic, items, idx, limitSec, startedAt, timerId, finished}
var lastRenderedIdx = -1;

function topicsOf(sec){
  /* Dari manifest build, jadi picker topik jalan tanpa mengunduh bank. */
  var man = BANK_MANIFEST[sec];
  if(man && man.topics) return man.topics;
  var seen={}, out=[];
  (BANKS[sec]||[]).forEach(function(q){ if(!seen[q.topik]){seen[q.topik]=0;out.push(q.topik);} seen[q.topik]++; });
  return out.map(function(t){return {name:t,count:seen[t]};});
}

/* ---------- start screen ---------- */
function renderPickers(){
  $("section-picker").classList.toggle("hidden", selMode==="full" || selMode==="tryout");
  $("topic-picker").classList.toggle("hidden", selMode!=="topic");
  /* bagian: segmented control */
  var seg = $("section-seg"); seg.innerHTML="";
  SECTION_ORDER.forEach(function(sec){
    var b=document.createElement("button");
    b.className="seg"; b.setAttribute("role","radio");
    b.setAttribute("aria-checked", sec===selSection ? "true":"false");
    b.setAttribute("aria-label", sec+" — "+SECTIONS[sec].full);
    b.innerHTML = icon(SECTION_ICONS[sec],16)+sec;
    b.onclick=function(){ selSection=sec; selTopic=null; closeTopicSelect(false); renderPickers(); };
    seg.appendChild(b);
  });
  var S = SECTIONS[selSection];
  $("section-meta").textContent = S.full+" · "+S.count+" soal · "+S.minutes+" menit · PG "+S.pg;
  /* topik: select kustom */
  if(selMode==="topic"){
    var topics = topicsOf(selSection);
    if(!selTopic || !topics.some(function(t){return t.name===selTopic;})) selTopic = topics[0].name;
    var sel = topics.filter(function(t){return t.name===selTopic;})[0];
    $("topic-select-name").textContent = sel.name;
    $("topic-select-count").textContent = sel.count+" soal";
    var lb = $("topic-listbox"); lb.innerHTML="";
    topics.forEach(function(t, i){
      var o=document.createElement("div");
      o.className="select-opt"; o.id="topic-opt-"+i;
      o.setAttribute("role","option");
      o.setAttribute("aria-selected", t.name===selTopic ? "true":"false");
      o.setAttribute("tabindex","-1");
      o.setAttribute("data-topic", t.name);
      o.innerHTML = '<span class="opt-check">'+icon("check",16)+'</span>'
        +'<span class="opt-name">'+esc(t.name)+'</span>'
        +'<span class="opt-count">'+t.count+' soal</span>';
      o.onclick=function(){ chooseTopic(t.name); };
      lb.appendChild(o);
    });
  }
  var label = selMode==="full" ? "Mulai simulasi SKD penuh"
    : selMode==="section" ? "Mulai simulasi "+selSection+" ("+SECTIONS[selSection].count+" soal · "+SECTIONS[selSection].minutes+" menit)"
    : selMode==="tryout" ? "Mulai Try Out TIU Vol. 2 (35 soal · 32 menit)"
    : "Mulai latihan "+selTopic;
  $("btn-start").innerHTML = icon("play",17)+esc(label);
}
function chooseTopic(name){
  selTopic = name;
  closeTopicSelect(true);
  renderPickers();
}
/* ---------- topic select: buka/tutup + keyboard listbox ---------- */
function topicSelectOpen(){ return !$("topic-pop").classList.contains("hidden"); }
function openTopicSelect(focusSelected){
  if(topicSelectOpen()) return;
  $("topic-pop").classList.remove("hidden");
  $("topic-select").setAttribute("aria-expanded","true");
  document.body.classList.add("select-open");
  if(focusSelected){
    var cur = $("topic-listbox").querySelector('[aria-selected="true"]')
      || $("topic-listbox").querySelector(".select-opt");
    if(cur) cur.focus();
  }
}
function closeTopicSelect(returnFocus){
  if(!topicSelectOpen()) return;
  $("topic-pop").classList.add("hidden");
  $("topic-select").setAttribute("aria-expanded","false");
  document.body.classList.remove("select-open");
  if(returnFocus) $("topic-select").focus();
}
$("topic-select").addEventListener("click", function(){
  if(topicSelectOpen()) closeTopicSelect(false);
  else openTopicSelect(true);
});
$("topic-select").addEventListener("keydown", function(e){
  if(e.key==="ArrowDown" || e.key==="ArrowUp"){
    e.preventDefault();
    openTopicSelect(true);
  }
});
$("topic-pop-close").addEventListener("click", function(){ closeTopicSelect(true); });
$("topic-select-backdrop").addEventListener("click", function(){ closeTopicSelect(true); });
$("topic-listbox").addEventListener("keydown", function(e){
  var opts = Array.prototype.slice.call($("topic-listbox").querySelectorAll(".select-opt"));
  var i = opts.indexOf(document.activeElement);
  function focusAt(j){
    j = Math.max(0, Math.min(opts.length-1, j));
    if(opts[j]) opts[j].focus();
  }
  if(e.key==="ArrowDown"){ e.preventDefault(); focusAt(i+1); }
  else if(e.key==="ArrowUp"){ e.preventDefault(); focusAt(i-1); }
  else if(e.key==="Home"){ e.preventDefault(); focusAt(0); }
  else if(e.key==="End"){ e.preventDefault(); focusAt(opts.length-1); }
  else if(e.key==="Enter" || e.key===" "){
    e.preventDefault();
    if(opts[i]) chooseTopic(opts[i].getAttribute("data-topic"));
  }
  else if(e.key==="Escape"){ e.preventDefault(); closeTopicSelect(true); }
  else if(e.key==="Tab"){ closeTopicSelect(false); }
  else if(e.key.length===1){
    var ch = e.key.toLowerCase();
    for(var k=1;k<=opts.length;k++){
      var cand = opts[(i+k)%opts.length];
      if(cand.getAttribute("data-topic").toLowerCase().indexOf(ch)===0){ cand.focus(); break; }
    }
  }
});
document.addEventListener("click", function(e){
  if(topicSelectOpen() && !$("topic-select-wrap").contains(e.target)) closeTopicSelect(false);
});
/* segmented: panah kiri/kanan pindah + memilih */
$("section-seg").addEventListener("keydown", function(e){
  if(e.key!=="ArrowRight" && e.key!=="ArrowLeft") return;
  var i = SECTION_ORDER.indexOf(selSection);
  i = (i + (e.key==="ArrowRight" ? 1 : -1) + SECTION_ORDER.length) % SECTION_ORDER.length;
  e.preventDefault();
  selSection = SECTION_ORDER[i]; selTopic = null;
  closeTopicSelect(false);
  renderPickers();
  var btns = $("section-seg").querySelectorAll(".seg");
  if(btns[i]) btns[i].focus();
});
["full","section","topic","tryout"].forEach(function(m){
  $("mode-"+m).onclick=function(){
    selMode=m;
    closeTopicSelect(false);
    ["full","section","topic","tryout"].forEach(function(x){ $("mode-"+x).setAttribute("aria-checked", x===m?"true":"false"); });
    renderPickers();
  };
});
$("btn-start").onclick=function(){ startSession(selMode, selSection, selTopic); };

/* ---------- session ---------- */
function startSession(mode, section, topic){
  var keys = mode==="full" ? SECTION_ORDER.slice()
    : mode==="tryout" ? ["TRYOUT"] : [section];
  withBanks(keys, "sesi", function(){ startSessionLoaded(mode, section, topic); });
}
function startSessionLoaded(mode, section, topic){
  var items=[], limitSec=null;
  if(mode==="full"){
    SECTION_ORDER.forEach(function(sec){
      sampleSection(sec, SECTIONS[sec].count).forEach(function(q){ items.push(prepare(q,sec,!!q.gambar)); });
    });
    limitSec = 100*60;
  } else if(mode==="tryout"){
    section = "TIU";
    TRYOUT_TIU_VOL2.forEach(function(q){ items.push(prepare(q,"TIU",true)); });
    limitSec = 32*60;
  } else if(mode==="section"){
    sampleSection(section, SECTIONS[section].count).forEach(function(q){ items.push(prepare(q,section,!!q.gambar)); });
    limitSec = SECTIONS[section].minutes*60;
  } else {
    sampleTopic(section, topic)
      .forEach(function(q){ items.push(prepare(q,section,!!q.gambar)); });
  }
  session = {mode:mode, section:section, topic:topic, items:items, idx:0,
             limitSec:limitSec, startedAt:Date.now(), timerId:null, finished:false};
  $("screen-start").classList.add("hidden");
  $("screen-result").classList.add("hidden");
  $("screen-quiz").classList.remove("hidden");
  closeDrawer(false); closePopover(false);
  lastRenderedIdx = -1;
  buildGrid(); renderQuestion(); tickTimer();
  session.timerId = setInterval(tickTimer, 500);
  window.scrollTo(0,0);
  $("q-text").focus({preventScroll:true});
}
function elapsedSec(){ return (Date.now()-session.startedAt)/1000; }
function tickTimer(){
  if(!session || session.finished) return;
  var el = $("timer"), txt = $("timer-text");
  if(session.limitSec===null){
    txt.textContent = fmtTime(elapsedSec());
    el.setAttribute("aria-label","Waktu berjalan");
    el.classList.remove("low","critical");
    return;
  }
  var remain = session.limitSec - elapsedSec();
  txt.textContent = fmtTime(remain);
  el.setAttribute("aria-label","Sisa waktu");
  el.classList.toggle("low", remain<=300);
  el.classList.toggle("critical", remain<=60);
  if(remain<=0) finish(true);
}

function sectionRanges(){
  var ranges=[], start=0;
  SECTION_ORDER.forEach(function(sec){
    var n = session.items.filter(function(it){return it.section===sec;}).length;
    if(n>0){ ranges.push({sec:sec,start:start,end:start+n-1,count:n}); start+=n; }
  });
  return ranges;
}
function buildGrid(){
  var wrap = $("q-grid"); wrap.innerHTML="";
  var ranges = sectionRanges();
  ranges.forEach(function(r){
    if(ranges.length>1){
      var h=document.createElement("div"); h.className="gridhead";
      h.innerHTML = '<span class="gh-name">'+icon(SECTION_ICONS[r.sec],15)+r.sec+" · "+SECTIONS[r.sec].full+"</span>"+
        '<span class="gridcount" id="gridcount-'+r.sec+'">0/'+r.count+"</span>";
      wrap.appendChild(h);
    }
    var g=document.createElement("div"); g.className="grid";
    for(var i=r.start;i<=r.end;i++){
      (function(i){
        var b=document.createElement("button");
        b.className="gnum"; b.id="gnum-"+i; b.textContent=i+1;
        b.setAttribute("aria-label","Ke soal "+(i+1));
        b.onclick=function(){ session.idx=i; renderQuestion(); closeDrawer(false); window.scrollTo(0,0); $("q-text").focus({preventScroll:true}); };
        g.appendChild(b);
      })(i);
    }
    wrap.appendChild(g);
  });
  var tabs = $("sectabs");
  tabs.classList.toggle("hidden", ranges.length<2);
  tabs.innerHTML="";
  ranges.forEach(function(r){
    var b=document.createElement("button");
    b.className="sectab"; b.id="sectab-"+r.sec;
    b.onclick=function(){ session.idx=r.start; renderQuestion(); closeDrawer(false); window.scrollTo(0,0); };
    tabs.appendChild(b);
  });
}
function refreshGrid(){
  session.items.forEach(function(it,i){
    var b=$("gnum-"+i); if(!b) return;
    b.classList.toggle("answered", it.answer!==null);
    b.classList.toggle("current", i===session.idx);
    if(i===session.idx) b.setAttribute("aria-current","true"); else b.removeAttribute("aria-current");
    var dot=b.querySelector(".dot");
    if(it.flagged && !dot){ dot=document.createElement("span"); dot.className="dot"; b.appendChild(dot); }
    if(!it.flagged && dot) dot.remove();
  });
  sectionRanges().forEach(function(r){
    var tab=$("sectab-"+r.sec); if(!tab) return;
    var done=0;
    for(var i=r.start;i<=r.end;i++) if(session.items[i].answer!==null) done++;
    tab.innerHTML = icon(SECTION_ICONS[r.sec],14)+r.sec+"<small>"+done+"/"+r.count+"</small>";
    tab.setAttribute("aria-label", r.sec+", "+done+" dari "+r.count+" terjawab, ke soal pertama "+r.sec);
    var gc=$("gridcount-"+r.sec); if(gc) gc.textContent=done+"/"+r.count;
    tab.classList.toggle("active", session.idx>=r.start && session.idx<=r.end);
  });
  var answered = session.items.filter(function(it){return it.answer!==null;}).length;
  $("progress-bar").style.transform = "scaleX("+(answered/session.items.length)+")";
  $("answered-label").textContent = answered+" terjawab";
  $("sidebar-answered").textContent = answered+"/"+session.items.length;
}

function renderQuestion(){
  var it = session.items[session.idx];
  $("progress-label").textContent = "Soal "+(session.idx+1)+"/"+session.items.length;
  if(session.idx!==lastRenderedIdx){
    var qb=$("q-body"); qb.classList.remove("swap"); void qb.offsetWidth; qb.classList.add("swap");
    lastRenderedIdx=session.idx;
  }
  $("q-topic").innerHTML = icon(SECTION_ICONS[it.section],14)+esc(it.section+" · "+it.topik);
  $("q-text").textContent = it.soal;
  $("q-image").innerHTML = it.gambar
    ? '<img class="q-img" src="'+esc(it.gambar)+'" alt="Gambar soal '+(session.idx+1)+': rangkaian gambar dan pilihan A sampai E">'
    : "";
  var box=$("q-options"); box.innerHTML="";
  it.pilihan.forEach(function(text,i){
    var b=document.createElement("button");
    b.className="opt"; b.setAttribute("role","radio");
    b.setAttribute("aria-checked", it.answer===i ? "true":"false");
    b.innerHTML='<span class="letter">'+LETTERS[i]+'</span><span>'+esc(text)+'</span>';
    if(it.locked){
      b.disabled=true;
      var bestIdx = SECTIONS[it.section].weighted ? it.best : it.kunci;
      if(i===bestIdx) b.classList.add("reveal-correct");
      else if(i===it.answer) b.classList.add("reveal-wrong");
    }
    b.onclick=function(){
      if(it.locked) return;
      it.answer=i;
      if(session.mode==="topic") it.locked=true;
      renderQuestion();
      if(session.mode==="topic"){
        var f=$("q-feedback").firstChild;
        if(f) f.scrollIntoView({block:"nearest",behavior:"smooth"});
      }
    };
    box.appendChild(b);
  });
  var fb=$("q-feedback"); fb.innerHTML="";
  if(session.mode==="topic" && it.locked){
    var d=document.createElement("div");
    var ok=isMax(it);
    d.className="feedback "+(ok?"ok":"no");
    var head = SECTIONS[it.section].weighted
      ? (ok ? "Skor 5, pilihan terbaik." : "Skor kamu "+earned(it)+" dari 5. Pilihan berskor 5: "+LETTERS[it.best]+".")
      : (ok ? "Benar." : "Kurang tepat. Jawaban benar: "+LETTERS[it.kunci]+".");
    d.innerHTML="<b>"+icon(ok?"check-circle":"x-circle",16)+esc(head)+"</b>"+esc(it.pembahasan);
    fb.appendChild(d);
  }
  $("btn-prev").disabled = session.idx===0;
  $("btn-next").disabled = session.idx===session.items.length-1;
  $("btn-flag").setAttribute("aria-pressed", it.flagged ? "true":"false");
  refreshGrid();
}
$("btn-prev").onclick=function(){ if(session.idx>0){session.idx--;renderQuestion();window.scrollTo(0,0);} };
$("btn-next").onclick=function(){ if(session.idx<session.items.length-1){session.idx++;renderQuestion();window.scrollTo(0,0);} };
$("btn-flag").onclick=function(){
  var it=session.items[session.idx]; it.flagged=!it.flagged; renderQuestion();
};

/* ---------- dialog / submit / quit ---------- */
var dlgOnOk = null;
function showDialog(title, text, okLabel, onOk, cancelLabel){
  $("dlg-title").textContent = title;
  $("dlg-text").textContent = text;
  $("dlg-cancel").innerHTML = icon(cancelLabel?"x":"chevron-left",16)+esc(cancelLabel || "Kembali mengerjakan");
  $("dlg-ok").innerHTML = icon(okLabel.indexOf("Keluar")>=0?"logout":okLabel.indexOf("hapus")>=0?"trash":"send",16)+esc(okLabel);
  dlgOnOk = onOk;
  $("overlay").classList.remove("hidden");
  $("dlg-cancel").focus();
}
function hideDialog(){ $("overlay").classList.add("hidden"); dlgOnOk = null; }
$("dlg-cancel").onclick = hideDialog;
$("dlg-ok").onclick = function(){ var f = dlgOnOk; hideDialog(); if(f) f(); };
$("overlay").addEventListener("click", function(e){ if(e.target === $("overlay")) hideDialog(); });

$("btn-submit").onclick=function(){
  var empty = session.items.filter(function(it){return it.answer===null;}).length;
  var flagged = session.items.filter(function(it){return it.flagged;}).length;
  var parts=[];
  if(empty>0) parts.push(empty+" soal belum dijawab");
  if(flagged>0) parts.push(flagged+" soal ditandai ragu-ragu");
  showDialog("Kumpulkan jawaban?",
    parts.length
      ? "Masih ada "+parts.join(" dan ")+". Tetap kumpulkan sekarang? Skor langsung dihitung dan pembahasan ditampilkan."
      : "Semua soal sudah terjawab. Kumpulkan sekarang untuk melihat skor dan pembahasannya?",
    "Ya, Kumpulkan",
    function(){ finish(false); });
};
$("btn-quit").onclick=function(){
  var answered = session.items.filter(function(it){return it.answer!==null;}).length;
  showDialog("Keluar dari sesi ini?",
    "Progres sesi ini ("+answered+" dari "+session.items.length+" soal terjawab) tidak disimpan dan skor tidak dihitung. Kamu kembali ke menu utama.",
    "Ya, Keluar",
    function(){ toMenu(); });
};


/* ---------- sidebar drawer (mobile) ---------- */
function drawerOpen(){ return document.body.classList.contains("drawer-open"); }
function openDrawer(){
  document.body.classList.add("drawer-open");
  $("btn-list").setAttribute("aria-expanded","true");
  var cur = session ? $("gnum-"+session.idx) : null;
  if(cur) cur.scrollIntoView({block:"center"});
  $("btn-close-sidebar").focus();
}
function closeDrawer(returnFocus){
  if(!drawerOpen()) return;
  document.body.classList.remove("drawer-open");
  $("btn-list").setAttribute("aria-expanded","false");
  if(returnFocus) $("btn-list").focus();
}
$("btn-list").onclick = openDrawer;
$("btn-close-sidebar").onclick = function(){ closeDrawer(true); };
$("sidebar-backdrop").onclick = function(){ closeDrawer(true); };

/* ---------- keyboard shortcuts ---------- */
document.addEventListener("keydown", function(e){
  if(e.metaKey || e.ctrlKey || e.altKey) return;
  if(!$("info-overlay").classList.contains("hidden")){
    if(e.key === "Escape") closeInfoDialog();
    return;
  }
  if(!$("popover").classList.contains("hidden")){
    if(e.key === "Escape") closePopover(true);
    return;
  }
  if(!$("overlay").classList.contains("hidden")){
    if(e.key === "Escape") hideDialog();
    return;
  }
  if(drawerOpen()){
    if(e.key === "Escape") closeDrawer(true);
    return;
  }
  if(topicSelectOpen()){
    if(e.key === "Escape") closeTopicSelect(true);
    return;
  }
  if(!session || session.finished || $("screen-quiz").classList.contains("hidden")) return;
  var k = e.key.toLowerCase();
  var pick = "abcde".indexOf(k);
  if(pick < 0 && k >= "1" && k <= "5") pick = Number(k) - 1;
  if(pick >= 0){
    var opts = $("q-options").querySelectorAll(".opt");
    if(opts[pick] && !opts[pick].disabled) opts[pick].click();
  } else if(e.key === "ArrowLeft"){
    $("btn-prev").click();
  } else if(e.key === "ArrowRight"){
    $("btn-next").click();
  } else if(k === "f"){
    $("btn-flag").click();
  }
});

function sectionStats(sec){
  var items=session.items.filter(function(it){return it.section===sec;});
  var score=items.reduce(function(s,it){return s+earned(it);},0);
  return {
    sec:sec, items:items, score:score,
    max: items.length*5, pg: SECTIONS[sec].pg,
    pass: score>=SECTIONS[sec].pg,
    correct: items.filter(isMax).length,
    wrong: items.filter(function(it){return it.answer!==null && !isMax(it);}).length,
    empty: items.filter(function(it){return it.answer===null;}).length
  };
}
function finish(auto){
  if(!session || session.finished) return;
  session.finished=true;
  clearInterval(session.timerId);
  closeDrawer(false);
  var usedSec = session.limitSec!==null ? Math.min(elapsedSec(), session.limitSec) : elapsedSec();
  var ranges = sectionRanges();
  var stats = ranges.map(function(r){return sectionStats(r.sec);});
  var total = stats.reduce(function(s,st){return s+st.score;},0);
  var totalMax = stats.reduce(function(s,st){return s+st.max;},0);

  /* Riwayat: angka yang sama persis dengan layar hasil di bawah. */
  recordHistory({
    ts: Date.now(),
    mode: session.mode,
    section: session.section,
    topic: session.topic,
    detail: {v:2, items: session.items.map(function(it){
      return [it.section, it.id, it.answer===null ? -1 : it.order[it.answer]];
    })},
    label: session.mode==="full" ? "Simulasi SKD Penuh"
      : session.mode==="section" ? "Simulasi "+session.section
      : session.mode==="tryout" ? "Try Out TIU Vol. 2"
      : "Latihan "+session.section+" · "+session.topic,
    score: total, max: totalMax,
    pass: session.mode==="topic" ? null : stats.every(function(st){return st.pass;}),
    correct: stats.reduce(function(s,st){return s+st.correct;},0),
    wrong: stats.reduce(function(s,st){return s+st.wrong;},0),
    empty: stats.reduce(function(s,st){return s+st.empty;},0),
    totalItems: session.items.length,
    durationSec: Math.round(usedSec),
    sections: stats.map(function(st){
      return {sec:st.sec, score:st.score, max:st.max, pg:st.pg, pass:st.pass,
              correct:st.correct, wrong:st.wrong, empty:st.empty};
    })
  });

  renderResultScreen({
    fromHistory:false, hasDetail:true, auto:auto,
    total:total, totalMax:totalMax, stats:stats,
    correct:stats.reduce(function(s,st){return s+st.correct;},0),
    wrong:stats.reduce(function(s,st){return s+st.wrong;},0),
    empty:stats.reduce(function(s,st){return s+st.empty;},0),
    usedSec:usedSec
  });
}

var defaultMenuHTML = null;
function renderResultScreen(view){
  if(defaultMenuHTML===null) defaultMenuHTML = $("btn-menu").innerHTML;
  var modeLabel = view.modeLabel || (session.mode==="full" ? "Simulasi SKD penuh · 110 soal · 100 menit"
    : session.mode==="section" ? "Simulasi "+session.section+" · "+SECTIONS[session.section].count+" soal · "+SECTIONS[session.section].minutes+" menit"
    : session.mode==="tryout" ? "Try Out TIU Vol. 2 · 35 soal · 32 menit"
    : "Latihan topik · "+session.section+" · "+session.topic+" · "+session.items.length+" soal");
  $("result-mode").textContent = modeLabel + (view.auto ? " · waktu habis, jawaban dikumpulkan otomatis" : "");
  $("r-score").textContent = view.total;
  $("r-of").textContent = "dari skor maksimal "+view.totalMax;

  var verdict=$("r-verdict"), note=$("r-verdict-note");
  if(session.mode==="topic"){
    $("r-verdict-wrap").classList.add("hidden");
    var pct = view.totalMax ? Math.round(view.total/view.totalMax*100) : 0;
    note.textContent = pct+"% dari skor maksimal topik ini.";
  } else {
    $("r-verdict-wrap").classList.remove("hidden");
    var allPass = view.stats.every(function(st){return st.pass;});
    verdict.innerHTML = icon(allPass?"check-circle":"x-circle",18)+(allPass ? "Lulus" : "Belum lulus");
    verdict.className = "verdict "+(allPass?"pass":"fail");
    if(session.mode==="full"){
      note.textContent = allPass
        ? "Ketiga bagian melewati passing grade."
        : view.stats.filter(function(st){return !st.pass;}).map(function(st){
            return st.sec+" kurang "+(st.pg-st.score)+" poin dari PG "+st.pg;
          }).join(" · ");
    } else {
      var st=view.stats[0];
      note.textContent = st.pass
        ? "Melewati PG "+st.sec+" ("+st.pg+") dengan selisih "+(st.score-st.pg)+" poin."
        : "Kurang "+(st.pg-st.score)+" poin dari PG "+st.sec+" ("+st.pg+").";
    }
  }

  var weightedOnly = view.stats.length===1 && SECTIONS[view.stats[0].sec].weighted;
  var plainOnly = view.stats.length===1 && !SECTIONS[view.stats[0].sec].weighted;
  $("r-correct-label").textContent = weightedOnly ? "skor 5" : plainOnly ? "benar" : "benar / skor 5";
  $("r-wrong-label").textContent = weightedOnly ? "skor < 5" : plainOnly ? "salah" : "salah / skor < 5";
  $("r-correct").textContent = view.correct;
  $("r-wrong").textContent = view.wrong;
  $("r-empty").textContent = view.empty;
  $("r-time").textContent = fmtTime(view.usedSec);

  var secCard=$("r-sections-card");
  secCard.classList.toggle("hidden", session.mode==="topic");
  if(session.mode!=="topic"){
    $("r-sections").innerHTML = view.stats.map(function(st){
      var meta = "PG "+st.pg+" · "+
        (SECTIONS[st.sec].weighted
          ? st.correct+" skor 5 · "+st.wrong+" di bawah 5"
          : st.correct+" benar · "+st.wrong+" salah")+
        (st.empty ? " · "+st.empty+" kosong" : "");
      return '<div class="secrow"><span class="secname">'+icon(SECTION_ICONS[st.sec],16)+" "+st.sec+'</span>'+
        '<span class="secmeta">'+esc(meta)+'</span>'+
        '<span class="secscore">'+st.score+'<small> / '+st.max+'</small></span>'+
        '<span class="badge '+(st.pass?"ok":"no")+'">'+icon(st.pass?"check":"x",13)+(st.pass?"Lulus":"Belum lulus")+'</span></div>';
    }).join("");
  }

  var topicRows=[];
  sectionRanges().forEach(function(r){
    var byTopic={};
    session.items.filter(function(it){return it.section===r.sec;}).forEach(function(it){
      if(!byTopic[it.topik]) byTopic[it.topik]={got:0,max:0,correct:0,n:0};
      var t=byTopic[it.topik];
      t.got+=earned(it); t.max+=5; t.n++; if(isMax(it)) t.correct++;
    });
    Object.keys(byTopic).forEach(function(name){
      var t=byTopic[name];
      var val = SECTIONS[r.sec].weighted ? t.got+" / "+t.max+" poin" : t.correct+" / "+t.n+" benar";
      topicRows.push({label:(view.stats.length>1?r.sec+" · ":"")+name, val:val, pct:t.max?Math.round(t.got/t.max*100):0});
    });
  });
  topicRows.sort(function(a,b){return a.pct-b.pct;});
  $("r-topics").innerHTML = topicRows.map(function(t){
    var cls = t.pct>=70 ? "good" : t.pct>=40 ? "mid" : "bad";
    return '<div class="trow"><span class="tname">'+esc(t.label)+'</span>'+
      '<span class="tbar"><i class="'+cls+'" style="width:'+t.pct+'%"></i></span>'+
      '<span class="tval">'+esc(t.val)+'</span></div>';
  }).join("");

  $("result-title").textContent = view.fromHistory ? "Detail riwayat" : "Hasil latihan";
  $("r-topics-card").classList.toggle("hidden", view.fromHistory && !view.hasDetail);
  $("btn-again").classList.toggle("hidden", !!view.fromHistory);
  $("btn-again2").classList.toggle("hidden", !!view.fromHistory);
  /* Detail riwayat: satu tombol kembali saja (di atas, sebelum pembahasan);
     bar aksi bawah disembunyikan agar tidak dobel. Hasil sesi baru tetap
     punya aksi atas + bawah (Latihan lagi / Kembali ke menu). */
  $("btn-menu").parentElement.classList.toggle("single", !!view.fromHistory);
  $("btn-menu2").parentElement.classList.toggle("hidden", !!view.fromHistory);
  var menuLabel = view.fromHistory ? icon("chevron-left",17)+"Kembali ke riwayat" : null;
  if(menuLabel){ $("btn-menu").innerHTML = menuLabel; $("btn-menu2").innerHTML = menuLabel; }
  else if(defaultMenuHTML){ $("btn-menu").innerHTML = defaultMenuHTML; $("btn-menu2").innerHTML = defaultMenuHTML; }
  if(view.fromHistory && !view.hasDetail){
    $("review-filters").innerHTML = "";
    $("review-list").innerHTML = '<p class="empty-msg">'+icon("info",22)+
      'Detail soal sesi ini tidak tersimpan, karena sesi ini dikerjakan sebelum fitur buka riwayat ada. Ringkasan skornya tetap tercatat di atas.</p>';
  } else {
    buildReviewFilters();
    renderReview("all");
  }
  $("screen-quiz").classList.add("hidden");
  $("screen-start").classList.add("hidden");
  $("screen-result").classList.remove("hidden");
  window.scrollTo(0,0);
  $("result-title").focus({preventScroll:true});
}

var reviewFilter="all";
function buildReviewFilters(){
  var labels;
  if(session.mode==="full") labels=[["all","Semua"],["bad","Belum Maksimal"],["good","Maksimal"]];
  else if(SECTIONS[session.section].weighted) labels=[["all","Semua"],["bad","Skor < 5"],["good","Skor 5"]];
  else labels=[["all","Semua"],["bad","Salah"],["good","Benar"]];
  var counts = {
    all: session.items.length,
    good: session.items.filter(isMax).length,
    bad: session.items.filter(function(it){return !isMax(it);}).length
  };
  var box=$("review-filters"); box.innerHTML="";
  labels.forEach(function(pair){
    var b=document.createElement("button");
    b.className="chip"; b.setAttribute("role","radio");
    b.setAttribute("aria-checked", pair[0]==="all" ? "true":"false");
    b.innerHTML=icon(pair[0]==="all"?"filter":pair[0]==="good"?"check":"x",14)+esc(pair[1])+" <small>"+counts[pair[0]]+"</small>";
    b.onclick=function(){
      box.querySelectorAll(".chip").forEach(function(c){c.setAttribute("aria-checked","false");});
      b.setAttribute("aria-checked","true");
      renderReview(pair[0]);
    };
    box.appendChild(b);
  });
}
function renderReview(filter){
  reviewFilter=filter;
  var list=$("review-list"); list.innerHTML="";
  var shown=0;
  session.items.forEach(function(it,i){
    var max=isMax(it);
    if(filter==="good" && !max) return;
    if(filter==="bad" && max) return;
    shown++;
    if(it.missing){
      var md=document.createElement("div"); md.className="rev";
      md.innerHTML='<div class="head"><span class="no">Soal '+(i+1)+' · '+it.section+'</span>'+
        '<span class="badge empty">'+icon("dashed",13)+'Soal tidak tersedia</span></div>'+
        '<p class="q">Soal ini sudah tidak ada di bank soal saat ini, jadi teks dan pembahasannya tidak bisa ditampilkan. '+
        (it.wasAnswered ? 'Jawabanmu waktu itu tetap tercatat di skor sesi ini.' : 'Soal ini waktu itu tidak dijawab.')+'</p>';
      list.appendChild(md);
      return;
    }
    var weighted=SECTIONS[it.section].weighted;
    var bestIdx=weighted?it.best:it.kunci;
    var badge = it.answer===null ? '<span class="badge empty">'+icon("dashed",13)+'Tidak dijawab</span>'
      : weighted ? '<span class="badge '+(max?"ok":"no")+'">'+icon(max?"check":"x",13)+'Skor '+earned(it)+' / 5</span>'
      : '<span class="badge '+(max?"ok":"no")+'">'+icon(max?"check":"x",13)+(max?"Benar":"Salah")+'</span>';
    var html='<div class="head"><span class="no">Soal '+(i+1)+' · '+it.section+' · '+esc(it.topik)+'</span>'+badge+'</div>';
    html+='<p class="q">'+esc(it.soal)+'</p>';
    if(it.gambar) html+='<img class="q-img" src="'+esc(it.gambar)+'" alt="Gambar soal '+(i+1)+'">';
    if(it.answer!==null && it.answer!==bestIdx){
      html+='<div class="ans wrong"><span class="tag">'+icon("x",13)+'Jawaban kamu'+(weighted?" · skor "+earned(it):"")+'</span>'+
        LETTERS[it.answer]+'. '+esc(it.pilihan[it.answer])+'</div>';
    }
    html+='<div class="ans correct"><span class="tag">'+icon("check",13)+
      (it.answer===bestIdx ? (weighted?"Jawaban kamu · skor 5":"Jawaban kamu · benar")
                           : (weighted?"Pilihan berskor 5":"Jawaban benar"))+'</span>'+
      LETTERS[bestIdx]+'. '+esc(it.pilihan[bestIdx])+'</div>';
    html+='<div class="pembahasan"><b>'+icon("bulb",15)+'Pembahasan</b>'+esc(it.pembahasan)+'</div>';
    var d=document.createElement("div"); d.className="rev"; d.innerHTML=html;
    list.appendChild(d);
  });
  if(shown===0){
    list.innerHTML='<p class="empty-msg">'+icon("filter",22)+'Tidak ada soal pada filter ini.</p>';
  }
}

function again(){ startSession(session.mode, session.section, session.topic); }
function toMenu(){
  if(session) clearInterval(session.timerId);
  closeDrawer(false); closePopover(false);
  $("screen-quiz").classList.add("hidden");
  $("screen-result").classList.add("hidden");
  $("screen-start").classList.remove("hidden");
  renderHistory();
  window.scrollTo(0,0);
}
$("btn-clear-history").onclick=function(){
  showDialog("Hapus riwayat pengerjaan?",
    "Semua catatan hasil sesi yang tersimpan di perangkat ini dihapus. Riwayat soal yang sudah muncul (anti-pengulangan) tidak ikut terhapus.",
    "Ya, hapus riwayat",
    function(){
      try{ window.localStorage.removeItem(HISTORY_KEY); }catch(e){}
      renderHistory();
    },
    "Batal");
};
$("btn-again").onclick=again;
$("btn-again2").onclick=again;
$("btn-menu").onclick=toMenu;
$("btn-menu2").onclick=toMenu;


/* ---------- popover + info dialog ---------- */
var POPOVERS = {
  "mode-full":{title:"Simulasi SKD penuh", html:"<p>110 soal seperti ujian asli: TWK 30, TIU 35, TKP 45, dengan timer 100 menit.</p><p>Lulus hanya jika ketiga bagian melewati passing grade (TWK 65, TIU 80, TKP 166).</p>"},
  "mode-section":{title:"Simulasi per bagian", html:"<p>Satu bagian saja dengan timer dan passing grade-nya: TWK 30 soal/30 menit, TIU 35 soal/35 menit, atau TKP 45 soal/30 menit.</p><p>TKP dinilai berbobot 1 sampai 5, bukan benar atau salah.</p>"},
  "mode-topic":{title:"Latihan per topik", html:"<p>Fokus satu topik, tanpa hitung mundur.</p><p>Setiap jawaban langsung dikoreksi beserta pembahasannya, dan jawaban terkunci setelah dipilih.</p>"},
  "mode-tryout":{title:"Try Out TIU Vol. 2", html:"<p>Paket try out TIU utuh: 35 soal berurutan seperti paket aslinya, timer 32 menit, skor maksimal 175, passing grade 80.</p><p>Isinya verbal, numerik, dan figural (serial, analogi, penalaran matriks) bergambar. Urutan soal dan pilihan tidak diacak.</p>"},
  "legend":{title:"Status soal", html:'<div class="pop-legend"><span><i style="background:var(--accent-subtle);border:1px solid var(--accent)"></i>Terjawab</span><span><i style="background:var(--surface);border:1px solid var(--border-strong)"></i>Belum dijawab</span><span><i style="background:var(--warning);border-radius:50%;width:10px;height:10px;margin:0 2px"></i>Ditandai ragu-ragu</span><span><i style="background:var(--surface);border:2px solid var(--foreground)"></i>Soal yang sedang dibuka</span></div>'},
  "help":{title:"Bantuan", html:"<p>Timer menunjukkan sisa waktu. Di mode per topik, timer menghitung waktu berjalan.</p><p>Tombol <b>Ragu</b> menandai soal untuk ditinjau lagi lewat daftar soal.</p><p>Keyboard: <kbd>A</kbd> sampai <kbd>E</kbd> memilih jawaban, <kbd>&larr;</kbd> <kbd>&rarr;</kbd> pindah soal, <kbd>F</kbd> menandai ragu-ragu.</p>"},
  "pg":{title:"Passing grade", html:"<p>TWK 65 dari 150, TIU 80 dari 175, TKP 166 dari 225.</p><p>Di SKD asli, satu bagian di bawah passing grade berarti gugur meski total skor tinggi.</p>"},
  "topics":{title:"Hasil per topik", html:"<p>Topik diurutkan dari yang terlemah. Bar hijau berarti capaian 70% ke atas, kuning 40 sampai 69%, merah di bawah 40%.</p><p>Mulai latihan berikutnya dari topik paling atas untuk menaikkan skor paling cepat.</p>"}
};
var popTrigger = null;
function openPopover(trigger){
  var data = POPOVERS[trigger.getAttribute("data-pop")];
  if(!data) return;
  if(popTrigger === trigger){ closePopover(true); return; }
  closePopover(false);
  popTrigger = trigger;
  trigger.setAttribute("aria-expanded","true");
  $("pop-title").textContent = data.title;
  $("pop-body").innerHTML = data.html;
  var pop = $("popover");
  pop.classList.remove("hidden");
  if(window.innerWidth > 640){
    var r = trigger.getBoundingClientRect();
    var w = Math.min(340, window.innerWidth - 32);
    var left = Math.max(16, Math.min(r.left + r.width/2 - w/2, window.innerWidth - w - 16));
    pop.style.left = left + "px";
    pop.style.top = (r.bottom + 10) + "px";
    var ph = pop.offsetHeight;
    if(r.bottom + 10 + ph > window.innerHeight - 16 && r.top - ph - 10 > 16){
      pop.style.top = (r.top - ph - 10) + "px";
    }
  } else {
    pop.style.left = ""; pop.style.top = "";
  }
  pop.focus({preventScroll:true});
}
function closePopover(returnFocus){
  var pop = $("popover");
  if(pop.classList.contains("hidden")) return;
  pop.classList.add("hidden");
  if(popTrigger) popTrigger.setAttribute("aria-expanded","false");
  var t = popTrigger; popTrigger = null;
  if(returnFocus && t) t.focus();
}
document.querySelectorAll("[data-pop]").forEach(function(btn){
  btn.addEventListener("click", function(e){ e.stopPropagation(); openPopover(btn); });
});
$("pop-close").onclick = function(){ closePopover(true); };
document.addEventListener("click", function(e){
  var pop = $("popover");
  if(!pop.classList.contains("hidden") && !pop.contains(e.target)) closePopover(false);
});
window.addEventListener("resize", function(){ closePopover(false); });

var infoTrigger = null;
function openInfoDialog(trigger){
  infoTrigger = trigger;
  $("info-overlay").classList.remove("hidden");
  $("info-close").focus();
}
function closeInfoDialog(){
  $("info-overlay").classList.add("hidden");
  if(infoTrigger) infoTrigger.focus();
  infoTrigger = null;
}
document.querySelectorAll("[data-dialog]").forEach(function(btn){
  btn.addEventListener("click", function(){ openInfoDialog(btn); });
});
$("info-close").onclick = closeInfoDialog;
$("info-ok").onclick = closeInfoDialog;
$("info-overlay").addEventListener("click", function(e){ if(e.target === $("info-overlay")) closeInfoDialog(); });

renderPickers();
renderHistory();

/* ---------- PWA: install prompt + service worker (aman kalau file-nya belum ada) ---------- */
var deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", function(e){
  e.preventDefault();
  deferredInstallPrompt = e;
  $("btn-install").classList.remove("hidden");
});
$("btn-install").onclick = function(){
  if(!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  deferredInstallPrompt.userChoice.then(function(){
    deferredInstallPrompt = null;
    $("btn-install").classList.add("hidden");
  }).catch(function(){});
};
window.addEventListener("appinstalled", function(){
  deferredInstallPrompt = null;
  $("btn-install").classList.add("hidden");
});
if("serviceWorker" in navigator && location.protocol === "https:"){
  navigator.serviceWorker.register("sw.js").catch(function(){});
}

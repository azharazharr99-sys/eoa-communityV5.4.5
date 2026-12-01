(() => {
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const WA="6285600599514",esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const st={get(k,d){try{return localStorage.getItem(k)??d}catch{return d}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const wa=t=>window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`,"_blank","noopener,noreferrer");
const toast=(m,t)=>{const n=document.createElement("div");n.className="toast "+(t||"info");n.textContent=m;$("#toastContainer").append(n);requestAnimationFrame(()=>n.classList.add("show"));setTimeout(()=>{n.classList.remove("show");setTimeout(()=>n.remove(),300)},3200)};
const today=()=>new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"long",year:"numeric"}).format(new Date());

/* ---- Loader, scroll progress, back to top ---- */
const ld=$("#loader");const hide=()=>{if(ld&&!ld.classList.contains("done")){ld.classList.add("done");if(!reduce&&!low)warp=1}};addEventListener("load",()=>setTimeout(hide,500));setTimeout(hide,3000);
addEventListener("scroll",()=>{const h=document.documentElement,p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight);$("#scrollBar").style.width=p*100+"%";$("#toTop").classList.toggle("show",h.scrollTop>400)},{passive:true});
$("#toTop").onclick=()=>scrollTo({top:0,behavior:"smooth"});

/* ---- Space canvas (stars, spiral galaxy, nebula, meteors, black hole lens) ---- */
const cv=$("#space"),cx=cv.getContext("2d");
let reduce=matchMedia("(prefers-reduced-motion: reduce)").matches||st.get("eoa-reduce","0")==="1";
let low=st.get("eoa-low","")===""?(navigator.hardwareConcurrency||4)<=4:st.get("eoa-low")==="1";
let warp=0,W,H,stars=[],met=[],t=0,raf=0,sy=0;
function size(){const d=Math.min(devicePixelRatio||1,low?1:1.5);W=cv.width=innerWidth*d;H=cv.height=innerHeight*d;stars=Array.from({length:low?70:170},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4*d+.3,p:Math.random()*6.28,z:Math.random()*.6+.2}))}
function frame(){
  cx.clearRect(0,0,W,H);
  const neb=[[.2,.3,"123,97,232"],[.8,.2,"85,217,232"],[.6,.85,"70,110,230"]];
  neb.forEach(([x,y,c])=>{const g=cx.createRadialGradient(W*x,H*y,0,W*x,H*y,Math.max(W,H)*.35);g.addColorStop(0,`rgba(${c},.10)`);g.addColorStop(1,`rgba(${c},0)`);cx.fillStyle=g;cx.fillRect(0,0,W,H)});
  stars.forEach(s=>{const a=.4+.6*Math.abs(Math.sin(t*.02*s.z+s.p));cx.globalAlpha=a;cx.fillStyle="#fff";const y=((s.y-sy*s.z*.3)%H+H)%H;warp>.02?cx.fillRect(s.x,y,s.r,s.r+warp*60*s.z):cx.fillRect(s.x,y,s.r,s.r)});warp*=.965;
  cx.globalAlpha=1;
  if(!low){ // spiral galaxy
    cx.save();cx.translate(W*.85,H*.75);cx.rotate(t*.0006);
    for(let i=0;i<90;i++){const a=i*.35,r=i*3.2,x=Math.cos(a)*r,y=Math.sin(a)*r*.45;cx.fillStyle=`rgba(190,170,255,${.35-i*.003})`;cx.fillRect(x,y,2,2)}
    cx.restore();
    // black hole with lensing ring
    const bx=W*.12,by=H*.82,br=26;const g=cx.createRadialGradient(bx,by,br*.9,bx,by,br*3);g.addColorStop(0,"rgba(255,170,80,.35)");g.addColorStop(1,"rgba(255,170,80,0)");cx.fillStyle=g;cx.beginPath();cx.arc(bx,by,br*3,0,6.28);cx.fill();cx.fillStyle="#000";cx.beginPath();cx.arc(bx,by,br,0,6.28);cx.fill();
  }
  if(Math.random()<.004&&met.length<2)met.push({x:Math.random()*W,y:0,l:60+Math.random()*60,v:8+Math.random()*5});
  met=met.filter(m=>{m.x-=m.v;m.y+=m.v*.6;cx.strokeStyle="rgba(255,255,255,.7)";cx.beginPath();cx.moveTo(m.x,m.y);cx.lineTo(m.x+m.l,m.y-m.l*.6);cx.stroke();return m.y<H&&m.x>-100});
  t++;if(!reduce&&!document.hidden)raf=requestAnimationFrame(frame)
}
function applyFx(){cancelAnimationFrame(raf);document.body.classList.toggle("low-fx",low||reduce);size();if(reduce){low=true;frame();cancelAnimationFrame(raf)}else frame()}
addEventListener("resize",()=>{clearTimeout(applyFx.t);applyFx.t=setTimeout(size,200)});
addEventListener("scroll",()=>{sy=scrollY},{passive:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!reduce){cancelAnimationFrame(raf);frame()}});

/* ---- Inject new pages & nav ---- */
const nav=$(".nav-menu"),main=$(".main-content");
const pages=[["register","✎","Pendaftaran"],["court","⚖","EOA Pengadilan"],["quiz","?","Quiz Center"],["cert","❖","Sertifikat"]];
pages.forEach(([id,ic,lb])=>{const b=document.createElement("button");b.className="nav-link";b.dataset.page=id;b.innerHTML=`<span>${ic}</span> ${lb}`;nav.append(b);const s=document.createElement("section");s.className="page";s.id="page-"+id;main.append(s);
  b.addEventListener("click",()=>{$$(".page").forEach(el=>el.classList.toggle("active",el.id==="page-"+id));$$(".nav-link").forEach(el=>el.classList.toggle("active",el===b));$("#breadcrumbPage").textContent=lb;$("#sidebar").classList.remove("mobile-open");scrollTo({top:0,behavior:"smooth"});if(id==="quiz")renderQuiz()})});
$$(".nav-link").forEach(b=>b.addEventListener("click",()=>{const l=b.textContent.replace(/^\S+\s*/,"").trim();setTimeout(()=>$("#breadcrumbPage").textContent=l,0)}));
const head=(e,h,p)=>`<div class="page-heading"><div><span class="eyebrow">${e}</span><h1>${h}</h1><p>${p}</p></div></div>`;

/* Effects settings on Overview */
$("#page-overview .about-panel").insertAdjacentHTML("beforeend",`<div class="fx-panel"><label><input type="checkbox" id="fxReduce"> Reduce motion</label><label><input type="checkbox" id="fxLow"> Mode hemat (perangkat lemah)</label></div>`);
$("#fxReduce").checked=reduce;$("#fxLow").checked=low;
$("#fxReduce").onchange=e=>{reduce=e.target.checked;st.set("eoa-reduce",reduce?"1":"0");applyFx()};
$("#fxLow").onchange=e=>{low=e.target.checked;st.set("eoa-low",low?"1":"0");applyFx()};

/* ---- Registration wizard ---- */
const DIV=["Astronomy Research","Astrophysics","Space Exploration","Planetary Science","Cosmology","Astronomy Education","Creative & Media"];
$("#page-register").innerHTML=head("MEMBERSHIP","Pendaftaran Anggota","Isi data, periksa kartu pratinjau, lalu kirim lewat WhatsApp.")+`<section class="panel"><div class="steps"><span class="on"></span><span></span><span></span></div>
<form class="v-form" id="regForm" novalidate>
<div class="v-step on"><label>Nama lengkap<input name="nama" maxlength="70" autocomplete="name"></label><label>Username / nickname<input name="user" maxlength="30"></label><label>Usia<input name="usia" type="number" min="5" max="99"></label><label>Domisili (opsional)<input name="kota" maxlength="70"></label></div>
<div class="v-step"><label>Jenis minat astronomi<input name="minat" maxlength="100"></label><label>Alasan bergabung<textarea name="alasan" rows="3" maxlength="400"></textarea></label><label>Divisi<select name="divisi"><option value="">Pilih divisi</option>${DIV.map(d=>`<option>${d}</option>`).join("")}</select></label><label class="check"><input type="checkbox" name="setuju"> Saya menyetujui peraturan EOA (lihat halaman EOA Pengadilan).</label></div>
<div class="v-step"><p>Pratinjau identitas (klik kartu untuk membalik):</p><div class="mcard-wrap"><div class="mcard" id="mcard"><div class="mface"><div style="display:flex;justify-content:space-between"><img src="eoa-emblem.svg" alt="EOA"><small>EOA COMMUNITY</small></div><div><h4 id="cName">-</h4><small id="cUser">-</small></div><small id="cDiv">-</small></div><div class="mface back"><small>No. anggota: <b>belum diterbitkan</b></small><small>Tanggal: <b id="cDate"></b></small><small>Status: <b>Menunggu verifikasi pengurus</b></small></div></div></div><div class="notice">Kartu ini hanya pratinjau. Keanggotaan sah setelah diperiksa dan disetujui pengurus.</div></div>
<div class="v-err" id="regErr"></div><div class="v-row"><button type="button" class="glass-button" id="regPrev">← Kembali</button><button type="button" class="primary-button" id="regNext">Lanjut →</button></div></form></section>`;
let step=0;const rf=$("#regForm"),stp=$$(".v-step",rf);
const val=n=>{const f=rf.elements,e=[];if(n===0){if(f.nama.value.trim().length<3)e.push("Nama minimal 3 karakter.");if(!/^[\w.\-]{3,30}$/.test(f.user.value.trim()))e.push("Username 3-30 karakter (huruf, angka, . _ -).");const a=+f.usia.value;if(!(a>=5&&a<=99))e.push("Usia tidak valid.")}if(n===1){if(!f.minat.value.trim())e.push("Isi jenis minat.");if(f.alasan.value.trim().length<10)e.push("Alasan minimal 10 karakter.");if(!f.divisi.value)e.push("Pilih divisi.");if(!f.setuju.checked)e.push("Setujui peraturan EOA.")}return e};
function showStep(){stp.forEach((s,i)=>s.classList.toggle("on",i===step));$$(".steps span",rf.parentNode).forEach((s,i)=>s.classList.toggle("on",i<=step));$("#regPrev").style.visibility=step?"visible":"hidden";$("#regNext").textContent=step===2?"DAFTAR SEKARANG ↗":"Lanjut →";
 if(step===2){const f=rf.elements;$("#cName").textContent=f.nama.value.trim();$("#cUser").textContent="@"+f.user.value.trim();$("#cDiv").textContent=f.divisi.value;$("#cDate").textContent=today()}}
$("#regPrev").onclick=()=>{step=Math.max(0,step-1);$("#regErr").textContent="";showStep()};
$("#regNext").onclick=()=>{const e=step<2?val(step):[];$("#regErr").textContent=e.join(" ");if(e.length){toast("Periksa kembali formulir.","error");return}
 if(step<2){step++;showStep();return}
 if(!confirm("Buka WhatsApp dengan data pendaftaran terisi? Data baru terkirim saat kamu menekan Kirim di WhatsApp."))return;
 const f=rf.elements;wa(["Halo Admin EOA Community!","Saya ingin mendaftar sebagai anggota.","",`Nama: ${f.nama.value.trim()}`,`Username: ${f.user.value.trim()}`,`Usia: ${f.usia.value}`,`Domisili: ${f.kota.value.trim()||"-"}`,`Minat: ${f.minat.value.trim()}`,`Alasan: ${f.alasan.value.trim()}`,`Divisi: ${f.divisi.value}`,"Saya menyetujui peraturan EOA.","","Mohon verifikasi. Terima kasih."].join("\n"));toast("WhatsApp dibuka. Tekan Kirim untuk menyelesaikan.","success")};
$("#mcard").onclick=e=>e.currentTarget.classList.toggle("flip");showStep();
$$("#joinButton,#memberJoinButton,#authButton").forEach(b=>b.addEventListener("click",()=>{},false));

/* ---- EOA Pengadilan ---- */
const BAB=[["BAB I: Ketentuan Umum","Peraturan ini mengatur ketertiban internal EOA Community. Pasal 1: Anggota wajib menjaga etika dan nama baik komunitas. Pasal 2: Seluruh proses mengutamakan asas praduga tak bersalah."],["BAB II: Hak dan Kewajiban Anggota","Anggota berhak atas informasi, perlakuan adil, dan hak pembelaan. Anggota wajib menghormati sesama, tidak menyebarkan hoaks astronomi, dan mematuhi peraturan."],["BAB III: Tindak Pelanggaran","Kategori: (1) Ringan: spam, off-topic berulang. (2) Sedang: ujaran kasar, penyebaran informasi keliru yang disengaja. (3) Berat: pelecehan, doxing, perusakan komunitas. Sanksi: teguran, peringatan tertulis, pembatasan sementara, pencabutan keanggotaan."],["BAB IV: Lembaga Pengadilan","Pengadilan EOA dipimpin oleh Ketua Majelis Hakim, yaitu Founder & Owner EOA Community. Hakim tidak boleh menangani perkara yang melibatkan dirinya sendiri; untuk perkara itu pengurus menunjuk hakim pengganti. Anggota majelis tambahan dapat ditetapkan pengurus."],["BAB V: Proses Persidangan","Laporan diterima, bukti diperiksa, terlapor diberi hak pembelaan, majelis memutus. Putusan dapat diajukan banding satu kali kepada pengurus. Tidak ada sanksi otomatis dari laporan."],["BAB VI: Ketentuan Khusus","Perkara yang menyangkut keselamatan atau hukum nasional dapat dialihkan ke pihak berwenang."],["BAB VII: Penutup","Peraturan berlaku sejak disahkan pengurus dan dapat diubah melalui musyawarah pengurus."]];
$("#page-court").innerHTML=head("EOA PENGADILAN","Pusat Administrasi Hukum EOA","Undang-undang, pelaporan, dan proses peradilan internal komunitas.")+`<div class="notice ok">✔ Undang-Undang EOA ini telah disahkan oleh Ketua Majelis Hakim EOA Community pada 1 Desember 2026 dan berlaku bagi seluruh anggota.</div><section class="panel"><h3>Undang-Undang EOA</h3>${BAB.map(([t,b])=>`<details class="court-ch"><summary>${t}</summary><p>${b}</p></details>`).join("")}</section>
<section class="panel" style="margin-top:16px"><h3>Pengajuan Laporan</h3><form class="v-form" id="repForm"><label>Nama pelapor<input name="p" maxlength="70" required></label><label>Terlapor<input name="t" maxlength="70" required></label><label>Kategori<select name="k"><option>Ringan</option><option>Sedang</option><option>Berat</option></select></label><label>Kronologi & bukti<textarea name="c" rows="4" maxlength="800" required></textarea></label><div class="notice">Laporan tidak otomatis menghasilkan hukuman. Bukti akan diperiksa, terlapor berhak membela diri, dan keputusan dibuat majelis/pengurus.</div><button class="primary-button" type="submit">Kirim laporan via WhatsApp ↗</button></form></section>
<section class="panel" style="margin-top:16px"><h3>Majelis Hakim</h3><div class="judge"><div class="owner-avatar" aria-hidden="true"><span>EOA</span><i>⚖</i></div><div><small>KETUA MAJELIS HAKIM</small><h4>Founder & Owner EOA Community</h4><p>@zyy_edit</p></div></div></section><section class="panel" style="margin-top:16px"><h3>Daftar Perkara & Arsip Putusan</h3><div class="empty-state">Belum ada perkara tercatat. Arsip putusan akan ditampilkan di sini setelah pengurus mengelolanya (memerlukan backend/konten manual).</div></section>`;
$("#repForm").addEventListener("submit",e=>{e.preventDefault();const f=e.target.elements;if([f.p,f.t,f.c].some(x=>!x.value.trim())){toast("Lengkapi laporan.","error");return}wa(["LAPORAN EOA PENGADILAN","",`Pelapor: ${f.p.value.trim()}`,`Terlapor: ${f.t.value.trim()}`,`Kategori: ${f.k.value}`,`Kronologi/bukti: ${f.c.value.trim()}`,"","Mohon diperiksa sesuai prosedur."].join("\n"));toast("WhatsApp dibuka untuk mengirim laporan.","success")});

/* ---- Quiz Center ---- */
const Q=[["Tata Surya","Planet terbesar di tata surya?",["Saturnus","Jupiter","Neptunus"],1,"Jupiter memiliki massa lebih dari dua kali total planet lain."],["Tata Surya","Planet terdekat dari Matahari?",["Merkurius","Venus","Mars"],0,"Merkurius mengorbit paling dekat."],["Bintang","Bintang terdekat dari Bumi (selain Matahari)?",["Sirius","Proxima Centauri","Betelgeuse"],1,"Sekitar 4,24 tahun cahaya."],["Bintang","Warna bintang terpanas umumnya?",["Merah","Kuning","Biru"],2,"Bintang biru bersuhu permukaan sangat tinggi."],["Galaksi","Galaksi tempat Bumi berada?",["Andromeda","Bima Sakti","Triangulum"],1,"Tata surya berada di Bima Sakti."],["Galaksi","Tipe Bima Sakti?",["Spiral berpalang","Elips","Tak beraturan"],0,"Bima Sakti adalah galaksi spiral berpalang."],["Kosmologi","Teori asal alam semesta yang dominan?",["Big Bang","Steady State","Geosentris"],0,"Big Bang didukung radiasi latar kosmik."],["Kosmologi","Usia alam semesta kira-kira?",["4,6 miliar tahun","13,8 miliar tahun","100 juta tahun"],1,"Sekitar 13,8 miliar tahun."],["Astrofisika","Batas di sekitar lubang hitam disebut?",["Horizon peristiwa","Korona","Ekliptika"],0,"Tak ada yang bisa lolos dari horizon peristiwa."],["Astrofisika","Reaksi yang menyalakan Matahari?",["Fisi","Fusi nuklir","Pembakaran kimia"],1,"Hidrogen menyatu menjadi helium."],["Eksplorasi Antariksa","Manusia pertama di Bulan?",["Neil Armstrong","Yuri Gagarin","Buzz Lightyear"],0,"Apollo 11, 1969."],["Eksplorasi Antariksa","Manusia pertama di luar angkasa?",["Yuri Gagarin","Alan Shepard","John Glenn"],0,"Vostok 1, 1961."],["Sejarah Astronomi","Siapa yang mengusulkan model heliosentris?",["Copernicus","Ptolemeus","Tycho Brahe"],0,"Copernicus, 1543."],["Sejarah Astronomi","Penemu 4 bulan terbesar Jupiter?",["Galileo Galilei","Kepler","Newton"],0,"Galileo, 1610."]];
const cats=[...new Set(Q.map(q=>q[0]))];
$("#page-quiz").innerHTML=head("EOA QUIZ CENTER","Kuis Astronomi","Uji pengetahuanmu. Riwayat tersimpan di browser ini saja.")+`<section class="panel"><div class="v-form"><label>Kategori<select id="qCat"><option value="">Semua kategori</option>${cats.map(c=>`<option>${c}</option>`).join("")}</select></label><label class="check"><input type="checkbox" id="qTimer"> Timer 20 detik per soal</label><button class="primary-button" id="qStart">Mulai kuis</button></div><div id="qBox"></div><h4>Riwayat hasil</h4><div id="qHist"></div></section>`;
let qs=[],qi=0,sc=0;
function hist(){let h=[];try{h=JSON.parse(st.get("eoa-quiz","[]"))}catch{}$("#qHist").innerHTML=h.length?h.slice(0,8).map(x=>`<p>${esc(x.d)} · ${esc(x.c)} · ${x.s}/${x.n}</p>`).join(""):'<div class="empty-state">Belum ada riwayat.</div>';return h}
function renderQuiz(){hist()}
let qt=0;
function ask(){clearInterval(qt);const q=qs[qi];if(!q){const h=hist();h.unshift({d:today(),c:$("#qCat").value||"Semua",s:sc,n:qs.length});st.set("eoa-quiz",JSON.stringify(h.slice(0,20)));const pc=sc/qs.length,rk=pc>=.9?"Astronom Senior ✦":pc>=.6?"Pengamat Bintang ✧":"Kadet Antariksa ☄";$("#qBox").innerHTML=`<div class="qres"><small>HASIL</small><h2>${sc}/${qs.length}</h2><h3>${rk}</h3><button class="glass-button" id="qShare">Bagikan hasil via WhatsApp</button></div>`;$("#qShare").onclick=()=>window.open(`https://wa.me/?text=${encodeURIComponent(`Aku dapat ${sc}/${qs.length} di EOA Quiz Center — ${rk}`)}`,"_blank","noopener,noreferrer");hist();return}
 $("#qBox").innerHTML=`<div class="qbar"><i style="width:${qi/qs.length*100}%"></i></div><p><small>${esc(q[0])} · ${qi+1}/${qs.length}</small> <b id="qClock"></b></p><h3>${esc(q[1])}</h3>${q[2].map((o,i)=>`<button class="q-opt" data-i="${i}">${esc(o)}</button>`).join("")}<p id="qExp"></p>`;
 const pick=i=>{clearInterval(qt);$$(".q-opt").forEach(x=>{x.disabled=true;x.classList.toggle("ok",+x.dataset.i===q[3]);if(+x.dataset.i===i&&i!==q[3])x.classList.add("no")});if(i===q[3])sc++;$("#qExp").innerHTML=(i===-1?"Waktu habis. ":"")+esc(q[4])+'<br><button class="primary-button" id="qNext">'+(qi+1<qs.length?"Lanjut":"Lihat hasil")+'</button>';$("#qNext").onclick=()=>{qi++;ask()}};
 $$(".q-opt").forEach(b=>b.onclick=()=>pick(+b.dataset.i));
 if($("#qTimer").checked){let n=20;$("#qClock").textContent="⏱ "+n;qt=setInterval(()=>{n--;$("#qClock").textContent="⏱ "+n;if(n<=0)pick(-1)},1000)}}
$("#qStart").onclick=()=>{const c=$("#qCat").value;qs=Q.filter(q=>!c||q[0]===c).sort(()=>Math.random()-.5);qi=0;sc=0;ask()};

/* ---- Certificate (draft, print to PDF) ---- */
$("#page-cert").innerHTML=head("EOA CERTIFICATE","Sertifikat Digital","Buat draf sertifikat. Sertifikat resmi hanya sah setelah disetujui pengurus EOA.")+`<section class="panel"><form class="v-form" id="certForm"><label>Nama penerima<input name="n" maxlength="60" required></label><label>Jenis<select name="j"><option>Sertifikat Keanggotaan</option><option>Sertifikat Partisipasi</option><option>Sertifikat Penyelesaian Kuis</option></select></label><button class="primary-button" type="submit">Buat draf</button></form><div id="certBox"></div><div class="v-row" id="certAct" hidden><button class="glass-button" id="certPdf">Unduh PDF (Cetak → Simpan sebagai PDF)</button><button class="glass-button" id="certReq">Ajukan persetujuan via WhatsApp</button></div></section>`;
let cn="",cj="";
$("#certForm").addEventListener("submit",e=>{e.preventDefault();cn=e.target.elements.n.value.trim();cj=e.target.elements.j.value;if(!cn){toast("Isi nama penerima.","error");return}
 $("#certBox").innerHTML=`<div class="cert"><img src="eoa-emblem.svg" width="56" alt="EOA"><h3>${esc(cj)}</h3><small>diberikan kepada</small><div class="nm">${esc(cn)}</div><small>Diterbitkan oleh EOA Community · ${today()}<br>No. sertifikat: belum diterbitkan · DRAF, menunggu persetujuan pengurus<br>Bukan sertifikasi profesional/akreditasi resmi.</small></div>`;$("#certAct").hidden=false});
$("#certPdf").onclick=()=>print();
$("#certReq").onclick=()=>wa(`Halo Admin EOA, saya mengajukan penerbitan "${cj}" atas nama ${cn}. Mohon persetujuannya.`);

/* ---- Planet info (klik planet / legenda / Matahari) ---- */
const PL={sun:["Matahari","Bintang pusat tata surya","Diameter ±1,39 juta km","Mengandung ±99,86% massa tata surya."],mercury:["Merkurius","Planet terdekat dari Matahari","Diameter 4.879 km · Jarak 57,9 juta km · Orbit 88 hari","Suhu permukaan dari sekitar −180°C hingga 430°C."],venus:["Venus","Planet terpanas","Diameter 12.104 km · Jarak 108,2 juta km · Orbit 225 hari","Suhu permukaan ±465°C karena efek rumah kaca ekstrem."],earth:["Bumi","Satu-satunya planet yang diketahui berkehidupan","Diameter 12.742 km · Jarak 149,6 juta km · Orbit 365,25 hari","Memiliki 1 satelit alami: Bulan."],mars:["Mars","Planet merah","Diameter 6.779 km · Jarak 227,9 juta km · Orbit 687 hari","Memiliki gunung berapi Olympus Mons, tertinggi di tata surya."],jupiter:["Jupiter","Planet terbesar","Diameter 139.820 km · Jarak 778,5 juta km · Orbit ±11,9 tahun","Bintik Merah Raksasa adalah badai raksasa yang sudah berlangsung berabad-abad."],saturn:["Saturnus","Planet bercincin","Diameter 116.460 km · Jarak ±1,43 miliar km · Orbit ±29,5 tahun","Cincinnya sebagian besar terdiri dari es dan batuan."],uranus:["Uranus","Raksasa es","Diameter 50.724 km · Jarak ±2,87 miliar km · Orbit ±84 tahun","Sumbu rotasinya miring ±98°, sehingga seperti berguling."],neptune:["Neptunus","Planet terjauh","Diameter 49.244 km · Jarak ±4,5 miliar km · Orbit ±165 tahun","Memiliki angin tercepat di tata surya."]};
const lg=$(".planet-legend");lg.insertAdjacentHTML("afterend",'<div class="planet-info" id="planetInfo" aria-live="polite"><b>Ketuk planet atau nama di legenda untuk melihat detailnya.</b></div>');
const showPl=k=>{const d=PL[k];if(!d)return;$("#planetInfo").innerHTML=`<span class="eyebrow">${esc(d[1])}</span><h3>${esc(d[0])}</h3><p>${esc(d[2])}</p><p>${esc(d[3])}</p>`;$$(".planet-legend span").forEach(x=>x.classList.toggle("sel",x.dataset.k===k))};
const ks=["mercury","venus","earth","mars","jupiter","saturn","uranus","neptune"];
$$(".planet-legend span").forEach((x,i)=>{x.dataset.k=ks[i];x.tabIndex=0;x.setAttribute("role","button");x.onclick=()=>showPl(ks[i]);x.onkeydown=e=>{if(e.key==="Enter"||e.key===" ")showPl(ks[i])}});
ks.forEach(k=>{const e=$(".planet."+k);if(e){e.style.cursor="pointer";e.onclick=()=>showPl(k)}});$(".sun-core").onclick=()=>showPl("sun");

/* ---- URL per halaman (#overview, #court, ...) ---- */
const ids=$$(".nav-link[data-page]").map(b=>b.dataset.page);
$$(".nav-link[data-page]").forEach(b=>b.addEventListener("click",()=>{if(location.hash!=="#"+b.dataset.page)history.pushState(null,"","#"+b.dataset.page)}));
const fromHash=()=>{const h=location.hash.slice(1);if(ids.includes(h)&&!$("#page-"+h).classList.contains("active")){$(`.nav-link[data-page="${h}"]`).click()}};
addEventListener("hashchange",fromHash);fromHash();

/* ---- Cursor glow (hanya pointer halus & bukan mode hemat) ---- */
if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!reduce&&!low){const g=document.createElement("div");g.id="cursorGlow";document.body.append(g);let f=0,px=0,py=0;addEventListener("pointermove",e=>{px=e.clientX;py=e.clientY;if(!f)f=requestAnimationFrame(()=>{f=0;g.style.transform=`translate(${px-150}px,${py-150}px)`})},{passive:true})}

/* ---- Beranda: pintu masuk cepat ---- */
const tiles=[["solar","✧","Observatorium","Jelajahi tata surya"],["register","✎","Bergabung","Daftar jadi anggota"],["quiz","?","Quiz Center","Uji pengetahuanmu"],["court","⚖","Pengadilan","Aturan & laporan"],["cert","❖","Sertifikat","Ajukan sertifikat"]];
$(".hero-card").insertAdjacentHTML("afterend",`<div class="tiles">${tiles.map(t=>`<button class="tile" data-go="${t[0]}"><span>${t[1]}</span><b>${t[2]}</b><small>${t[3]}</small></button>`).join("")}</div>`);
$$(".tile").forEach(b=>b.onclick=()=>$(`.nav-link[data-page="${b.dataset.go}"]`).click());

/* ---- Halaman Anggota: divisi komunitas ---- */
const DD=[["Astronomy Research","🔭","Mengamati dan meneliti objek langit."],["Astrophysics","⚛","Fisika di balik bintang dan galaksi."],["Space Exploration","🚀","Misi, roket, dan penjelajahan antariksa."],["Planetary Science","🪐","Planet, bulan, dan tata surya."],["Cosmology","🌌","Asal-usul dan nasib alam semesta."],["Astronomy Education","📚","Berbagi ilmu astronomi untuk semua."],["Creative & Media","🎬","Desain, video, dan konten komunitas."]];
$(".toolbar",$("#page-members")).hidden=true;
$("#membersGrid").innerHTML=DD.map(d=>`<article class="div-card"><span>${d[1]}</span><h4>${d[0]}</h4><p>${d[2]}</p></article>`).join("")+`<div class="empty-state" style="grid-column:1/-1">Daftar anggota tidak ditampilkan di website ini. Keanggotaan dikonfirmasi pengurus lewat WhatsApp.</div>`;
$("#membersGrid").className="div-grid";

/* ---- Pengadilan: alur proses visual ---- */
$("#page-court .notice").insertAdjacentHTML("afterend",`<div class="flow">${[["1","Laporan"],["2","Periksa bukti"],["3","Pembelaan"],["4","Putusan majelis"],["5","Banding"]].map(f=>`<div><i>${f[0]}</i><b>${f[1]}</b></div>`).join("")}</div>`);

applyFx();
})();

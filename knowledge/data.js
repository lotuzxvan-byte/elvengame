'use strict';
const KnowledgeGarden=(()=>{
 const themes=[{id:'animals',name:'Hewan & tumbuhan',icon:'🐢'},{id:'nature',name:'Alam sekitar',icon:'🌤️'},{id:'body',name:'Tubuh & sehat',icon:'🧼'},{id:'daily',name:'Sehari-hari',icon:'🎒'}];
 const rows=[
 ['animals','🐱','Hewan apa yang bersuara meong?',['Kucing','Sapi','Ayam'],'Kucing bersuara meong.'],
 ['animals','🐟','Ikan biasanya hidup di mana?',['Air','Pohon','Tanah kering'],'Ikan hidup di air dan bernapas dengan insang.'],
 ['animals','🐦','Hewan mana yang memiliki sayap?',['Burung','Kucing','Kelinci'],'Burung memiliki sayap. Banyak burung bisa terbang.'],
 ['animals','🐘','Hewan mana yang memiliki belalai?',['Gajah','Kuda','Kambing'],'Gajah memakai belalainya untuk mengambil makanan dan air.'],
 ['animals','🌱','Apa yang perlu kita berikan kepada tanaman?',['Air secukupnya','Permen','Mainan'],'Tanaman membutuhkan air secukupnya untuk tumbuh.'],
 ['animals','🦋','Ulat dapat berubah menjadi apa?',['Kupu-kupu','Ikan','Kucing'],'Ulat menjadi kepompong, lalu berubah menjadi kupu-kupu.'],
 ['animals','🐔','Hewan mana yang bertelur?',['Ayam','Kucing','Sapi'],'Ayam berkembang biak dengan bertelur.'],
 ['animals','🌳','Bagian pohon mana yang biasanya ada di dalam tanah?',['Akar','Daun','Buah'],'Akar membantu pohon berdiri dan menyerap air dari tanah.'],
 ['nature','☀️','Apa yang menerangi bumi pada siang hari?',['Matahari','Senter','Lilin'],'Cahaya matahari membuat siang hari menjadi terang.'],
 ['nature','🌧️','Apa yang turun dari awan saat hujan?',['Air','Pasir','Daun'],'Hujan adalah tetesan air yang jatuh dari awan.'],
 ['nature','☔','Apa yang dapat dipakai agar tidak kehujanan?',['Payung','Topi pesta','Kacamata'],'Payung membantu melindungi tubuh dari tetesan hujan.'],
 ['nature','🌙','Benda langit mana yang sering kita lihat pada malam hari?',['Bulan','Layangan','Pesawat kertas'],'Bulan sering terlihat pada malam hari. Kadang bulan juga terlihat pada siang hari.'],
 ['nature','🌬️','Apa yang membuat daun bergerak saat tertiup?',['Angin','Buku','Batu'],'Angin adalah udara yang bergerak. Angin dapat menggerakkan daun.'],
 ['nature','🌈','Pelangi memiliki seperti apa?',['Banyak warna','Satu warna saja','Tidak berwarna'],'Pelangi tampak memiliki banyak warna yang indah.'],
 ['nature','🪨','Benda mana yang biasanya terasa keras?',['Batu','Kapas','Bantal'],'Batu biasanya keras. Kapas dan bantal terasa lebih lembut.'],
 ['nature','🌊','Air laut biasanya terasa apa?',['Asin','Manis','Seperti susu'],'Air laut mengandung garam sehingga terasa asin. Air laut tidak untuk diminum.'],
 ['body','👀','Kita menggunakan apa untuk melihat?',['Mata','Telinga','Lutut'],'Mata membantu kita melihat benda di sekitar.'],
 ['body','👂','Kita menggunakan apa untuk mendengar?',['Telinga','Hidung','Kaki'],'Telinga membantu kita mendengar suara.'],
 ['body','👃','Kita menggunakan apa untuk mencium aroma?',['Hidung','Siku','Jari kaki'],'Hidung membantu kita mencium aroma.'],
 ['body','🧼','Sebelum makan, apa yang sebaiknya kita lakukan?',['Cuci tangan','Bermain lumpur','Memegang sampah'],'Cuci tangan dengan sabun dan air bersih sebelum makan.'],
 ['body','🪥','Apa yang kita gunakan untuk membersihkan gigi?',['Sikat gigi','Sisir','Penggaris'],'Sikat gigi membantu membersihkan gigi. Minta orang dewasa membantu, ya.'],
 ['body','💧','Saat haus, apa pilihan minuman yang baik?',['Air putih','Air sabun','Air laut'],'Air putih yang aman diminum membantu tubuh tetap sehat.'],
 ['body','😴','Apa yang membantu tubuh beristirahat pada malam hari?',['Tidur','Bermain terus','Berlari terus'],'Tidur cukup membantu tubuh beristirahat dan kembali bertenaga.'],
 ['body','🤧','Saat bersin, sebaiknya kita menutup hidung dan mulut dengan apa?',['Tisu atau siku bagian dalam','Buku teman','Mainan teman'],'Gunakan tisu atau siku bagian dalam. Buang tisu, lalu cuci tangan.'],
 ['daily','✏️','Alat apa yang dipakai untuk menulis di buku?',['Pensil','Sendok','Sandal'],'Pensil digunakan untuk menulis dan menggambar.'],
 ['daily','🗑️','Di mana kita membuang sampah?',['Tempat sampah','Lantai kelas','Sungai'],'Buang sampah ke tempat sampah agar lingkungan tetap bersih.'],
 ['daily','🚦','Saat lampu lalu lintas merah, kendaraan harus apa?',['Berhenti','Melaju cepat','Berlomba'],'Lampu merah berarti kendaraan harus berhenti.'],
 ['daily','🤝','Saat menyeberang jalan, anak kecil sebaiknya bersama siapa?',['Orang dewasa yang mendampingi','Mainan','Menyeberang sendiri'],'Menyeberanglah bersama orang dewasa yang mendampingi dan di tempat yang aman.'],
 ['daily','🎒','Benda apa yang dapat membawa buku ke sekolah?',['Tas','Piring','Bantal'],'Tas membantu kita membawa buku dan perlengkapan sekolah.'],
 ['daily','🙋','Saat ingin bertanya di kelas, apa yang bisa kita lakukan?',['Angkat tangan','Mendorong teman','Berteriak terus'],'Angkat tangan dan tunggu giliran agar semua teman bisa belajar.'],
 ['daily','🤲','Setelah menerima bantuan, kita mengucapkan apa?',['Terima kasih','Pergi sana','Tidak peduli'],'Terima kasih adalah ucapan baik saat menerima bantuan.'],
 ['daily','🔥','Jika melihat korek api, apa yang sebaiknya kita lakukan?',['Beri tahu orang dewasa','Mainkan sendiri','Bawa ke tempat tidur'],'Korek api bukan mainan. Jangan memainkannya dan beri tahu orang dewasa.']
 ];
 const questions=rows.map(([theme,icon,prompt,choices,explanation],i)=>Object.freeze({id:'q'+(i+1),theme,icon,prompt,choices:Object.freeze(choices),correct:choices[0],explanation}));
 function shuffle(items){const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy}
 function create(theme='mix'){if(theme!=='mix'&&!themes.some(t=>t.id===theme))throw new Error('Tema tidak valid');const selected=theme==='mix'?themes.flatMap(t=>shuffle(questions.filter(q=>q.theme===t.id)).slice(0,2)):shuffle(questions.filter(q=>q.theme===theme));return {theme,questions:shuffle(selected),index:0,score:0,firstTry:0,attempts:0,answered:false,finished:false,history:[]}}
 function answer(game,value){const q=game.questions[game.index];if(game.finished||game.answered||!q.choices.includes(value))return 'ignored';if(value!==q.correct){game.attempts++;return 'wrong'}const points=game.attempts===0?100:60;game.score+=points;if(game.attempts===0)game.firstTry++;game.history.push({id:q.id,points});game.answered=true;return 'correct'}
 function next(game){if(game.finished||!game.answered)return false;if(game.index===game.questions.length-1){game.finished=true;return 'done'}game.index++;game.attempts=0;game.answered=false;return true}
 return {themes,questions,shuffle,create,answer,next};
})();
if(typeof module!=='undefined')module.exports=KnowledgeGarden;

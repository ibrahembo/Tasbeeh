const azkarData = {
    'صباح': [{id:'s1', t:"آية الكرسي", c:1}, {id:'s2', t:"أصبحنا وأصبح الملك لله", c:1}, {id:'s3', t:"المعوذات", c:3}],
    'مساء': [{id:'m1', t:"أمسينا وأمسى الملك لله", c:1}, {id:'m2', t:"أعوذ بكلمات الله التامات", c:3}],
    'صلاة': [{id:'c1', t:"أستغفر الله", c:3}, {id:'c2', t:"سبحان الله", c:33}, {id:'c3', t:"الحمد لله", c:33}],
    'نوم': [{id:'n1', t:"باسمك ربي وضعت جنبي", c:1}],
    'استيقاظ': [{id:'u1', t:"الحمد لله الذي أحيانا", c:1}],
    'تسبيح': [
        {id:'t1', t:"سبحان الله وبحمده", c:100}, 
        {id:'t2', t:"لا إله إلا الله", c:100},
        {id:'t3', t:"مسبحة الاستغفار", url: "page2.html"} // هذا العنصر سيظهر كزر انتقال ملون وموسط
    ]
};

  const fastAzkar = [
  "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", 
  "أستغفر الله وأتوب إليه", 
  "لا إله إلا الله", 
  "اللهم صلِ وسلم على نبينا محمد", 
  "لا حَوْلَ وَلا قُوَّةَ إِلاَّ بِاللَّه",
  "سُبْحَانَ اللَّهِ الْعَظِيمِ",
  "الحمد لله رب العالمين",
  "لا إله إلا أنت سبحانك إني كنت من الظالمين",
  "حسبي الله ونعم الوكيل",
  "يا حي يا قيوم برحمتك أستغيث",
  "اللهم إنك عفو تحب العفو فاعفُ عني",
  "سبحان الله وبحمده، عدد خلقه، ورضا نفسه"
];
let total = parseInt(localStorage.getItem('total_counts')) || 0;
let progress = JSON.parse(localStorage.getItem('azkar_progress')) || {};

function init() {
    if (localStorage.getItem('last_reset') !== new Date().toDateString()) {
        total = 0; 
        localStorage.setItem('last_reset', new Date().toDateString());
    }
    updateUI(); 
    setDates(); 
    setRandomDailyZekr(); 
    fetchPrayers();
    setInterval(setRandomDailyZekr, 30000);
}

async function fetchPrayers() {
    try {
        const res = await fetch('https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5');
        const d = await res.json();
        const t = d.data.timings;
        if(document.getElementById('fajr')) {
            document.getElementById('fajr').innerText = t.Fajr; 
            document.getElementById('dhuhr').innerText = t.Dhuhr;
            document.getElementById('asr').innerText = t.Asr; 
            document.getElementById('maghrib').innerText = t.Maghrib;
            document.getElementById('isha').innerText = t.Isha;
        }
    } catch(e) {}
}

function setRandomDailyZekr() {
    const textEl = document.getElementById('daily-text');
    const barEl = document.getElementById('timer-bar');
    if(!textEl || !barEl) return;
    textEl.style.opacity = 0;
    setTimeout(() => {
        textEl.innerText = fastAzkar[Math.floor(Math.random() * fastAzkar.length)];
        textEl.style.opacity = 1;
        barEl.style.transition = 'none'; 
        barEl.style.width = '0%';
        setTimeout(() => { 
            barEl.style.transition = 'width 90s linear'; 
            barEl.style.width = '100%'; 
        }, 50);
    }, 500);
}

function toggleMenu() {
    const m = document.getElementById('menu-items');
    m.style.display = (m.style.display === 'flex') ? 'none' : 'flex';
}

function handleNav(type) {
    const menu = document.getElementById('menu-items');
    if(menu) menu.style.display = 'none';
    openSection(type);
}

function openSection(type) {
    const list = document.getElementById('list-container');
    const title = document.getElementById('overlay-title');
    if(title) title.innerText = "أذكار " + type;
    if(!list) return;
    list.innerHTML = "";

    azkarData[type].forEach(item => {
        const card = document.createElement('div');
        
        // التحقق من وجود رابط (URL) لإنشاء زر انتقال موسط وملون
        if (item.url) {
            card.className = "zekr-card-item";
            // تنسيقات الزر (توسيط وتغيير لون الخلفية)
            card.style.backgroundColor = "#3498db"; // لون أخضر داكن ومميز
            card.style.color = "white";
            card.style.display = "flex";
            card.style.flexDirection = "column";
            card.style.alignItems = "center";
            card.style.justifyContent = "center";
            card.style.textAlign = "center";
            card.style.padding = "20px";
            card.style.border = "none";
            card.style.cursor = "pointer";
            card.style.gridColumn = "1 / -1"; // يجعله يأخذ عرض القسم كاملاً إذا كان في Grid

            card.innerHTML = `
                <p style="margin: 0; font-weight: bold; font-size: 1.2em;">${item.t}</p>
                <span style="font-size: 0.8em; margin-top: 5px; opacity: 0.8;"></span>
            `;
            card.onclick = () => { window.location.href = item.url; };
        } 
        // الأذكار العادية (نظام العداد)
        else {
            let s = progress[item.id] || { rem: item.c, last: 0 };
            const limit = (type === 'صلاة') ? 3600000 : 43200000;
            if (s.rem === 0 && (Date.now() - s.last) >= limit) s.rem = item.c;

            card.className = `zekr-card-item ${s.rem === 0 ? 'done' : ''}`;
            card.innerHTML = `
                <span class="count-badge">${s.rem}</span>
                <p>${item.t}</p>
                ${s.rem === 0 ? `<span class="lock-info">يفتح بعد ${Math.ceil((limit - (Date.now()-s.last))/(1000*60*60))} ساعة</span>` : ""}
            `;

            card.onclick = () => { 
                if (s.rem > 0) { 
                    s.rem--; 
                    total++; 
                    if (s.rem === 0) s.last = Date.now(); 
                    progress[item.id] = s; 
                    save(); 
                    updateUI(); 
                    openSection(type); 
                } 
            };
        }
        list.appendChild(card);
    });
    const overlay = document.getElementById('details-overlay');
    if(overlay) overlay.style.display = "block";
}

function updateUI() { 
    const mainCount = document.getElementById('main-count');
    if(mainCount) mainCount.innerText = total; 
}

function save() { 
    localStorage.setItem('total_counts', total); 
    localStorage.setItem('azkar_progress', JSON.stringify(progress)); 
}

function closeOverlay() { 
    const overlay = document.getElementById('details-overlay');
    if(overlay) overlay.style.display = "none"; 
}

function setDates() {
    const now = new Date();
    const gDate = document.getElementById('g-date');
    const hDate = document.getElementById('h-date');
    if(gDate) gDate.innerText = now.toLocaleDateString('ar-EG', {day:'numeric', month:'long'});
    if(hDate) hDate.innerText = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {day:'numeric', month:'long'}).format(now);
}

function toggleTheme() {
    const b = document.body;
    const target = b.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    b.setAttribute('data-theme', target);
    const btn = document.getElementById('theme-btn');
    if(btn) btn.innerHTML = `<i class="material-icons-round">${target === 'dark' ? 'light_mode' : 'dark_mode'}</i>`;
}

// التشغيل الابتدائي
init();
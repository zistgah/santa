/* SPDX-License-Identifier: GPL-3.0-only */
/* Reusable Workshop module: Route List, ILM 76, Kid Comics, Toy Builder, Habitat Parcel Catcher, Adults Desk */
(function(global) {
  "use strict";
  global.ZistgahWorkshop = {
    init: function(ctx) {
      var STOPS = ctx.STOPS;
      var ILM76 = ctx.ILM76;
      var ZCFG = ctx.ZCFG;
      var showToast = ctx.utils.showToast;
      var copySafe = ctx.utils.copySafe;
      var escHtml = ctx.utils.escHtml;
      var selectStop = ctx.selectStop;
      var CANONICAL_SITE = ctx.utils.CANONICAL_SITE;
      var CROCKFORD = ctx.utils.CROCKFORD;
      var PALETTE = ctx.utils.PALETTE;
      var renderPraktanTimetable = ctx.renderPraktanTimetable || function() {};

  /* =========================================================
     3. ROUTE LIST & 76 PROJECT ILM LANGUAGES
     ========================================================= */
  var stopListEl = document.getElementById('stopList');
  STOPS.forEach(function(st, i) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stop-item' + (i === 0 ? ' active' : '');
    var strong = document.createElement('strong');
    strong.textContent = st.idx + '. ' + st.name + ' (' + st.utc + ')';
    var sm = document.createElement('small');
    sm.textContent = st.region + ' | ' + st.note;
    btn.appendChild(strong);
    btn.appendChild(sm);
    btn.addEventListener('click', function() {
      selectStop(i, true);
      if (window.innerWidth < 900) sidePanel.classList.remove('mobile-open');
    });
    stopListEl.appendChild(btn);
  });

  function renderIlmLanguages() {
    var q = document.getElementById('ilmSearch').value.trim().toLowerCase();
    var dirF = document.getElementById('ilmDirFilter').value;
    var tierF = document.getElementById('ilmTierFilter').value;
    var grid = document.getElementById('ilmGrid');
    grid.textContent = '';
    var shown = 0;
    ILM76.forEach(function(l) {
      if (dirF !== 'ALL' && l.dir !== dirF) return;
      if (tierF !== 'ALL' && l.tier !== tierF) return;
      var hay = (l.name + ' ' + l.script + ' ' + l.dir + ' ' + l.tier).toLowerCase();
      if (q && hay.indexOf(q) < 0) return;
      shown++;
      var chip = document.createElement('div');
      chip.className = 'lang-chip';
      var st = document.createElement('strong');
      st.textContent = l.name;
      var sm = document.createElement('small');
      sm.textContent = l.meta;
      chip.appendChild(st);
      chip.appendChild(sm);
      grid.appendChild(chip);
    });
    document.getElementById('ilmCount').textContent = 'Showing ' + shown + ' / ' + ILM76.length + ' delivered Project ILM languages';
  }
  document.getElementById('ilmSearch').addEventListener('input', renderIlmLanguages);
  document.getElementById('ilmDirFilter').addEventListener('change', renderIlmLanguages);
  document.getElementById('ilmTierFilter').addEventListener('change', renderIlmLanguages);

  /* =========================================================
     4. THREE SIMPLE KID COMICS (INLINE SVG + HTML BUBBLES)
     ========================================================= */
  var COMICS_I18N = {
    en: {
      dir: 'ltr',
      list: [
        { title: 'Comic 1: 26 Hours Around One Big Home', panels: [
          { tag: 'Caption', text: 'Our Earth spins in 24 hours. Night visits take 26!' },
          { tag: 'Santa', text: 'First stop, islands by the sunrise line!' },
          { tag: 'Caption', text: 'No chimney needed. Gifts land on terraces and balconies.' },
          { tag: 'Kid', text: 'This open toy workshop keeps its doors open for every kid.' }
        ]},
        { title: 'Comic 2: Code Speaks My Language!', panels: [
          { tag: 'Kid', text: 'I want to teach my toy in my own mother tongue!' },
          { tag: 'Caption', text: 'Project ILM listens in 76 mother tongues!' },
          { tag: 'Caption', text: 'Left to right, or right to left. Smart helpers read both!' },
          { tag: 'Bot', text: 'AI learns patterns from examples. You are still the boss!' }
        ]},
        { title: 'Comic 3: Build, Check, Share!', panels: [
          { tag: 'Caption', text: 'Pick a shape, a color, and a sound. Your toy starts here!' },
          { tag: 'Kid', text: 'Oops, too bouncy! Let me test and fix it.' },
          { tag: 'Caption', text: 'Keep yourself private. No real name, photo, or address!' },
          { tag: 'Adult', text: 'Looks safe! Let us share only your toy nickname.' }
        ]}
      ]
    },
    hi: {
      dir: 'ltr',
      list: [
        { title: 'कहानी 1: 26 घंटे, एक बड़ा घर', panels: [
          { tag: 'कथा', text: 'धरती 24 घंटे में घूमती है। रात की यात्रा 26 घंटे!' },
          { tag: 'सांता', text: 'पहला पड़ाव, सूरज की रेखा के द्वीप!' },
          { tag: 'कथा', text: 'चिमनी जरूरी नहीं। तोहफे छत और बालकनी पर आते हैं।' },
          { tag: 'बच्चा', text: 'इस खिलौना घर के दरवाजे सबके लिए खुले हैं।' }
        ]},
        { title: 'कहानी 2: कोड मेरी भाषा बोलता है!', panels: [
          { tag: 'बच्चा', text: 'मुझे अपनी मातृभाषा में खिलौने को सिखाना है!' },
          { tag: 'कथा', text: 'प्रोजेक्ट ILM 76 मातृभाषाओं को समझता है!' },
          { tag: 'कथा', text: 'बाएँ से दाएँ या दाएँ से बाएँ, दोनों बराबर हैं!' },
          { tag: 'बॉट', text: 'AI पैटर्न सीखता है। असली मालिक तुम ही हो!' }
        ]},
        { title: 'कहानी 3: बनाओ, जाँचो, साझा करो!', panels: [
          { tag: 'कथा', text: 'आकार, रंग और आवाज चुनो। खिलौना शुरू!' },
          { tag: 'बच्चा', text: 'ज्यादा उछल गया! चलो ठीक करें।' },
          { tag: 'कथा', text: 'असली नाम, फोटो या पता मत लिखो!' },
          { tag: 'अभिभावक', text: 'सुरक्षित है! बस उपनाम साझा करें।' }
        ]}
      ]
    },
    ar: {
      dir: 'rtl',
      list: [
        { title: 'القصة 1: 26 ساعة حول بيت واحد كبير', panels: [
          { tag: 'راوي', text: 'تدور الأرض في 24 ساعة. رحلة الليل 26 ساعة!' },
          { tag: 'سانتا', text: 'أول محطة عند خط الشروق!' },
          { tag: 'راوي', text: 'لا حاجة لمدخنة. الهدايا تصل إلى الأسطح والشرفات.' },
          { tag: 'طفل', text: 'أبواب مصنع الألعاب مفتوحة لكل طفل.' }
        ]},
        { title: 'القصة 2: البرمجة تتحدث لغتي!', panels: [
          { tag: 'طفل', text: 'أريد تعليم لعبتي بلغتي الأم!' },
          { tag: 'راوي', text: 'مشروع ILM يفهم 76 لغة أم!' },
          { tag: 'راوي', text: 'من اليمين لليسار أو العكس، المساعد يقرأ الاثنين!' },
          { tag: 'روبوت', text: 'الذكاء الاصطناعي يتعلم الأنماط. وأنت القائد!' }
        ]},
        { title: 'القصة 3: اصنع، افحص، شارك!', panels: [
          { tag: 'راوي', text: 'اختر شكلا ولونا وصوتا. لعبتك تبدأ هنا!' },
          { tag: 'طفل', text: 'تقفز عاليا! دعني أصلحها.' },
          { tag: 'راوي', text: 'لا تكتب اسمك الحقيقي أو عنوانك!' },
          { tag: 'والد', text: 'تبدو آمنة! لنشارك اسم لعبتك المستعار فقط.' }
        ]}
      ]
    },
    te: {
      dir: 'ltr',
      list: [
        { title: 'కథ 1: 26 గంటలు, ఒకే పెద్ద ఇల్లు', panels: [
          { tag: 'కథ', text: 'భూమి 24 గంటల్లో తిరుగుతుంది. రాత్రి ప్రయాణం 26 గంటలు!' },
          { tag: 'శాంటా', text: 'మొదటి మజిలీ సూర్యోదయ ద్వీపాలు!' },
          { tag: 'కథ', text: 'మిద్దెలు, బాల్కనీలపై బహుమతులు వస్తాయి.' },
          { tag: 'బాలిక', text: 'ఈ బొమ్మల కర్మాగారం అందరికీ తెరిచే ఉంటుంది.' }
        ]},
        { title: 'కథ 2: కోడ్ నా భాషలో మాట్లాడుతుంది!', panels: [
          { tag: 'పిల్లవాడు', text: 'నా మాతృభాషలో నా బొమ్మకు నేర్పాలి!' },
          { tag: 'కథ', text: 'ప్రాజెక్ట్ ILM 76 మాతృభాషలను వింటుంది!' },
          { tag: 'కథ', text: 'ఎడమ నుండి కుడికి లేదా కుడి నుండి ఎడమకు రెండూ చదువుతుంది!' },
          { tag: 'బాట్', text: 'AI నమూనాలను నేర్చుకుంటుంది. యజమాని మీరే!' }
        ]},
        { title: 'కథ 3: నిర్మించు, తనిఖీ చేయి, పంచుకో!', panels: [
          { tag: 'కథ', text: 'ఆకారం, రంగు, శబ్దం ఎంచుకో!' },
          { tag: 'పిల్లవాడు', text: 'ఎక్కువగా ఎగిరింది! మళ్ళీ సరిచేస్తాను.' },
          { tag: 'కథ', text: 'అసలు పేరు, ఫోటో, చిరునామా వద్దు!' },
          { tag: 'పెద్దవారు', text: 'సురక్షితంగా ఉంది! మారుపేరు మాత్రమే పంచుకుందాం.' }
        ]}
      ]
    },
    ta: {
      dir: 'ltr',
      list: [
        { title: 'கதை 1: 26 மணி நேரம், ஒரு பெரிய வீடு', panels: [
          { tag: 'கதை', text: 'பூமி 24 மணி நேரத்தில் சுற்றும். இரவுப் பயணம் 26 மணி நேரம்!' },
          { tag: 'சாண்டா', text: 'முதல் நிறுத்தம் சூரிய உதய தீவுகள்!' },
          { tag: 'கதை', text: 'மொட்டை மாடிகளிலும் பரிசுகள் வரும்.' },
          { tag: 'சிறுமி', text: 'இந்த பொம்மைத் தொழிற்சாலை எல்லா குழந்தைகளுக்கும் திறந்துள்ளது.' }
        ]},
        { title: 'கதை 2: நிரல் என் மொழி பேசுகிறது!', panels: [
          { tag: 'சிறுவன்', text: 'என் தாய்மொழியில் பொம்மைக்கு கற்பிக்க வேண்டும்!' },
          { tag: 'கதை', text: 'Project ILM 76 தாய்மொழிகளைப் புரிந்துகொள்ளும்!' },
          { tag: 'கதை', text: 'இடமிருந்து வலம் அல்லது வலமிருந்து இடம் இரண்டும் படிக்கும்!' },
          { tag: 'பாட்', text: 'AI உதாரணங்களில் இருந்து கற்கும். நீங்கள்தான் தலைவர்!' }
        ]},
        { title: 'கதை 3: உருவாக்கு, சரிபார், பகிர்!', panels: [
          { tag: 'கதை', text: 'வடிவம், நிறம், ஒலி தேர்வு செய்!' },
          { tag: 'சிறுவன்', text: 'அதிகமாக குதிக்கிறது! சரி செய்கிறேன்.' },
          { tag: 'கதை', text: 'உண்மையான பெயர், முகவரி தவிர்க்கவும்!' },
          { tag: 'பெரியவர்', text: 'பாதுகாப்பானது! புனைப்பெயரை மட்டும் பகிர்வோம்.' }
        ]}
      ]
    }
  };

  function miniComicSvg(cIdx, pIdx) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 180 90');
    svg.setAttribute('aria-hidden', 'true');
    function n(t, a, p) { var e = document.createElementNS(ns, t); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
    if (cIdx === 0) {
      if (pIdx === 0) {
        n('circle', { cx: '90', cy: '45', r: '28', fill: '#38bdf8', stroke: '#0f172a', 'stroke-width': '2.5' });
        n('path', { d: 'M90 17 A28 28 0 0 1 90 73 Z', fill: '#1e293b' });
        n('circle', { cx: '30', cy: '28', r: '10', fill: '#fbbf24', stroke: '#0f172a', 'stroke-width': '2' });
        n('circle', { cx: '150', cy: '28', r: '9', fill: '#fef08a', stroke: '#0f172a', 'stroke-width': '2' });
      } else if (pIdx === 1) {
        n('rect', { x: '0', y: '62', width: '180', height: '28', fill: '#0284c7' });
        n('ellipse', { cx: '132', cy: '66', rx: '30', ry: '10', fill: '#fde047', stroke: '#0f172a', 'stroke-width': '2' });
        var g = n('g', { 'class': 'dir-flip' });
        n('rect', { x: '24', y: '24', width: '30', height: '14', rx: '4', fill: '#e11d48', stroke: '#0f172a', 'stroke-width': '2' }, g);
        n('path', { d: 'M58 31 L92 31', stroke: '#e11d48', 'stroke-width': '3', 'stroke-dasharray': '4 3' }, g);
      } else if (pIdx === 2) {
        n('polygon', { points: '14,56 36,34 58,56', fill: '#e11d48', stroke: '#0f172a', 'stroke-width': '2' });
        n('rect', { x: '18', y: '56', width: '36', height: '26', fill: '#fff', stroke: '#0f172a', 'stroke-width': '2' });
        n('rect', { x: '70', y: '44', width: '44', height: '38', fill: '#fed7aa', stroke: '#0f172a', 'stroke-width': '2' });
        n('rect', { x: '126', y: '24', width: '40', height: '58', fill: '#cbd5e1', stroke: '#0f172a', 'stroke-width': '2' });
      } else {
        n('rect', { x: '28', y: '18', width: '124', height: '64', rx: '8', fill: '#fef3c7', stroke: '#0f172a', 'stroke-width': '2' });
        n('path', { d: 'M70 82 L70 42 A20 20 0 0 1 110 42 L110 82 Z', fill: '#38bdf8', stroke: '#0f172a', 'stroke-width': '2' });
      }
    } else if (cIdx === 1) {
      if (pIdx === 0) {
        n('rect', { x: '32', y: '24', width: '38', height: '50', rx: '5', fill: '#94a3b8', stroke: '#0f172a', 'stroke-width': '2' });
        n('circle', { cx: '126', cy: '38', r: '13', fill: '#fed7aa', stroke: '#0f172a', 'stroke-width': '2' });
        n('rect', { x: '112', y: '52', width: '28', height: '24', rx: '6', fill: '#0284c7', stroke: '#0f172a', 'stroke-width': '2' });
      } else if (pIdx === 1) {
        n('rect', { x: '68', y: '50', width: '44', height: '28', rx: '4', fill: '#fef3c7', stroke: '#0f172a', 'stroke-width': '2' });
        n('path', { d: 'M90 50 Q50 18 24 28', stroke: '#e11d48', 'stroke-width': '4', fill: 'none' });
        n('path', { d: 'M90 50 Q90 14 90 16', stroke: '#16a34a', 'stroke-width': '4', fill: 'none' });
        n('path', { d: 'M90 50 Q130 18 156 28', stroke: '#7c3aed', 'stroke-width': '4', fill: 'none' });
      } else if (pIdx === 2) {
        n('rect', { x: '20', y: '38', width: '34', height: '38', rx: '7', fill: '#0284c7', stroke: '#0f172a', 'stroke-width': '2' });
        n('rect', { x: '126', y: '38', width: '34', height: '38', rx: '7', fill: '#16a34a', stroke: '#0f172a', 'stroke-width': '2' });
        n('path', { d: 'M24 22 L76 22', stroke: '#0284c7', 'stroke-width': '3' });
        n('path', { d: 'M156 22 L104 22', stroke: '#16a34a', 'stroke-width': '3' });
      } else {
        n('circle', { cx: '90', cy: '42', r: '18', fill: '#fde047', stroke: '#0f172a', 'stroke-width': '2' });
        n('rect', { x: '80', y: '60', width: '20', height: '12', rx: '3', fill: '#94a3b8', stroke: '#0f172a', 'stroke-width': '2' });
      }
    } else {
      if (pIdx === 0) {
        n('circle', { cx: '42', cy: '45', r: '16', fill: '#f59e0b', stroke: '#0f172a', 'stroke-width': '2' });
        n('rect', { x: '74', y: '29', width: '32', height: '32', rx: '6', fill: '#e11d48', stroke: '#0f172a', 'stroke-width': '2' });
        n('polygon', { points: '140,28 158,62 122,62', fill: '#0284c7', stroke: '#0f172a', 'stroke-width': '2' });
      } else if (pIdx === 1) {
        n('line', { x1: '18', y1: '72', x2: '162', y2: '72', stroke: '#0f172a', 'stroke-width': '2.5' });
        n('path', { d: 'M28 66 Q66 16 100 66 Q128 32 152 66', fill: 'none', stroke: '#e11d48', 'stroke-width': '2.5', 'stroke-dasharray': '5 3' });
      } else if (pIdx === 2) {
        [44, 90, 136].forEach(function(cx) {
          n('rect', { x: String(cx - 16), y: '26', width: '32', height: '36', rx: '4', fill: '#fff', stroke: '#0f172a', 'stroke-width': '2' });
          n('line', { x1: String(cx - 13), y1: '29', x2: String(cx + 13), y2: '59', stroke: '#dc2626', 'stroke-width': '3' });
          n('line', { x1: String(cx + 13), y1: '29', x2: String(cx - 13), y2: '59', stroke: '#dc2626', 'stroke-width': '3' });
        });
      } else {
        n('path', { d: 'M90 14 L122 26 L122 52 Q122 70 90 80 Q58 70 58 52 L58 26 Z', fill: '#22c55e', stroke: '#0f172a', 'stroke-width': '2.5' });
        n('path', { d: 'M74 48 L86 58 L108 34', fill: 'none', stroke: '#fff', 'stroke-width': '5', 'stroke-linecap': 'round' });
      }
    }
    return svg;
  }

  function renderComics() {
    var lang = document.getElementById('comicLang').value;
    var pack = COMICS_I18N[lang] || COMICS_I18N.en;
    var container = document.getElementById('comicsContainer');
    var dir = container.getAttribute('data-dir') || pack.dir;
    container.textContent = '';

    pack.list.forEach(function(comic, ci) {
      var box = document.createElement('div');
      box.className = 'comic-box';
      box.setAttribute('dir', dir);
      var h4 = document.createElement('h4');
      h4.textContent = comic.title;
      box.appendChild(h4);
      var ol = document.createElement('ol');
      ol.className = 'comic-panels';
      comic.panels.forEach(function(p, pi) {
        var li = document.createElement('li');
        li.className = 'comic-panel';
        var art = document.createElement('div');
        art.className = 'comic-art';
        art.appendChild(miniComicSvg(ci, pi));
        var cap = document.createElement('div');
        cap.className = 'comic-cap';
        var tag = document.createElement('span');
        tag.className = 'bubble-tag';
        tag.textContent = p.tag;
        var tx = document.createElement('span');
        tx.textContent = p.text;
        cap.appendChild(tag);
        cap.appendChild(tx);
        li.appendChild(art);
        li.appendChild(cap);
        ol.appendChild(li);
      });
      box.appendChild(ol);
      container.appendChild(box);
    });
  }
  document.getElementById('comicLang').addEventListener('change', function() {
    document.getElementById('comicsContainer').removeAttribute('data-dir');
    renderComics();
  });
  document.getElementById('flipComicDirBtn').addEventListener('click', function() {
    var c = document.getElementById('comicsContainer');
    var cur = c.getAttribute('data-dir') || COMICS_I18N[document.getElementById('comicLang').value].dir;
    c.setAttribute('data-dir', cur === 'rtl' ? 'ltr' : 'rtl');
    renderComics();
  });
  document.getElementById('printComicsBtn').addEventListener('click', function() { window.print(); });

  /* =========================================================
     5. TOY BUILDER + SITE-ANCHORED #toy= SHARE
     ========================================================= */
  var toyState = {
    kind: 'flashcard',
    title: 'Hello World in 3 Scripts',
    alias: 'StarMaker',
    locale: 'en',
    dir: 'ltr',
    cards: [
      { front: 'Namaste (Hindi)', back: 'Hello / Greetings' },
      { front: 'Salam (Arabic/Urdu)', back: 'Peace / Hello' },
      { front: 'Vanakkam (Tamil)', back: 'Respectful Hello' }
    ],
    sprite: [
      0,0,2,2,2,2,0,0, 0,2,5,5,5,5,2,0, 2,5,1,5,5,1,5,2, 2,5,5,5,5,5,5,2,
      0,2,5,2,2,5,2,0, 0,0,3,3,3,3,0,0, 0,3,3,4,4,3,3,0, 0,0,1,0,0,1,0,0
    ],
    paintColor: 2,
    quiz: [{ q: 'How many languages are in Project ILM?', a: '76 languages', b: '5 languages', ok: 'a' }],
    miniComic: ['Panel 1: A paper rocket launches!', 'Panel 2: Kids wave in 76 languages!'],
    catcherItem: 'Star',
    catcherScore: 0
  };

  function detectPii(text) {
    var hits = [];
    if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text)) hits.push('email');
    if (/(?:\+?\d[\s\-().]?){9,15}/.test(text)) hits.push('phone/number');
    return hits;
  }

  function canonicalJson(obj) {
    if (obj === null || typeof obj !== 'object') return JSON.stringify(obj);
    if (Array.isArray(obj)) return '[' + obj.map(canonicalJson).join(',') + ']';
    return '{' + Object.keys(obj).sort().map(function(k) { return JSON.stringify(k) + ':' + canonicalJson(obj[k]); }).join(',') + '}';
  }

  function buildManifest() {
    var slug = (toyState.title || 'toy').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'toy';
    var payload = toyState.kind === 'flashcard' ? { cards: toyState.cards }
      : toyState.kind === 'sprite' ? { grid: 8, cells: toyState.sprite }
      : toyState.kind === 'quiz' ? { questions: toyState.quiz }
      : toyState.kind === 'comic' ? { panels: toyState.miniComic }
      : { item: toyState.catcherItem };
    return {
      schemaVersion: '1.0.0',
      id: 'ext-community-' + slug,
      kind: toyState.kind,
      catalog: { title: toyState.title, ageBand: '6-12' },
      localization: { defaultLocale: toyState.locale, direction: toyState.dir },
      meta: { author: toyState.alias || 'Visitor', license: 'CC-BY-SA-4.0', origin: 'Project-ILM' },
      runtime: 'declarative',
      payload: payload
    };
  }

  function bytesToB64Url(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return window.btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function encodeToy(m) {
    var raw = new TextEncoder().encode(canonicalJson(m));
    if (typeof window.CompressionStream === 'function') {
      try {
        var cs = new window.CompressionStream('deflate-raw');
        var w = cs.writable.getWriter();
        w.write(raw);
        w.close();
        var r = cs.readable.getReader();
        var chunks = [], total = 0;
        while (true) {
          var res = await r.read();
          if (res.done) break;
          chunks.push(res.value);
          total += res.value.byteLength;
        }
        var out = new Uint8Array(total), off = 0;
        chunks.forEach(function(c) { out.set(c, off); off += c.byteLength; });
        return 'v1z:' + bytesToB64Url(out);
      } catch (e) {}
    }
    return 'v1r:' + bytesToB64Url(raw);
  }

  function renderEditor() {
    var box = document.getElementById('dynamicEditor');
    box.textContent = '';
    if (toyState.kind === 'flashcard') {
      var ta = document.createElement('textarea');
      ta.rows = 3;
      ta.value = toyState.cards.map(function(c) { return c.front + ' | ' + c.back; }).join('\n');
      ta.addEventListener('input', function() {
        toyState.cards = ta.value.split('\n').filter(Boolean).slice(0, 6).map(function(l) {
          var p = l.split('|');
          return { front: (p[0] || '').trim().slice(0, 50), back: (p[1] || 'Flip').trim().slice(0, 50) };
        });
        updateBuilder();
      });
      box.appendChild(ta);
    } else if (toyState.kind === 'sprite') {
      var row = document.createElement('div');
      row.style.display = 'flex';
      row.style.gap = '4px';
      PALETTE.forEach(function(col, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.style.width = '24px';
        b.style.height = '24px';
        b.style.background = col;
        b.style.border = idx === toyState.paintColor ? '3px solid #38bdf8' : '1px solid #94a3b8';
        b.style.borderRadius = '5px';
        b.addEventListener('click', function() { toyState.paintColor = idx; renderEditor(); });
        row.appendChild(b);
      });
      box.appendChild(row);
      var g = document.createElement('div');
      g.className = 'sprite-grid';
      toyState.sprite.forEach(function(ci, idx) {
        var c = document.createElement('div');
        c.className = 'sprite-cell';
        c.style.background = PALETTE[ci];
        c.addEventListener('click', function() { toyState.sprite[idx] = toyState.paintColor; c.style.background = PALETTE[toyState.paintColor]; updateBuilder(); });
        g.appendChild(c);
      });
      box.appendChild(g);
    } else if (toyState.kind === 'quiz') {
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.value = toyState.quiz[0].q;
      inp.addEventListener('input', function() { toyState.quiz[0].q = inp.value.slice(0, 90); updateBuilder(); });
      box.appendChild(inp);
    } else if (toyState.kind === 'comic') {
      toyState.miniComic.forEach(function(line, i) {
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.style.marginBottom = '6px';
        inp.value = line;
        inp.addEventListener('input', function() { toyState.miniComic[i] = inp.value.slice(0, 100); updateBuilder(); });
        box.appendChild(inp);
      });
    } else {
      var ci = document.createElement('input');
      ci.type = 'text';
      ci.value = toyState.catcherItem;
      ci.addEventListener('input', function() { toyState.catcherItem = ci.value.slice(0, 20) || 'Star'; updateBuilder(); });
      box.appendChild(ci);
    }
  }

  async function updateBuilder() {
    var st = document.getElementById('previewStage');
    st.textContent = '';
    st.setAttribute('dir', toyState.dir);
    var hd = document.createElement('div');
    hd.style.fontWeight = '800';
    hd.style.marginBottom = '6px';
    hd.textContent = toyState.title + ' (by ' + toyState.alias + ')';
    st.appendChild(hd);

    if (toyState.kind === 'flashcard') {
      toyState.cards.forEach(function(c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.style.display = 'block';
        b.style.width = '100%';
        b.style.textAlign = 'start';
        b.style.padding = '6px 8px';
        b.style.marginBottom = '5px';
        b.style.border = '1.5px solid #0284c7';
        b.style.borderRadius = '6px';
        b.style.background = '#f8fafc';
        b.style.cursor = 'pointer';
        b.textContent = c.front + ' (Tap)';
        b._f = false;
        b.addEventListener('click', function() { b._f = !b._f; b.textContent = b._f ? c.back : (c.front + ' (Tap)'); });
        st.appendChild(b);
      });
    } else if (toyState.kind === 'sprite') {
      var cv = document.createElement('canvas');
      cv.width = 128;
      cv.height = 128;
      var ctx = cv.getContext('2d');
      for (var i = 0; i < 64; i++) {
        ctx.fillStyle = PALETTE[toyState.sprite[i]] || '#fff';
        ctx.fillRect((i % 8) * 16, Math.floor(i / 8) * 16, 16, 16);
      }
      st.appendChild(cv);
    } else if (toyState.kind === 'quiz') {
      var q = document.createElement('div');
      q.textContent = toyState.quiz[0].q;
      var fb = document.createElement('div');
      fb.style.fontSize = '0.78rem';
      fb.style.marginTop = '4px';
      st.appendChild(q);
      ['a', 'b'].forEach(function(k) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-slate btn-sm';
        b.style.marginInlineEnd = '6px';
        b.style.marginTop = '5px';
        b.textContent = toyState.quiz[0][k];
        b.addEventListener('click', function() { fb.textContent = k === 'a' ? 'Correct!' : 'Try again!'; });
        st.appendChild(b);
      });
      st.appendChild(fb);
    } else if (toyState.kind === 'comic') {
      toyState.miniComic.forEach(function(l) {
        var p = document.createElement('div');
        p.style.border = '1.5px solid #0f172a';
        p.style.borderRadius = '6px';
        p.style.padding = '6px';
        p.style.marginBottom = '5px';
        p.textContent = l;
        st.appendChild(p);
      });
    } else {
      var sc = document.createElement('div');
      sc.textContent = 'Score: ' + toyState.catcherScore;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-red btn-sm';
      btn.style.marginTop = '6px';
      btn.textContent = 'Catch ' + toyState.catcherItem + '!';
      btn.addEventListener('click', function() { toyState.catcherScore++; sc.textContent = 'Score: ' + toyState.catcherScore; });
      st.appendChild(sc);
      st.appendChild(btn);
    }

    var hits = detectPii(toyState.title + ' ' + toyState.alias);
    var w = document.getElementById('builderPiiWarn');
    if (hits.length) { w.textContent = 'Privacy warning: possible ' + hits.join(', ') + ' detected.'; w.classList.add('visible'); }
    else { w.classList.remove('visible'); }

    var frag = await encodeToy(buildManifest());
    var url = CANONICAL_SITE + '#toy=' + frag;
    document.getElementById('shareUrlOut').value = url;
    document.getElementById('urlMeter').textContent = 'Share URL: ' + url.length + ' chars (WhatsApp-safe <= 1800 chars)';
  }

  document.querySelectorAll('.tpl-btn').forEach(function(b) {
    b.addEventListener('click', function() {
      toyState.kind = b.getAttribute('data-tpl');
      document.querySelectorAll('.tpl-btn').forEach(function(x) { x.classList.toggle('active', x === b); });
      renderEditor();
      updateBuilder();
    });
  });
  document.getElementById('toyTitle').addEventListener('input', function(e) { toyState.title = e.target.value; updateBuilder(); });
  document.getElementById('toyAlias').addEventListener('input', function(e) { toyState.alias = e.target.value; updateBuilder(); });
  document.getElementById('toyLocale').addEventListener('change', function(e) {
    var p = e.target.value.split('|');
    toyState.locale = p[0];
    toyState.dir = p[1];
    updateBuilder();
  });
  document.getElementById('copyShareBtn').addEventListener('click', function() { copySafe(document.getElementById('shareUrlOut').value); });
  document.getElementById('pinWorkshopBtn').addEventListener('click', function() {
    try {
      var list = JSON.parse(window.localStorage.getItem('zistgah:drafts:v1') || '[]');
      list.unshift(buildManifest());
      window.localStorage.setItem('zistgah:drafts:v1', JSON.stringify(list.slice(0, 10)));
      showToast('Pinned to local Workshop');
    } catch (e) { showToast('Local storage blocked'); }
  });

  function dl(name, txt, mime) {
    var blob = new Blob([txt], { type: mime });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
  document.getElementById('downloadJsonBtn').addEventListener('click', function() {
    var m = buildManifest();
    dl(m.id + '.toy.json', JSON.stringify(m, null, 2), 'application/json');
    showToast('Downloaded .toy.json');
  });
  document.getElementById('downloadRemixBtn').addEventListener('click', function() {
    var m = buildManifest();
    var u = document.getElementById('shareUrlOut').value;
    var h = '<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="canonical" href="' + CANONICAL_SITE + '"><title>' + m.catalog.title.replace(/[<>&"]/g, '') + '</title></head><body style="font-family:system-ui;background:#070d19;color:#f1f5f9;padding:20px;"><h1>' + m.catalog.title.replace(/[<>&"]/g, '') + '</h1><p><a href="' + u + '" style="background:#e11d48;color:#fff;padding:10px 14px;border-radius:8px;text-decoration:none;">Play &amp; Remix on Project-ILM</a></p><pre>' + JSON.stringify(m, null, 2).replace(/</g, '&lt;') + '</pre></body></html>';
    dl(m.id + '-remix.html', h, 'text/html');
    showToast('Exported Remix HTML');
  });

  /* =========================================================
     6. ZERO-EMAIL VERIFICATION & ADULT GATE
     ========================================================= */
  var lastReceipt = null;
  var gateAns = 0;
  function newGate() {
    var w = ['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
    var a = Math.floor(Math.random() * 5) + 4, b = Math.floor(Math.random() * 4) + 5, c = Math.floor(Math.random() * 4) + 1;
    gateAns = a * b - c;
    document.getElementById('gateQuestion').textContent = 'Grown-Up Check: What is ' + w[a] + ' times ' + w[b] + ' minus ' + w[c] + '?';
    document.getElementById('gateAnswer').value = '';
    document.getElementById('gateStatus').textContent = '';
    document.getElementById('handoffBox').style.display = 'none';
  }

  async function shaBytes(s) {
    var d = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return new Uint8Array(d);
  }
  function hex(b) { return Array.from(b).map(function(x) { return x.toString(16).padStart(2, '0'); }).join(''); }
  function receiptId(b) {
    var bits = '';
    for (var i = 0; i < 5; i++) bits += b[i].toString(2).padStart(8, '0');
    var out = '';
    for (var j = 0; j < 40; j += 5) out += CROCKFORD[parseInt(bits.slice(j, j + 5), 2)];
    return 'TOY-' + out.slice(0, 4) + '-' + out.slice(4, 8);
  }
  function zbits(b, d) {
    var f = Math.floor(d / 8), r = d % 8;
    for (var i = 0; i < f; i++) if (b[i] !== 0) return false;
    return r === 0 || (b[f] & (0xff << (8 - r))) === 0;
  }

  document.getElementById('genReceiptBtn').addEventListener('click', async function() {
    var note = document.getElementById('subNote').value.trim();
    var hits = detectPii(note + ' ' + toyState.title + ' ' + toyState.alias);
    var w = document.getElementById('submitPiiWarn');
    if (hits.length) { w.textContent = 'Blocked: remove ' + hits.join(', ') + ' first.'; w.classList.add('visible'); return; }
    w.classList.remove('visible');
    var out = document.getElementById('receiptOutput');
    out.textContent = 'Computing SHA-256 and 14-bit PoW...';
    var payload = { type: document.getElementById('subType').value, license: document.getElementById('subLicense').value, note: note, toy: buildManifest() };
    var canon = canonicalJson(payload);
    var pb = await shaBytes(canon);
    var psha = hex(pb);
    var rid = receiptId(pb);
    var ts = Math.floor(Date.now() / 1000);
    var nonce = 0, pow = '';
    while (nonce < 200000) {
      var hb = await shaBytes('v1|' + psha + '|' + ts + '|' + nonce);
      if (zbits(hb, 14)) { pow = hex(hb); break; }
      nonce++;
    }
    var tok = 'v1.' + ts + '.' + nonce + '.' + psha + '.' + pow;
    lastReceipt = { rid: rid, tok: tok, canon: canon, type: payload.type, license: payload.license };
    out.textContent = 'Receipt ID: ' + rid + '\nToken: ' + tok;
    showToast('Receipt ' + rid + ' ready');
  });

  document.getElementById('unlockGateBtn').addEventListener('click', function() {
    if (parseInt(document.getElementById('gateAnswer').value.trim(), 10) === gateAns) {
      document.getElementById('gateStatus').textContent = 'Unlocked! Zero cookies set on this site.';
      document.getElementById('handoffBox').style.display = 'block';
    } else {
      document.getElementById('gateStatus').textContent = 'Try the new question.';
      newGate();
    }
  });
  document.getElementById('refreshGateBtn').addEventListener('click', newGate);
  (function configureAdultsDeskForm() {
    var formId = (ZCFG && typeof ZCFG.adults_desk_form_id === 'string') ? ZCFG.adults_desk_form_id.trim() : '';
    var btn = document.getElementById('openFormBtn');
    var note = document.getElementById('formLiveNote');
    if (formId) {
      btn.style.display = 'inline-block';
      note.textContent = 'Zero-email Google Form connected (records interest only; no price, no payment).';
    } else {
      btn.style.display = 'none';
      note.textContent = 'Live Google Form pending AC activation. Use Copy Offline Receipt below to record your interest and toy submission.';
    }
  })();

  document.getElementById('openFormBtn').addEventListener('click', function() {
    var formId = (ZCFG && typeof ZCFG.adults_desk_form_id === 'string') ? ZCFG.adults_desk_form_id.trim() : '';
    if (!formId) { showToast('Google Form not yet linked'); return; }
    if (!lastReceipt) { showToast('Compute Receipt ID first'); return; }
    var role = document.getElementById('adultRole').value;
    var country = document.getElementById('adultCountry').value.trim();
    var u = 'https://docs.google.com/forms/d/e/' + encodeURIComponent(formId) + '/viewform?usp=pp_url'
      + '&entry.1000001=' + encodeURIComponent(lastReceipt.rid)
      + '&entry.1000002=' + encodeURIComponent(lastReceipt.type)
      + '&entry.1000003=' + encodeURIComponent(lastReceipt.license)
      + '&entry.1000004=' + encodeURIComponent(lastReceipt.tok)
      + '&entry.1000006=' + encodeURIComponent(role)
      + '&entry.1000007=' + encodeURIComponent(country);
    document.getElementById('handoffPreview').textContent = u;
    window.open(u, '_blank', 'noopener,noreferrer');
  });
  document.getElementById('copyOfflineBtn').addEventListener('click', function() {
    var role = document.getElementById('adultRole').value;
    var country = document.getElementById('adultCountry').value.trim() || 'unspecified';
    var txt = '=== PRAKTAN EXPRESS ADULTS DESK (ZERO-PII) ===\nI am: ' + role + '\nCountry: ' + country
      + (lastReceipt ? ('\nReceipt: ' + lastReceipt.rid + '\nToken: ' + lastReceipt.tok + '\nPayload: ' + lastReceipt.canon) : '\nNote: Interest only (no toy receipt computed yet).');
    document.getElementById('handoffPreview').textContent = txt;
    copySafe(txt);
  });
  document.getElementById('exitCommunityBtn').addEventListener('click', function() {
    document.getElementById('communityBanner').classList.remove('visible');
  });

  renderIlmLanguages();
  renderComics();
  renderEditor();
  updateBuilder();
  newGate();
  renderPraktanTimetable();


      return { renderPraktanTimetable: typeof renderPraktanTimetable === "function" ? renderPraktanTimetable : function(){} };
    }
  };
})(window);

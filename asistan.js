(function () {
  'use strict';
  if (window.DGAsistan) return;

  function safe(fn, def) { try { var v = fn(); return v == null ? def : v; } catch (e) { return def; } }
  var VIDEO_DEF = 'https://www.youtube.com/watch?v=xquYeIebKvU';
  var EDEV_DEF = 'https://www.turkiye.gov.tr/csgb-isci-sendikalari-uyelik-islemleri';

  function trLower(s) { return String(s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/̇/g, ''); }
  function trUpper(s) { return String(s).replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase(); }
  function fold(s) {
    return trLower(s)
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u')
      .replace(/[âà]/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u')
      .replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function telDisp(s) {
    var d = digits(s);
    if (d.indexOf('90') === 0 && d.length === 12) d = d.slice(2);
    if (d.charAt(0) !== '0') d = '0' + d;
    return d.length === 11 ? d.slice(0, 4) + ' ' + d.slice(4, 7) + ' ' + d.slice(7, 9) + ' ' + d.slice(9) : String(s || '');
  }
  function telHref(s) { var d = digits(s); if (d.charAt(0) === '0') d = '90' + d.slice(1); return 'tel:+' + d; }
  function niceName(n) {
    return String(n || '').split(' ').map(function (w) {
      return w.length > 1 && w === trUpper(w) ? w.charAt(0) + trLower(w.slice(1)) : w;
    }).join(' ');
  }
  function listJoin(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1]; }

  function siteData() {
    var C = safe(function () { return CONTACT(); }, {}) || {};
    var S = safe(function () { return SOCIAL(); }, {}) || {};
    var G = safe(function () { return GALLERY(); }, []) || [];
    var video = VIDEO_DEF, i;
    for (i = 0; i < G.length; i++) if (G[i] && G[i].vid && /uye/.test(fold(G[i].cap || ''))) { video = G[i].vid; break; }
    var wa = digits(C.wa);
    return {
      tel1: C.tel1 || '+90 (216) 369 73 90', tel2: C.tel2 || '',
      wa: wa, waDisp: wa ? telDisp(wa) : '', waHref: wa ? 'https://wa.me/' + wa : '',
      email: C.email || 'info@dokgemiissendikasi.com',
      addr: [C.addr1, C.addr2, C.addr3].filter(Boolean),
      h1: C.h1 || 'Pazartesi – Cuma: 08:30 – 17:30', h2: C.h2 || '',
      edev: C.edev || EDEV_DEF, video: video,
      ig: S.ig || '', fb: S.fb || '', tw: S.tw || '',
      tis: safe(function () { return TIS(); }, []) || [],
      news: safe(function () { return NEWS(); }, []) || [],
      team: safe(function () { return TEAM(); }, []) || [],
      ann: safe(function () { return ANNOUNCE(); }, {}) || {},
      ek: safe(function () { return ASISTAN().ek; }, []) || []
    };
  }

  function lev(a, b) {
    var m = a.length, n = b.length, i, j, p = [], q;
    for (j = 0; j <= n; j++) p[j] = j;
    for (i = 1; i <= m; i++) { q = [i]; for (j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); p = q; }
    return p[n];
  }
  var VOCAB = {}, _kn = {};
  function prepKey(k) {
    var c = k.charAt(k.length - 1), m = '', p, i;
    if (c === '$' || c === '*') { m = c; k = k.slice(0, -1); }
    k = fold(k); p = k.split(' ');
    for (i = 0; i < p.length; i++) if (p[i].length >= 4) VOCAB[p[i]] = 1;
    return k + m;
  }
  function prepAll(a) { var o = [], i; for (i = 0; i < a.length; i++) o.push(prepKey(a[i])); return o; }
  function known(w) {
    var r = _kn[w], n; if (r !== undefined) return r; r = false;
    for (n = w.length; n >= 4; n--) if (VOCAB[w.slice(0, n)] === 1) { r = true; break; }
    _kn[w] = r; return r;
  }
  function hit(W, text, key) {
    var mark = key.charAt(key.length - 1), exact = false, star = false, i, w, L;
    if (mark === '$') { exact = true; key = key.slice(0, -1); } else if (mark === '*') { star = true; key = key.slice(0, -1); }
    L = key.length;
    if (key.indexOf(' ') > -1) {
      var pt = ' ' + text + ' '; i = pt.indexOf(' ' + key);
      if (i < 0) return 0;
      if (exact && pt.charAt(i + 1 + L) !== ' ') return 0;
      return L + 4;
    }
    for (i = 0; i < W.length; i++) {
      w = W[i];
      if (w === key) return Math.max(L + 2, 5);
      if (exact) continue;
      if ((L >= 4 || star) && w.length > L && w.lastIndexOf(key, 0) === 0) return L + 1;
      if (L >= 5 && w.charAt(0) === key.charAt(0) && !known(w)) {
        if (Math.abs(w.length - L) <= 1 && lev(w, key) <= 1) return L - 1;
        if (L >= 6 && w.length > L + 1 && lev(w.slice(0, L), key) <= 1) return L - 2;
      }
    }
    return 0;
  }
  function score(W, text, keys) {
    var best = 0, second = 0, i, s;
    for (i = 0; i < keys.length; i++) {
      s = hit(W, text, keys[i]); if (!s) continue;
      if (s > best) { second = best; best = s; } else if (s > second) second = s;
    }
    return best + (second > 0 ? Math.min(3, second * 0.35) : 0);
  }
  function has(W, text, keys) { for (var i = 0; i < keys.length; i++) if (hit(W, text, keys[i]) > 0) return true; return false; }

  var lastV = {};
  function pickI(id, n) {
    if (n <= 1) return 0;
    var i = Math.floor(Math.random() * n);
    if (i === lastV[id]) i = (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
    lastV[id] = i; return i;
  }
  function vary(id, list) { return list[pickI(id, list.length)]; }

  var S = {
    acilis: function (g) {
      return [
        'Merhaba, hoş geldiniz. Ben sendikamızın asistanıyım. Üyelik, toplu iş sözleşmesi, işyerlerimiz ya da iletişim hakkında sorabilirsiniz.',
        g + '. Size nasıl yardımcı olabilirim? Aşağıdaki konulardan birine dokunabilir ya da sorunuzu yazabilirsiniz.',
        'Hoş geldiniz. Sorularınızı sitemizdeki bilgilerle cevaplıyorum. Nereden başlayalım?'
      ];
    },
    yakin: [
      'Sorunuzu tam anlayamadım. Aşağıdakilerden birini mi sormak istediniz? Değilse başka kelimelerle yazabilir ya da bize ulaşabilirsiniz.',
      'Tam emin olamadım; yanlış bilgi vermek istemem. Aşağıdaki sorulardan biri işinizi görebilir. İsterseniz sorunuzu biraz daha açık yazın.'
    ],
    legal: [
      'Bunlar genel bilgilerdir, hukuki tavsiye yerine geçmez. Kendi durumunuz için uzmanımızla görüşün; üyelerimize ücretsiz hukuki danışmanlık veriyoruz.',
      'Her durum farklıdır. Kesin bilgi için uzmanımızla görüşün. Üyelerimiz hukuki danışmanlık ve dava desteğinden ücretsiz yararlanır.',
      'Bu genel bir bilgidir. Sizin durumunuzu en doğru uzmanımız değerlendirir. Üye olduğunuzda bu destek ücretsizdir.'
    ],
    davet: ['Hazırsanız üyeliği şimdi birlikte yapalım mı? Yaklaşık 1 dakika sürer.', 'İsterseniz üyelik adımlarını buradan birlikte geçelim.', 'Üyelik adımlarını yazayım mı? Telefonunuzdan hemen yapabilirsiniz.'],
    leads: ['Tabii. ', 'Elbette. ', 'Hemen anlatayım. '],
    follow: ['Daha sade anlatayım. ', 'Şöyle söyleyeyim. ', 'Başka bir şekilde anlatayım. '],
    siyaset: [
      'Siyasi konularda yorum yapmıyorum. Sendikamız, üyeliğiniz ya da çalışma hayatıyla ilgili sorularınıza yardımcı olabilirim.',
      'Bu konuda görüş bildiremem; siyasi yorum yapmıyorum. Üyelik, haklarınız ya da sendikamızla ilgili bir sorunuz varsa memnuniyetle cevaplarım.',
      'Siyasete girmiyorum. Ama çalışma hayatınızla ilgili her soruda yanınızdayım.'
    ],
    kaba: [
      'Anlıyorum, canınızı sıkan bir şey olabilir. Size yardımcı olmak isterim; sorununuzu biraz anlatır mısınız? Dilerseniz doğrudan bizi de arayabilirsiniz.',
      'Sinirli olduğunuzu görüyorum. Sorununuzu yazarsanız elimden geleni yaparım; isterseniz arkadaşlarımız da telefonda dinler.'
    ],
    kisisel: [
      'Lütfen buraya kimlik numarası, telefon ya da e-posta gibi kişisel bilgilerinizi yazmayın. Ben bunları kaydetmiyorum ama güvenliğiniz için paylaşmamanız daha iyi.',
      'Kişisel bilgilerinizi (T.C. kimlik no, telefon, e-posta) burada paylaşmanıza gerek yok. Size dönüş yapılmasını istiyorsanız bizi arayın ya da WhatsApp\'tan yazın.'
    ],
    bilmiyorum1: [
      'Bunu bilmiyorum. Bu konuda en doğru bilgiyi arkadaşlarımız verir: telefonla arayabilir ya da WhatsApp\'tan yazabilirsiniz.',
      'Bu sorunun cevabını bilmiyorum. Uydurmak istemem; telefon ya da WhatsApp üzerinden arkadaşlarımıza sorabilirsiniz.'
    ],
    bilmiyorum2: 'Bunu da bilmiyorum, kusura bakmayın. Ben sendikamız, üyelik ve çalışma hayatıyla ilgili temel sorulara cevap verebiliyorum. Şunlardan biri işinize yarar mı?',
    bilmiyorum3: 'Bunu bilmiyorum. Aklınızdaki soruyu doğrudan arkadaşlarımıza sorarsanız size yardımcı olurlar.',
    isyeri1: function (n) {
      return [
        'Evet, ' + n + ' toplu iş sözleşmemiz olan işyerleri arasında.\n\nOrada çalışıyorsanız e-Devlet\'ten üye olarak sözleşmeden yararlanabilirsiniz. Sözleşmedeki haklarınızı arkadaşlarımız size anlatır.',
        n + ' listemizde var; orada sendikamızın toplu iş sözleşmesi bulunuyor.\n\nHenüz üye değilseniz üyelik yaklaşık 1 dakika sürer. Üyeyseniz ve sözleşmeyle ilgili bir sorunuz varsa bizi arayabilirsiniz.',
        'Evet, ' + n + ' işyerinde örgütlüyüz ve toplu iş sözleşmemiz var.\n\nSözleşmedeki ücret ve sosyal haklardan yararlanmanın yolu üye olmaktır. İsterseniz aşağıdan hemen başvurabilirsiniz.'
      ];
    },
    isyeriyok: [
      'Yazdığınız işyerini sözleşme listemizde bulamadım. Adını farklı yazarak tekrar deneyebilirsiniz. Listede yoksa, sendikamıza katılarak orada örgütlenme sürecini başlatabiliriz.',
      'İşyerinizin adını tam yazarsanız listemize bakayım. Yazdığınız ad listede çıkmadıysa ya ad farklı kayıtlıdır ya da orada henüz örgütlü değilizdir; en doğrusu bizi aramanız.'
    ],
    hayir: ['Peki. Aklınıza bir şey gelirse buradayım.', 'Tamam. İyi günler dilerim; sorunuz olursa yine yazın.', 'Anladım. Başka bir konuda yardımcı olabilirsem sevinirim.'],
    tamam: ['Peki. Başka nasıl yardımcı olabilirim?', 'Tamam. Sorunuzu yazabilirsiniz.', 'Anladım. Merak ettiğiniz başka bir şey var mı?']
  };

  function contactActs(D, withMail) {
    var a = [{ t: 'Ara: ' + telDisp(D.tel1), href: telHref(D.tel1), kind: 'tel' }];
    if (D.waHref) a.push({ t: 'WhatsApp\'tan yaz', href: D.waHref, kind: 'wa', ext: true });
    if (withMail) a.push({ t: 'E-posta gönder', href: 'mailto:' + D.email, kind: 'ghost' });
    return a;
  }
  function mapHref(D) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(D.addr.join(' ')); }
  function addrText(D) { return D.addr.join(', '); }
  function hoursText(D) { return D.h1 + (D.h2 ? '\n' + D.h2 : ''); }
  function waLine(D) { return D.wa ? '\nWhatsApp: ' + D.waDisp : ''; }
  function branches(D) {
    var o = [], seen = {}, i, u;
    for (i = 0; i < D.team.length; i++) { u = D.team[i].unit; if (u && u !== 'Genel Merkez' && !seen[u]) { seen[u] = 1; o.push(u); } }
    return o;
  }
  function person(D, unit, role) { for (var i = 0; i < D.team.length; i++) if (D.team[i].unit === unit && D.team[i].role === role) return D.team[i].name; return ''; }
  function paylasAct() { return { t: 'Arkadaşına gönder', href: 'https://wa.me/?text=' + encodeURIComponent('Merhaba, Türkiye Liman, Dok Gemi-İş Sendikası\'na e-Devlet üzerinden ücretsiz üye olunabiliyor. Adımlar burada: https://dokgemiissendikasi.com/#uye'), kind: 'wa', ext: true }; }
  function joinActs(D) { return [{ t: 'e-Devlet\'te başvur', href: D.edev, kind: 'red', ext: true }, { t: 'Videolu anlatım', href: D.video, kind: 'ocean', ext: true }]; }

  var STEPS = [
    'turkiye.gov.tr\'ye T.C. kimlik numaranız ve e-Devlet şifrenizle girin.',
    'Arama kutusuna "Sendika Üyeliği" yazın ve "İşçi Sendikaları Üyelik İşlemleri"ni açın.',
    '"Gemi Yapımı..." işkolunu, ardından sendikamızı seçin.',
    'Telefon, e-posta ve adres bilgilerinizi girin.',
    'Başvurunuz tamamlanır. Sendika 30 gün içinde reddetmezse üyeliğiniz kabul edilmiş sayılır.'
  ];

  var TOPICS = [
    { id: 'selam', small: 1, sec: 'Sohbet', label: 'Selamlaşma', ex: ['Merhaba', 'Selam', 'Günaydın', 'Selamün aleyküm'],
      k: ['selam', 'selamlar', 'merhaba', 'merhabalar', 'mrb$', 'slm$', 'sa$', 'selamun aleykum', 'selamin aleykum', 'gunaydin', 'iyi gunler', 'iyi aksamlar', 'hayirli gunler', 'hey$', 'alo$', 'orada misin', 'kimse var mi'],
      v: function (D, W, text) {
        if (/^(sa|selamun aleykum|selamin aleykum)( |$)/.test(text)) return vary('selam-as', ['Aleykümselam, hoş geldiniz. Size nasıl yardımcı olabilirim?', 'Aleykümselam. Buyurun, sizi dinliyorum.']);
        var h = new Date().getHours(), g = h < 11 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
        if (/gunaydin/.test(text)) g = 'Günaydın'; else if (/iyi aksamlar|hayirli aksamlar/.test(text)) g = 'İyi akşamlar'; else if (/iyi gunler|hayirli gunler/.test(text)) g = 'İyi günler';
        if (/gunaydin|aksamlar|gunler/.test(text)) return vary('selam-g', [g + '! Size nasıl yardımcı olabilirim?', g + ', hoş geldiniz. Buyurun, sizi dinliyorum.']);
        return vary('selam', [
          'Merhaba, hoş geldiniz. Sendikal haklarınızı, üyeliği ve toplu iş sözleşmesini anlatabilirim. Neyi merak ediyorsunuz?',
          g + '! Ben sendikamızın asistanıyım. Nasıl üye olunacağını, üyeliğin size ne kazandıracağını ya da çalışma haklarınızı sorabilirsiniz.',
          'Hoş geldiniz. Aklınızdaki soruyu yazabilirsiniz; elimden geldiğince yardımcı olayım.',
          'Merhaba. Buyurun, sizi dinliyorum. Aşağıdaki sorulardan birine dokunabilir ya da kendi cümlelerinizle yazabilirsiniz.'
        ]);
      },
      chips: ['Üye olursam ne kazanırım?', 'Sendikal haklarım neler?', 'Nasıl üye olurum?'] },

    { id: 'nasilsin', small: 1, sec: 'Sohbet', label: 'Hal hatır', ex: ['Nasılsın?', 'Naber?', 'Nasıl gidiyor?', 'İyi misin?'],
      k: ['nasilsin', 'nasilsiniz', 'naber', 'ne haber', 'iyi misin', 'iyi misiniz', 'iyimisin', 'nasil gidiyor', 'keyifler nasil', 'ne var ne yok', 'napiyorsun', 'ne yapiyorsun', 'naptin', 'nasil gecti'],
      v: ['İyiyim, teşekkür ederim. Siz nasılsınız? Size nasıl yardımcı olabilirim?',
        'Teşekkürler, buradayım ve sorularınızı bekliyorum. Sizin işler nasıl gidiyor?',
        'Sağ olun, iyiyim. Bugün ne öğrenmek istersiniz?',
        'Gayet iyi, sorduğunuz için teşekkürler. Üyelik ya da haklarınızla ilgili bir sorunuz var mı?',
        'İyiyim, sağ olun. Umarım sizin de gününüz iyi geçiyordur. Nasıl yardımcı olabilirim?',
        'Her zamanki gibi buradayım, size yardım etmeye hazırım. Siz nasılsınız?'],
      chips: ['Nasıl üye olurum?', 'Haklarım neler?', 'Son haberler'] },

    { id: 'iyiyim', small: 1, sec: 'Sohbet', label: '"İyiyim" diyene', ex: ['İyiyim', 'Ben de iyiyim', 'Şükür'],
      k: ['iyiyim', 'ben de iyiyim', 'bende iyiyim', 'iyidir', 'fena degil', 'idare eder', 'cok iyiyim', 'sukur', 'hamdolsun', 'elhamdulillah', 'cok sukur', 'iyiyiz'],
      v: ['Sevindim. Size nasıl yardımcı olabilirim?', 'Buna sevindim. Merak ettiğiniz bir konu var mı?', 'Ne güzel. Buyurun, sorunuzu bekliyorum.'],
      chips: ['Nasıl üye olurum?', 'Hangi işyerlerindesiniz?', 'Haklarım neler?'] },

    { id: 'kotuyum', wa: 'yaşadığım bir sorun', u: ["Geçmiş olsun, umarım her şey yoluna girer. İşyerinizle ilgili bir sorunsa bunu yalnız taşımayın; WhatsApp'tan yazın, arkadaşlarımız sizinle ilgilensin."], small: 1, sec: 'Sohbet', label: '"Kötüyüm" diyene', ex: ['Kötüyüm', 'Hiç iyi değilim', 'Moralim bozuk'],
      k: ['kotuyum', 'iyi degilim', 'hic iyi degilim', 'moralim bozuk', 'sikintim var', 'sikintidayim', 'canim sikkin', 'berbatim', 'zor durumdayim', 'kotu$'],
      v: ['Geçmiş olsun, umarım her şey yoluna girer. İşyerinizde bir sorun yaşıyorsanız anlatabilirsiniz; ya da doğrudan bizi arayabilirsiniz.',
        'Üzüldüm. Çalışma hayatınızla ilgili bir sıkıntıysa yazın, yol göstermeye çalışayım. Arkadaşlarımız da telefonda size yardımcı olur.'],
      acts: function (D) { return contactActs(D); }, chips: ['İşten çıkarıldım', 'Maaşım ödenmiyor', 'Haklarım neler?'] },

    { id: 'iltifat', small: 1, sec: 'Sohbet', label: 'Övgü', ex: ['Çok iyisin', 'Harikasın', 'Aferin'],
      k: ['cok iyisin', 'harikasin', 'aferin', 'helal olsun', 'super$', 'muhtesem', 'cok guzel', 'basarili', 'cok sagol', 'iyi ki varsin', 'seni sevdim', 'tatlisin'],
      v: ['Çok teşekkür ederim, sizin için buradayım.', 'Sağ olun, ne güzel söylediniz. Başka bir konuda yardımcı olayım mı?', 'Teşekkürler. Asıl güç, birlikte hareket eden işçilerde.'] },

    { id: 'kimsin', sec: 'Sohbet', label: 'Asistan kimdir?', ex: ['Sen kimsin?', 'Bot musun?', 'Gerçek kişi misin?'],
      k: ['sen kimsin', 'kimsin', 'adin ne', 'ismin ne', 'bot musun', 'bot$', 'robot', 'yapay zeka', 'insan misin', 'gercek misin', 'gercek kisi', 'canli mi', 'nasil calisiyorsun', 'seni kim yapti', 'sen nesin', 'chatgpt', 'kac yasindasin'],
      v: ['Ben sendikamızın dijital asistanıyım, gerçek bir kişi değilim. Şu konularda yardımcı olurum:\n• Üyelik ve e-Devlet adımları\n• Toplu iş sözleşmesi ve sözleşmemiz olan işyerleri\n• Kıdem, ihbar, izin, mesai gibi konularda genel bilgi\n• Telefon, adres ve şubeler\n\nBilmediğim bir şeyi uydurmam. Size özel bir durum varsa sizi arkadaşlarımıza yönlendiririm.',
        'Sendikamızın sitesinde çalışan bir yardımcıyım, insan değilim. Sorularınıza sitemizdeki bilgilerle ve kanunlarda yazan genel kurallarla cevap veririm.\n\nYazdıklarınızı kaydetmem, kimseye göndermem. Yetkili biriyle konuşmak isterseniz telefon ve WhatsApp bilgilerini hemen veririm.'],
      chips: ['Neler sorabilirim?', 'Yetkiliyle görüşmek istiyorum'] },

    { id: 'tesekkur', small: 1, sec: 'Sohbet', label: 'Teşekkür', ex: ['Teşekkürler', 'Sağ ol', 'Eyvallah'],
      k: ['tesekkur', 'tesekkurler', 'tesekkur ederim', 'sagol', 'sag ol', 'sagolun', 'sag olun', 'eyvallah', 'tsk$', 'tskler', 'mersi', 'allah razi olsun', 'cok yardimci', 'yardimin icin'],
      v: ['Rica ederim. Başka bir sorunuz olursa buradayım.', 'Ne demek, her zaman.', 'Rica ederim, iyi çalışmalar dilerim.', 'Ben teşekkür ederim. Kolay gelsin.', 'Ne demek. Aklınıza takılan bir şey olursa yine yazın.'] },

    { id: 'kolaygelsin', small: 1, sec: 'Sohbet', label: 'Kolay gelsin', ex: ['Kolay gelsin', 'İyi çalışmalar'],
      k: ['kolay gelsin', 'kolaygelsin', 'iyi calismalar', 'hayirli isler', 'bereketli olsun'],
      v: ['Sağ olun, size de kolay gelsin. Nasıl yardımcı olabilirim?', 'Size de kolay gelsin. Buyurun, sorunuzu yazabilirsiniz.', 'Teşekkürler, size de iyi çalışmalar. Merak ettiğiniz bir şey var mı?'] },

    { id: 'veda', small: 1, sec: 'Sohbet', label: 'Vedalaşma', ex: ['Görüşürüz', 'Hoşça kal', 'İyi geceler'],
      k: ['gorusuruz', 'hosca kal', 'hoscakal', 'hosca kalin', 'bay bay', 'bye', 'gule gule', 'kendine iyi bak', 'iyi geceler', 'sonra gorusuruz', 'allaha emanet', 'allaha ismarladik'],
      v: ['Görüşmek üzere, kendinize iyi bakın.', 'İyi günler dilerim. Sorunuz olursa yine buradayım.', 'Hoşça kalın, iyi çalışmalar.', 'Güle güle, işleriniz rast gitsin.'] },

    { id: 'yardim', sec: 'Sohbet', label: 'Neler sorabilirim?', ex: ['Neler sorabilirim?', 'Ne işe yararsın?', 'Yardım'],
      k: ['ne sorabilirim', 'neler sorabilirim', 'ne yapabilirsin', 'neler yapabilirsin', 'ne ise yararsin', 'yardim$', 'yardima ihtiyacim', 'yardim eder misin', 'yardimci olur musun', 'yardimci olabilir misin', 'neler biliyorsun', 'ne biliyorsun', 'menu$', 'konular$', 'sik sorulan', 'sss$', 'sorular$', 'ne sorayim', 'bilgi almak istiyorum', 'bilgi alabilir miyim', 'soru sormak istiyorum', 'sorum var', 'bir sorum var'],
      v: ['Şu konularda yardımcı olabilirim:\n• Üyelik ve e-Devlet başvurusu\n• Sendika ve toplu iş sözleşmesi (TİS)\n• Sözleşmemiz olan işyerleri\n• İletişim, adres, çalışma saatleri ve şubeler\n• Son haberler ve duyurular\n• Sendikal haklar ve sendikal güvence\n• Kıdem, ihbar, işe iade, işsizlik maaşı\n• İzinler, mesai, mola, sigorta, iş güvenliği\n\nSorunuzu kendi cümlelerinizle yazabilirsiniz.',
        'Bana üyelikten haklarınıza kadar pek çok şey sorabilirsiniz:\n• Nasıl üye olunur, aidat var mı\n• Sendika ve TİS nedir\n• Hangi işyerlerinde sözleşmemiz var\n• Telefon, WhatsApp, adres ve şubeler\n• Son haberler\n• Sendikal haklarınız ve üyeliğin kazandırdıkları\n• İşten çıkarma, tazminat, izin, mesai, işsizlik maaşı gibi konularda genel bilgi'],
      chips: ['Nasıl üye olurum?', 'TİS nedir?', 'Hangi işyerlerindesiniz?', 'Haklarım neler?'] },

    { id: 'gizlilik', sec: 'Sohbet', label: 'Yazdıklarım kaydediliyor mu?', ex: ['Yazdıklarım kaydediliyor mu?', 'Bu sohbet gizli mi?', 'Bunları kim okuyor?'],
      k: ['kaydediliyor', 'kaydediyor musun', 'kayit ediliyor', 'kayit tutuyor', 'gizli mi', 'gizlilik', 'verilerim', 'kim goruyor', 'kim okuyor', 'okuyor mu', 'goruyor mu', 'saklaniyor', 'kvkk', 'kisisel veri', 'izleniyor', 'takip ediliyor', 'sohbet guvenli', 'burasi guvenli', 'yazdiklarim'],
      v: ['Hayır, kaydedilmiyor. Bu sohbet yalnızca sizin telefonunuzda ya da bilgisayarınızda çalışır.\n• Yazdıklarınız hiçbir yere gönderilmez\n• Kimse okumaz, işvereniniz de göremez\n• Sayfayı kapattığınızda silinir\n\nYine de kimlik numarası gibi kişisel bilgileri buraya yazmayın. WhatsApp düğmesine basarsanız konuşma artık WhatsApp üzerinden, arkadaşlarımızla devam eder.',
        'Yazdıklarınız hiçbir sunucuya gitmez. Sohbet sadece bu ekranda durur ve sayfayı kapatınca silinir.\n\nOrtak kullanılan bir telefon ya da bilgisayardaysanız, işiniz bitince yukarıdaki yenile düğmesine basarak sohbeti hemen temizleyebilirsiniz. Kimlik numarası gibi kişisel bilgileri yazmamanızı öneririm.'] },

    { id: 'yetkili', sec: 'İletişim', label: 'Yetkiliyle görüşmek', ex: ['Yetkiliyle görüşmek istiyorum', 'Biriyle konuşabilir miyim?', 'Avukatla görüşmek istiyorum'],
      k: ['yetkili', 'yetkiliyle', 'biriyle konus', 'biriyle gorus', 'insanla konus', 'gercek biriyle', 'canli destek', 'musteri hizmet', 'temsilci ile', 'avukatla gorus', 'avukat istiyorum', 'uzmanla gorus', 'uzmaniniz', 'sizi aramak', 'gorusmek istiyorum', 'konusmak istiyorum'],
      v: function (D) {
        return vary('yetkili', [
          'Tabii. Arkadaşlarımıza telefonla ya da WhatsApp\'tan ulaşabilirsiniz.\n\nTelefon: ' + telDisp(D.tel1) + waLine(D) + '\n' + hoursText(D),
          'Bir yetkiliyle görüşmek için aşağıdaki düğmeleri kullanabilirsiniz. Mesai saatleri içinde en kısa sürede dönüş yapılıyor.\n\n' + hoursText(D)
        ]);
      },
      cta: 'bir konu' },

    { id: 'geriarama', sec: 'İletişim', label: 'Beni arayın', ex: ['Beni arayabilir misiniz?', 'Numaramı bırakayım', 'Bana dönüş yapın'],
      k: ['beni arayin', 'beni arasin', 'beni arayabilir', 'beni ara$', 'beni arar misiniz', 'geri donus', 'donus yapin', 'donus yapar misiniz', 'numarami birak', 'numarami vereyim', 'numarami yaz', 'numarami alin', 'bana ulasin', 'bana ulasir misiniz'],
      v: ['Buradan numara alamıyorum; yazdıklarınız hiçbir yere kaydedilmiyor, bu yüzden size dönüş yapamayız.\n\nEn kolayı WhatsApp\'tan kısa bir mesaj bırakmanız. Adınızı, işyerinizi ve konuyu bir iki cümleyle yazarsanız arkadaşlarımız size daha hızlı yardımcı olur.',
        'Bu sohbet kimseye iletilmediği için sizi buradan geri arayamıyoruz. Aşağıdaki düğmelerle bizi arayabilir ya da WhatsApp\'tan yazabilirsiniz.\n\nMesai saatleri dışındaysanız WhatsApp\'a mesaj bırakın; mesai saatlerinde dönüş yapılır.'],
      cta: 'bir konu' },

    { id: 'uyelik', gen: 1, lead: 1, sec: 'Üyelik', label: 'Nasıl üye olunur?', ex: ['Nasıl üye olurum?', 'Sendikaya nasıl üye olunur?', 'e-Devlet\'ten üyelik nasıl yapılır?', 'Üye olmak istiyorum'],
      k: ['uye ol', 'uye olmak', 'uye olabilir', 'uye olurum', 'uye olunur', 'uye olcam', 'uye olacagim', 'uye olayim', 'uyelik', 'uyelik basvuru', 'basvuru', 'basvurmak', 'nasil basvur', 'kayit ol', 'kaydol', 'katilmak', 'katilabilir', 'nasil katil', 'sendikaya gir', 'sendikali olmak', 'edevlet', 'e devlet', 'uyelik islemleri', 'uye olmak istiyorum', 'uye yap'],
      v: ['Sendikamıza e-Devlet üzerinden üye olabilirsiniz. İşlem yaklaşık 1 dakika sürer ve ücretsizdir. Form doldurmanız, imza atmanız ya da bir yere gitmeniz gerekmez.\n\nBaşlamadan önce e-Devlet şifreniz yanınızda olsun. Adımlar şöyle:',
        'Üye olmak çok kolay; her şey e-Devlet\'ten yapılıyor. Başvurunuz için işvereninizden izin almanız gerekmez ve ona bildirim gitmez.\n\nTelefonunuzdan da yapabilirsiniz. Sırasıyla:',
        'e-Devlet şifreniz varsa hemen üye olabilirsiniz. Başvuru ücretsizdir; sizden kart bilgisi ya da ödeme istenmez.\n\nŞu adımları izleyin:'],
      steps: STEPS,
      tail: ['Adım adım görmek isterseniz kısa videomuz var.', 'Takılırsanız bizi arayın, birlikte yapalım.', 'Videolu anlatımı da izleyebilirsiniz.'],
      acts: joinActs, chips: ['Aidat var mı?', 'İşverenim öğrenir mi?', 'e-Devlet şifrem yok'] },

    { id: 'video', sec: 'Üyelik', label: 'Üyelik videosu', ex: ['Üyelik videosu var mı?', 'Nasıl üye olunur videosu', 'Videoyu atar mısın?'],
      k: ['video', 'videosu', 'videolu', 'videoyu', 'izle', 'youtube', 'video linki', 'goruntulu anlatim'],
      v: ['e-Devlet\'ten nasıl üye olunacağını adım adım gösteren kısa bir videomuz var. Hangi menüye gireceğinizi ve neyi seçeceğinizi ekranda görürsünüz.\n\nÖnce videoyu izleyip sonra başvuru sayfasını açabilirsiniz. Takılırsanız bizi arayın, birlikte yapalım.',
        'Tabii, "Nasıl Üye Olurum?" videomuzu buradan açabilirsiniz. Videoyu izlerken aynı adımları e-Devlet\'te yapmanız yeterli.\n\nVideo yerine yazılı anlatım isterseniz "Üyelik adımlarını yaz" demeniz yeterli.'],
      acts: function (D) { return [{ t: 'Videoyu izle', href: D.video, kind: 'ocean', ext: true }, { t: 'e-Devlet\'te başvur', href: D.edev, kind: 'red', ext: true }]; },
      chips: ['Üyelik adımlarını yaz', 'Aidat var mı?'] },

    { id: 'sifre', sec: 'Üyelik', label: 'e-Devlet şifresi', ex: ['e-Devlet şifrem yok', 'Şifremi unuttum', 'e-Devlet\'e giremiyorum'],
      k: ['sifrem yok', 'sifre yok', 'sifremi unuttum', 'sifre al', 'sifre nasil', 'sifre almak', 'edevlet sifre', 'e devlet sifre', 'giris yapamiyorum', 'giremiyorum', 'sifre nereden'],
      v: ['e-Devlet şifrenizi almanın ya da yenilemenin yolları:\n• PTT: Kimliğinizle bir şubeye gidip şifre alabilirsiniz\n• İnternet bankacılığı: e-Devlet girişinde bankanızı seçip banka şifrenizle girebilirsiniz\n• Mobil imza ya da e-imza ile giriş\n\nDaha önce şifre aldıysanız ve unuttuysanız, giriş ekranındaki "Şifremi Unuttum" bölümünü deneyin. Şifrenizi kimseyle paylaşmayın, bize de söylemeyin.',
        'Şifreniz yoksa en kolay yol, bankanızın internet şubesiyle giriş yapmaktır: e-Devlet giriş ekranında "İnternet Bankacılığı"nı seçin ve bankanızı bulun.\n\nBu size uymuyorsa kimliğinizle bir PTT şubesinden şifre alabilirsiniz. Giriş yaptıktan sonra üyelik yaklaşık 1 dakika sürer. Takılırsanız bizi arayın, yol gösterelim.'],
      acts: function (D) { return contactActs(D); }, chips: ['Üyelik adımlarını yaz'] },

    { id: 'aidat', davet: 1, lead: 1, sec: 'Üyelik', label: 'Aidat ve ücret', ex: ['Aidat var mı?', 'Üyelik ücretli mi?', 'Maaşımdan kesinti olur mu?'],
      k: ['aidat', 'aidati', 'aidatlar', 'ucretli mi', 'ucretli', 'ucret var mi', 'para ister', 'para var mi', 'para odeyecek', 'para oduyor', 'kac para aidat', 'aidat ne kadar', 'kesinti', 'maastan kes', 'maasimdan kes', 'bedava', 'ucretsiz mi', 'aidat odeme'],
      v: ['Üyelik başvurusu tamamen ücretsizdir.\n• e-Devlet\'ten başvururken sizden para ya da kart bilgisi istenmez\n• İşyerinizde toplu iş sözleşmesi imzalanmadığı sürece aidat ödeme zorunluluğunuz yoktur\n\nYani üye olduğunuz için cebinizden hemen para çıkmaz. İşyerinizle ilgili ayrıntıyı arkadaşlarımız telefonda anlatır.',
        'Üye olmak için hiçbir ücret ödemezsiniz. Toplu iş sözleşmesi imzalanmadığı sürece aidat da ödemezsiniz.\n\nİşyerinizde sözleşmemiz varsa ya da yakında imzalanacaksa, durumunuzu bize sorun; arkadaşlarımız size açıkça anlatır.'],
      acts: function (D) { return contactActs(D); }, chips: ['Nasıl üye olurum?', 'İşverenim öğrenir mi?'] },

    { id: 'isveren', davet: 1, sec: 'Üyelik', label: 'İşveren öğrenir mi?', ex: ['İşverenim öğrenir mi?', 'Patronum duyar mı?', 'Üye olursam işten atılır mıyım?'],
      k: ['isveren ogren', 'isverenim ogren', 'isverene haber', 'isverenime haber', 'isveren duy', 'patron ogren', 'patronum ogren', 'patron duy', 'patronum duy', 'mudur ogren', 'sefim ogren', 'haber verilir', 'haberi olur', 'haber verilecek', 'ogrenir mi', 'duyar mi', 'gizli kalir', 'atilir miyim', 'atarlar mi', 'kovulur muyum', 'kovarlar mi', 'cikarirlar mi', 'cikarilir miyim', 'sorun olur mu'],
      v: ['Hayır, başvurunuz işvereninize bildirilmez. İçiniz rahat olsun:\n• Başvuruyu kendi e-Devlet hesabınızdan yaparsınız\n• Üyeliğiniz sendika ile sizin aranızda kalır\n• İşveren genellikle toplu sözleşme aşamasında, işyerinde çoğunluk sağlandığında haberdar olur\n\nO aşamada da tek başınıza değil, arkadaşlarınızla ve sendikanızla birliktesinizdir. Üyeliğiniz ayrıca 6356 sayılı Kanun\'un 25. maddesiyle korunur; sendika üyeliği nedeniyle işten çıkarma ve ayrımcılık yasaktır.',
        'Üye olduğunuzda işvereninize bildirim gitmez; bu bilgi sendika ile sizin aranızda kalır. İşveren genellikle toplu sözleşme aşamasında öğrenir.\n\nKanun da yanınızdadır: üyeliğiniz yüzünden size farklı davranılamaz, işten çıkarılmanız yasaktır (6356 sayılı Kanun, madde 25). Aykırı davranılırsa en az 1 yıllık ücretiniz tutarında sendikal tazminat istenebilir.\n\nAklınıza takılan ne varsa üye olmadan önce de bize sorabilirsiniz; görüşmek sizi hiçbir şeye bağlamaz.'],
      acts: function (D) { return contactActs(D); }, chips: ['Nasıl üye olurum?', 'Aidat var mı?'] },

    { id: 'yas', davet: 1, sec: 'Üyelik', label: 'Üyelik yaşı', ex: ['Kaç yaşında üye olabilirim?', '17 yaşındayım, üye olabilir miyim?'],
      k: ['kac yasinda uye', 'kac yasinda', 'yas siniri', 'yas sarti', 'yasim kucuk', 'resit', 'yasindayim', 'yasim tutuyor'],
      v: ['15 yaşını dolduran ve işçi olarak çalışan herkes sendikaya üye olabilir (6356 sayılı Kanun, madde 17). Üst yaş sınırı yoktur.\n\nBaşvuru herkes için aynıdır: e-Devlet üzerinden, ücretsiz. İşyerinizin bizim işkolumuzda (gemi yapımı, deniz taşımacılığı, ardiye ve antrepoculuk) olması gerekir.',
        'Kanuna göre sendikaya üye olmak için 15 yaşını doldurmuş olmak ve işçi olarak çalışmak yeterlidir (6356 sayılı Kanun, madde 17).\n\nYaşınız uyuyorsa ve bizim işkolumuzda çalışıyorsanız e-Devlet\'ten hemen başvurabilirsiniz.'],
      chips: ['Nasıl üye olurum?'] },

    { id: 'ikisendika', sec: 'Üyelik', label: 'Başka sendikadan geçiş', ex: ['Başka bir sendikaya üyeyim, geçebilir miyim?', 'İki sendikaya üye olunur mu?'],
      k: ['iki sendika', 'baska sendika', 'diger sendika', 'baska bir sendika', 'sendika degistir', 'sendikami degistir', 'gecis yapmak', 'gecmek istiyorum', 'zaten uyeyim', 'baska sendikadayim', 'iki ayri sendika'],
      v: ['Aynı işkolunda aynı anda birden fazla sendikaya üye olunamaz (6356 sayılı Kanun, madde 17). Bize geçmek istiyorsanız sıra şöyle:\n1. e-Devlet\'ten eski sendikanızdaki üyeliğinizi sonlandırın\n2. Ayrılma, bildirimden 1 ay sonra geçerli olur\n3. Yine e-Devlet\'ten sendikamıza başvurun\n\nİşyerinizde yürürlükte bir sözleşme varsa haklarınız etkilenebilir. Geçişten önce bizi arayın, tarihleri birlikte planlayalım.',
        'Kanun, aynı işkolunda aynı anda iki sendikaya üye olmaya izin vermiyor (6356 sayılı Kanun, madde 17). Önce mevcut üyeliğinizi e-Devlet\'ten sonlandırmanız gerekir; bu işlem 1 ay sonra geçerli olur.\n\nAcele etmeden önce bizi arayın. Arkadaşlarımız hangi adımı ne zaman atacağınızı size anlatır.'],
      acts: function (D) { return contactActs(D); }, chips: ['Üyelikten nasıl çıkılır?'] },

    { id: 'ayrilma', sec: 'Üyelik', label: 'Üyelikten ayrılma', ex: ['Üyelikten nasıl çıkarım?', 'Sendikadan ayrılmak istiyorum'],
      k: ['uyelikten$', 'uyeligimden', 'uyelikten cik', 'uyelikten ayril', 'uyeligi sonlandir', 'uyeligi iptal', 'uyelik iptal', 'sendikadan ayril', 'sendikadan cik', 'sendikadan istifa', 'cekilmek', 'uyelikten cekil', 'uyeligimi sil', 'uyelik sonlandirma'],
      v: ['Evet, istediğiniz zaman ayrılabilirsiniz; bu sizin hakkınız.\n1. e-Devlet\'e girin\n2. "Sendika Üyeliği Sonlandırma" menüsünü açın\n3. İşlemi onaylayın\n\nAyrılma, bildirimden 1 ay sonra geçerli olur. Ayrılınca toplu iş sözleşmesinden doğan haklarınız etkilenebilir; karar vermeden önce bizimle konuşmanızı öneririm.',
        'Üyelikten ayrılmak da üye olmak gibi e-Devlet\'ten yapılır: "Sendika Üyeliği Sonlandırma" menüsünden işlemi tamamlarsınız. Ayrılık, bildirimden 1 ay sonra geçerlilik kazanır.\n\nSizi rahatsız eden bir konu varsa önce bize söyleyin. Çözebileceğimiz bir şeyse ilgilenmek isteriz.'],
      acts: function (D) { return contactActs(D); } },

    { id: 'onay', sec: 'Üyelik', label: 'Başvuru onayı', ex: ['Başvurum ne zaman onaylanır?', 'Üye oldum mu nasıl anlarım?'],
      k: ['ne zaman onay', 'onaylanir', 'onaylandi mi', 'onay bekliyor', 'kabul edilir', 'kabul edildi mi', 'basvurum ne oldu', 'basvuru sonuc', 'kac gunde', 'ne kadar surede', 'ne kadar surer', 'uye oldum mu', 'uye miyim', 'uyeligimi nasil gor', 'uyeligim var mi', 'uyeligimi kontrol'],
      v: ['Başvurunuzdan sonra süreç şöyle işler:\n• Sendika 30 gün içinde başvurunuzu değerlendirir\n• Bu süre içinde ret gelmezse üyeliğiniz kabul edilmiş sayılır\n• Sizin ayrıca bir şey yapmanız gerekmez\n\nDurumunuzu e-Devlet\'teki "İşçi Sendikaları Üyelik İşlemleri" sayfasından görebilirsiniz.',
        'Kanuna göre sendika başvurunuzu 30 gün içinde reddetmezse üyeliğiniz kabul edilmiş sayılır (6356 sayılı Kanun, madde 17).\n\nBaşvurduğunuz sayfaya e-Devlet\'ten yeniden girerseniz üyelik durumunuzu görebilirsiniz. Üye olup olmadığınızdan emin olamazsanız bizi arayın, birlikte bakalım.'],
      acts: function (D) { return [{ t: 'e-Devlet sayfası', href: D.edev, kind: 'ghost', ext: true }].concat(contactActs(D)); } },

    { id: 'iskolufarkli', sec: 'Üyelik', label: 'İşkolu farklı görünüyor', ex: ['İşkolum farklı görünüyor', 'Listede sendikanızı bulamıyorum'],
      k: ['iskolu farkli', 'iskolum farkli', 'iskolum yok', 'sendikayi bulamiyorum', 'sendikanizi bulamiyorum', 'sendika cikmiyor', 'farkli iskolu', 'iskolu yanlis', 'tum iskollari', 'listede sendika yok'],
      v: ['Bazen e-Devlet işyerinizi farklı bir işkolunda gösterebilir. Şöyle deneyin:\n1. "Tüm İşkolları" seçeneğine girin\n2. "Gemi Yapımı, Deniz Taşımacılığı, Ardiye ve Antrepoculuk" işkolunu seçin\n3. Listeden sendikamızı bulun\n\nİşkolunuz, işyerinizin SGK kaydına göre belirlenir. Yine de çıkmazsa ekran görüntüsünü WhatsApp\'tan gönderin, bakalım.',
        'Böyle bir durumda "Tüm İşkolları" seçeneğine girip "Gemi Yapımı, Deniz Taşımacılığı, Ardiye ve Antrepoculuk" işkolunu seçebilirsiniz.\n\nDepo ve antrepo çalışanlarında bu durumla karşılaşılabiliyor. Çözülmezse işyerinizin adını bize iletin; doğru işkolunu birlikte kontrol edelim.'],
      acts: function (D) { return contactActs(D); } },

    { id: 'kimuye', davet: 1, sec: 'Üyelik', label: 'Kimler üye olabilir?', ex: ['Depoda çalışıyorum, üye olabilir miyim?', 'Taşeron işçiyim, üye olabilir miyim?', 'Kimler üye olabilir?'],
      k: ['kimler uye', 'kim uye olabilir', 'depoda calis', 'depo iscisi', 'antrepoda', 'limanda calis', 'liman iscisi', 'tersanede calis', 'tersane iscisi', 'taseron', 'taseron isci', 'taseron firma', 'taseronda calis', 'alt isveren', 'gecici isci', 'forklift', 'kaynakci', 'boyaci', 'gemide calis', 'beni kapsar', 'kapsar mi', 'ben de uye olabilir miyim'],
      v: ['Tersanede, limanda, depoda ve antrepoda çalışan herkesin sendikasıyız. Üye olmak için:\n• İşçi olarak çalışıyor olmanız\n• 15 yaşını doldurmuş olmanız\n• İşyerinizin "Gemi Yapımı, Deniz Taşımacılığı, Ardiye ve Antrepoculuk" işkolunda olması gerekir\n\nTaşeron işçisiyseniz de üye olabilirsiniz; burada önemli olan kendi işvereninizin işkoludur. Emin değilseniz e-Devlet\'te bakabilir ya da bize sorabilirsiniz.',
        'Sendikamız 16 No\'lu işkolunda örgütlüdür: gemi yapımı, deniz taşımacılığı, ardiye ve antrepoculuk. Bu işkolunda çalışan bütün işçiler üye olabilir; kadrolu ya da taşeron olmanız fark etmez.\n\nİşyerinizde daha önce sendika olmaması da engel değildir. İşkolunuzdan emin değilseniz işyerinizin adını söyleyin, birlikte bakalım.'],
      acts: function (D) { return joinActs(D).slice(0, 1).concat(contactActs(D).slice(0, 1)); }, chips: ['Nasıl üye olurum?', 'Hangi işyerlerindesiniz?'] },

    { id: 'avantaj', davet: 1, lead: 1, sec: 'Sendika ve TİS', label: 'Üyeliğin faydaları', ex: ['Üye olursam ne kazanırım?', 'Sendika ne işe yarar?', 'Neden üye olayım?'],
      k: ['ne kazanirim', 'ne kazandirir', 'faydasi', 'faydalari', 'avantaj', 'avantajlari', 'ne ise yarar', 'ne ise yariyor', 'neden uye', 'niye uye', 'ne getirir', 'katkisi', 'uyelerine ne', 'ne yapiyorsunuz', 'ne is yapar', 'sendika ne yapar'],
      v: ['Sendika üyesi olunca haklarınızı tek başınıza aramak zorunda kalmazsınız. Kazanımlarınız:\n• Ücretiniz ve sosyal haklarınız toplu iş sözleşmesiyle güvenceye girer\n• Ücretsiz hukuki danışmanlık ve dava desteği alırsınız\n• İş kazası ve hastalık durumunda sendika yardımı vardır\n• Eğitim, seminer ve mesleki gelişim programlarına katılırsınız\n• IndustriALL Global Union ile uluslararası dayanışmanın parçası olursunuz\n\nBaşvuru ücretsizdir ve yaklaşık 1 dakika sürer. Aramıza katılın, gerisini birlikte konuşalım.',
        'Tek bir işçinin sesi bazen duyulmaz; birlikte konuşan işçilerin sesi ise masaya taşınır. Sendikanın farkı budur.\n\nÜyelerimiz şunlardan yararlanır:\n• Toplu sözleşmeyle güvence altına alınan ücret ve haklar\n• Ücretsiz hukuki danışmanlık ve dava desteği\n• İş kazası ve hastalıkta yardım\n• Eğitim ve seminerler\n• Danışabileceğiniz, sizi dinleyen bir ekip\n\nBaşvurunuz işvereninize bildirilmez, üyeliğiniz kanunla korunur. Hemen başlayabilirsiniz.'],
      acts: joinActs, chips: ['Nasıl üye olurum?', 'TİS nedir?'] },

    { id: 'sendika', lead: 1, sec: 'Sendika ve TİS', label: 'Sendika nedir?', ex: ['Sendika nedir?', 'Sendika ne demek?'],
      k: ['sendika nedir', 'sendika ne demek', 'sendika ne$', 'sendika nasil bir', 'sendika kimdir', 'sendikanin anlami', 'sendikanin gorevi', 'sendika neden var'],
      v: ['Sendika, işçilerin haklarını birlikte korumak ve geliştirmek için kurduğu örgüttür.\n\nSizin için ne yapar?\n• İşveren karşısında sizi temsil eder\n• Ücret, zam ve sosyal hakları yazılı sözleşmeye bağlar\n• İş güvenliği ve çalışma şartlarını takip eder\n• Bir sorun yaşadığınızda hukuki destek verir\n\nSendikaya üye olmak Anayasa\'nın 51. maddesiyle güvence altındadır. Biz 1946\'dan beri tersane, liman, depo ve antrepo çalışanlarının yanındayız.',
        'Sendika, işçilerin gücünü birleştirdiği yerdir. Örneğin yemek ücretinin artmasını tek bir işçi istediğinde sonuç almak zordur. Aynı isteği bütün işyeri sendika aracılığıyla dile getirdiğinde konu masaya gelir ve yazılı sözleşmeye girer.\n\nBiz Türk-İş\'e bağlı, 80 yıllık bir işçi sendikasıyız. Sorunuz olduğunda karşınızda sizi dinleyen arkadaşlarımızı bulursunuz.'],
      offer: { to: 'avantaj', q: ['Üye olunca neler kazanacağınızı da anlatayım mı?', 'İsterseniz üyeliğin size neler kazandıracağını da anlatayım.'] },
      chips: ['TİS nedir?', 'Nasıl üye olurum?'] },

    { id: 'tis', lead: 1, sec: 'Sendika ve TİS', label: 'TİS nedir?', ex: ['TİS nedir?', 'Toplu iş sözleşmesi ne demek?', 'Toplu sözleşme ne işe yarar?'],
      k: ['tis$', 'tis nedir', 'tis ne', 'toplu is sozlesmesi', 'toplu sozlesme', 'toplu is sozlesme', 'sozlesme nedir', 'sozlesme ne demek', 'toplu pazarlik', 'tis ne demek'],
      v: ['Toplu iş sözleşmesi (TİS), sendika ile işveren arasında imzalanan yazılı anlaşmadır. Genellikle şunları belirler:\n• Ücret zamları\n• İkramiye, yol, yemek, bayram ve izin gibi sosyal haklar\n• Çalışma saatleri ve çalışma şartları\n• Disiplin kuralları ve iş güvencesi\n\nKanun en az hakları belirler, TİS bunların üzerine ekler. En az 1, en fazla 3 yıl için yapılır ve süresi içinde işverenin tek başına değiştirmesi mümkün değildir.',
        'TİS, işçilerin sendika aracılığıyla işverenle yaptığı ortak anlaşmadır. Süreç kısaca şöyle ilerler:\n1. İşçiler sendikaya üye olur\n2. Yeterli çoğunluk sağlanınca Bakanlık\'tan yetki alınır\n3. Sendika ve işveren görüşmelere başlar\n4. Anlaşma sağlanınca sözleşme imzalanır\n\nBöylece ücretler, zamlar ve sosyal haklar yazılı güvenceye kavuşur. Bir TİS en az 1, en fazla 3 yıl geçerlidir.'],
      offer: { to: 'isyerleri', q: ['İsterseniz sözleşmemiz olan işyerlerini de sayayım.', 'Sözleşmemiz olan işyerlerini görmek ister misiniz?'] },
      chips: ['TİS\'ten nasıl yararlanırım?', 'Nasıl üye olurum?'] },

    { id: 'tisyararlan', davet: 1, sec: 'Sendika ve TİS', label: 'TİS\'ten yararlanma', ex: ['TİS\'ten nasıl yararlanırım?', 'Üye değilim, sözleşmeden yararlanır mıyım?'],
      k: ['tisten yararlan', 'tis ten yararlan', 'tis ten nasil', 'sozlesmeden yararlan', 'nasil yararlan', 'yararlanabilir miyim', 'yararlanir miyim', 'tis kapsam', 'kapsamina gir', 'zamdan yararlan', 'sozlesme haklari'],
      v: ['Toplu iş sözleşmesinin haklarından esas olarak sendika üyeleri yararlanır (6356 sayılı Kanun, madde 39).\n• Sözleşme imzalandığında üyeyseniz, sözleşmenin yürürlük tarihinden itibaren yararlanırsınız\n• Sonradan üye olursanız, üyeliğiniz işverene bildirildikten sonra yararlanmaya başlarsınız\n\nYani beklemek yerine erken üye olmak sizin yararınızadır. İşyerinizdeki sözleşmenin ayrıntıları için bizi arayın.',
        'TİS\'ten yararlanmanın yolu sendikamıza üye olmaktır. İşyerinizde sözleşmemiz varsa e-Devlet\'ten üye olun; üyeliğiniz işverene bildirildikten sonra haklarınız başlar.\n\nSözleşmede hangi hakların olduğunu ve sizin için ne zaman başlayacağını arkadaşlarımız size anlatır. İşyerinizin adını yazarsanız listemizde olup olmadığına bakabilirim.'],
      acts: function (D) { return joinActs(D).slice(0, 1).concat(contactActs(D).slice(0, 1)); }, chips: ['Hangi işyerlerindesiniz?'] },

    { id: 'iskolu', sec: 'Sendika ve TİS', label: 'İşkolumuz', ex: ['Hangi işkolundasınız?', 'İşkolunuz ne?'],
      k: ['iskolu', 'iskolunuz', 'is kolu', 'kac numarali', '16 numara', '16 nolu', 'hangi sektor', 'hangi alanda'],
      v: ['Sendikamız 16 No\'lu işkolundadır: Gemi Yapımı, Deniz Taşımacılığı, Ardiye ve Antrepoculuk. Bu işkolu şu yerleri kapsar:\n• Tersaneler ve gemi yapım, bakım, onarım işleri\n• Limanlar ve deniz taşımacılığı\n• Depolar ve antrepolar\n\nİşkolunuzu e-Devlet\'teki sendika üyelik sayfasında görebilirsiniz.',
        '16 No\'lu işkolundayız. Tersanede, limanda, depoda ya da antrepoda çalışıyorsanız doğru yerdesiniz.\n\nBir işçi yalnızca kendi işkolundaki sendikaya üye olabilir; bu yüzden işyerinizin hangi işkolunda kayıtlı olduğu önemlidir. Emin değilseniz bize sorun.'],
      chips: ['Kimler üye olabilir?', 'Nasıl üye olurum?'] },

    { id: 'tarihce', lead: 1, sec: 'Sendika ve TİS', label: 'Tarihçemiz', ex: ['Sendika ne zaman kuruldu?', 'Tarihçeniz nedir?'],
      k: ['ne zaman kuruldu', 'kurulus', 'kurulus yili', 'tarihce', 'tarihi', 'kac yillik', 'eski mi', '1946', 'kim kurdu', 'nerede kuruldu', 'gecmisi'],
      v: ['Sendikamız Türkiye\'nin ilk sendikalarından biridir.\n• 1946: "İstanbul Deniz İşçileri Sendikası" adıyla Haliç Tersanesi\'nde kuruldu\n• 1947: Yeniden kuruldu; Haliç, Camialtı ve Hasköy tersanelerinde örgütlendi\n• 1954: Karaköy\'deki Deniz İşhanı\'na taşındı. İlk toplu iş sözleşmesini burada imzaladı, ilk grev kararını burada aldı\n• 2026: 80. yılında 41. Olağan Genel Kurulunu gerçekleştirdi\n\nTamamını Hakkımızda sayfasında okuyabilirsiniz.',
        '1946\'dan beri buradayız. Haliç Tersanesi\'nde deniz işçilerinin kurduğu sendikamız, yıllar içinde tersanelerden limanlara, depolardan antrepolara uzanan bir örgüte dönüştü.\n\nBugün Türk-İş Konfederasyonu ve IndustriALL Global Union çatısı altında çalışıyoruz. Kuruluşumuzun 80. yılında, 4 Temmuz 2026\'da 41. Olağan Genel Kurulumuzu gerçekleştirdik.'],
      acts: function () { return [{ t: 'Tarihçemiz', go: 'hakkimizda', kind: 'ghost' }]; } },

    { id: 'konfederasyon', sec: 'Sendika ve TİS', label: 'Türk-İş ve IndustriALL', ex: ['Hangi konfederasyona bağlısınız?', 'IndustriALL nedir?'],
      k: ['konfederasyon', 'turk is', 'turkis', 'industriall', 'industri all', 'uluslararasi', 'bagli misiniz', 'hangi cati', 'disk$', 'hak is'],
      v: ['Sendikamız iki büyük çatının üyesidir:\n• Türk-İş: Türkiye\'deki işçi sendikalarını bir araya getiren konfederasyon\n• IndustriALL Global Union: Sanayi işçilerinin uluslararası sendikası\n\nBu üyelikler hem Türkiye\'de hem dünyada diğer işçilerle dayanışma içinde olmamızı sağlar. Uluslararası şirketlerde bu dayanışma ayrıca önem taşır.',
        'Türk-İş Konfederasyonu çatısı altındayız. Uluslararası alanda da IndustriALL Global Union\'a üyeyiz.\n\nBunun anlamı şu: işyerinizde bir sorun olduğunda arkanızda yalnızca bizim sendikamız değil, daha geniş bir dayanışma ağı da olur.'] },

    { id: 'isyerleri', lead: 1, sec: 'İşyerlerimiz', label: 'Örgütlü olduğumuz işyerleri', ex: ['Hangi işyerlerinde örgütlüsünüz?', 'Sözleşmeniz olan işyerleri hangileri?', 'Kaç işyerinde varsınız?'],
      k: ['is yerler', 'isyerler', 'hangi isyerleri', 'hangi isyerinde', 'isyerleri', 'isyerleriniz', 'hangi firmalar', 'firmalar', 'hangi sirketler', 'sirketler', 'hangi tersaneler', 'tersaneler', 'orgutlu', 'orgutlusunuz', 'nerelerde', 'nerede orgut', 'kapsam listesi', 'liste$', 'listesi', 'sozlesmeli isyerleri', 'tis isyerleri', 'uyeleriniz nerede', 'kac isyeri', 'kac firmada', 'kac tersane'],
      v: function (D) {
        var names = D.tis.map(function (t) { return t.n; });
        if (!names.length) return 'İşyeri listemize Sözleşmeler sayfasından ulaşabilirsiniz.';
        return vary('isyerleri', [
          '49\'dan fazla işyerinde toplu iş sözleşmemiz var. Bazıları: ' + names.slice(0, 12).join(', ') + '.\n\nTamamını Sözleşmeler sayfasında görebilirsiniz.',
          'Tersaneden limana, depodan antrepoya kadar pek çok işyerinde örgütlüyüz. Örneğin ' + names.slice(0, 8).join(', ') + '.\n\nİşyerinizin adını yazarsanız listede olup olmadığına bakabilirim.',
          'Sözleşmeler sayfamızdaki işyerlerinden ilk sıradakiler: ' + names.slice(0, 10).join(', ') + '.\n\nİşyerinizin adını yazarsanız kontrol edeyim.'
        ]);
      },
      offer: { to: 'tumliste', q: ['Hepsini yazmamı ister misiniz?', 'İsterseniz listenin tamamını yazayım.'] },
      acts: function () { return [{ t: 'Tüm listeyi gör', go: 'sozlesmeler', kind: 'ghost' }]; },
      chips: ['İşyerimde sendika yok', 'Nasıl üye olurum?'] },

    { id: 'tumliste', sec: 'İşyerlerimiz', label: 'Listenin tamamı', ex: ['Hepsini yaz', 'Tüm işyerlerini say'],
      k: ['tumunu yaz', 'hepsini yaz', 'hepsini say', 'tamamini yaz', 'tum isyerleri', 'tum liste', 'butun liste', 'hepsi$', 'tumu$', 'tam liste', 'hepsini goster'],
      v: function (D) {
        if (!D.tis.length) return 'Tam liste Sözleşmeler sayfasında.';
        return 'Sözleşmeler sayfamızdaki işyerleri:\n' + D.tis.map(function (t) { return '• ' + t.n; }).join('\n');
      },
      acts: function () { return [{ t: 'Sözleşmeler sayfası', go: 'sozlesmeler', kind: 'ghost' }]; } },

    { id: 'orgutlenme', wa: 'işyerimizde sendikalaşma', u: ["Bu çok değerli bir adım. Bunu sizinle doğrudan konuşalım: WhatsApp'tan yazın, arkadaşlarımız işyerinize özel yol haritasını sizinle birlikte çıkarsın. Görüşmeler gizli kalır.", "İşyerinizde örgütlenmek için ilk adım bizimle iletişime geçmek. WhatsApp'tan yazın ya da arayın; nasıl ilerleyeceğinizi arkadaşlarımız birebir anlatsın."], lead: 1, sec: 'İşyerlerimiz', label: 'İşyerinde sendika yoksa', ex: ['İşyerimde sendika yok, ne yapabilirim?', 'Bizim işyerinde nasıl örgütleniriz?'],
      k: ['sendika yok', 'sendikamiz yok', 'orgutlenmek', 'orgutlenme', 'orgutlenebilir', 'nasil orgutlen', 'sendika getir', 'sendika kurmak', 'isyerime sendika', 'isyerimizde sendika', 'listede yok', 'listede yoksa', 'bizim isyeri yok', 'isyerim yok'],
      v: ['İşyerinizde sendika yoksa birlikte başlatabiliriz. Yol genellikle şöyledir:\n1. Bizimle görüşürsünüz, işyerinizin durumunu dinleriz\n2. İşçiler e-Devlet\'ten üye olur\n3. İşyerinde yarıdan fazla çoğunluk sağlanınca yetki için Bakanlığa başvurulur (birden çok işyeri olan işletmelerde bu oran yüzde 40\'tır)\n4. Yetki alınınca toplu sözleşme görüşmeleri başlar\n\nDayanak: 6356 sayılı Kanun, madde 41. İlk görüşme sizi hiçbir şeye bağlamaz; bize ulaşın, nasıl ilerleyeceğinizi birlikte planlayalım.',
        'Örgütlenme, işyerindeki işçilerin birer birer sendikaya üye olmasıyla başlar. Üyelikler işverene bildirilmez. Yeterli çoğunluk sağlanınca sendika yetki alır ve işverenle masaya oturur.\n\nBirkaç arkadaşınızla başlamanız bile değerlidir. İşyerinizin adını, yaklaşık kaç kişi çalıştığını ve sizi en çok zorlayan konuyu bize iletin; yol haritasını birlikte çıkaralım.'],
      acts: function (D) { return contactActs(D); }, chips: ['Nasıl üye olurum?', 'Kimler üye olabilir?'] },

    { id: 'iletisim', gen: 1, sec: 'İletişim', label: 'İletişim bilgileri', ex: ['Size nasıl ulaşırım?', 'İletişim bilgileriniz', 'Numaranız ne?'],
      k: ['iletisim', 'ulasirim', 'ulasabilirim', 'ulasmak', 'nasil ulas', 'irtibat', 'numara$', 'numaraniz', 'numarasi', 'iletisim bilgi', 'size nasil', 'sizinle nasil', 'cagri merkezi'],
      v: function (D) {
        var body = 'Telefon: ' + telDisp(D.tel1) + (D.tel2 ? ' / ' + telDisp(D.tel2) : '') + waLine(D) + '\nE-posta: ' + D.email + (D.addr.length ? '\nAdres: ' + addrText(D) : '') + '\n\n' + hoursText(D);
        return vary('iletisim', ['Bize şu yollarla ulaşabilirsiniz:\n\n' + body, 'İletişim bilgilerimiz:\n\n' + body, 'Tabii, yazıyorum:\n\n' + body]);
      },
      acts: function (D) { return contactActs(D, true).concat(D.addr.length ? [{ t: 'Yol tarifi', href: mapHref(D), kind: 'ghost', ext: true }] : []); } },

    { id: 'telefon', sec: 'İletişim', label: 'Telefon', ex: ['Telefon numaranız ne?', 'Sizi nasıl ararım?'],
      k: ['numaraniz kac', 'telefon', 'telefonunuz', 'tel no', 'ararim', 'aramak', 'arayabilirim', 'santral', 'sabit hat'],
      v: function (D) {
        return vary('telefon', [
          'Telefonumuz: ' + telDisp(D.tel1) + (D.tel2 ? '\nİkinci hat: ' + telDisp(D.tel2) : '') + '\n\n' + hoursText(D),
          'Bizi ' + telDisp(D.tel1) + ' numarasından arayabilirsiniz.\n\n' + hoursText(D),
          'Aşağıdaki düğmeye dokunarak doğrudan arayabilirsiniz: ' + telDisp(D.tel1) + '.' + (D.wa ? ' WhatsApp\'tan yazmak isterseniz numaramız ' + D.waDisp + '.' : '')
        ]);
      },
      acts: function (D) { return contactActs(D); } },

    { id: 'whatsapp', sec: 'İletişim', label: 'WhatsApp', ex: ['WhatsApp numaranız var mı?', 'WhatsApp\'tan yazabilir miyim?'],
      k: ['whatsapp', 'watsap', 'vatsap', 'whatsap', 'wp$', 'wpden', 'mesaj atmak', 'mesaj atabilir', 'yazabilir miyim'],
      v: function (D) {
        if (!D.wa) return 'WhatsApp bilgisi şu an sitemizde yok. Bizi ' + telDisp(D.tel1) + ' numarasından arayabilirsiniz.';
        return vary('whatsapp', ['WhatsApp destek hattımız: ' + D.waDisp + '. Aşağıdaki düğmeye dokunursanız doğrudan sohbet açılır.',
          'Tabii, WhatsApp\'tan yazabilirsiniz: ' + D.waDisp + '. Mesai saatleri içinde en kısa sürede dönüş yapılıyor.']);
      },
      acts: function (D) { return contactActs(D).slice(D.wa ? 1 : 0); } },

    { id: 'adres', sec: 'İletişim', label: 'Adres ve yol tarifi', ex: ['Adresiniz nerede?', 'Genel merkez nerede?', 'Nasıl gelirim?'],
      k: ['adres', 'adresiniz', 'nerede$', 'neredesiniz', 'nerdesiniz', 'konum', 'konumunuz', 'yol tarifi', 'nasil gelirim', 'nasil gelinir', 'ofis', 'ofisiniz', 'genel merkez', 'merkeziniz', 'bina', 'harita', 'kadikoy', 'merdivenkoy', 'business istanbul'],
      v: function (D) {
        if (!D.addr.length) return 'Adres bilgisi şu an sitemizde yok. Bizi arayarak öğrenebilirsiniz.';
        return vary('adres', ['Genel merkezimiz: ' + addrText(D) + '.\n\n' + hoursText(D),
          'Adresimiz ' + addrText(D) + '. Haritada açmak için aşağıdaki düğmeye dokunabilirsiniz.',
          'Genel merkezimizin adresi: ' + addrText(D) + '. Gelmeden önce arayıp haber verirseniz daha iyi olur.']);
      },
      acts: function (D) { return (D.addr.length ? [{ t: 'Haritada aç', href: mapHref(D), kind: 'ocean', ext: true }] : []).concat(contactActs(D).slice(0, 1)); } },

    { id: 'saat', sec: 'İletişim', label: 'Çalışma saatleri', ex: ['Kaçta açıksınız?', 'Cumartesi açık mısınız?'],
      k: ['calisma saat', 'mesai saat', 'saat kacta', 'kacta acik', 'kacta kapan', 'acik misiniz', 'acik mi', 'kapali mi', 'cumartesi', 'pazar$', 'pazar gunu', 'hafta sonu', 'saatleriniz'],
      v: function (D) {
        return vary('saat', ['Çalışma saatlerimiz:\n' + hoursText(D) + '\n\nBu saatler dışında WhatsApp\'tan mesaj bırakabilirsiniz.', 'Açık olduğumuz saatler:\n' + hoursText(D)]);
      },
      acts: function (D) { return contactActs(D); } },

    { id: 'eposta', sec: 'İletişim', label: 'E-posta', ex: ['E-posta adresiniz ne?', 'Mail atabilir miyim?'],
      k: ['e posta adresiniz', 'eposta adresiniz', 'e posta adresi', 'eposta', 'e posta', 'mail', 'mailiniz', 'mail adresi', 'email', 'e mail'],
      v: function (D) { return vary('eposta', ['E-posta adresimiz: ' + D.email, 'Bize ' + D.email + ' adresinden yazabilirsiniz. Acil durumlarda telefon daha hızlıdır.']); },
      acts: function (D) { return [{ t: 'E-posta gönder', href: 'mailto:' + D.email, kind: 'ghost' }]; } },

    { id: 'sosyal', sec: 'İletişim', label: 'Sosyal medya', ex: ['Instagram hesabınız var mı?', 'Sosyal medyada neredesiniz?'],
      k: ['instagram', 'insta', 'facebook', 'twitter', 'sosyal medya', 'hesabiniz', 'takip etmek', 'x hesab'],
      v: ['Bizi Instagram, Facebook ve X\'te @gemiissendika adıyla bulabilirsiniz. Haberleri, duyuruları, toplu sözleşme gelişmelerini ve etkinliklerimizi oradan da paylaşıyoruz.\n\nÜyelikle ilgili bir sorunuz varsa WhatsApp ya da telefon daha hızlı olur.',
        'Sosyal medya hesaplarımız @gemiissendika adıyla açık. Takip ederseniz yeni imzalanan sözleşmelerden ve etkinliklerden haberdar olursunuz.\n\nAşağıdaki düğmelerden istediğinizi açabilirsiniz.'],
      acts: function (D) {
        var a = [];
        if (D.ig) a.push({ t: 'Instagram', href: D.ig, kind: 'ghost', ext: true });
        if (D.fb) a.push({ t: 'Facebook', href: D.fb, kind: 'ghost', ext: true });
        if (D.tw) a.push({ t: 'X', href: D.tw, kind: 'ghost', ext: true });
        return a;
      } },

    { id: 'sube', sec: 'İletişim', label: 'Şubeler', ex: ['Şubeleriniz nerede?', 'Tuzla şubesi var mı?', 'En yakın şube hangisi?'],
      k: ['sube', 'subeler', 'subeleriniz', 'subeniz', 'subesi', 'en yakin', 'temsilcilik', 'bolge mudur', 'pendik', 'anadolu sube', 'marmara sube', 'tuzla sube'],
      v: function (D, W, text) {
        var b = branches(D), i, one = null;
        if (!b.length) return 'Şubelerimizle ilgili bilgi için genel merkezimizi arayabilirsiniz.';
        for (i = 0; i < b.length; i++) if (text.indexOf(fold(b[i]).split(' ')[0]) > -1) one = b[i];
        if (one) {
          var pb = person(D, one, 'Şube Başkanı');
          return vary('sube1', ['Evet, ' + one + ' var.' + (pb ? ' Şube Başkanımız ' + niceName(pb) + '.' : '') + '\n\nŞubenin adres bilgisi sitemizde yer almıyor; genel merkezimizi ararsanız sizi doğrudan şubeye yönlendirirler.',
            one + ' bizim şubelerimizden biri.' + (pb ? ' Başkanı ' + niceName(pb) + '.' : '') + ' Adres ve telefon için genel merkezimizi arayabilirsiniz.']);
        }
        var lines = b.map(function (u) { var p = person(D, u, 'Şube Başkanı'); return '• ' + u + (p ? ' (Başkan: ' + niceName(p) + ')' : ''); });
        return vary('sube', ['Genel merkezimizin yanında ' + b.length + ' şubemiz var:\n' + lines.join('\n') + '\n\nŞube adresleri sitemizde yer almıyor. Size en yakın şubeyi öğrenmek için genel merkezi arayabilirsiniz.',
          'Şubelerimiz: ' + listJoin(b) + '. Şubelerin adres bilgisi bende yok; genel merkezimiz sizi doğru şubeye yönlendirir.']);
      },
      acts: function (D) { return contactActs(D).concat([{ t: 'Yönetim kadrosu', go: 'yonetim', kind: 'ghost' }]); } },

    { id: 'yonetim', sec: 'İletişim', label: 'Yönetim kadrosu', ex: ['Genel başkan kim?', 'Yönetimde kimler var?'],
      k: ['genel baskan', 'baskan kim', 'baskaniniz', 'yonetim', 'yoneticiler', 'yonetim kurulu', 'kadro', 'baskan yardimcisi', 'sube baskani', 'kim yonetiyor', 'sekreter'],
      v: function (D) {
        var gb = person(D, 'Genel Merkez', 'Genel Başkan'), yard = D.team.filter(function (p) { return p.unit === 'Genel Merkez' && p.role === 'Genel Başkan Yardımcısı'; }).map(function (p) { return niceName(p.name); });
        var t = gb ? 'Genel Başkanımız ' + niceName(gb) + '.' : 'Yönetim kadromuzu Yönetim sayfasında görebilirsiniz.';
        if (yard.length) t += ' Genel Başkan Yardımcılarımız ' + listJoin(yard) + '.';
        var b = branches(D);
        return vary('yonetim', [t + '\n\nŞube yöneticileriyle birlikte tüm kadroyu Yönetim sayfasında görebilirsiniz.', t + (b.length ? ' Ayrıca ' + listJoin(b) + ' yönetimlerimiz var.' : '')]);
      },
      acts: function () { return [{ t: 'Yönetim sayfası', go: 'yonetim', kind: 'ghost' }]; } },

    { id: 'haberler', sec: 'Haberler', label: 'Son haberler ve duyurular', ex: ['Son haberler neler?', 'Duyuru var mı?', 'Yeni bir gelişme var mı?'],
      k: ['haber', 'haberler', 'son haber', 'guncel', 'duyuru', 'duyurular', 'gelisme', 'yenilik', 'ne oldu', 'etkinlik', 'toplanti', 'genel kurul', 'yeni ne var'],
      v: function (D) {
        var t = '';
        if (D.ann && D.ann.active && D.ann.title) t = 'Güncel duyurumuz: ' + D.ann.title + '\n\n';
        if (!D.news.length) return t + 'Haberlerimizi Haberler sayfasında bulabilirsiniz.';
        return t + vary('haberler', ['Sitemizdeki son haberler:', 'En yeni haberlerimiz şunlar:', 'Son gelişmeleri buradan takip edebilirsiniz:']);
      },
      news: 3,
      acts: function () { return [{ t: 'Tüm haberler', go: 'haberler', kind: 'ghost' }]; } },

    { id: 'sorun', gen: 1, sec: 'Çalışma hayatı', label: 'Sorunum var / acil', wa: 'yaşadığım bir sorun', ex: ['Ne yapmalıyım?', 'Acil yardım lazım'],
      k: ['sorunum var', 'bir sorunum', 'sorun yasiyorum', 'sorun yasadim', 'problemim var', 'sikayetim var', 'sikayet', 'sikayetciyim', 'magdurum', 'magdur', 'acil$', 'acil yardim', 'yardim edin', 'yardim lazim', 'hakkimi yedi', 'haksizlik', 'haksizliga', 'ne yapmaliyim', 'ne yapmam lazim', 'ne yapacagim', 'zor durumdayim', 'basim dertte', 'onemli bir konu', 'ozel bir konu', 'durumumu anlat', 'derdim var'],
      u: ['Anlıyorum, bu önemli. Sizi sorularla oyalamayalım: durumunuzu WhatsApp\'tan yazın, ilgili arkadaşımız doğrudan sizinle ilgilensin.',
        'Bunu sizinle birebir konuşmak en doğrusu. WhatsApp\'tan kısaca yazın ya da arayın; arkadaşlarımız hemen ilgilensin.',
        'Yanınızdayız. Konuyu buradan uzatmak yerine doğrudan ilgili arkadaşımıza iletin; WhatsApp\'tan yazmanız yeterli.'],
      v: ['Anlıyorum, bu önemli. Durumunuzu WhatsApp\'tan yazın, ilgili arkadaşımız doğrudan sizinle ilgilensin.'] },

    { id: 'arvato', sec: 'Haberler', label: 'Arvato davası', ex: ['Arvato davası ne oldu?', 'Murat ve Can kim?', 'Kazandığınız dava var mı?'],
      k: ['arvato', 'arvato davasi', 'murat ve can', 'murat can', 'mahkeme karari', 'mahkeme ne dedi', 'kazandiginiz dava', 'kazanilan dava', 'dava kazandiniz'],
      v: ['Murat ve Can, sendikaya üye oldukları için işten çıkarılmıştı. İstanbul Anadolu 30. İş Mahkemesi, çıkarılmanın sendikal nedenle yapıldığına hükmetti ve sendikal tazminata karar verdi.\n\nBu karar şunu gösteriyor: sendika üyeliği kanunla korunur ve bunun için işten çıkarılan işçi hakkını arayabilir. Videoları ve ayrıntıları sayfamızda bulabilirsiniz.',
        'Arvato davasında mahkeme, işçilerin sendika üyeliği yüzünden çıkarıldığına karar verdi ve sendikal tazminata hükmetti.\n\nMurat ve Can yaşadıklarını kendileri anlatıyor; videolar sayfamızda. Sendikalı işçi yalnız değildir. Siz de benzer bir şey yaşadıysanız bize yazın, yanınızda olalım.'],
      acts: function () { return [{ t: 'Sayfayı aç', href: 'https://dokgemiissendikasi.com/arvato/', kind: 'red', ext: true }]; },
      chips: ['Sendikal güvence nedir?', 'Nasıl üye olurum?'] },

    { id: 'haklar', gen: 1, sec: 'Çalışma hayatı', label: 'Haklarım neler?', ex: ['Haklarım neler?', 'İş hukuku hakkında bilgi'],
      k: ['haklarim', 'haklarimiz', 'isci haklari', 'iscinin haklari', 'yasal haklar', 'kanuni haklar', 'is hukuku', 'is kanunu', 'kanun ne diyor', 'hukuki bilgi', 'hukuk$', 'yasa ne diyor'],
      v: ['Çalışan herkesin kanundan gelen hakları vardır:\n• Sendikaya özgürce üye olmak ve toplu sözleşmeden yararlanmak\n• Haftada 45 saatin üzerindeki çalışmada zamlı mesai ücreti\n• 1 yılı doldurunca en az 14 gün yıllık izin\n• Haftada en az 24 saat dinlenme\n• Şartları oluştuğunda kıdem ve ihbar tazminatı\n• Haksız çıkarmaya karşı işe iade isteme\n\nSendikalı olmak bu hakları bilmenizi ve kullanmanızı kolaylaştırır; üyelerimize ücretsiz hukuki danışmanlık veriyoruz. Hangisini ayrıntılı anlatayım?',
        'Size şu konularda ayrıntılı bilgi verebilirim:\n• Sendikal haklar ve sendikal güvence\n• Toplu iş sözleşmesinin kazandırdıkları\n• Kıdem, ihbar, işe iade, işsizlik maaşı\n• Yıllık izin, doğum ve mazeret izinleri\n• Fazla mesai, mola, vardiya\n• İş kazası, iş güvenliği, sigorta\n\nMerak ettiğinizi yazın. Kendi durumunuz için uzmanımız sizinle birebir ilgilenir. Gemi adamları için ayrı bir kanun (854 sayılı Deniz İş Kanunu) uygulanabilir.'],
      chips: ['Kıdem tazminatı', 'İşten çıkarıldım', 'Yıllık izin', 'Fazla mesai'] },

    { id: 'kidem', legal: 1, sec: 'Çalışma hayatı', label: 'Kıdem tazminatı', ex: ['Kıdem tazminatı nedir?', 'Kıdem tazminatı alabilir miyim?', 'Tazminat nasıl hesaplanır?'],
      k: ['kidem', 'kidem tazminati', 'kidemimi', 'tazminat alabilir', 'tazminatimi', 'tazminat hakki', 'tazminat ne kadar', 'tazminat nasil hesap', 'tazminat'],
      v: ['Kıdem tazminatı, aynı işverende en az 1 yıl çalışan işçiye belli durumlarda ödenir.\n\nNe kadar?\nHer tam yıl için 30 günlük brüt ücret. 1 yıldan artan süreler de oranlanarak eklenir. Düzenli ödenen yol, yemek, ikramiye gibi haklar hesaba katılır. Yasal bir üst sınırı (tavanı) vardır.\n\nHangi durumlarda ödenir?\n• İşveren sizi haklı bir sebep olmadan çıkarırsa\n• Siz haklı bir sebeple ayrılırsanız (örneğin maaş ödenmiyorsa)\n• Emeklilik ya da askerlik nedeniyle ayrılırsanız\n• Kadın işçi evlendikten sonra 1 yıl içinde ayrılırsa\n• İşçi vefat ederse, yakınlarına\n\nDayanak: 1475 sayılı Kanun, madde 14.',
        'Aynı işverende en az 1 yıl çalıştıysanız ve haklı bir sebep olmadan çıkarıldıysanız kıdem tazminatı hakkınız doğar. Her yıl için 30 günlük brüt ücretiniz kadardır; bir üst sınırı vardır.\n\nÖrnek: 4 yıl 6 ay çalışan bir işçi için 4,5 yıl üzerinden hesap yapılır; yani 4,5 aylık brüt ücret.\n\nKendi isteğinizle istifa ederseniz kural olarak alamazsınız. Haklı bir sebep, emeklilik ya da askerlik varsa durum değişir. Dayanak: 1475 sayılı Kanun, madde 14.\n\nTazminat hesabını imzalamadan önce uzmanımıza gösterin.'],
      chips: ['İhbar tazminatı', 'İşten çıkarıldım', 'İstifa edersem ne olur?'] },

    { id: 'ihbar', legal: 1, sec: 'Çalışma hayatı', label: 'İhbar süresi ve tazminatı', ex: ['İhbar süresi nedir?', 'İhbar tazminatı ne kadar?'],
      k: ['ihbar', 'ihbar suresi', 'ihbar tazminati', 'bildirim suresi', 'onceden haber', 'kac hafta once', 'haber vermeden', 'onel'],
      v: ['İş sözleşmesi bitirilmeden önce karşı tarafa haber verilmesi gerekir. Buna ihbar (bildirim) süresi denir:\n• 6 aydan az çalışma: 2 hafta\n• 6 ay – 1,5 yıl: 4 hafta\n• 1,5 – 3 yıl: 6 hafta\n• 3 yıldan fazla: 8 hafta\n\nİşveren süre vermeden çıkarırsa bu sürenin ücretini ihbar tazminatı olarak öder. Süre verirse, bu dönemde size günde en az 2 saat ücretli iş arama izni vermek zorundadır.\n\nDayanak: 4857 sayılı İş Kanunu, madde 17 ve 27. Toplu iş sözleşmeleri bu süreleri artırabilir.',
        'İhbar süresi çalıştığınız süreye göre değişir: 6 aya kadar 2 hafta, 6 ay ile 1,5 yıl arası 4 hafta, 1,5 ile 3 yıl arası 6 hafta, 3 yıldan fazlası için 8 hafta (4857 sayılı İş Kanunu, madde 17).\n\nÖrnek: 2 yıldır çalışan bir işçi bugün, haber verilmeden çıkarılırsa 6 haftalık ücreti kadar ihbar tazminatı söz konusu olur.\n\nBu kural iki taraf için de geçerlidir: siz istifa ederken süreye uymazsanız işveren sizden isteyebilir.'],
      chips: ['Kıdem tazminatı', 'İşe iade'] },

    { id: 'cikarma', wa: 'işten çıkarılma', u: ['Geçmiş olsun, yalnız değilsiniz. Haklarınızı birlikte koruyalım: durumunuzu WhatsApp\'tan yazın, uzmanımız doğrudan sizinle ilgilensin. İşe iade için başvuru süresi 1 ay olduğundan erken yazmanız iyi olur.', 'Üzüldüm, geçmiş olsun. Böyle durumlarda atılacak adımlar bellidir ve size yol gösterebiliriz. WhatsApp\'tan kısaca yazın, birebir ilgilenelim. İmzalamanız istenen bir belge varsa önce bize gösterin.'], legal: 1, sec: 'Çalışma hayatı', label: 'İşten çıkarılma', ex: ['İşten çıkarıldım, ne yapmalıyım?', 'Patron beni kovdu', 'Tazminatsız çıkardılar'],
      k: ['isten attilar', 'isten cikardilar', 'isten kovuldum', 'isten atildim', 'isten cikar', 'isten cikarildim', 'isten atildim', 'isten atti', 'kovuldum', 'kovdu', 'kovdular', 'isime son', 'cikis verdi', 'cikisimi verdi', 'cikis yapti', 'fesih', 'feshedildi', 'cikarildim', 'atildim', 'tazminatsiz', 'kod 29', 'kod29', 'isten cikis'],
      v: ['Geçmiş olsun. İlk günlerde yapmanız gerekenler:\n1. Önünüze konan belgeyi okumadan imzalamayın. "İstifa", "ikale" ya da "ibraname" yazıyorsa haklarınızı etkileyebilir\n2. Çıkarılma sebebini yazılı isteyin\n3. e-Devlet\'ten SGK işten çıkış kodunuza bakın\n4. Bordro, mesaj ve banka dökümlerinizi saklayın\n\nHaklarınız neler olabilir?\n• En az 1 yıl çalıştıysanız kıdem tazminatı\n• Süre verilmediyse ihbar tazminatı\n• Kullanmadığınız yıllık izinlerin ücreti\n• 30 ve üzeri işçi varsa ve 6 aydır çalışıyorsanız işe iade\n\nİşe iade için 1 ay içinde arabulucuya başvurmak gerekir. Beklemeden bize ulaşın.',
        'Çok üzüldüm. Böyle durumlarda zaman önemlidir: işe iade için arabulucuya başvuru süresi, bildirimden itibaren 1 aydır. İşsizlik maaşı için de 30 gün içinde İŞKUR\'a başvurmalısınız.\n\nBunların yanında şartlarınız varsa kıdem ve ihbar tazminatı, kullanılmayan izin ücreti ve ödenmemiş mesai alacağınız olabilir.\n\nElinizdeki belgeleri (bildirim, bordro, banka dökümü, mesajlar) saklayın ve hiçbir şey imzalamadan önce bizimle görüşün.'],
      chips: ['Kıdem tazminatı', 'İşe iade', 'Arabulucu nedir?'] },

    { id: 'iseiade', wa: 'işe iade', u: ['İşe iade için haklarınızı birlikte değerlendirelim. Başvuru süresi çıkarma bildiriminden itibaren 1 aydır; durumunuzu WhatsApp\'tan yazın, uzmanımız sizinle ilgilensin.', 'Bu konuda size yardımcı olabiliriz. WhatsApp\'tan yazarsanız uzmanımız şartları sizinle birlikte değerlendirir ve izlenecek yolu anlatır. Başvuru süresi 1 ay olduğu için erken görüşmek iyi olur.'], legal: 1, sec: 'Çalışma hayatı', label: 'İşe iade', ex: ['İşe iade davası nasıl açılır?', 'İşe geri dönebilir miyim?'],
      k: ['ise iade', 'iseiade', 'ise geri don', 'isime geri', 'geri alinmak', 'is guvencesi', 'ise dondurul'],
      v: ['İşe iade, haksız yere çıkarılan işçinin işine geri dönmek için kullandığı yoldur.\n\nŞartları:\n• İşyerinde en az 30 işçi çalışması\n• En az 6 aylık kıdeminizin olması\n• Belirsiz süreli sözleşmeyle çalışmanız\n\nSüreç:\n1. Bildirimden itibaren 1 ay içinde arabulucuya başvurulur\n2. Anlaşma olmazsa son tutanaktan itibaren 2 hafta içinde dava açılır\n3. Kazanırsanız işveren sizi işe başlatmak ya da en az 4, en çok 8 aylık ücretiniz tutarında tazminat ödemek zorundadır\n4. Ayrıca boşta geçen süre için en çok 4 aya kadar ücretiniz ödenir\n\nDayanak: 4857 sayılı İş Kanunu, madde 18-21; 7036 sayılı Kanun, madde 3.',
        'En az 30 işçinin çalıştığı bir işyerinde, en az 6 aydır belirsiz süreli sözleşmeyle çalışıyorsanız iş güvenceniz vardır. İşveren sizi çıkarırken geçerli bir sebep göstermek ve bunu yazılı bildirmek zorundadır.\n\nSebep haksızsa önce 1 ay içinde arabulucuya başvurulur; anlaşma olmazsa 2 hafta içinde dava açılır (4857 sayılı Kanun, madde 18-21).\n\nÇıkarılmanın sebebi sendika üyeliğinizse durum farklıdır: 30 işçi ve 6 ay şartı aranmadan sendikal tazminat istenebilir. Süreleri birlikte takip edelim; bize ulaşmanız yeterli.'],
      chips: ['Arabulucu nedir?', 'Kıdem tazminatı'] },

    { id: 'arabulucu', legal: 1, sec: 'Çalışma hayatı', label: 'Arabulucu, dava, zamanaşımı', ex: ['Arabulucu nedir?', 'Dava açmak istiyorum', 'Avukatınız var mı?'],
      k: ['arabulucu', 'arabuluculuk', 'dava', 'dava acmak', 'mahkeme', 'is mahkemesi', 'avukat', 'avukatiniz', 'sikayet etmek', 'hakkimi aramak', 'zamanasimi', 'zaman asimi', 'kac yil icinde'],
      v: ['Arabulucu, işçi ile işvereni bir araya getirip anlaşma arayan tarafsız kişidir. Kıdem, ihbar, ücret, fazla mesai gibi alacaklarda ve işe iadede dava açmadan önce arabulucuya başvurmak zorunludur (7036 sayılı Kanun, madde 3).\n\nBilmeniz gerekenler:\n• Başvuru adliyedeki arabuluculuk bürosuna yapılır\n• Görüşmeye avukatınızla katılabilirsiniz\n• Anlaşırsanız, anlaştığınız konuda sonradan dava açamazsınız\n• Anlaşma olmazsa dava yolu açılır\n\nİşçilik alacaklarında zamanaşımı genellikle 5 yıldır. Üyelerimize ücretsiz hukuki danışmanlık ve dava desteği veriyoruz.',
        'Dava açmadan önce arabulucuya gitmek zorunludur; bu kural işçilik alacakları ve işe iade için geçerlidir (7036 sayılı Kanun, madde 3). Arabulucu karar vermez, iki tarafın anlaşmasına yardımcı olur.\n\nÖnünüze gelen tutanağı acele imzalamayın: anlaşılan konuda bir daha dava açılamaz. Görüşmeye gitmeden önce haklarınızın yaklaşık tutarını bilmeniz önemlidir.\n\nTazminat, ücret ve mesai alacaklarında zamanaşımı genellikle 5 yıldır; işe iadede ise başvuru süresi yalnızca 1 aydır.'],
      chips: ['İşe iade', 'Kıdem tazminatı'] },

    { id: 'izin', legal: 1, sec: 'Çalışma hayatı', label: 'Yıllık izin', ex: ['Kaç gün yıllık izin hakkım var?', 'Yıllık izin süreleri'],
      k: ['yillik izin', 'izin hakki', 'izin hakkim', 'kac gun izin', 'izin suresi', 'izin gunleri', 'tatil hakki', 'izin vermiyor', 'izin kullan', 'izin$', 'izinler', 'izinlerim'],
      v: ['Aynı işyerinde 1 yılı dolduran işçi ücretli yıllık izne hak kazanır (deneme süresi de sayılır):\n• 1 – 5 yıl (5 dahil): en az 14 gün\n• 5 – 15 yıl: en az 20 gün\n• 15 yıl ve üzeri: en az 26 gün\n• 18 yaş ve altı ile 50 yaş ve üstü: en az 20 gün\n\nŞunları da bilin:\n• İzne denk gelen hafta tatili ve bayramlar izinden sayılmaz\n• Anlaşmayla bölünebilir; bir bölümü en az 10 gün olmalıdır\n• İzin ücreti izne çıkmadan önce ödenir\n• İşten ayrılırken kullanmadığınız izinlerin ücreti ödenir\n\nDayanak: 4857 sayılı İş Kanunu, madde 53-59. Toplu iş sözleşmeleri bu süreleri artırabilir.',
        'Yıllık izniniz kıdeminize göre değişir: 1-5 yıl arası en az 14 gün, 5-15 yıl arası en az 20 gün, 15 yıl ve üzeri en az 26 gün. 18 yaş ve altı ile 50 yaş ve üstü işçilere en az 20 gün verilir (4857 sayılı Kanun, madde 53).\n\nBu haktan vazgeçilemez; "izin yerine para verelim" denilerek çalışırken izniniz elinizden alınamaz. İzninizi başka şehirde geçirecekseniz 4 güne kadar ücretsiz yol izni de isteyebilirsiniz.\n\nKullandırılmayan izinler birikir, işten ayrılınca ücreti ödenir.'],
      chips: ['Mazeret izinleri', 'Fazla mesai', 'Haklarım neler?'] },

    { id: 'mazeret', legal: 1, sec: 'Çalışma hayatı', label: 'Evlilik, babalık, ölüm izni', ex: ['Evlilik izni kaç gün?', 'Babalık izni var mı?', 'Cenaze izni kaç gün?'],
      k: ['mazeret izni', 'mazeret izinleri', 'evlilik izni', 'evlenme izni', 'evleniyorum', 'babalik izni', 'esim dogum', 'esim dogurdu', 'olum izni', 'cenaze izni', 'vefat izni', 'cenaze', 'vefat', 'dugun izni'],
      v: ['Kanuna göre işçiye şu durumlarda ücretli izin verilir:\n• Evlenme: 3 gün\n• Evlat edinme: 3 gün\n• Anne, baba, eş, kardeş ya da çocuğun ölümü: 3 gün\n• Eşin doğum yapması (babalık izni): 10 gün\n\nBabalık izni 1 Mayıs 2026\'da 5 günden 10 güne çıkarıldı (7578 sayılı Kanun). Bu izinler yıllık izninizden düşülmez.\n\nDayanak: 4857 sayılı İş Kanunu, Ek madde 2. Toplu iş sözleşmeleri bu süreleri artırabilir.',
        'Evlenince 3 gün, eşiniz doğum yapınca 10 gün, anne, baba, eş, kardeş ya da çocuğunuzu kaybederseniz 3 gün ücretli izin hakkınız vardır (4857 sayılı İş Kanunu, Ek madde 2).\n\nBabalık izni yeni değişti: 1 Mayıs 2026\'dan önce 5 gündü, artık 10 gün. İşyerinizde hâlâ 5 gün deniyorsa bize sorun.\n\nİzin isterken evlilik cüzdanı, doğum ya da ölüm belgesi gibi bir evrak istenebilir.'],
      chips: ['Doğum izni', 'Yıllık izin'] },

    { id: 'dogum', legal: 1, sec: 'Çalışma hayatı', label: 'Doğum izni', ex: ['Doğum izni kaç hafta?', 'Hamileyim, haklarım neler?'],
      k: ['dogum izni', 'dogum oncesi', 'dogum sonrasi', 'hamile', 'hamileyim', 'gebelik', 'hamilelik', 'annelik izni', 'analik izni', 'lohusa', 'sut izni', 'emzirme'],
      v: ['Doğum izni 1 Mayıs 2026\'da uzatıldı (7578 sayılı Kanun). Yeni süreler:\n• Doğumdan önce: 8 hafta\n• Doğumdan sonra: 16 hafta\n• Toplam: 24 hafta\n• İkiz gibi çoğul gebeliklerde: 26 hafta\n\nSağlığınız uygunsa doktor onayıyla doğuma 2 hafta kalana kadar çalışabilirsiniz.\n\nDiğer haklarınız:\n• Hamilelikte düzenli kontroller için ücretli izin\n• Çocuk 1 yaşına gelene kadar günde 1,5 saat süt izni\n• Hamilelik ve doğum nedeniyle işten çıkarma yasağı\n\nDayanak: 4857 sayılı İş Kanunu, madde 5 ve 74.',
        'Doğum izni artık toplam 24 haftadır: doğumdan önce 8, sonra 16 hafta. İkiz gibi çoğul gebeliklerde 26 haftaya çıkar. Bu süre 1 Mayıs 2026\'ya kadar 16 haftaydı; eski bilgiyle hareket eden işyerleri olabilir.\n\nÇocuk 1 yaşına gelene kadar günde 1,5 saat süt izniniz de vardır; hangi saatlerde kullanacağınıza siz karar verirsiniz (4857 sayılı Kanun, madde 74).\n\nHamile olduğunuz için işten çıkarılamazsınız. Eşiniz de 10 gün babalık izni kullanabilir.'],
      chips: ['Mazeret izinleri', 'Haklarım neler?'] },

    { id: 'tatil', legal: 1, sec: 'Çalışma hayatı', label: 'Hafta tatili ve bayramlar', ex: ['Hafta tatili hakkım var mı?', 'Bayramda çalışırsam ne olur?'],
      k: ['hafta tatili', 'haftalik tatil', 'bayramda calis', 'bayram gunu', 'resmi tatil', 'bayram tatili', 'bayram izni', 'genel tatil', 'ulusal bayram', 'tatilde calis', 'pazar calis', 'izin gunu calis'],
      v: ['Hafta tatili: 7 günlük süre içinde en az 24 saat kesintisiz dinlenme hakkınız vardır ve bu günün ücreti ödenir (4857 sayılı Kanun, madde 46).\n\nBayram ve genel tatiller:\n• Çalışmazsanız o günün ücretini tam alırsınız\n• Çalışırsanız ayrıca bir günlük ücret daha ödenir (madde 47)\n• Bu günlerde çalışmanız için sözleşmenizde hüküm yoksa onayınız gerekir (madde 44)\n\nToplu iş sözleşmeleri daha iyi şartlar getirebilir. Tatilde çalıştığınız günleri not etmeniz işinize yarar.',
        'Kanun, 7 günlük süre içinde en az 24 saat kesintisiz hafta tatili verilmesini zorunlu tutar (madde 46). Hafta tatilinin Pazar olması şart değildir; vardiyaya göre başka bir gün olabilir.\n\nBayram ve genel tatil günlerinde çalışırsanız o günün ücretine ek olarak bir günlük ücret daha alırsınız (madde 47). Bordronuzda bunun ayrıca görünmesi gerekir. Dayanak: 4857 sayılı İş Kanunu.'],
      chips: ['Fazla mesai', 'Yıllık izin'] },

    { id: 'mesai', legal: 1, sec: 'Çalışma hayatı', label: 'Fazla mesai', ex: ['Fazla mesai ücreti nasıl hesaplanır?', 'Mesai ücretimi alamıyorum'],
      k: ['mesaim odenmiyor', 'mesaimiz odenmiyor', 'mesai odenmiyor', 'mesai vermiyorlar', 'fazla mesai', 'fazla calisma', 'mesai ucret', 'mesai parasi', 'mesaiye kal', 'fazla saat', 'ekstra saat', 'mesai odenmiyor', 'mesaimi', 'haftalik 45', '45 saat', 'gece calisma', 'mesai$'],
      v: ['Haftalık 45 saati aşan çalışma fazla mesaidir.\n• Her saati, normal saat ücretinizin yüzde 50 fazlasıyla ödenir\n• İsterseniz ücret yerine her fazla saat için 1,5 saat serbest zaman alabilirsiniz\n• Bir yılda en fazla 270 saat yapılabilir\n• Fazla mesai için onayınız gerekir\n• Günlük çalışma 11 saati geçemez\n\nDayanak: 4857 sayılı İş Kanunu, madde 41 ve 63.\n\nÖdenmiyorsa giriş-çıkış saatlerinizi tarihleriyle yazın; mesaj, vardiya listesi ve servis kaydı gibi kanıtları saklayın.',
        'Kanuna göre haftada 45 saatin üzerindeki çalışma fazla mesaidir ve her saati yüzde 50 zamlı ödenir (4857 sayılı Kanun, madde 41).\n\nÖrnek: bir hafta 50 saat çalıştıysanız 5 saat fazla mesainiz vardır ve bu 5 saat, 7,5 saatlik ücret olarak hesaplanır.\n\nBordronuzu imzalamadan önce mesai satırına bakın. Yaptığınız mesai eksik görünüyorsa itirazınızı yazılı yapmanız önemlidir. Geriye dönük alacaklarda zamanaşımı 5 yıldır.'],
      chips: ['Maaşım ödenmiyor', 'Yıllık izin'] },

    { id: 'maas', wa: 'ücretimin ödenmemesi', u: ['Emeğinizin karşılığını zamanında almak hakkınız ve kanun bu konuda sizin yanınızda. Durumunuzu WhatsApp\'tan iletin, uzmanımız ne yapılabileceğini size anlatsın.', 'Geçmiş olsun, bunun çözüm yolları var. WhatsApp\'tan yazın, arkadaşlarımız sizinle doğrudan ilgilensin. Bordro ve banka dökümlerinizi hazır tutarsanız daha hızlı ilerleriz.'], legal: 1, sec: 'Çalışma hayatı', label: 'Maaş ödenmemesi', ex: ['Maaşım ödenmiyor, ne yapayım?', 'Maaşlar geç yatıyor'],
      k: ['maasimi vermiyor', 'maasimi vermiyorlar', 'maasimizi vermiyorlar', 'maaslar gec', 'maas gec', 'gec yatiyor', 'maaslar yatmadi', 'maas odenmiyor', 'maasim odenmiyor', 'maasimi alamadim', 'maas yatmadi', 'maasim yatmadi', 'maaslar gecik', 'ucretim odenmiyor', 'ucret odenmedi', 'para vermiyor', 'odeme yapmiyor', 'odeme yapilmiyor', 'odemesi yapilmiyor', 'maas odemesi', 'maas gec', 'eksik maas', 'maasim eksik', 'maas$', 'maasim$'],
      v: ['Ücretiniz en geç ayda bir ödenmelidir. Ödeme gününden itibaren 20 gün geçtiği halde zorlayıcı bir sebep olmadan ödenmezse:\n• İş görmekten kaçınabilirsiniz; bu yüzden işten çıkarılamazsınız (4857 sayılı Kanun, madde 34)\n• Geciken ücret için faiz isteyebilirsiniz\n• Haklı sebeple ayrılıp kıdem tazminatı isteyebilirsiniz (madde 24)\n\nMaaşın bir kısmı elden veriliyor ya da SGK\'ya düşük bildiriliyorsa bu da önemli bir sorundur. Bu adımların sırası önemlidir; atmadan önce mutlaka uzmanımızla görüşün.',
        'Maaşın ödenmemesi ciddi bir konu. Kanun, 20 gün içinde ödenmeyen ücret için işçiye iş görmekten kaçınma hakkı tanır (4857 sayılı Kanun, madde 34). Ayrıca haklı nedenle fesih ve kıdem tazminatı gündeme gelebilir.\n\nŞimdiden yapabilecekleriniz:\n• Banka dökümünüzü ve bordrolarınızı saklayın\n• Hangi ayın eksik olduğunu yazın\n• İşverenle yazışmalarınızı silmeyin\n\nKarar vermeden önce bizi arayın; haklarınızı koruyarak ilerleyelim.'],
      chips: ['Kıdem tazminatı', 'Fazla mesai'] },

    { id: 'deneme', legal: 1, sec: 'Çalışma hayatı', label: 'Deneme süresi', ex: ['Deneme süresi ne kadar?', 'Deneme süresinde çıkarılırsam?'],
      k: ['deneme suresi', 'deneme sureci', 'deneme surem', 'denemedeyim', 'yeni basladim'],
      v: ['Deneme süresi en fazla 2 aydır; toplu iş sözleşmeleriyle 4 aya kadar uzatılabilir.\n• Sözleşmenizde yazmıyorsa deneme süresi yok sayılır\n• Bu sürede iki taraf da ihbar süresi beklemeden ve tazminatsız ayrılabilir\n• Çalıştığınız günlerin ücreti mutlaka ödenir\n• Sigortanız ilk günden başlamalıdır\n\nDeneme süresi yıllık izin ve kıdem hesabına da katılır. Dayanak: 4857 sayılı İş Kanunu, madde 15.',
        'Kanuna göre deneme süresi en çok 2 ay olabilir; toplu sözleşmeyle 4 aya çıkarılabilir. Bu sürede iş sözleşmesi ihbarsız ve tazminatsız bitirilebilir, ancak çalıştığınız sürenin ücreti ve diğer haklarınız ödenir (4857 sayılı Kanun, madde 15).\n\n"Deneme süresindesin, sigortan sonra başlayacak" denirse bu doğru değildir; sigorta işe başladığınız gün başlar. e-Devlet\'ten hizmet dökümünüze bakarak kontrol edebilirsiniz.'],
      chips: ['İhbar tazminatı', 'Haklarım neler?'] },

    { id: 'kaza', wa: 'iş kazası', u: ["Çok geçmiş olsun. Önce sağlığınız. Haklarınız için beklemeyin; WhatsApp'tan yazın ya da arayın, arkadaşlarımız sizinle hemen ilgilensin.", "Geçmiş olsun, umarım iyisinizdir. Bu konuda yanınızdayız. Durumunuzu WhatsApp'tan iletin; rapor ve belgelerinizi saklayın."], legal: 1, sec: 'Çalışma hayatı', label: 'İş kazası', ex: ['İş kazası geçirdim', 'İş kazasında ne yapmalıyım?'],
      k: ['is kazasi', 'kaza gecirdim', 'kaza oldu', 'yaralandim', 'sakatlandim', 'is kazas', 'meslek hastaligi', 'calisirken yaralan', 'parmagim', 'dustum'],
      v: ['Geçmiş olsun. Önce sağlığınız. Sırasıyla:\n1. Hemen tedavi olun ve hastanede bunun iş kazası olduğunu söyleyin\n2. İşverene haber verin; işveren kazayı en geç 3 iş günü içinde SGK\'ya bildirmek zorundadır (5510 sayılı Kanun, madde 13)\n3. Kazanın tarihini, saatini, yerini ve nasıl olduğunu yazın\n4. Tanıkların adını, varsa fotoğrafları saklayın\n\nServiste, görevle gönderildiğiniz yerde ya da işyeri içinde mola sırasında olan kazalar da iş kazası sayılabilir. Raporlu olduğunuz sürede SGK\'dan geçici iş göremezlik ödeneği alabilirsiniz. Sendikamız iş kazasında üyelerine yardım eder; bizi arayın.',
        'Çok geçmiş olsun. Hastanede "evde düştüm" gibi bir ifade kullanmanız istenirse kabul etmeyin; kaydın iş kazası olarak geçmesi haklarınız için çok önemlidir.\n\nİşveren kazayı en geç 3 iş günü içinde SGK\'ya bildirmek zorundadır (5510 sayılı Kanun, madde 13). Bildirilmediyse siz de SGK\'ya başvurabilirsiniz.\n\nRaporları, reçeteleri ve tutanakları saklayın. Kaza işverenin ihmalinden kaynaklandıysa tazminat hakkınız olabilir; bunu uzmanımız değerlendirir.'],
      chips: ['Haklarım neler?'] },

    { id: 'istifa', legal: 1, sec: 'Çalışma hayatı', label: 'İstifa', ex: ['İstifa edersem tazminat alır mıyım?', 'İşten ayrılmak istiyorum'],
      k: ['istifa', 'istifa edersem', 'istifa etmek', 'isten ayrilmak', 'isi birakmak', 'isten cikmak istiyorum', 'kendi istegimle', 'ayrilirsam'],
      v: ['Kendi isteğinizle istifa ederseniz kural olarak kıdem tazminatı, ihbar tazminatı ve işsizlik maaşı alamazsınız.\n\nAma şu durumlarda kıdem tazminatı alabilirsiniz:\n• Ücretiniz ya da mesainiz ödenmiyorsa\n• Sağlığınızı ya da güvenliğinizi tehlikeye atan bir durum varsa\n• Taciz, hakaret ya da ağır baskı görüyorsanız\n• Emeklilik ya da askerlik nedeniyle ayrılıyorsanız\n\nBu durumlarda dilekçeye sebebi doğru yazmak önemlidir. Dilekçeyi vermeden önce uzmanımızla görüşün, birlikte hazırlayalım.',
        'İstifa etmeden önce iyi düşünün: kendi isteğinizle ayrılırsanız genellikle kıdem tazminatı ve işsizlik maaşı hakkı doğmaz.\n\nHaklı bir sebebiniz varsa (ücretin ödenmemesi gibi) durum değişir ve ihbar süresini beklemeniz de gerekmez. Haklı sebep yoksa çalıştığınız süreye göre 2 ile 8 hafta arasında ihbar süresine uymanız gerekir.\n\nİşveren sizi istifaya zorluyorsa imzalamayın. Bu, istifa değil işten çıkarma sayılabilir. Bizi arayın.'],
      chips: ['Kıdem tazminatı', 'İhbar tazminatı'] },

    { id: 'sendikalguvence', wa: 'sendika üyeliğim nedeniyle yaşadığım sorun', u: ['Sendika üyeliğiniz kanunla korunur ve biz yanınızdayız. Durumunuzu WhatsApp\'tan yazın, uzmanımız doğrudan sizinle ilgilensin.', 'Kanun bu konuda açık: üyeliğiniz nedeniyle size farklı davranılamaz. WhatsApp\'tan yazın, adımları birlikte belirleyelim. Üyelerimize ücretsiz hukuki destek veriyoruz.'], legal: 1, sec: 'Çalışma hayatı', label: 'Sendikal güvence', ex: ['Sendikalı olduğum için çıkarıldım', 'Sendikal tazminat nedir?'],
      k: ['sendikal tazminat', 'sendikal guvence', 'sendika yuzunden', 'sendikali oldugum icin', 'uye oldugum icin', 'sendika nedeniyle', 'sendikadan dolayi', 'sendikal ayrimcilik'],
      v: ['Sendikal güvence, üyeliğinizin kanunla korunması demektir (6356 sayılı Kanun, madde 25):\n• Üye olduğunuz için işten çıkarılmanız yasaktır\n• Ücret, zam, terfi ve görevde size farklı davranılamaz\n• Kimse sizi üyelikten ayrılmaya zorlayamaz\n• Aykırı davranılırsa en az 1 yıllık ücretiniz tutarında sendikal tazminat isteyebilirsiniz\n\nİşten çıkarmada sebebi ispatlama yükü işverendedir. Biz de üyelerimize ücretsiz hukuki danışmanlık ve dava desteği veriyoruz.',
        'Kanun sendika üyeliğini açıkça korur. Üyelik ya da sendikal faaliyet nedeniyle ayrımcılık yapılamaz; aykırı davranan işveren en az 1 yıllık ücret tutarında sendikal tazminat ödemek durumunda kalabilir (6356 sayılı Kanun, madde 25).\n\nBunun örneği var: Arvato davasında mahkeme, sendikalı oldukları için çıkarılan üyelerimiz Murat ve Can için sendikal tazminata hükmetti.\n\nBir sorun yaşarsanız yalnız kalmazsınız; bize yazmanız yeterli.'],
      chips: ['İşten çıkarıldım'] },

    { id: 'mobbing', wa: 'işyerinde yaşadığım baskı', u: ["Bunu yaşamak zorunda değilsiniz ve yalnız değilsiniz. Durumunuzu WhatsApp'tan yazın, uzmanımız sizinle gizlilik içinde ilgilensin. Yaşadıklarınızı tarihleriyle not etmeniz işinize yarar.", "Üzüldüm. Bu konuyu sizinle birebir konuşmak en doğrusu. WhatsApp'tan yazın ya da arayın; arkadaşlarımız sizi dinlesin."], legal: 1, sec: 'Çalışma hayatı', label: 'Mobbing ve baskı', ex: ['İşyerinde mobbing görüyorum', 'Amirim baskı yapıyor'],
      k: ['baski goruyorum', 'baski yapiyorlar', 'mobink', 'mobbing', 'psikolojik taciz', 'yildirma', 'hakaret', 'kufur ediyor', 'kufur etti', 'bagiriyor', 'asagiliyor', 'taciz', 'zorbalik', 'kotu davraniyor', 'ayrimcilik yapiyor', 'baski yapiyor', 'baski goruyorum', 'tehdit ediyor'],
      v: ['Yalnız değilsiniz. Mobbing; işyerinde bir kişiye tekrar tekrar yapılan baskı, aşağılama, dışlama ya da yıldırmadır. Tek bir tartışmadan farkı, sürekli olmasıdır.\n\nŞimdiden yapabilecekleriniz:\n• Olayları tarih, saat ve yer olarak yazın\n• Mesajları ve e-postaları silmeyin\n• Tanık olan arkadaşlarınızın adını not edin\n• Sağlığınız etkilendiyse doktora gidin, raporu saklayın\n• Şikayetinizi yazılı yapın\n\nİsterseniz ALO 170 hattından da bilgi alabilirsiniz. Ne yapılabileceğini durumunuza göre uzmanımız değerlendirir; bizi arayın.',
        'İşyerinde sistematik baskı, aşağılama ya da yıldırma kabul edilemez. İşveren, işçinin kişiliğini korumak ve bunları önlemekle yükümlüdür (6098 sayılı Türk Borçlar Kanunu, madde 417).\n\nOlayları tarihleriyle yazın, kanıtları saklayın. Ayrılmayı düşünüyorsanız önce konuşalım; haklarınızı koruyan bir yol bulunabilir. Uzmanımız sizi dinler ve yol gösterir.'],
      chips: ['Haklarım neler?'] },

    { id: 'issizlik', legal: 1, sec: 'Çalışma hayatı', label: 'İşsizlik maaşı', ex: ['İşsizlik maaşı alabilir miyim?', 'İşsizlik maaşı şartları neler?', 'İŞKUR başvurusu nasıl yapılır?'],
      k: ['issizlik maasi', 'issizlik odenegi', 'issizlik parasi', 'issizlik basvurusu', 'issizlik sigortasi', 'issizlik', 'iskur', 'iskura', 'iskura basvuru', 'iskura nasil', 'issiz kaldim', 'issizim'],
      v: ['İşsizlik maaşı, kendi isteği dışında işsiz kalan işçiye İŞKUR tarafından ödenir.\n\nŞartları:\n• Kendi istek ve kusurunuz dışında işten çıkmış olmak\n• Son 120 gün hizmet sözleşmesiyle çalışmış olmak\n• Son 3 yılda en az 600 gün işsizlik sigortası primi\n• 30 gün içinde İŞKUR\'a ya da e-Devlet\'ten başvurmak\n\nSüresi:\n• 600 gün prim: 180 gün\n• 900 gün prim: 240 gün\n• 1080 gün prim: 300 gün\n\nDayanak: 4447 sayılı Kanun. Geç başvurursanız geciken günler toplam süreden düşülür.',
        'İşten çıkarıldıysanız 30 gün içinde e-Devlet\'ten, İŞKUR\'un sitesinden ya da bir İŞKUR biriminden başvurun. Son 3 yılda en az 600 gün priminiz ve son 120 gün hizmet sözleşmeniz varsa 180 ile 300 gün arasında ödeme alabilirsiniz (4447 sayılı Kanun).\n\nİstifa edenler kural olarak alamaz. SGK işten çıkış kodunuz yanlış girildiyse başvurunuz reddedilebilir; kodunuzu e-Devlet\'ten kontrol edin. Hatalıysa bize ulaşın.'],
      chips: ['İşten çıkarıldım', 'Kıdem tazminatı'] },

    { id: 'vardiya', legal: 1, sec: 'Çalışma hayatı', label: 'Mola, vardiya, gece çalışması', ex: ['Mola hakkım kaç dakika?', 'Gece vardiyası kaç saat olur?', 'Günde kaç saat çalışabilirim?'],
      k: ['mola', 'mola hakki', 'mola suresi', 'ara dinlenme', 'yemek molasi', 'cay molasi', 'dinlenme suresi', 'gece vardiyasi', 'gece calismasi', 'gece mesaisi', 'gece vardiyasi kac saat', 'vardiya', 'vardiyali', 'gunde kac saat', 'gunluk calisma suresi', 'haftalik calisma suresi', 'calisma suresi kac saat', '12 saat calisiyorum', '12 saat calistiriyorlar'],
      v: ['Çalışma ve dinlenme süreleri:\n• Haftalık çalışma en fazla 45 saat, günlük en fazla 11 saattir\n• Gece çalışması (20.00 – 06.00) kural olarak 7,5 saati geçemez\n\nEn az mola süreleri:\n• 4 saate kadar çalışma: 15 dakika\n• 4 – 7,5 saat: 30 dakika\n• 7,5 saatten fazla: 1 saat\n\nMola çalışma süresinden sayılmaz, ama bu sürede çalıştırılamazsınız. Dayanak: 4857 sayılı İş Kanunu, madde 63, 68 ve 69.',
        'Kanuna göre günde 11 saatten, gece ise kural olarak 7,5 saatten fazla çalıştırılamazsınız (4857 sayılı Kanun, madde 63 ve 69). Bazı işlerde yazılı onayla gece süresi uzayabilir.\n\n7,5 saatten uzun çalışıyorsanız en az 1 saat mola hakkınız vardır (madde 68). Vardiya değişirken arada en az 11 saat dinlenmeniz gerekir.\n\nMolada çalıştırılıyorsanız ya da süreler aşılıyorsa saatleri not edin; bu, fazla mesai alacağı doğurabilir.'],
      chips: ['Fazla mesai', 'Hafta tatili'] },

    { id: 'isguvenligi', legal: 1, wa: 'iş güvenliği sorunu', u: ['Bu can güvenliğinizi ilgilendirir, beklemeyin. Tehlikeli durumu amirinize hemen bildirin ve bize WhatsApp\'tan yazın; arkadaşlarımız doğrudan ilgilensin.', 'Güvenliğiniz her şeyden önce gelir. Durumu kısaca WhatsApp\'tan yazın, varsa fotoğraf ekleyin; ilgili arkadaşımız sizinle ilgilensin.'], sec: 'Çalışma hayatı', label: 'İş güvenliği', ex: ['İş güvenliği önlemi alınmıyor', 'Baret ve emniyet kemeri vermiyorlar', 'Tehlikeli işte çalışmak zorunda mıyım?'],
      k: ['is guvenligi', 'is guvenligi onlemi', 'is sagligi', 'guvenlik onlemi', 'onlem alinmiyor', 'baret', 'emniyet kemeri', 'koruyucu ekipman', 'koruyucu malzeme', 'is ayakkabisi', 'maske vermiyorlar', 'tehlikeli is', 'tehlikeli iste', 'tehlikeli calisma', 'can guvenligi', 'iskele guvenli degil'],
      v: ['İş güvenliğini sağlamak işverenin görevidir (6331 sayılı Kanun). İşveren:\n• Riskleri belirleyip önlem almak zorundadır\n• Baret, kemer, ayakkabı gibi koruyucu malzemeyi ücretsiz verir\n• İş güvenliği eğitimini mesai içinde ve ücretsiz düzenler\n• Sağlık muayenelerinin masrafını öder\n\nCiddi ve yakın bir tehlike varsa durumu kurula ya da işverene bildirip gerekli önlem alınana kadar çalışmaktan kaçınabilirsiniz; bu sürede ücretiniz kesilmez (madde 13). Önce bildirin, mümkünse yazılı yapın ve bizi arayın.',
        'Sizden koruyucu malzeme parası istenemez; baret, eldiven, kemer gibi malzemeyi işveren karşılar. Siz de verilen malzemeyi kullanmakla yükümlüsünüz.\n\nCiddi ve yakın bir tehlikeyle karşılaşırsanız önlem alınmasını isteme ve alınana kadar çalışmaktan kaçınma hakkınız vardır (6331 sayılı Kanun, madde 13).\n\nTehlikenin fotoğrafını çekebiliyorsanız çekin, tarihini not edin. Güvenli bir işyerinde çalışmak hakkınızdır; bu konuda yanınızdayız.'],
      chips: ['İş kazası', 'Haklarım neler?'] },

    { id: 'belge', legal: 1, sec: 'Çalışma hayatı', label: 'İmzalatılan belgeler', ex: ['Bana istifa dilekçesi imzalatmak istiyorlar', 'İbraname nedir?', 'Boş kağıt imzaladım'],
      k: ['ibraname', 'ikale', 'ikale sozlesmesi', 'istifa dilekcesi imzalatmak', 'istifa imzalatmak', 'istifaya zorluyorlar', 'zorla istifa', 'bos kagit imzaladim', 'bos kagit', 'evrak imzalatmak', 'kagit imzalatmak', 'belge imzalatmak', 'imzalamali miyim', 'imzalarsam ne olur'],
      v: ['Okumadan ve anlamadan hiçbir belge imzalamayın. Sık karşılaşılan belgeler:\n• İstifa dilekçesi: İmzalarsanız kendi isteğinizle ayrılmış görünürsünüz; tazminat ve işsizlik maaşı hakkınız etkilenebilir\n• İkale: Karşılıklı anlaşarak ayrılma. Ne alacağınız açıkça yazmıyorsa imzalamayın\n• İbraname: \"Alacağım kalmadı\" anlamına gelir\n• Bordro: Mesai ve ücret doğru görünmüyorsa itirazınızı yazın\n\nDüşünmek için süre istemeniz en doğal hakkınızdır. Belgenin fotoğrafını çekip uzmanımıza gösterin.',
        'Size bir belge uzatıldıysa imzalamadan önce okuyun ve bir örneğini isteyin. Düşünmek için süre istemek hakkınızdır.\n\nİbraname, "işverenden alacağım kalmadı" diyen belgedir. Geçerli olması için iş bittikten en az 1 ay sonra yapılması, alacakların tek tek yazılması ve ödemenin banka yoluyla tam yapılması gerekir (6098 sayılı Türk Borçlar Kanunu, madde 420).\n\nİstemediğiniz bir istifayı imzalamak zorunda değilsiniz. İmzaladıysanız da çözüm vardır; baskıyla alınan belgelere itiraz edilebilir. Belgeyi bize gösterin, birlikte bakalım.'],
      chips: ['İstifa edersem ne olur?', 'İşten çıkarıldım', 'Kıdem tazminatı'] },

    { id: 'savunma', legal: 1, sec: 'Çalışma hayatı', label: 'Savunma ve tutanak', ex: ['Benden savunma istediler', 'Hakkımda tutanak tuttular'],
      k: ['savunma', 'savunma istediler', 'savunma istiyorlar', 'savunmami istediler', 'savunma yazisi', 'tutanak', 'tutanak tuttular', 'tutanak tutuldu', 'ihtar', 'ihtar verdiler', 'uyari cezasi', 'disiplin'],
      v: ['Savunma istenmesi, işten çıkarılacağınız anlamına gelmez; kendinizi anlatma hakkınızdır.\n• Neyle ilgili olduğunu yazılı isteyin\n• Cevap için makul bir süre isteyin\n• Olanı kısa, sakin ve doğru yazın\n• Verdiğiniz savunmanın bir örneğini alın\n\nİş güvencesi olan işçi, davranışı nedeniyle savunması alınmadan işten çıkarılamaz (4857 sayılı İş Kanunu, madde 19). Yazmadan önce bize danışabilirsiniz.',
        'Hakkınızda tutanak tutulduysa içeriğini okuyun. Katılmıyorsanız imza atarken \"okudum, kabul etmiyorum\" gibi bir not düşebilirsiniz.\n\nTanık olan arkadaşlarınızı ve olayın nasıl geçtiğini siz de not edin. İşyerinizde sendika temsilciniz varsa ona haber verin; yoksa bize yazın, savunmanıza birlikte bakalım.'],
      chips: ['İşyeri temsilcisi ne yapar?', 'Haklarım neler?'] },

    { id: 'sigorta', legal: 1, sec: 'Çalışma hayatı', label: 'Sigorta ve eksik prim', ex: ['Sigortam yapılmamış', 'Primim eksik yatıyor', 'Maaşımı asgari ücretten gösteriyorlar'],
      k: ['sigortam yapilmamis', 'sigortam yok', 'sigortasiz', 'sigortasiz calisiyorum', 'sigorta yapmiyor', 'sigorta yapmiyorlar', 'primim eksik', 'eksik prim', 'prim eksik', 'primlerim yatmiyor', 'sgk eksik', 'sgk primi', 'asgari ucretten gosteriyorlar', 'asgariden gosteriyorlar', 'elden maas', 'elden veriyorlar', 'sigorta girisim', 'hizmet dokumu'],
      v: ['Sigortanız işe başladığınız gün başlamalı ve gerçek ücretiniz üzerinden bildirilmelidir. Eksik bildirim; emekliliğinizi, raporlu günlerinizi, tazminatınızı ve işsizlik maaşınızı etkiler.\n\nNasıl kontrol edersiniz?\n1. e-Devlet\'e girin\n2. \"SGK Tescil ve Hizmet Dökümü\"nü açın\n3. Gün sayısını ve kazancı bordronuzla karşılaştırın\n\nEksik varsa SGK\'ya başvurulabilir ya da hizmet tespiti davası açılabilir. Dava için süre, işten ayrıldığınız yılın sonundan itibaren 5 yıldır (5510 sayılı Kanun, madde 86). Önce uzmanımızla görüşün.',
        'Sigortasız çalıştırmak ya da maaşı düşük göstermek kanuna aykırıdır. Maaşın bir kısmı elden veriliyorsa primleriniz düşük yatar; bu da ileride emekli aylığınızı ve tazminatınızı azaltır.\n\nBanka dökümü, mesajlar, işyeri giriş kaydı ve iş arkadaşlarınızın tanıklığı çalıştığınızı göstermeye yarar; bunları saklayın.\n\nÜcretin gerçek tutardan bildirilmemesi, haklı sebeple ayrılma hakkı da verebilir. Yapılacakları birlikte konuşalım; bizi arayabilirsiniz.'],
      chips: ['Maaşım ödenmiyor', 'Kıdem tazminatı'] },

    { id: 'sendikalhak', davet: 1, lead: 1, sec: 'Sendika ve TİS', label: 'Sendikal haklar', ex: ['Sendikal haklarım neler?', 'Sendika hakkı nedir?', 'Sendikaya üye olmak yasal mı?'],
      k: ['sendikal hak', 'sendikal haklar', 'sendikal haklarim', 'sendikal haklarimiz', 'sendika hakki', 'sendika haklari', 'sendikali haklari', 'sendikalinin haklari', 'sendikali iscinin haklari', 'uyelik hakki', 'uye olmak yasal mi', 'sendika yasal mi', 'anayasal hak', 'sendika ozgurlugu', 'sendika kanunu', '6356'],
      v: ['Sendikal haklarınız Anayasa ve 6356 sayılı Kanun ile korunur:\n• Dilediğiniz sendikaya izin almadan üye olabilirsiniz (Anayasa, madde 51)\n• Toplu iş sözleşmesinden yararlanırsınız (Anayasa, madde 53)\n• Kanundaki şartlarla greve katılabilirsiniz (Anayasa, madde 54)\n• Sendika faaliyetlerine iş saatleri dışında serbestçe katılabilirsiniz\n• Üyeliğiniz nedeniyle size farklı davranılamaz (6356, madde 25)\n• Sendikanız sizin adınıza hukuki yollara başvurabilir (6356, madde 26)\n\nBu hakları kullanmaya e-Devlet\'ten üye olarak başlayabilirsiniz.',
        'Sendikaya üye olmak, seyahat etmek ya da oy kullanmak gibi anayasal bir haktır. Kimseden izin almanız gerekmez, kimse de sizi üye olmaya ya da olmamaya zorlayamaz (6356 sayılı Kanun, madde 17).\n\nBu hak size şunu sağlar: işverenle tek başınıza değil, arkadaşlarınızla ve sendikanızla birlikte konuşursunuz. Anlaşılan her şey de toplu iş sözleşmesiyle yazılı güvenceye girer.\n\nMerak ettiğiniz bir nokta varsa sorun, açıkça anlatayım.'],
      acts: function (D) { return joinActs(D).slice(0, 1).concat(contactActs(D).slice(1)); }, chips: ['Üye olursam ne kazanırım?', 'İşverenim öğrenir mi?', 'Sendikal güvence nedir?'] },

    { id: 'guven', davet: 1, sec: 'Üyelik', label: 'Çekinenler için', ex: ['Üye olmaya çekiniyorum', 'Üye olursam başıma bir şey gelir mi?', 'Size güvenebilir miyim?'],
      k: ['korkuyorum', 'korkuyoruz', 'korkuyorlar', 'cekiniyorum', 'cekiniyoruz', 'cekiniyorlar', 'tedirginim', 'emin degilim', 'kararsizim', 'uye olmaya cekiniyorum', 'uye olmaktan korkuyorum', 'basima is gelir mi', 'basima bir sey gelir mi', 'basim belaya', 'risk var mi', 'riskli mi', 'guvenilir misiniz', 'guvenebilir miyim', 'guvenli mi', 'zarari var mi', 'zarar gorur muyum', 'patronum kizar mi', 'arkadaslarim cekiniyor', 'arkadaslarim korkuyor'],
      v: ['Bunu düşünmeniz çok doğal. Kimse size yüzde yüz garanti veremez, ama bilmeniz gerekenler şunlar:\n• Başvurunuz işvereninize bildirilmez\n• Sendikaya üye olmak anayasal hakkınızdır\n• Kanun, üyeliğiniz nedeniyle size farklı davranılmasını yasaklar\n• Bir sorun yaşarsanız ücretsiz hukuki destek veririz\n• İstediğiniz zaman e-Devlet\'ten ayrılabilirsiniz\n\nKarar vermeden önce arkadaşlarımızla konuşabilirsiniz. Sormak sizi hiçbir şeye bağlamaz.',
        'Acele etmenize gerek yok; önce sorularınızın cevabını alın. 1946\'dan beri işçilerin yanında olan, Türk-İş üyesi bir sendikayız.\n\nÜyelik tamamen sizin kontrolünüzdedir: başvuruyu siz yaparsınız, işvereninize bildirim gitmez, isterseniz ayrılabilirsiniz. Bir sorun yaşarsanız da yalnız kalmazsınız; hukuki desteğimiz yanınızdadır.\n\nİsterseniz WhatsApp\'tan yazın, arkadaşlarımız aklınıza takılanları birebir cevaplasın.'],
      cta: 'üyelik', chips: ['İşverenim öğrenir mi?', 'Sendikal haklarım neler?', 'Nasıl üye olurum?'] },

    { id: 'uyeolunca', davet: 1, lead: 1, sec: 'Üyelik', label: 'Üye olduktan sonra', ex: ['Üye olduktan sonra ne olacak?', 'Üye olunca ne değişir?'],
      k: ['uye olduktan sonra', 'uye olunca ne', 'uye olunca ne olacak', 'uye olunca ne degisir', 'uye oldum ne olacak', 'uye oldum simdi', 'uyelikten sonra', 'uye olursam ne olur', 'sonrasinda ne olacak'],
      v: ['Aramıza katıldığınızda süreç şöyle ilerler:\n1. Başvurunuz sendikamıza ulaşır, en geç 30 gün içinde kesinleşir\n2. İşyerinizde sözleşmemiz varsa ondan yararlanmaya başlarsınız\n3. Sözleşme yoksa, arkadaşlarınız da üye oldukça toplu sözleşme için yetki aşamasına geçilir\n4. Bu sırada hukuki danışmanlık, eğitim ve dayanışma desteğimiz sizinledir\n\nİşinizde günlük olarak değişen bir şey olmaz; arkanızda bir sendika olur.',
        'Üye olduktan sonra çalışmaya aynen devam edersiniz. Farkı şudur: bir sorunuz ya da sorununuz olduğunda danışabileceğiniz bir sendikanız vardır.\n\nİşyerinizde toplu sözleşme varsa üyeliğiniz işverene bildirildikten sonra sözleşmedeki haklar size de uygulanır. Yoksa çoğunluğa birlikte ulaşmak için çalışırız.\n\nBize WhatsApp\'tan işyerinizin adını yazarsanız durumu size özel anlatalım.'],
      acts: function (D) { return joinActs(D).slice(0, 1).concat(contactActs(D).slice(1)); }, chips: ['TİS\'ten nasıl yararlanırım?', 'İşverenim öğrenir mi?'] },

    { id: 'nedenbiz', davet: 1, lead: 1, sec: 'Sendika ve TİS', label: 'Neden bizim sendikamız?', ex: ['Neden sizin sendikanız?', 'Diğer sendikalardan farkınız ne?', 'Neden size üye olayım?'],
      k: ['neden siz', 'neden sizin', 'neden bu sendika', 'neden sizi', 'niye siz', 'neden size', 'farkiniz ne', 'farkiniz', 'diger sendikalar', 'diger sendikalardan', 'baska sendikalardan fark', 'neden dok gemi', 'sendikaniz hakkinda', 'sendikanizi tanit', 'sendikanizi anlat', 'kendinizi tanitin', 'siz kimsiniz'],
      v: ['Bizi tanımanız için birkaç neden:\n• 1946\'da Haliç Tersanesi\'nde kurulduk; 80 yıllık deneyimimiz var\n• Tersane, liman, depo ve antrepo işçilerinin sendikasıyız; işinizi ve sorunlarınızı biliriz\n• Türk-İş ve IndustriALL Global Union üyesiyiz\n• Pek çok işyerinde imzalanmış toplu iş sözleşmemiz var\n• Üyelerimize ücretsiz hukuki danışmanlık ve dava desteği veriyoruz\n\nBizimle konuşun, kararınızı sonra verin.',
        'Biz bu işkolunun sendikasıyız: gemi yapımı, deniz taşımacılığı, ardiye ve antrepoculuk. Vardiyayı, ağır işi, limanı ve depoyu biliriz.\n\n1946\'dan beri işçilerin yanındayız. Sözleşmemiz olan işyerlerini Sözleşmeler sayfasında, yaptıklarımızı Haberler sayfasında açıkça görebilirsiniz. Arvato davasındaki gibi üyelerimizin hakkını mahkemede de savunuyoruz.\n\nTanışmak isterseniz bir mesaj yeter.'],
      acts: function (D) { return joinActs(D).slice(0, 1).concat(contactActs(D).slice(1)); }, chips: ['Hangi işyerlerindesiniz?', 'Arvato davası ne oldu?', 'Üye olursam ne kazanırım?'] },

    { id: 'hukukdestek', davet: 1, lead: 1, sec: 'Sendika ve TİS', label: 'Hukuki destek', ex: ['Hukuki destek veriyor musunuz?', 'Sendika avukatı ücretli mi?'],
      k: ['hukuki destek', 'hukuk destegi', 'hukuki yardim', 'hukuki danismanlik', 'avukat destegi', 'sendika avukati', 'avukat ucretli mi', 'ucretsiz avukat', 'dava destegi', 'davami acar misiniz', 'bana avukat', 'destek veriyor musunuz'],
      v: ['Evet. Üyelerimize ücretsiz hukuki danışmanlık ve dava desteği veriyoruz. Örneğin şu konularda bize danışabilirsiniz:\n• İşten çıkarma ve işe iade\n• Kıdem, ihbar, mesai ve ücret alacakları\n• İş kazası\n• Sendika üyeliği nedeniyle yaşanan sorunlar\n• Önünüze konan bir belgeyi imzalayıp imzalamamak\n\nBir sorun çıkmasını beklemenize gerek yok; aklınıza takılanı önceden de sorabilirsiniz.',
        'Üyelerimiz hukuki süreçte yalnız kalmaz: ücretsiz hukuki danışmanlık ve dava desteği sağlıyoruz. Kanun da sendikaya, üyesi adına dava açma ve onu temsil etme yetkisi verir (6356 sayılı Kanun, madde 26).\n\nArvato davası bunun bir örneği. Durumunuzu WhatsApp\'tan kısaca yazın, uzmanımız sizi dinlesin.'],
      cta: 'hukuki destek', chips: ['Arvato davası ne oldu?', 'Nasıl üye olurum?'] },

    { id: 'temsilci', sec: 'Sendika ve TİS', label: 'İşyeri temsilcisi', ex: ['İşyeri temsilcisi ne yapar?', 'Nasıl temsilci olurum?'],
      k: ['isyeri temsilcisi', 'isyeri temsilciligi', 'sendika temsilcisi', 'temsilci ne yapar', 'temsilci nasil', 'temsilci olmak', 'temsilci olurum', 'temsilcimiz kim', 'bas temsilci'],
      v: ['İşyeri temsilcisi, işyerindeki üyelerle sendika arasındaki köprüdür. Kendisi de sizin gibi orada çalışan bir işçidir. Görevleri:\n• İşçilerin istek ve şikayetlerini dinleyip çözüme taşımak\n• Toplu iş sözleşmesinin uygulanmasını takip etmek\n• İşveren ile işçiler arasındaki iletişime yardımcı olmak\n\nTemsilciler kanunla ayrıca korunur; haklı bir sebep olmadan işten çıkarılamazlar (6356 sayılı Kanun, madde 24 ve 27).',
        'Sözleşmemiz olan işyerlerinde sorununuzu ilk iletebileceğiniz kişi işyeri temsilcinizdir. Temsilciler, yetkili sendika tarafından işyerinde çalışan üyeler arasından belirlenir ve kanunla korunur (6356 sayılı Kanun, madde 24 ve 27).\n\nToplu sözleşme taslaklarını da temsilcilerimizle birlikte hazırlıyoruz. Temsilcinizin kim olduğunu öğrenmek ya da görev almak isterseniz bizi arayın.'],
      acts: function (D) { return contactActs(D); }, chips: ['TİS nedir?', 'Sendikal haklarım neler?'] },

    { id: 'yetki', davet: 1, sec: 'Sendika ve TİS', label: 'Yetki ve çoğunluk', ex: ['Kaç kişi üye olması lazım?', 'Yetki süreci nasıl işler?', 'Çoğunluk nedir?'],
      k: ['kac kisi lazim', 'kac kisi uye', 'kac uye lazim', 'kac kisi gerekiyor', 'cogunluk', 'cogunluk lazim', 'yetki', 'yetki sureci', 'yetki tespiti', 'yetki almak', 'yuzde kac', 'yarisi uye', 'yuzde elli', 'baraj'],
      v: ['Toplu iş sözleşmesi yapabilmek için işyerinde çoğunluk gerekir:\n• Tek işyerinde: çalışanların yarıdan fazlası\n• Birden çok işyeri olan işletmede: çalışanların en az yüzde 40\'ı\n\nSayı tamamlanınca Çalışma Bakanlığı\'na yetki için başvurulur, ardından görüşmeler başlar (6356 sayılı Kanun, madde 41 ve 42).\n\nHer üyelik bu hedefe bir adım yaklaştırır; yani sizin üyeliğiniz arkadaşlarınız için de değerlidir.',
        'Örneğin 100 kişinin çalıştığı tek bir işyerinde 51 üye çoğunluğu sağlar. Şirketin birden fazla işyeri varsa bütün işletmede yüzde 40 yeterlidir (6356 sayılı Kanun, madde 41).\n\nBaşlangıçta kaç kişi olduğunuzun önemi yok; pek çok örgütlenme birkaç kişiyle başlar. İşyerinizde kaç kişi çalıştığını yazın, arkadaşlarımız sizinle bir yol haritası çıkarsın.'],
      acts: function (D) { return joinActs(D).slice(0, 1).concat(contactActs(D).slice(1)); }, chips: ['İşyerimde sendika yok', 'İşverenim öğrenir mi?'] },

    { id: 'onyargi', sec: 'Sendika ve TİS', label: 'Sendika hakkında merak edilenler', ex: ['Sendika gelirse işyeri kapanır mı?', 'Sendika gerçekten işe yarıyor mu?'],
      k: ['isyeri kapanir', 'isyerini kapatir', 'fabrika kapanir', 'isyeri kapanir mi', 'sendika gelirse', 'gercekten ise yariyor', 'ise yariyor mu', 'sendika bir sey yapmaz', 'sendikalar bir sey yapmiyor', 'sendika satar', 'sendikalar satar', 'bos is', 'fayda etmez'],
      v: ['Bu soruyu sormanız çok yerinde. Sendikanın amacı işyerini zora sokmak değil, işçinin hakkını işveren ile masada konuşarak almaktır. Toplu sözleşme iki tarafın da imzaladığı bir anlaşmadır.\n\nTersane, liman, lojistik ve depo alanında pek çok işyeri bizimle toplu iş sözleşmesi imzalamış durumda. Listeyi Sözleşmeler sayfasında kendiniz görebilirsiniz.\n\nİsterseniz kendi işyerinizi bizimle konuşun; sorularınızı açıkça cevaplayalım.',
        'En iyi cevap yapılan işlerdir: imzaladığımız sözleşmeleri, temsilci toplantılarını ve etkinliklerimizi Haberler ve Sözleşmeler sayfalarında görebilirsiniz.\n\nBir sendikayı güçlü yapan üyeleridir. Sözleşme taslaklarını işyeri temsilcilerimizle birlikte hazırlıyoruz; üyelerin sözü bu yolla masaya gelir.\n\nMerak ettiklerinizi doğrudan arkadaşlarımıza da sorabilirsiniz.'],
      acts: function (D) { return [{ t: 'Sözleşmelerimiz', go: 'sozlesmeler', kind: 'ocean' }].concat(contactActs(D).slice(1)); }, chips: ['Hangi işyerlerindesiniz?', 'Üye olursam ne kazanırım?'] },

    { id: 'isyerikontrol', sec: 'İşyerlerimiz', label: 'İşyerimi kontrol et', ex: ['İşyerimi kontrol et', 'Benim işyerimde sendika var mı?', 'Çalıştığım yerde sözleşme var mı?'],
      k: ['isyerimi kontrol', 'isyerimi kontrol et', 'benim isyerimde sendika var mi', 'benim isyerimde var mi', 'isyerimde sendika var mi', 'isyerimde sozlesme var mi', 'calistigim yerde sozlesme', 'calistigim yerde sendika', 'calistigim yerde var mi', 'isyerim listede mi', 'isyerim var mi'],
      v: ['Hemen bakayım. İşyerinizin adını yazmanız yeterli.\n\nKendi adınızı yazmanıza gerek yok. Yazdıklarınız kaydedilmez, hiçbir yere gönderilmez.',
        'Çalıştığınız yerin adını yazın, sözleşmemiz olan işyerleri arasında olup olmadığına bakayım.\n\nAdınızı ya da başka bir kişisel bilgiyi yazmanıza gerek yok; bu sohbet kaydedilmez.'],
      chips: ['Hangi işyerlerindesiniz?', 'İşyerimde sendika yok'] },

    { id: 'dert', sec: 'Çalışma hayatı', label: 'İşyerimde bir sorunum var', ex: ['İşyerimde bir sorunum var', 'Bir derdim var', 'Şikayetim var'],
      k: ['derdim var', 'bir derdim', 'derdimi', 'dert$', 'sorunum var', 'bir sorunum var', 'isyerimde bir sorunum', 'isyerimde sorun', 'isyerinde sorun', 'iste sorun', 'sorun yasiyorum', 'sorunlarim var', 'sikayetim var', 'sikayetciyim', 'mutsuzum', 'memnun degilim', 'isimden memnun degilim', 'sikintilar var', 'haksizlik', 'haksizliga ugradim', 'hakkimi yiyorlar', 'hakkimi vermiyorlar'],
      v: ['Sizi dinliyorum. İşyerinizde sizi en çok ne zorluyor?\n\nAşağıdan birine dokunabilir ya da kendi cümlelerinizle yazabilirsiniz. Bir kişiyle konuşmak isterseniz WhatsApp\'tan doğrudan arkadaşlarımıza ulaşın.',
        'İyi ki yazdınız. En çok hangi konu canınızı sıkıyor?\n\nBirini seçin, haklarınızı ve sendikanın bu konuda ne yapabileceğini anlatayım. İsterseniz beklemeden WhatsApp\'tan arkadaşlarımıza da yazabilirsiniz.'],
      acts: function (D) { return contactActs(D); }, chips: ['Ücretim düşük', 'Mesaim ödenmiyor', 'Baskı görüyorum', 'İş güvenliği önlemi alınmıyor', 'Yemek ve servis kötü', 'İşten çıkarılmaktan korkuyorum'] },

    { id: 'zam', davet: 1, sec: 'Çalışma hayatı', label: 'Düşük ücret ve zam', ex: ['Ücretim düşük', 'Zam alamıyoruz', 'Geçinemiyorum'],
      k: ['ucretim dusuk', 'ucretler dusuk', 'ucretimiz dusuk', 'maasim dusuk', 'maaslar dusuk', 'maasimiz dusuk', 'maasim az', 'maasimiz az', 'maaslar az', 'az maas', 'dusuk maas', 'dusuk ucret', 'zam alamiyoruz', 'zam alamiyorum', 'zam almak', 'zam istiyorum', 'zam istiyoruz', 'zam yapmiyorlar', 'zam yapmadilar', 'zam vermiyorlar', 'zam yok', 'zam gelmedi', 'gecinemiyorum', 'gecinemiyoruz', 'para yetmiyor', 'maas yetmiyor', 'ay sonunu getiremiyorum'],
      v: ['Emeğinizin karşılığını istemeniz çok doğal. Zam isteğini tek başınıza dile getirmek zordur; cevap da çoğu zaman işverenin kararına kalır.\n\nToplu iş sözleşmesiyle bu değişir:\n• Zam oranı ve zamanı yazılı olur\n• Yol, yemek, ikramiye gibi haklar pazarlığa girer\n• İşveren sözleşmeyi tek başına değiştiremez\n\nBuna giden ilk adım, sizin ve arkadaşlarınızın üye olmasıdır.',
        'Bunu yaşayan tek kişi siz değilsiniz; aynı işyerinde çalışan arkadaşlarınız da büyük ihtimalle aynı şeyi düşünüyor.\n\nSendika bu isteği bir araya getirir ve işverenle masaya oturur. Sonuç size sözle değil, imzalı bir sözleşmeyle döner. Ne kadar zam alınacağını önceden söyleyemem, ama birlikte istemek tek başına istemekten güçlüdür.'],
      acts: function (D) { return joinActs(D).slice(0, 1).concat(contactActs(D).slice(1)); }, chips: ['TİS nedir?', 'Kaç kişi üye olması lazım?', 'İşverenim öğrenir mi?'] },

    { id: 'sosyal', davet: 1, sec: 'Çalışma hayatı', label: 'Yemek, servis, ikramiye', ex: ['Yemek ve servis kötü', 'İkramiye almıyoruz', 'Yol parası verilmiyor'],
      k: ['yemek ve servis', 'yemek kotu', 'yemekler kotu', 'yemekler cok kotu', 'yemek vermiyorlar', 'yemek parasi', 'yemek ucreti', 'servis yok', 'servis kotu', 'servis vermiyorlar', 'servis sorunu', 'ikramiye yok', 'ikramiye almiyoruz', 'ikramiye vermiyorlar', 'ikramiye alamiyoruz', 'yol parasi', 'yol ucreti', 'bayram parasi', 'bayram harcligi', 'erzak', 'yakacak', 'sosyal hak', 'sosyal haklar'],
      v: ['Yemek, servis, yol, ikramiye ve bayram ödemesi gibi haklar çoğunlukla kanunda yazmaz; işyerindeki anlaşmaya bağlıdır. Bu yüzden toplu iş sözleşmesi burada çok önemlidir.\n\nSözleşmeye yazılan bir sosyal hak artık işverenin iyi niyetine değil, imzaya bağlıdır. İşyerinizde sözleşme varsa haklarınızı öğrenelim; yoksa nasıl başlatılacağını konuşalım.',
        'Bunlar küçük şeyler değildir; her gün yaşadığınız konulardır. Toplu sözleşme görüşmelerinde ücretin yanında yemek, servis, yol ve ikramiye de masaya gelir.\n\nHangi konunun öncelikli olduğunu işçiler belirler. Üye olduğunuzda sizin sözünüz de bu listeye girer.'],
      acts: function (D) { return joinActs(D).slice(0, 1).concat(contactActs(D).slice(1)); }, chips: ['İşyerimi kontrol et', 'TİS nedir?'] },

    { id: 'isguvencesi', davet: 1, sec: 'Üyelik', label: 'İşimi kaybetme endişesi', ex: ['İşten çıkarılmaktan korkuyorum', 'Üye olursam işten çıkarırlar diye çekiniyorum', 'İşimi kaybetmek istemiyorum'],
      k: ['cikarilmaktan korkuyorum', 'isten cikarilmaktan korkuyorum', 'isten cikarilmaktan', 'cikarilma korkusu', 'atilmaktan korkuyorum', 'isten atilmaktan', 'isimi kaybetmek', 'isimi kaybederim', 'isimi kaybetme', 'isimden olurum', 'isimden olmak', 'issiz kalirim', 'issiz kalmaktan', 'cikarirlar diye', 'atarlar diye', 'isten cikarirlar diye', 'isten atarlar diye'],
      v: ['Bunu düşünmeniz çok doğal; işçilerin üyelikte en sık söylediği çekince budur. Açık konuşayım: kimse size yüzde yüz garanti veremez. Ama elinizde güçlü dayanaklar var:\n• Başvurunuz işvereninize bildirilmez\n• Üyelik nedeniyle işten çıkarmak kanunla yasaktır\n• Çıkarılırsanız sebebi ispatlamak işverene düşer; en az 1 yıllık ücret tutarında sendikal tazminat istenebilir (6356 sayılı Kanun, madde 25)\n• Üyelerimize ücretsiz hukuki destek veririz\n\nSendikasız işçinin böyle bir desteği yoktur. Karar sizin; önce konuşmak isterseniz arkadaşlarımız burada.',
        'Sizi anlıyorum; evinize ekmek götürdüğünüz iş bu. O yüzden acele ettirmem.\n\nŞunu bilin: kanun sendika üyesini korur ve üyelerimizi mahkemede de yalnız bırakmıyoruz. Arvato davasında, sendikalı oldukları için çıkarılan işçiler için mahkeme sendikal tazminata hükmetti.\n\nHiç sorun çıkmaz diye söz veremem. Ama bir sorun çıkarsa tek başınıza olmazsınız. İsterseniz üye olmadan önce WhatsApp\'tan sorularınızı sorun.'],
      cta: 'üyelik', chips: ['İşverenim öğrenir mi?', 'Arvato davası ne oldu?', 'Hukuki destek veriyor musunuz?'] },

    { id: 'baskivar', legal: 1, wa: 'üyeliğim nedeniyle gördüğüm baskı', sec: 'Üyelik', label: 'Üyelik nedeniyle baskı', ex: ['Üyelikten çık diyorlar', 'e-Devlet şifremi istiyorlar', 'Sendikalı mısın diye soruyorlar'],
      k: ['sifremi istiyorlar', 'sifremi istiyor', 'e devlet sifremi istiyorlar', 'edevlet sifremi istiyorlar', 'e devletimi acmami', 'edevletimi acmami', 'e devletimi goster', 'uyelikten cik diyorlar', 'uyelikten cik diyor', 'uyelikten cikmami istiyorlar', 'sendikadan cik diyorlar', 'sendikadan cikmami istiyorlar', 'sendikadan istifa et diyorlar', 'sendikali misin diye', 'sendikaya uye misin diye', 'uye misin diye soruyorlar', 'uye oldugumu ogrendi', 'sendikaya uye oldugumu ogrendi', 'uye oldugum icin baski'],
      v: ['Önce şunu bilin: yalnız değilsiniz ve bu konuda haklısınız.\n• e-Devlet şifreniz size özeldir; işveren dahil kimseye vermek zorunda değilsiniz\n• Sendika üyesi olup olmadığınızı söylemek zorunda değilsiniz\n• Üyelikten ayrılmanız için size baskı yapılamaz (6356 sayılı Kanun, madde 17 ve 25)\n• Bunun için tehdit kullanmak suçtur (Türk Ceza Kanunu, madde 118)\n\nTartışmaya girmeyin. Kimin, ne zaman, ne söylediğini not edin ve bize yazın.',
        'Böyle bir durumda sakin kalın; cevap vermek zorunda değilsiniz. \"Bu benim özel bilgim\" demeniz yeterlidir.\n\nÜyelik anayasal hakkınızdır. Kimse sizi üyelikten çıkmaya zorlayamaz, şifrenizi isteyemez. Olanları tarihleriyle not edin, mesaj varsa silmeyin.\n\nWhatsApp\'tan yazın, arkadaşlarımız ne yapılacağını sizinle birlikte belirlesin.'],
      chips: ['Sendikal güvence nedir?', 'Hukuki destek veriyor musunuz?'] },

    { id: 'sonra', sec: 'Üyelik', label: 'Sonra karar vermek', ex: ['Biraz düşüneyim', 'Sonra bakarım', 'Şu an vaktim yok'],
      k: ['dusuneyim', 'dusunecegim', 'dusunmem lazim', 'dusunuyorum', 'sonra bakarim', 'sonra bakacagim', 'sonra olurum', 'sonra uye olurum', 'simdi degil', 'simdilik kalsin', 'vaktim yok', 'zamanim yok', 'karar veremedim', 'karar vermedim', 'esime danisayim', 'aileme danisayim'],
      v: ['Elbette, karar sizin; acele etmenize gerek yok.\n\nHazır olduğunuzda başvuru yaklaşık 1 dakika sürer, ücretsizdir ve telefonunuzdan yapılır. O zamana kadar aklınıza takılan bir şey varsa sorabilirsiniz.',
        'Tabii, düşünün. Karar vermenizi kolaylaştıracak bir bilgi varsa hemen vereyim: işvereninize bildirim gitmez, başvuru ücretsizdir ve istediğiniz zaman ayrılabilirsiniz.\n\nİsterseniz önce arkadaşlarımızla konuşun; bu sizi hiçbir şeye bağlamaz.'],
      acts: function (D) { return contactActs(D).slice(1); }, chips: ['Üye olursam ne kazanırım?', 'İşverenim öğrenir mi?', 'Aidat var mı?'] },

    { id: 'gerekyok', davet: 1, sec: 'Üyelik', label: 'İşinden memnun olanlar', ex: ['Patronum iyi, sendikaya gerek var mı?', 'İşimden memnunum'],
      k: ['patronum iyi', 'patron iyi', 'isverenim iyi', 'isimden memnunum', 'halimden memnunum', 'sendikaya gerek var mi', 'sendikaya ne gerek var', 'sendikaya ihtiyacim yok', 'bir sorunum yok', 'sikayetim yok'],
      v: ['Bunu duymak güzel, umarım hep böyle gider.\n\nSendika yalnızca sorun olduğunda gerekmez. İyi giden şeyler yazılı bir sözleşmeye girdiğinde yönetici ya da şirket değişse de korunur. Bugün konuşularak verilen bir hak, toplu sözleşmeyle güvenceye kavuşur.',
        'Ne güzel. İyi bir işyerinde sendika kavga demek değildir; iki tarafın da imzaladığı açık kurallar demektir.\n\nÜyelik ayrıca size ücretsiz hukuki danışmanlık, eğitim ve dayanışma sağlar. İhtiyaç duymadan önce üye olmak, ihtiyaç anında yalnız kalmamaktır.'],
      chips: ['Üye olursam ne kazanırım?', 'TİS nedir?'] },

    { id: 'yeniisci', davet: 1, sec: 'Üyelik', label: 'Yeni işe başlayanlar', ex: ['Yeni işe başladım, üye olabilir miyim?', 'Deneme süresindeyim, üye olabilir miyim?'],
      k: ['yeni ise basladim', 'yeni basladim', 'ise yeni basladim', 'yeni ise girdim', 'ise yeni girdim', 'yeni girdim', 'deneme suresindeyim uye', 'deneme suresinde uye', 'kac ay calismam lazim', 'uye olmak icin kac ay', 'ilk gunden uye'],
      v: ['Yeni işiniz hayırlı olsun. Evet, üye olabilirsiniz; bunun için belli bir süre çalışmış olmanız gerekmez. Sigortanız başladıktan sonra e-Devlet\'ten başvurabilirsiniz.\n\nDeneme süresinde de başvurunuz işvereninize bildirilmez. İşyerinizde sözleşmemiz varsa erken üye olmanız sizin yararınızadır.',
        'Hayırlı olsun. Üyelik için kıdem şartı yoktur; işe yeni başlayan bir işçi de üye olabilir.\n\nAdım adım gidelim: işyerinizin adını yazarsanız sözleşmemiz olup olmadığına bakayım, sonra e-Devlet\'ten başvurunuzu yaparsınız.'],
      acts: joinActs, chips: ['İşyerimi kontrol et', 'Deneme süresi ne kadar?'] },

    { id: 'calismasekli', davet: 1, sec: 'Üyelik', label: 'Part-time, sözleşmeli, emekli', ex: ['Part-time çalışıyorum, üye olabilir miyim?', 'Emekliyim ama çalışıyorum', 'Ofiste çalışıyorum, üye olabilir miyim?'],
      k: ['part time', 'parttime', 'yari zamanli', 'sozlesmeli calisiyorum', 'sozlesmeliyim', 'belirli sureli', 'gecici isci', 'mevsimlik', 'emekliyim', 'emekli calisan', 'emekli olup', 'stajyer', 'stajyerim', 'cirak', 'ofiste calisiyorum', 'ofis calisani', 'beyaz yaka', 'beyaz yakali', 'muhendisim', 'idari personel', 'buro personeli', 'yoneticiyim', 'sefim uye', 'formenim', 'ustabasiyim'],
      v: ['İş sözleşmesiyle çalışan işçiler, çalışma şekli ne olursa olsun üye olabilir:\n• Tam zamanlı ya da part-time\n• Belirli ya da belirsiz süreli sözleşmeli\n• Üretimde, depoda ya da ofiste çalışan\n• Emekli olup çalışmaya devam eden\n\nÖnemli olan işyerinizin bizim işkolumuzda olmasıdır. İşletmenin bütününü yöneten işveren vekilleri üye olamaz. Stajyer ve çırakların durumu farklıdır; bize sorun.',
        'Evet, part-time, sözleşmeli ya da ofiste çalışıyor olmanız üyeliğe engel değildir. Emekli olup sigortalı çalışmaya devam ediyorsanız siz de üye olabilirsiniz.\n\nBakmanız gereken tek şey işkolunuzdur; e-Devlet üyelik sayfası bunu size gösterir. Stajyer ya da çıraksanız durumunuzu arkadaşlarımıza sorun.'],
      acts: joinActs, chips: ['İşyerimi kontrol et', 'Aidat var mı?'] },

    { id: 'takildim', sec: 'Üyelik', label: 'Başvuruda takılanlar', ex: ['Başvuruda takıldım', 'Üye olamadım', 'Sendikanızı bulamadım'],
      k: ['takildim', 'basvuruda takildim', 'uye olamadim', 'uye olamiyorum', 'basvuramadim', 'basvuramiyorum', 'yapamadim', 'yapamiyorum', 'beceremedim', 'hata veriyor', 'hata aliyorum', 'sendikanizi bulamadim', 'sendikanizi bulamiyorum', 'sendikayi bulamadim', 'sendika cikmiyor', 'sendikaniz cikmiyor', 'sayfa acilmiyor', 'onaylanmiyor'],
      v: ['Sorun değil, birlikte çözelim. Hangi adımda takıldınız? Aşağıdan seçebilirsiniz.\n\nEkran görüntüsünü WhatsApp\'tan gönderirseniz arkadaşlarımız size adım adım yol gösterir. Görüntüde kimlik numaranız ya da şifreniz görünüyorsa üzerini kapatın.',
        'Bu sık yaşanır, hallederiz. En çok takılınan yerler: e-Devlet şifresi, işkolunun farklı görünmesi ve listede sendikayı bulmak.\n\nAşağıdan size uyanı seçin ya da bizi arayın, telefonda birlikte yapalım.'],
      acts: function (D) { return contactActs(D).concat([{ t: 'Videolu anlatım', href: D.video, kind: 'ocean', ext: true }]); }, chips: ['e-Devlet şifrem yok', 'İşkolum farklı çıkıyor', 'Üyelik adımlarını yaz'] },

    { id: 'uyeoldum', sec: 'Üyelik', label: 'Üye oldum', ex: ['Üye oldum', 'Başvurumu yaptım'],
      k: ['uye oldum', 'ben de uye oldum', 'zaten uyeyim', 'uyeyim ben', 'ben uyeyim', 'basvurumu yaptim', 'basvuruyu yaptim', 'uyeligimi yaptim', 'uyelik tamam', 'uyeligim tamam', 'uyelik islemini yaptim'],
      v: ['Aramıza hoş geldiniz. Güzel bir adım attınız; bundan sonra bir sorunuz olduğunda arkanızda sendikanız var.\n\nBaşvurunuzu e-Devlet\'ten takip edebilirsiniz. Birlikte ne kadar çok olursak sözümüz o kadar güçlü olur; isterseniz üyelik bağlantısını güvendiğiniz bir iş arkadaşınıza gönderin.',
        'Hoş geldiniz, sizinle daha güçlüyüz. Sendika 30 gün içinde reddetmezse üyeliğiniz kabul edilmiş sayılır; ayrıca bir işlem yapmanız gerekmez.\n\nİşyerinizde konuşmak isteyen arkadaşlarınız varsa üyelik bağlantısını onlarla paylaşabilirsiniz.'],
      acts: function (D) { return [paylasAct()].concat(contactActs(D).slice(1)); }, chips: ['Üye olduktan sonra ne olacak?', 'İşyeri temsilcisi ne yapar?'] },

    { id: 'arkadas', sec: 'Üyelik', label: 'Arkadaşlarıma nasıl anlatırım?', ex: ['Arkadaşlarıma nasıl anlatırım?', 'İşyerinde tek başımayım', 'Arkadaşlarım üye değil'],
      k: ['arkadasima nasil anlat', 'arkadaslarima nasil anlat', 'arkadaslarima anlat', 'arkadaslarimi ikna', 'arkadaslarimi nasil', 'arkadasimi uye', 'arkadaslarimi uye', 'arkadaslarim uye degil', 'arkadaslarim da uye olmak', 'kimse uye degil', 'tek basimayim', 'tek basima', 'yalnizim', 'yalniz kaldim', 'linki gonder', 'baglantiyi gonder', 'arkadasima gonder'],
      v: ['Tek başınıza değilsiniz; pek çok işyerinde bu iş bir kişinin konuşmaya başlamasıyla başlar. Şunlar yardımcı olur:\n• Güvendiğiniz bir iki arkadaşınızla, iş dışında konuşun\n• Önce dinleyin: onu en çok ne zorluyor?\n• Birlikte ne değişebileceğini anlatın\n• Üyeliğin işverene bildirilmediğini söyleyin\n• Kimseye baskı yapmayın, karar herkesin kendisinindir\n\nİsterseniz bağlantıyı gönderin ya da bizi arayın, arkadaşlarımız sizinle birlikte anlatsın.',
        'En iyi yol uzun uzun anlatmak değil, sormaktır: \"Sence burada en çok ne değişmeli?\" Çoğu arkadaşınızın aynı şeyleri söylediğini göreceksiniz.\n\nSonra birlikte bir adım atın. Aşağıdan üyelik bağlantısını paylaşabilir ya da işyerinizi bize yazabilirsiniz; nasıl ilerleyeceğinizi birlikte planlayalım.'],
      acts: function (D) { return [paylasAct()].concat(contactActs(D).slice(1)); }, chips: ['İşyerimde sendika yok', 'Kaç kişi üye olması lazım?'] },

    { id: 'kutlama', small: 1, sec: 'Sohbet', label: 'Kutlama ve iyi dilek', ex: ['İyi bayramlar', 'Mutlu yıllar', 'Hayırlı cumalar'],
      k: ['iyi bayramlar', 'bayraminiz kutlu', 'bayramin kutlu', 'bayraminiz mubarek', 'mutlu yillar', 'iyi yillar', 'yeni yiliniz kutlu', 'yeni yilin kutlu', 'hayirli cumalar', 'hayirli kandiller', 'kandiliniz mubarek', 'hayirli ramazanlar', 'hayirli iftarlar', 'iyi seneler', 'iyi hafta sonlari', 'iyi haftalar', 'iyi tatiller', '1 mayis kutlu'],
      v: ['Çok teşekkür ederim, size ve sevdiklerinize de güzel günler dilerim.', 'Teşekkürler, sizin için de hayırlı olsun. Ailenizle birlikte sağlıklı günler dilerim.', 'Sağ olun, aynı dileklerle. Gönlünüzce geçsin.'] },

    { id: 'ozur', small: 1, sec: 'Sohbet', label: 'Özür', ex: ['Kusura bakma', 'Özür dilerim', 'Yanlış yazdım'],
      k: ['kusura bakma', 'kusura bakmayin', 'ozur dilerim', 'pardon', 'yanlis yazdim', 'yanlislikla'],
      v: ['Hiç önemli değil, buyurun.', 'Rica ederim, olur böyle şeyler. Devam edelim.', 'Sorun yok. Nasıl isterseniz öyle yazın, anlamaya çalışırım.'] },

    { id: 'memnun', small: 1, sec: 'Sohbet', label: 'Tanışma', ex: ['Memnun oldum', 'Tanıştığımıza memnun oldum'],
      k: ['memnun oldum', 'tanistigimiza memnun', 'tanisalim', 'memnun olduk'],
      v: ['Ben de memnun oldum. Buyurun, sizi dinliyorum.', 'Ne güzel, ben de memnun oldum.'] },

    { id: 'laf', small: 1, sec: 'Sohbet', label: 'Havadan sudan', ex: ['Canım sıkılıyor', 'Biraz sohbet edelim', 'Bir fıkra anlat'],
      k: ['canim sikiliyor', 'canim sikildi', 'sohbet edelim', 'biraz konusalim', 'konusalim mi', 'laflayalim', 'fikra anlat', 'saka yap', 'bana bir sey anlat', 'sikildim'],
      v: ['Fıkra konusunda pek iddialı değilim ama iki çift laf ederiz. Sizin işler nasıl gidiyor?', 'Olur, konuşalım. Hangi işte çalışıyorsunuz; tersane mi, liman mı, depo mu?', 'Buradayım. Bugün işte gününüz nasıl geçti?'] },

    { id: 'yorgun', small: 1, sec: 'Sohbet', label: 'Yorgunluk', ex: ['Çok yorgunum', 'Bugün çok yorulduk'],
      k: ['yorgunum', 'cok yorgunum', 'yoruldum', 'yorulduk', 'cok yorulduk', 'uykusuzum', 'vardiyadan ciktim'],
      v: ['Emeğinize sağlık. Umarım biraz dinlenme fırsatı bulursunuz.', 'Kolay değil, elinize emeğinize sağlık. Dinlenmek en doğal hakkınız.', 'Ağır iş, biliyoruz. Kendinize dikkat edin.'],
      chips: ['Mola hakkım kaç dakika?', 'Hafta tatili'] },

    { id: 'isim', sec: 'Sohbet', label: 'Çalıştığı yeri söyleyen', ex: ['Tersanede çalışıyorum', 'Depoda çalışıyorum', 'Limanda çalışıyorum'],
      k: ['tersanede calisiyorum', 'tersane iscisiyim', 'depoda calisiyorum', 'depo iscisiyim', 'antrepoda calisiyorum', 'limanda calisiyorum', 'liman iscisiyim', 'lojistikte calisiyorum', 'kaynakciyim', 'forklift', 'forkliftciyim', 'vinc operatoru', 'operatorum', 'tasaron iscisiyim', 'denizciyim'],
      v: ['Emeğinize sağlık; o zaman tam yerindesiniz. Biz tersane, liman, depo ve antrepo işçilerinin sendikasıyız.\n\nİşyerinizin adını yazarsanız sözleşmemiz olup olmadığına bakayım. Sizi zorlayan bir konu varsa onu da konuşabiliriz.',
        'Ne iyi, sizin gibi çalışanların sendikasıyız. Kolay gelsin.\n\nÜye olabilirsiniz; başvuru e-Devlet\'ten ve ücretsiz. İsterseniz önce işyerinize bakalım, adını yazmanız yeterli.'],
      chips: ['İşyerimi kontrol et', 'Nasıl üye olurum?', 'İşyerimde bir sorunum var'] },

    { id: 'asgari', sec: 'Bilmediği konular', label: 'Asgari ücret, zam tutarları', ex: ['Asgari ücret ne kadar?', 'Bu yıl zam oranı ne?', 'İkramiye ne kadar?'],
      k: ['asgari ucret', 'asgari', 'zam orani', 'zam ne kadar', 'ne kadar zam', 'zam alacak miyiz', 'zam$', 'maas ne kadar', 'kac para maas', 'ucretler ne kadar', 'bayram parasi', 'ikramiye ne kadar', 'yakacak'],
      v: ['Güncel tutarları bilmiyorum; asgari ücret ve zam oranları dönem dönem değişiyor. Yanlış rakam vermek istemem.\n• Asgari ücret için: Çalışma ve Sosyal Güvenlik Bakanlığı\'nın sitesine bakabilirsiniz\n• İşyerinizdeki zam ve ikramiye için: sözleşmeniz varsa arkadaşlarımız size söyler\n\nBizi arayın ya da WhatsApp\'tan yazın.',
        'Bunu bilmiyorum. Ücret ve zamlar her toplu sözleşmede farklıdır, asgari ücret de dönem dönem yeniden belirlenir.\n\nİmzaladığımız sözleşmelerle ilgili gelişmeleri Haberler sayfasında bulabilirsiniz. Kendi işyeriniz için en doğru bilgiyi arkadaşlarımız verir.'],
      acts: function (D) { return contactActs(D); } },

    { id: 'isilani', sec: 'Bilmediği konular', label: 'İş ilanı', ex: ['İş ilanınız var mı?', 'Bana iş bulabilir misiniz?'],
      k: ['is ilani', 'is ilan', 'is ariyorum', 'is bul', 'eleman ariyor', 'personel alimi', 'cv$', 'ozgecmis', 'ise alim', 'is var mi', 'calismak istiyorum', 'is basvurusu'],
      v: ['İş ilanları hakkında bilgim yok; sitemizde böyle bir bölüm bulunmuyor. İş ararken İŞKUR\'un sitesine ve mobil uygulamasına bakabilirsiniz.\n\nYeni bir işyerine başlarsanız sözleşmemiz olup olmadığını bana sorabilirsiniz; işyerinin adını yazmanız yeterli.',
        'Bunu bilmiyorum; sitemizde iş ilanı bilgisi yer almıyor. Arkadaşlarımıza telefonla ya da WhatsApp\'tan sorabilirsiniz.\n\nBir teklif aldıysanız ve sözleşmeyi imzalamadan önce neye bakmanız gerektiğini merak ediyorsanız, "Haklarım neler?" yazabilirsiniz.'],
      acts: function (D) { return contactActs(D); } },

    { id: 'grev', sec: 'Sendika ve TİS', label: 'Grev', ex: ['Grev nedir?', 'Grev olacak mı?'],
      k: ['grev', 'grev olacak', 'grev karari', 'eylem', 'eylem yapacak', 'is birakma', 'direnis'],
      v: ['Grev, toplu iş sözleşmesi görüşmelerinde anlaşma olmazsa işçilerin topluca işi bırakmasıdır. Kanuni bir haktır, ama belli aşamalardan sonra yapılabilir:\n1. Sendika ve işveren görüşür\n2. Anlaşma olmazsa arabulucu devreye girer\n3. Yine olmazsa sendika grev kararı alabilir\n4. Karar işverene önceden bildirilir\n\nKanuna uygun bir greve katıldığı için işçi işten çıkarılamaz (6356 sayılı Kanun, madde 58 ve devamı). Belirli bir işyerindeki süreci bilmiyorum; güncel bilgi için bizi arayın.',
        'Grev, işçilerin yasal süreçleri tamamladıktan sonra başvurabildiği son yoldur. Amaç işi bırakmak değil, adil bir sözleşmeye ulaşmaktır; çoğu görüşme greve gerek kalmadan anlaşmayla biter.\n\nGrev kararını sendika alır; işçilerin kendi başına iş bırakması farklı sonuçlar doğurabilir. Herhangi bir işyerinde grev olup olmayacağını bilmiyorum; Haberler sayfasına bakabilir ya da bizi arayabilirsiniz.'],
      acts: function (D) { return contactActs(D).slice(0, 1).concat([{ t: 'Haberler', go: 'haberler', kind: 'ghost' }]); } }
  ];
  TOPICS.forEach(function (t) { t.fk = prepAll(t.k); });
  var TMAP = {};
  TOPICS.forEach(function (t) { TMAP[t.id] = t; });
  function TOPIC(id) { return TMAP[id] || null; }

  var POL_HARD = prepAll(['siyaset', 'siyasi', 'siyasal', 'siyasetci', 'parti', 'partisi', 'partiler', 'partili', 'akp', 'ak parti', 'chp', 'mhp', 'hdp', 'dem parti', 'iyi parti', 'zafer partisi', 'yeniden refah', 'secim', 'secimler', 'oy vereyim', 'oy vermek', 'kime oy', 'erdogan', 'kilicdaroglu', 'ozgur ozel', 'imamoglu', 'bahceli', 'davutoglu', 'babacan', 'sol mu sag mi', 'solcu', 'sagci', 'muhalif']);
  var POL_SOFT = prepAll(['cumhurbaskani', 'hukumet', 'iktidar', 'muhalefet', 'milletvekili', 'meclis', 'bakan$', 'belediye baskani']);
  var POL_OK = prepAll(['sendika secimi', 'genel kurul', 'temsilci secimi', 'isyeri temsilcisi', 'secim yapilacak mi sendika']);
  var BAD = prepAll(['aptal', 'salak', 'gerizekali', 'siktir', 'amk', 'aq$', 'mk$', 'orospu', 'pic$', 'yavsak', 'serefsiz', 'salaksin', 'aptalsin', 'ise yaramazsin', 'ise yaramiyorsun', 'mal misin']);
  var YES = prepAll(['evet', 'olur', 'tamam', 'tabi', 'tabii', 'isterim', 'goster', 'gonder', 'aynen', 'hadi', 'ok$', 'okey', 'lutfen']);
  var NO = prepAll(['hayir', 'yok$', 'gerek yok', 'istemem', 'istemiyorum', 'sonra', 'baska yok', 'yok sagol', 'yok tesekkur']);
  var NO_EXC = prepAll(['hayirli', 'sendika yok', 'sifrem yok', 'sifre yok', 'isyerim yok', 'iskolum yok']);
  var FOLLOW = prepAll(['anlamadim', 'anlamadik', 'tekrar anlat', 'daha basit', 'daha sade', 'aciklar misin', 'aciklayabilir misin', 'acar misin', 'detay', 'detayli', 'biraz daha', 'daha fazla', 'nasil yani', 'ne demek o', 'ornek ver', 'bir daha anlat']);
  var CO_CUE = prepAll(['calisiyorum', 'calisiyoruz', 'calistigim', 'var mi', 'varmi', 'var misiniz', 'orgutlu', 'sozlesme', 'tis', 'sendika', 'sendikali', 'uye', 'isyeri', 'isyerim', 'firma', 'firmasi', 'sirket', 'sirketi', 'fabrika', 'tersane', 'liman', 'depo', 'antrepo', 'kapsam', 'listede']);
  var CO_STEMS = ['tersane', 'shipyard', 'marine', 'denizcil', 'lojistik', 'yacht', 'gemi', 'liman', 'depo', 'antrepo', 'istanbul', 'tuzla', 'yalova', 'kilavuz', 'kuzey', 'park'];
  function coGeneric(w) { if (w.length < 3 || w === 'tk' || w === 'a') return true; for (var i = 0; i < CO_STEMS.length; i++) if (w.lastIndexOf(CO_STEMS[i], 0) === 0) return true; return false; }
  var TOPIC_WORDS = {};
  TOPICS.forEach(function (t) { t.fk.forEach(function (k) { k.replace(/[$*]/g, '').split(' ').forEach(function (w) { if (w.length >= 4) TOPIC_WORDS[w] = 1; }); }); });

  function personalData(q) {
    var d = String(q).replace(/[\s.\-()]/g, '');
    if (/(^|\D)[1-9]\d{10}(\D|$)/.test(d)) return 'tc';
    if (/(^|\D)(\+?90)?0?5\d{9}(\D|$)/.test(d)) return 'tel';
    if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(q)) return 'mail';
    if (/(^|\W)(iban|tr\d{2})/i.test(q) && /\d{12,}/.test(d)) return 'iban';
    return '';
  }
  function maskText(q) {
    return String(q).replace(/\d[\d\s.\-()]{8,}\d/g, function (m) { return m.replace(/\d/g, '•'); })
      .replace(/([^\s@])[^\s@]*@([^\s@]+)/g, '$1•••@$2');
  }

  var CO_CACHE = null;
  function companies(D) {
    var sig = D.tis.map(function (t) { return t.n; }).join('|');
    if (CO_CACHE && CO_CACHE.sig === sig) return CO_CACHE.list;
    var list = D.tis.map(function (t) {
      var full = fold(t.n);
      var tokens = full.split(' ').filter(function (w) { return !coGeneric(w); });
      return { n: t.n, full: full, tokens: tokens };
    });
    CO_CACHE = { sig: sig, list: list };
    return list;
  }
  function findCompanies(D, W, text) {
    var out = [], co = companies(D), i, j, k, c, t, w, ok, pt = ' ' + text + ' ';
    for (i = 0; i < co.length; i++) {
      c = co[i]; ok = c.full.length > 2 && pt.indexOf(' ' + c.full + ' ') > -1;
      for (j = 0; !ok && j < c.tokens.length; j++) {
        t = c.tokens[j];
        for (k = 0; k < W.length; k++) {
          w = W[k];
          if (w === t) { ok = true; break; }
          if (coGeneric(w) || TOPIC_WORDS[w]) continue;
          if (t.length >= 4 && w.length > t.length && w.lastIndexOf(t, 0) === 0 && w.length - t.length <= 4) { ok = true; break; }
          if (t.length >= 6 && Math.abs(w.length - t.length) <= 1 && w.charAt(0) === t.charAt(0) && lev(w, t) <= 1) { ok = true; break; }
        }
      }
      if (ok) out.push(c.n);
    }
    return out;
  }

  var ctx = { last: null, lastTopic: null, miss: 0, offer: null, detail: null, turn: 0, davet: 0, davetT: 0, bekle: 0 };
  function reset() { ctx.last = null; ctx.lastTopic = null; ctx.miss = 0; ctx.offer = null; ctx.detail = null; ctx.turn = 0; ctx.davet = 0; ctx.davetT = 0; ctx.bekle = 0; lastV = {}; }
  var DETAIL = prepAll(['genel bilgi', 'bilgi ver', 'haklarimi anlat', 'kanun ne diyor', 'maddeleri', 'once bilgi']);
  function waText(lbl) { return !lbl || lbl === 'bir konu' ? 'Merhaba, bir konuda görüşmek istiyorum.' : 'Merhaba, ' + lbl + ' hakkında görüşmek istiyorum.'; }
  function ctaFor(D, lbl) {
    return { title: !lbl || lbl === 'bir konu' ? 'Doğrudan bize ulaşın' : 'Uzmanımız sizinle ilgilensin', sub: 'Mesai saatleri içinde en kısa sürede dönüş yapıyoruz.',
      wa: D.waHref ? D.waHref + '?text=' + encodeURIComponent(waText(lbl)) : '', tel: telHref(D.tel1), telT: telDisp(D.tel1) };
  }
  function urgent(t, D) {
    var a = { id: t.id, urgent: 1, t: vary(t.id + '-u', t.u), cta: ctaFor(D, t.wa) };
    if (t.legal || t.id === 'orgutlenme') a.chips = ['Genel bilgi ver'];
    return a;
  }

  function A(id, t, o) { o = o || {}; o.id = id; o.t = t; return o; }
  function build(t, D, W, text, noLead) {
    var v = typeof t.v === 'function' ? t.v(D, W, text) : vary(t.id, t.v);
    var a = { id: t.id, t: v };
    if (t.lead && !noLead && Math.random() < 0.35 && !/^(Tabii|Elbette|Hemen|Kısaca|Hayır|Evet)/.test(v)) a.t = vary('lead', S.leads) + v;
    if (t.steps) a.steps = t.steps.slice();
    if (t.tail) a.tail = vary(t.id + '-tail', t.tail);
    if (t.news) a.news = D.news.slice(0, t.news).map(function (n) { return { id: n.id, title: n.title, date: n.date }; });
    if (t.legal) { a.legal = vary('legal', S.legal); a.acts = (t.acts ? t.acts(D) : []).concat(contactActs(D), [{ t: 'Sendikaya üye ol', go: 'uye', kind: 'red' }]); }
    else if (t.acts) a.acts = t.acts(D);
    if (t.cta) a.cta = ctaFor(D, t.cta);
    if (t.chips) a.chips = t.chips.slice();
    return a;
  }

  function bestTopic(W, text) {
    var best = null, bs = 0, be = 0, i, s, e;
    for (i = 0; i < TOPICS.length; i++) {
      s = score(W, text, TOPICS[i].fk);
      if (!s) continue;
      if (TOPICS[i].small && W.length > 4) s -= 3;
      e = TOPICS[i].gen ? s - 8 : s;
      if (e > be || !best) { be = e; bs = s; best = TOPICS[i]; }
    }
    return { t: best, s: bs };
  }

  var DUR = {};
  ('ne nedir nasil neden niye niçin kim kimdir hangi hangisi nerede nereden nereye zaman kadar kac var yok mi mu misin misiniz musunuz midir mudur bir bu su o ve ile icin gibi bana bize size sizin bizim benim ben biz siz olur olarak olan oldu olacak lazim gerek istiyorum hakkinda ilgili konusunda acaba peki da de ki en cok daha son yeni guncel haber haberler haberi haberleri duyuru duyurular').split(' ').forEach(function (w) { DUR[fold(w)] = 1; });
  function anlamli(text) { return text.split(' ').filter(function (w) { return w.length >= 3 && !DUR[w]; }); }
  function esKelime(w, t) {
    if (w === t) return true;
    var n = Math.min(w.length, t.length), i = 0;
    if (n < 4) return false;
    while (i < n && w.charAt(i) === t.charAt(i)) i++;
    if (i === n) return true;
    if (i >= 5 && i >= 0.65 * Math.max(w.length, t.length)) return true;
    return n >= 6 && Math.abs(w.length - t.length) <= 1 && lev(w, t) <= 1;
  }
  function tutar(W, T) {
    var c = 0, i, j;
    for (i = 0; i < T.length; i++) for (j = 0; j < W.length; j++) if (esKelime(W[j], T[i])) { c++; break; }
    return T.length ? c / T.length : 0;
  }
  function ekBul(D, W, text) {
    var best = null, bp = 0, i, j, L, T, p, o;
    for (i = 0; i < D.ek.length; i++) {
      L = String(D.ek[i].q).split('\n');
      for (j = 0; j < L.length; j++) {
        o = fold(L[j]); if (!o) continue;
        T = anlamli(o); p = o === text ? 9 : 0;
        if (!p && T.length) { var r = tutar(W, T); if (r >= (T.length <= 2 ? 1 : 0.74)) p = r + T.length * 0.2; }
        if (p > bp) { bp = p; best = D.ek[i]; }
      }
    }
    return best;
  }
  function ekCevap(x) {
    var acts = [], t = String(x.a).replace(/https:\/\/[^\s<>"']+/g, function (u) {
      var son = (/[.,;:!?)]+$/.exec(u) || [''])[0]; u = u.slice(0, u.length - son.length);
      if (acts.length < 3) acts.push({ t: 'Bağlantıyı aç', href: u, kind: 'ocean', ext: true });
      return '';
    }).replace(/[ \t]+\n/g, '\n').trim();
    return A('ek', t || 'Ayrıntılar için aşağıdaki bağlantıyı açabilirsiniz.', { acts: acts });
  }
  function haberBul(D, T, n) {
    if (!T.length) return [];
    return D.news.filter(function (h) { return tutar(fold(h.title + ' ' + (h.desc || '')).split(' '), T) === 1; }).slice(0, n)
      .map(function (h) { return { id: h.id, title: h.title, date: h.date }; });
  }
  function karar(q, D, noLead) {
    var text = fold(q), W = text ? text.split(' ') : [];
    if (!text) return null;
    var bt = bestTopic(W, text), best = bt.t, bs = bt.s, strong = best && bs >= 4;

    if (has(W, text, POL_HARD) && !has(W, text, POL_OK) || has(W, text, POL_SOFT) && !strong) {
      return A('siyaset', vary('siyaset', S.siyaset), { chips: ['Neler sorabilirim?', 'Haklarım neler?'] });
    }
    if (has(W, text, BAD) && (!strong || best.small)) return A('kaba', vary('kaba', S.kaba), { acts: contactActs(D) });

    var ek = D.ek.length ? ekBul(D, W, text) : null;
    if (ek) return ekCevap(ek);

    if (W.length <= 3 && ctx.offer && has(W, text, YES) && !has(W, text, NO) && (!strong || best.small)) {
      return build(TOPIC(ctx.offer), D, W, text);
    }
    if (W.length <= 3 && has(W, text, NO) && !has(W, text, NO_EXC) && (!strong || best.small)) {
      return A('hayir', vary('hayir', S.hayir));
    }
    if (W.length <= 4 && has(W, text, FOLLOW) && ctx.lastTopic && (!strong || bs < 9)) {
      var lt = TOPIC(ctx.lastTopic), fa = build(lt, D, W, text);
      fa.t = vary('follow', S.follow) + fa.t;
      return fa;
    }

    var cos = (W.length <= 3 || has(W, text, CO_CUE)) ? findCompanies(D, W, text) : [];
    if (cos.length && (!strong || bs < 9 || /^(isim|isyerleri|orgutlenme|kimuye|tis|tisyararlan|uyelik|sendika)$/.test(best.id))) {
      var hb = cos.length === 1 ? haberBul(D, fold(cos[0]).split(' ').filter(function (w) { return !coGeneric(w); }), 2) : [];
      if (cos.length === 1) return A('isyeri', vary('isyeri1', S.isyeri1(cos[0])), { news: hb.length ? hb : null, tail: hb.length ? 'Bu işyeriyle ilgili haberlerimiz:' : '', acts: joinActs(D).slice(0, 1).concat(contactActs(D).slice(0, 1)), chips: ['TİS nedir?', 'Hangi işyerlerindesiniz?'] });
      return A('isyeri', 'Yazdıklarınızdan şu işyerlerini tanıdım; hepsi sözleşme listemizde:\n' + cos.map(function (n) { return '• ' + n; }).join('\n'), { acts: [{ t: 'Tüm listeyi gör', go: 'sozlesmeler', kind: 'ghost' }], chips: ['Nasıl üye olurum?'] });
    }
    if (ctx.detail && W.length <= 4 && (has(W, text, DETAIL) || has(W, text, YES)) && (!strong || best.gen || best.id === ctx.detail)) {
      return build(TOPIC(ctx.detail), D, W, text, true);
    }
    if (strong && best.id === 'isim' && W.length > 3) best = TOPIC('kimuye');
    if (strong && best.u) return urgent(best, D);
    if (strong && best.id === 'haberler') {
      var ht = anlamli(text), hs = haberBul(D, ht, 4);
      if (hs.length) return A('haberler', vary('haberara', ['Bu konuda bulduğum haberler:', 'Sitemizde şunları buldum:']), { news: hs, acts: [{ t: 'Tüm haberler', go: 'haberler', kind: 'ghost' }] });
    }
    if (strong) return build(best, D, W, text, noLead);
    if (W.length >= 3 && has(W, text, CO_CUE) && /(var mi|varmi|var misiniz|orgutlu|sozlesme|tis|sendika|listede)/.test(text)) {
      return A('isyeriyok', vary('isyeriyok', S.isyeriyok), { acts: [{ t: 'Tüm listeyi gör', go: 'sozlesmeler', kind: 'ghost' }].concat(contactActs(D)), chips: ['İşyerimde sendika yok', 'Hangi işyerlerindesiniz?'] });
    }
    if (ctx.bekle === ctx.turn && !strong && W.length <= 5 && !has(W, text, YES) && !has(W, text, NO)) {
      return A('isyeriyok', vary('isyeriyok', S.isyeriyok), { acts: joinActs(D).slice(0, 1).concat(contactActs(D).slice(1)), chips: ['İşyerimde sendika yok', 'Hangi işyerlerindesiniz?'] });
    }
    if (W.length >= 14) return A('uzun', vary('uzun', ['Anlattıklarınız önemli. Bunu buradan çözmeye çalışmak yerine doğrudan ilgili arkadaşımıza iletin; WhatsApp\'tan yazarsanız sizinle birebir ilgilenirler.', 'Yazdıklarınızı okudum; bu konu birebir ilgilenilmeyi hak ediyor. WhatsApp\'tan aynı şekilde yazın, arkadaşlarımız size dönüş yapsın.']), { cta: ctaFor(D, 'bir konu') });
    if (W.length <= 2 && has(W, text, YES)) return A('tamam', vary('tamam', S.tamam), { chips: ['Nasıl üye olurum?', 'Haklarım neler?', 'Size nasıl ulaşırım?'] });
    return null;
  }

  var UNLU = /[aeiou]/, EKLER = /^(?:lar|ler|lari|leri|im|um|m|in|un|n|i|u|si|su|yi|yu|a|e|ya|ye|na|ne|ni|nu|da|de|ta|te|dan|den|tan|ten|nda|nde|ndan|nden|la|le|yla|yle|nin|nun|imiz|umuz|miz|muz|iniz|unuz|niz|nuz|siniz|sunuz|yiz|yuz|iz|uz|yim|yum|sin|sun|li|lu|siz|suz|lik|luk|ligi|lugu|ci|cu|ki|dir|dur|tir|tur|ca|ce|digi|dugu|tigi|tugu|digim|dugum|tigim|tugum|mak|mek|ma|me|acak|ecek|acagim|ecegim|iyor|uyor|yor|an|en|ip|up|mis|mus|ti|di|tu|du|mali|meli|ir|ur|ar|er|maz|mez|sa|se|inca|ince)+$/;
  var EKSOZ = 'yasinda numarami numaram baska zaman isyerlerini yararsin bulamiyorum birakayim yararlanirim kuruldu nedir nasil neden kac nerede nereden nereye kimdir hangi hangisi var yok misiniz musunuz miyim muyum yapilir yapacagim yapayim yapmaliyim istiyorum istiyoruz istiyorlar ediyorum ediyorlar oluyor olur olurum olurdu olacak olacagim olmak olmaz verir veriyor vermiyor vermiyorlar verilir verilmiyor aliyor alirim alabilir alabilirim alamadim alamiyorum calisiyorum calisiyoruz calisan calisma ogrenebilir hakkinda bilgi bilgi almak hesaplanir hesaplama suresi sureleri sartlari sart gun gunu hafta ay yil saat dakika zaman para ucret ucreti odenmiyor odenmedi odemiyor odemiyorlar yatmadi yatmiyor yapilmamis yapmiyor yapiyorlar attilar attiler cikardilar cikarildim cikarildi cikmak cikarma kovuldum atildim gecirdim oldum yerlerindesiniz isyerlerindesiniz numaraniz numarasi adresiniz sendika sendikaya sendikadan sendikasi uyelik uyelikten uyeligi maas maasim maasimi izin izni iznim grev mesai kidem ihbar tazminat tazminati kaza kazasi destek destegi mahkeme avukat bana beni bize sizi sizin bizim bizi ben biz siz merhaba selam tesekkurler lutfen tamam evet hayir simdi sonra once gibi icin kadar ama fakat cunku daha cok cok az hic herkes kimse sey seyler bir iki uc dort bes';
  var KISA = { bisey: 'bir sey', bisi: 'bir sey', birsey: 'bir sey', bsey: 'bir sey', napicam: 'ne yapacagim', napcam: 'ne yapacagim', napayim: 'ne yapayim', napmaliyim: 'ne yapmaliyim', napmam: 'ne yapmam', nolur: 'ne olur', noldu: 'ne oldu', nolcak: 'ne olacak', nolacak: 'ne olacak', dakka: 'dakika', dk: 'dakika', nerde: 'nerede', nerden: 'nereden', bi: 'bir', mobink: 'mobbing', mobing: 'mobbing', mesay: 'mesai', sndka: 'sendika', snd: 'sendika', nsl: 'nasil', whatsap: 'whatsapp', watsap: 'whatsapp', vatsap: 'whatsapp', telfon: 'telefon', nail: 'nasil', nasi: 'nasil', nden: 'neden', sendkia: 'sendika' };
  var KORU = {}; 'bile yer ayni oldugunu oldugu alan bazi bin kisa sure pek buna oyun beri surekli gorev tarih hazir takim harika nisan agir ifade resim sanat adim ders olay toplam sarki etme alip deger kullanilan yayin baba bilim genis haziran olma olmali ekim kara olmadigini tatli asil site osmanli tespit edip hasta basbakan dogu gelip musluman olduguna aydin disi ihtiyaci deli gucu sert ornegin gelin ismi asiri hasan park parca ogretim oldugundan olmadigi terk olamaz sari yan alman kismi yerli bagimsiz insa alarak kis ogretmen bilinen sunu koruma yapilmis almanya asik dahi haydi hepimiz ihtiyac arac iran yaptik yaparak sampiyon gurur karanlik tarihli cumhurbaskanligi hani kafa olacagini anayasa surece uretim alma degisik kayip seri zeki gelince kaya olmayacak osman evli cevre arap baglanti dile onur ordu oglum saha vakti akil esit sinir anlasma ilac anlam gul kati kedi lise olmuyor pasa sevdigim adil evin resmen yayinlanan dusunce ekmek olasi atan gercegi duzgun emir etki misir nesil bayrak dost koyu oldugunda hoca suru cekici vergi olen agri cami eser hastalik kimyasal dusun gezi karadeniz konuk haci sakarya verdik onem denilen degisiklik gelismis hazirlik kaptan kismini meydan selim surpriz yasak anlamak gunduz kuru banka eren fikri gelmek oldugun forma inan islem kursun yarali cirkin bayragi kurtulus moda problem acan oldugunuz yargi yemegi hepiniz kural sivi cekip direk duvar sinirli uretilen analiz ayakkabi gelistirme konser sevdigi geregi istegi manisa muhendislik olmek bilmiyor deri derim hukum italyan iskence yaris sor sunucu tasi yakit yara yedek burak dusunmek kadir olacagi oldugunun degisen hastane hazirlanan iman isletim masaj tehlike omur arayip acilis bildigim fen hadis kaldik kapak kurum kusursuz serisi sevdigini tadi uzman yapildigi ornegi alakali anlama anlamli isletme kol kisminda melek satan ozgu degisikligi degisim hatay hikmet masa mesafe sevimli yayimlanan acip beden ilerleyen sarisin sorusturma yanit yonetmen isigi akin guler ilgisi inci surec yonetici cekim alcak gerci secilen sinirsiz catisma ozgun basladik ihtiyaciniz yaprak batman hayran karin kole nadir tarif toplama yerlesim dusunen italya kaba nice gogus icten kalbini mil tim sarj aclik kalbim kanali sirin burun gelisim hirsizlik kurtulmak olgun olmamis yarisma yuzme sahit acin bilinmeyen dedik esir ilhan kurucu maksimum verilmis baglantili gri ihsan ilahi kader kutu tanik toplanan ureten ayin belirgin feda link meydani sevdigin veli etkinligi etmiyorum haberdar olanak yaratici onlemek seref bahcesi bicak dusunur gelisen kampanya ozan savunan cikarilan anlamsiz anlik delil elle faruk kaybettik koku oldugunuzu savci obur atma dusunme gelistirilen hazirladigi kismen olacagina olduren ozet amin anliyorum aksiyon almanca bank begeni bildigimiz gorevli isleme koru nehir noel secilmis topla anlasilan bicim cemil erkan kaybetmis men sirt tanismak oldurmek dovus ilerleme kanit karaman katli psikoloji satilik uyar yapacagi cogunlugu benzeyen inanmak kaplan kapsayan kaynakli mermi mevsim yarattigi oncu sarkici alici bilisim dede demet fare konut olmadigina takibi yapacagini sukru akar bahane bilge erdal kapli oran papa post yaratan akim bagimsizlik belirlemek dinleme kurus muhendis olmadigindan yayincilik ciktik acma belirlenen bilemiyorum degerlendirme kalbin okur etmeyen fikrini kapat otur yasagi yeme ogretmenlik almaz baglayan dustugu edeyim ilaci kurgu kurma osmaniye sabir sorma soylenen yagi oldurulen bagi basak etmeli izliyor kapagi kasa olmamali susan yatay yerle ayar dusunup gecit goruldugu istek katar kagidi meral okan olmamak ulan ulus cinli cinar safak belirtilen gelistirmek guce ihtiyacin kemer kurali kisminin toplamak yaratmak sise bagimli farz hazirlanmis kapatmak karaca koylu limon olasiligi yak yaramaz alanya almiyor beyni cadi satilan sevdigimi anliyor birazcik birakarak dusundugum inanan kana kaybolan ozluyorum oglen ogrendik balkan dusunmuyorum inanmiyorum irade kalbimi kazi kola topcu yasadik anlamis acacak edemiyorum elim ender enfeksiyon girdik kapatma kismina nasip niyet ozen ogretmenligi dere donuk etek evlenmek hakikaten secmen sini sulama sunan yemen calisarak urettigi hamdi icim kapatip kibar tura vefa yalin yapildigini cakmak odemek ozer alacagiz bant diyet edilip ehli kamil oldugunca satir uretmek isigin bedeni bilmiyoruz fikrim kalbine sabirli sakat takilan calistik cekin alacagi alis anladik bazli burs gectik hilal ilgilenen katilarak kiyi peri tarama toplayan yayinladigi yemege yerdir agliyor denemek gectikce inanci mars odun salt sureligine taniklik uzmanlik yasayacak yetisen isiginda atacak desen degismez dolayli kaan koklu kume oranla sevdiginiz anladigim atik bartin baglama bagimlilik denizcilik ilerliyor insanliga katliam koray olmaksizin oglan sokmak surum tuzlu vergisi yar capli belirlenmis bereket dana dusundugu fetih isleyen kalbinde kaybeder verildigi olcu sapka hamle ismiyle kirmak olmama vedat anlayan dusus gercegini ihale inanamiyorum icip kalbinin kurup olasilik soran temsili yedik aluminyum belirleyen burc dusup faik izliyorum isitme kapasiteli kosu kina sat tutacak oldurme bankacilik bassagligi beyan birakilan geyik islemci nadiren olmayip sara sureyya yanik yapilarak yarasi yonetmenligini gorulecek kapatilan kaz yenik oldugunde olcum alacagini almayan atli bagcilar eksi hakkari kademe liseli meslegi degismis dusunulen gecirdik gidis minimum savunmak tugla yen ozal bilinmiyor degisecek evliligi gercege gole gordugun isteyip kazak kont kurtulmus saci yakip yatmak yiyin caliskan uretici anla asili gelistirdigi goturen haberlesme hazirlamak istekli kabugu karaya nakil olusum soyunma yasayip zara acim bilmiyordum birader bozucu fonksiyon geregince getirilmis hazirlayan ihtiyacini islenmis kesik konusarak sabiha sarp yaya asigim bilmiyorsun dibe dusurmek gercegin hastaliga lisansi manken salata sarf yakmak yapilacagini alem atak etmeyecek gotur izole isledigi islenen kaplama konugu kursu soyluyorlar yanip yarayan calinan calip sukran anliyoruz baglanmis bilmiyorlar dogus kabus karinca kurmay tarihci tutarli ugradigi yapilmali onemsiz baglanan belde bildiri destan dusununce ekin etmemek gezmek goturmek ilin katan kaybediyor kurar kuruyor kusur orantili tehdidi yesim ceki oldurdugu ogut anlatilan dusundugunu etmedigi geregini sevismek takilip tedirgin balina bozulmus degersiz dilegiyle genisligi gururla ismim isteyecek istila istir kadim kapasite kurduk kutlamak olmadigim start yanmis yonetilen asir attik bayraktar bilinci destege dugum editor ellen gurultulu istegim istegini izliyoruz kalbimin olmayinca reaksiyon tutarak verebilecek yatili aciz aylin havalandirma hazirlikli hocalar istiyorsak kapanis kasitli kucak sakal satici talip versiyon yerlesen ahmak almamis anlayacak april goturup inanma icen isliyor kabuk koleksiyon kurtulan onarim resimli sindirim soyleyince takibe takiben taviz toplanmis sohret anlayamiyorum actik barut destani elci etmen egri gereginden nine osmanlica oturum secici tahil verilerek anlatildigi ayrilarak bini boluk degisikligine etkiliyor gezici guvenen guvenmiyorum had ilgilendiren iskelet kademeli kafali kagida kulu vaktinde vermeyecek yapacaginiz yayinlanacak yerlestirilen oldur oldurup azar bayragini bilinmez duskun dusundugunuz istege islev kalbimde mesafeli olacagindan olmadigin parmagi sanma savcilik sevdigimiz sevisme siper yapilmaz yaratmis yemegin yemeginde isigini asti bagimsizligini belirleyici dustugunu dusunecek etli etmedigini gelistiren gorulmemis ilgilendirmez kapa kisik olcay sadi secilme siyahi yakar yanar yapabilen cikarilmis almali atay banu dagilmis maras milletvekilligi sorgu yiyorum baro etmemis evlenmis gorulmus karanligin kaybolmus kot kutle surun takimla yaramiyor yayinlanmis oldurucu ordek anlamaz baglamak begenmis cat dusuren esin goturecek hayranlik isle kabile karate kurun kisir makas paha serum side yaratilan yerlestirme ogretmek serefli amir ayik ban bicakla degis dilemek eklem gururlu inandigim murad nazilli nedim toplanip yaratma yarayacak yarismaci yerlesmis camlica bagimsizligi bide degin dusunceli erer gedik hastalikli hayri inandirici islemis resme taci takili yakma cakil cikartmak ozguven almiyorum benzemez danismanligi dogulu dogup dusundugumuz etkinliginde fikrine kanarya kapatan kapagini kaybedersin korkutucu parka sadaka sine tabir tanis yanki yapmadik yasatmak yemegini cekic anmak anil azim boyali dustugunde evlenen evlenip gelinlik ger gulme hazirliyor hazirligi ilacin iple kasar kollu okay olamayan suni topladigi yapilacagi yayinlayan onleyici belirleme bolme degerlendirmek degistigini dustuk inandigi italyanca izci molla olmadiginin sevim sirke tasit yarak yarasa oren sahitlik anlasmazlik bayrakli bagimliligi fikrin firca gelis hazirlama kabine korumali kocu kurak kismindan parmagini uykusuzluk yaprakli yapilip calisilan cikartma olmez anlamadigim anliyorsun belle dolasim dusurme ekleme gizlemek gucle resat safa secmeli suregelen taki tanistigi yigin ozluyor belirti birikmis degismeyen durgun hazirlamis kabin korkmuyorum meram raki sorup sozcu turkes yayimladigi oldurecek dekan dinlenmek edersek evliligin gence gidi kaybediyoruz muhur olgu selma sumer tanistigim yatacak celiski ogreten baran demez dolabi dusunmuyor ejder evlen genisleme iznik karanligi oldugudur santim uykusuz verilmez cekmiyor orgu uretme adrenalin begenilen bilindigi dusunemiyorum etkinligini gorevlendirilen guvenme istegiyle kadri kopan mecnun olmadigimiz oranli yenmek cali cevreleyen bulamadik dileyen direksiyon direnen evre gebe harikasi kanitlamak karasu korkusuz kurtulma muhterem nail surme simsiki siginma takin tansiyon toplanma verilmeli yakismis yanal yaratacak yemegine calinti sark alamiyor atakan bayrampasa biriken bozulan camisi degisme eyle gelindiginde gucluk kalbime kaybederek kutlayan meslegini nafile sakla secip sorf veris yakisan yaymak cagir cagiran ogun alakasiz batan baglayici belirledigi benzemiyor begendigim etkinlige etkinligine kalbinden kaucuk kaybediyorum kurumus misirli oldugunuzda suresiz vaktini yapildiginda yayinci yelek isigina beynim bozkir bozulma dagilim denilince dusundugun endiseli ferman genisliginde gitmiyorum kapakli kapatilmis kayin olmadigimi operator uzmanligi verilmeyen yerlesme oldurdugunu oldurmus ozgul asisi baglanma bilmiyorsunuz birakmayacak dize isme katlanmak koza selman tutuldugu vaktin yasakli yatkin yoneticilik anlayip asim asmak baglanmak doldurulmus gelistirici gecmeyecek gizlenmis hasir ismimi kagan meslege olamiyor sagliga ugradigini verildigini yakilarak yanacak yayinlandigi odeyen ozgurluge selale semdinli sort aldatma bagaj cari evlenecek fikre gelmedigi gicik hart hazirla inandigini kusurlu mercimek neslin tanisip tutmuyor yapilma yapilmayan zile anlayinca bayragin bilincini duduk etmeme gelmeli ilah ilerliyoruz kabir kapatmis kayan kurtulup limonlu medyum siginan yali yanli yapacagina cekilerek bilgelik bilmiyordu getirildigi gorulme ilerici inanca inanmiyor islemek kalori kuraklik sefil subasi sureklilik tozlu cogunlugunun cikmayacak ornegini alamadik asar bali dilegi disko evlilige hoslanan iten kabuklu kaydetmek konmus kuruma lisan mescidi olgunluk service stat toplandigi yasaklayan yemiyor cogunlugunu alaca alacagin almadigi aciklayacak balkanlar derdini dilegim erin goturdugu ilerlemis kaka kurtul kutuk leman melisa nasibini parasut produksiyon tanismis yakici yaraticilik calmis soku ahir basilmis doyumsuz duydugun edilince hapsi ilerlemek karantina kayisi kurutma lagim olasiligini oluk yazilacak yerlestirmek odenen selalesi balli bara beypazari dilenci dinlenen dusunmus etkinligin guvendigim imzaladigi inanmis itme kalbimle kaplanmis kapsayacak kazma kurdele midilli olmadiginda olmadiginiz pala sad soruldugunda toplamis uyarlanan vezir yasaklanmis yonetme anlasmak degirmen dink doguran dogusu dusunmez gelistirmis gorevlendirme gurel istinaden katiyen kaybolup kota kutlar kismindaki menajer merkur olanaksiz olus takilmis uyarmak yakilan cagirip cikarildigi alabalik deva gorulmez guvendigi kanitlayan safari yazdik yoneticiligi cevreler onal ogret atildigi dagilan delili derdine desenli degistigi evliligini gelinen genislik gevrek ilgilendirmiyor izne isletmeciligi kapama katip kayboldugu kursunla saturn unuttuk verilmek yakarak yemez atilim dart degisikligini diledigin enjeksiyon etmiyorlar gorulmeyen hacer inanip islek islendigi kafir kaplica koli korkulu olacagin resepsiyon saba sevdik yala yansima yapilmak yarisacak celiskili cogunlugun senturk arkadasla asigi basri bender bicakli degerlendiren fikrinin gazli gelmedik goturme ilgilendigi istegine konulmus kilinan kismin sarili sokun tabip ture vermedik yakismiyor yayimlanmis zorba ornegidir almayacak ayten acmaz baha bayraginin beynimi bilmiyorsan cemile dagilin destansi dortyol eksigi inanmaz katir konugumuz kurdugunu kucugu kizdir meslegine misilleme salkim sarar suzan taniyip tire yapacagin yayim isiginin agliyorum bala baglamis bildigimi cezai dusurucu edilmiyor fikriniz guvenilmez inandigimiz inandigin karahan keza kumlu nesrin poster takil toplanacak vaktiniz yaradan yagacak odenecek ailece akcil almamak alismak anlamayan balim baskomutan bisi dama deste durgunluk hoslandigim isledigini karanliginda kasi katledilen kazara limonata nasir nevin rasit sabirsiz seki sofra tefekkur yama yanmaz yapistir yorgunlugu yika cevreci anladigi arayis bildirilen cezali dusunduren hipertansiyon imzalamak inanilan kapatacak karalama karan kavun kaybolmak oyum oglun rest tanigi uyaran verildiginde yapmayacak yasaklanan cakar cagirmak cekinme corak oner suur aldatan bilimci degismiyor helak ilgilenmek isletilen kalibre kapili kasasi kurtulun kutlanan meslegin salatalik yayimlandigi catti alamadigi almadik atki begendigi cereyan deha diyar dusurecek ediyorduk egim guvenlige hazirlanmak hazirlanip ihtiyacinin isteginiz isleten kabil kanitlanmis kapaginda karavan mesale saki sinirlama yarattigini oldugune sule aral arkadasligi ayrik belirlendigi buldugun diledigi evlendigi esik gulle hazirliksiz himmet irtifa kurala mera nefsin salam salagi takintili yonetmelik zekat cektirmek almadigini almama araban agin baca benzedigini bozulmamis dara diledigini etmeyip fars fazli gelistigi guvenc hara kurtulduk kuruldugunu paca piyon sani sevdiginizi siren sulak takilmak tanitilan tarife unuttugum yapis yaradigini yaratip yarik yenip yonetmeligi calik cagirma oldurmez ogrettigi alcakca anliyorsunuz asidi ayrimciliga cumhurbaskanligina degisikliginin genisleyen gulden hocali hoslandigi kahrolasi kon kucukbas sabote sarsinti secildigi sonuk yayinlamis yiyorsun atil bankaci biga daraliyor elenen guru hazirladigimiz inanmayan islemeli kapilip kumluca main salat sevimsiz solak sorulacak suspansiyon yuzle calinmis cekis alacagimiz anladigimiz ayir aysen bilegi celil edep emil etmedigim fikrimi gale girit goguslu hastanelik ilgilenmiyorum isteksiz istegin kabugunu kurtulacak oldugunuzdan orantisiz porsiyon sevdigine sevi soyun tab tanistigimiz vaktiyle yargilanma yasaginin yatsi yayinlamak odem onleyen anladigini anlasan araf aricilik atmaca atmaz atim babacigim baglandigi burunmus degerlendirilen degirmenci degismek dogmamis dusurmus emrin etmemeli fikrinden gerzek gribi iftar ilgilen imzalamis islemez kemerli pansiyon secilecek takinti unuttugu cikart aldatmak alinmayacak apar aysenur banliyo belirlenecek curet dala emmek kapatilacak karo mutsuzluk uluslu yapacaginizi yapit yapismis yarismak cekince odeyerek orgun ogretme ahlat bent dusunmuyoruz gidemiyorum gizlenen halifelik hayriye hazirlan kalbindeki korkmuyor sancar savciligi yakismaz yaristigi onemseyen sefik acidir anlatilacak baglanip bele begenen bicimli cariye dusurup eker erime getirilip goturmez hoslanmaz istegimiz olacaginiz sakliyor sinirlenen siginmaci uyarlanmis vaktinin verilip yikilacak uretip akacak aldatici bayragina bilincin bosalmak denildiginde dilediginiz kalibi kaybederse kaybediyorsun sandikli sargi sevdiginden takilma tarifeli uyarlama yarat yerlesmek catir oncel orneginde oznel ogretici asin agliyordu begendiginiz bilgic danismanligini ettir gerede goturmus kapagina karapinar karasi katibi kagidin kurmaca mas sakar solgun sorgun siginmak tali yakisacak yaramazlik yayinla cikilmaz araz bask bagrina degisiklikle dogurdugu ekliyorum ezmek geleli gundes guvenmiyor hanimla hazirladigim hazirliyorum hukumlu ilmin incisi kagidini kivi kizak memnu muslumanlik olamadigi olmuyorsun olmuyorum priz soylesen ulasilan yalayip cikarilacak ogretecek alacagina cezasiz civar degismemis dise hesaplasma inanacak kamastirici kandilli kapanik kapar kayi kayik korkusuzca kurusluk kursunlu mesken projeksiyon sarilan soguma yaramayan cekik anladigin bagla benzemeyen degisikligin doyum edildik etkinliginin ever hazirliyoruz hoslandigin ilacini insaf kabini kadem kahin kalbimdeki kanadinda konularak kutbu manas olmuyordu surmene tuyo yapistirici yaratigin yayinlama yasatma cekisme olduresiye ozay alacaginiz almiyorlar acmiyor bagimsizligina beynimin beyza bilincinde burunlu denek genetigi girilmis ikame kalbimden kasit kaybederiz kayboldugunu konusmadik kurdugun meslegim muslumanligi nefsini olanakli susurluk takildigi turp tuplu uyaninca yaratigi yemeginden yonetmenlik sukranla sukrediyorum anlasip agliyorsun agrili babaanne bedenen deneyen dusurulen eksigimiz gercegine ismidir kapkara kapliyor kapilma kokusmus ktu muradiye muhurlu misil olacaginin olmadigimizi onar parliyor sent soysal taniyacak yaliyor yasagini yasatacak yedekleme yemiyorum yonelim yonetmenligi serefe alanla beynime bildirmis bozulmaz harcadigi kaftan kalifiye katiksiz kaybol kizan oldugunuza olmadiginizi salan sarsici sokulan sunuculugunu yaran anlastigi bilmiyormus bozulacak bole dileyecek dolabin gelistigini gecilmez gizleme icmiyorum kahta kalbiniz karayilan kagidina kucugum mankenlik postal sarmak sirkeci vaktidir yapamadik yapildigina yapilmadigi yaralayan yayinlanmamis yasattigi yerlestigi opup arik atildigini ayrisma basvurarak demec derdinde degismeli genisleten gigi hoslanmiyorum ihtiyaca kalbinizi karaburun kayis kibarca kogus rami siginacak toplayici yasaklama cekiciligi isigiyla sinasi anladiginda anlasmali anlasmis asacak begendigini bozup degisikligiyle dogukan dusunmeli dusunmeyen enlem esli hastalikla hazirlandigi kanitliyor kapsadigi katleden kaydetme ogur sak surmeli toplandik ozru anlamadigi anlayamadigim agar bagimsizliginin belgin belirle bilmiyorsaniz bura dusur ediz gazel gulluk hayrina istiyorduk kadirli kanitlamis kaybolma korumasiz kusmak meni olamamis somun tarifsiz umar yerlestiren celisen isigindan acer atilip birkan denildigi ekli ekstrem elem embriyo emen getirilecek gorebilen kapilan kasin kolaj kurdan maskara mesane muzlu olamadigim orali pars resimle sabika sanci sevisen hava araba pasta bilmiyorum'.split(' ').forEach(function (w) { KORU[w] = 1; });
  var SOZ = null, SOZL = [];
  function sozluk() {
    if (SOZ) return;
    SOZ = {};
    function koy(x) { fold(x).split(' ').forEach(function (w) { if (w.length >= 2 && SOZ[w] !== 1) { SOZ[w] = 1; if (w.length >= 4) SOZL.push(w); } }); }
    TOPICS.forEach(function (t) { t.k.forEach(koy); (t.ex || []).forEach(koy); (t.chips || []).forEach(koy); koy(t.label || ''); });
    koy(EKSOZ); Object.keys(DUR).forEach(koy); [POL_HARD, POL_SOFT, POL_OK, BAD, YES, NO, FOLLOW, DETAIL, CO_CUE].forEach(function (a) { a.forEach(koy); });
  }
  function ekliMi(w, S2) {
    for (var n = w.length - 1; n >= 3; n--) if ((SOZ[w.slice(0, n)] === 1 || S2 && S2[w.slice(0, n)] === 1) && EKLER.test(w.slice(n))) return true;
    return false;
  }
  function unluEksik(w, t) {
    var i = 0, j, c = 0;
    if (w.charAt(0) !== t.charAt(0) || t.length <= w.length) return 0;
    for (j = 0; j < t.length; j++) { if (i < w.length && w.charAt(i) === t.charAt(j)) i++; else if (UNLU.test(t.charAt(j))) c++; else return 0; }
    return i === w.length ? c : 0;
  }
  function uzaklik(w, t) {
    var L = Math.max(w.length, t.length), f = Math.abs(w.length - t.length), e, i, n, d;
    e = unluEksik(w, t);
    if (e && e <= (w.length >= 6 ? 3 : w.length >= 4 ? 2 : 1)) return 0.4 + 0.3 * e;
    if (f > 2 || w.length < 4 || t.length < 4) return 9;
    if (w.length === t.length) {
      n = 0; d = []; for (i = 0; i < L; i++) if (w.charAt(i) !== t.charAt(i)) { d.push(i); if (d.length > 2) break; }
      if (d.length === 2 && d[1] === d[0] + 1 && w.charAt(d[0]) === t.charAt(d[1]) && w.charAt(d[1]) === t.charAt(d[0])) return 0.8;
    }
    if (w.charAt(0) !== t.charAt(0)) return 9;
    if (L < 8 && f > 1) return 9;
    d = lev(w, t);
    return d <= (L >= 9 ? 2 : 1) ? (d === 1 && L < 5 ? 1.2 : d) : 9;
  }
  function kelime(w, D2) {
    var liste = D2 ? SOZL.concat(D2.l) : SOZL, i, t, d, b = 9, r = null, n, kok, son;
    for (i = 0; i < liste.length; i++) { t = liste[i]; d = uzaklik(w, t); if (d < b) { b = d; r = t; } }
    if (b <= 1) return r;
    if (w.length >= 6) for (i = 0; i < liste.length; i++) {
      t = liste[i]; if (t.length < 5 || t.charAt(0) !== w.charAt(0)) continue;
      for (n = t.length - 1; n <= t.length + 1 && n < w.length; n++) {
        son = w.slice(n); if (n < 4 || !EKLER.test(son)) continue;
        kok = w.slice(0, n); if (kok.lastIndexOf(t, 0) === 0) continue; d = uzaklik(kok, t) + 0.35;
        if (d < b && d <= 1.4) { b = d; r = t + son; }
      }
    }
    return b <= 2 ? r : null;
  }
  function duzelt(text, D) {
    sozluk();
    var W = text.split(' '), out = [], degisti = false, D2 = null, i, w, m, r, n;
    function var_(x) { return SOZ[x] === 1 || KORU[x] === 1 || !!(D2 && D2.s[x] === 1); }
    function tanidik(x) { return var_(x) || ekliMi(x, D2 && D2.s); }
    function yeni(x) { out.push(x); degisti = true; }
    for (i = 0; i < W.length; i++) {
      w = W[i];
      if (KISA[w]) { yeni(KISA[w]); continue; }
      if (w.length < 3 || /\d/.test(w) || SOZ[w] === 1) { out.push(w); continue; }
      if (!D2) {
        D2 = { s: {}, l: [] };
        companies(D).forEach(function (c) { c.tokens.forEach(function (t) { D2.s[t] = 1; if (t.length >= 5) D2.l.push(t); }); });
        D.ek.forEach(function (x) { fold(x.q).split(' ').forEach(function (t) { D2.s[t] = 1; if (t.length >= 4) D2.l.push(t); }); });
        D.news.forEach(function (h) { fold(h.title + ' ' + (h.desc || '')).split(' ').forEach(function (t) { D2.s[t] = 1; }); });
      }
      m = /^(.+[iu])yo(m|lar|z|n|sunuz|sun)?$/.exec(w);
      if (m && !/siyon$/.test(w)) { w = m[1] + 'yor' + ({ m: 'um', z: 'uz', n: 'sun' }[m[2]] || m[2] || ''); if (tanidik(w)) { yeni(w); continue; } degisti = true; }
      m = /^(.{2,})(mi|mu)(yim|yum|siniz|sunuz|yiz|yuz|dir|dur)?$/.exec(w);
      if (m && SOZ[m[1]] === 1 && /(r|yok|maz|mez|cak|cek|yor|yasal|gerek|lazim|li|lu|du|di|ti|tu)$/.test(m[1])) { yeni(m[1] + ' ' + m[2] + (m[3] || '')); continue; }
      r = null;
      for (n = 3; w.length >= 8 && KORU[w] !== 1 && n <= w.length - 4; n++) if (SOZ[w.slice(0, n)] === 1 && SOZ[w.slice(n)] === 1) { r = w.slice(0, n) + ' ' + w.slice(n); break; }
      if (r) { yeni(r); continue; }
      if (tanidik(w)) { out.push(w); continue; }
      m = /^(.{3,}?)(mi|mu)(yim|yum|siniz|sunuz|yiz|yuz|dir|dur)?$/.exec(w);
      if (m && w.length >= 5) {
        r = tanidik(m[1]) ? m[1] : m[1].length >= 5 ? kelime(m[1], D2) : null;
        if (r) { yeni(r + ' ' + m[2] + (m[3] || '')); continue; }
      }
      r = null;
      for (n = 3; w.length >= 7 && n <= w.length - 3; n++) if (SOZ[w.slice(0, n)] === 1 && SOZ[w.slice(n)] === 1) { r = w.slice(0, n) + ' ' + w.slice(n); break; }
      if (!r) r = kelime(w, D2);
      if (r) yeni(r); else out.push(w);
    }
    return degisti ? out.join(' ') : text;
  }
  function yakinKonular(text) {
    var W = anlamli(text), P = [];
    if (!W.length) return [];
    TOPICS.forEach(function (t, i) {
      if (t.small || !t.ex || !t.ex.length) return;
      var en = 0, soru = t.ex[0];
      t.ex.concat([t.label || '']).forEach(function (x, j) { var X = anlamli(fold(x)), c = 0; W.forEach(function (w) { for (var k = 0; k < X.length; k++) if (esKelime(w, X[k])) { c++; break; } }); if (c > en) { en = c; soru = j < t.ex.length ? x : t.ex[0]; } });
      if (en) P.push({ q: soru, p: en, i: i });
    });
    P.sort(function (a, b) { return b.p - a.p || a.i - b.i; });
    return P.slice(0, 3).map(function (x) { return x.q; });
  }
  function decideOne(q, D, noLead) {
    var t = fold(q), d = t ? duzelt(t, D) : t, a;
    if (d !== t) { a = karar(d, D, noLead); if (a) return a; }
    return karar(q, D, noLead);
  }
  function fallback(D, q) {
    var yk = yakinKonular(duzelt(fold(q || ''), D));
    if (yk.length && ctx.miss < 2) { ctx.miss++; return A('bilmiyorum', vary('yakin', S.yakin), { cta: ctaFor(D, 'bir konu'), chips: yk }); }
    ctx.miss++;
    if (ctx.miss === 1) return A('bilmiyorum', vary('bilmiyorum1', S.bilmiyorum1), { cta: ctaFor(D, 'bir konu'), chips: ['Neler sorabilirim?', 'Nasıl üye olurum?', 'Haklarım neler?'] });
    if (ctx.miss === 2) return A('bilmiyorum', S.bilmiyorum2, { chips: ['Neler sorabilirim?', 'TİS nedir?', 'Size nasıl ulaşırım?'] });
    return A('bilmiyorum', S.bilmiyorum3, { cta: ctaFor(D, 'bir konu') });
  }

  var GREET_RE = /^(?:(?:merhabalar|merhaba|mrb|selamlar|selam|slm|sa|selamun aleykum|selamin aleykum|aleykum selam|gunaydin|iyi gunler|iyi aksamlar|hayirli gunler|hayirli aksamlar|kolay gelsin|iyi calismalar|hocam|abi|abla|kardesim|usta|nasilsiniz|nasilsin|naber|iyi misiniz|iyi misin|ne haber|tesekkurler|tesekkur ederim|tesekkurler|sagolun|sag olun|sagol|sag ol|eyvallah|peki|pekala)(?: |$))+/;
  function stripGreet(q) {
    var f = fold(q), m = f.match(GREET_RE), fl = {};
    if (!m) return { rest: q, fl: fl };
    var g = m[0].trim();
    if (/(^| )(sa|selamun aleykum|selamin aleykum)( |$)/.test(g)) fl.salam = 1;
    else if (/(merhaba|mrb|selam|slm|gunaydin|iyi gunler|iyi aksamlar|hayirli gunler|hayirli aksamlar)/.test(g)) fl.greet = 1;
    if (/(kolay gelsin|iyi calismalar)/.test(g)) fl.kolay = 1;
    if (/(nasil|naber|iyi misin|ne haber)/.test(g)) fl.how = 1;
    if (/(tesekkur|sag ?ol|eyvallah)/.test(g)) fl.thanks = 1;
    var n = g.split(' ').length, re = /[A-Za-z0-9ÇĞİÖŞÜçğıöşüÂÎÛâîû]+/g, mm, end = 0, c = 0;
    while (c < n && (mm = re.exec(q))) { c++; end = mm.index + mm[0].length; }
    var rest = q.slice(end).replace(/^[\s,.!;:?\-]+/, '');
    return { rest: fold(rest) ? rest : '', fl: fl };
  }
  function prefixFor(fl) {
    var p = '';
    if (fl.salam) p += 'Aleykümselam. ';
    else if (fl.greet) p += vary('pre-g', ['Merhaba. ', 'Merhaba, hoş geldiniz. ']);
    if (fl.kolay) p += 'Size de kolay gelsin. ';
    if (fl.how) p += vary('pre-h', ['İyiyim, teşekkür ederim. ', 'Teşekkürler, iyiyim. ']);
    if (fl.thanks && !p) p += 'Rica ederim. ';
    return p;
  }

  function splitQ(q) {
    var segs = String(q).split(/[?!;\n]+|\.(?=\s|$)/), o = [], i, j, sub, ok;
    for (i = 0; i < segs.length; i++) {
      if (!fold(segs[i])) continue;
      sub = segs[i].split(/,\s+|\s+(?:ve|ayrıca|ayrica|bir de|hem de)\s+/i).filter(function (x) { return fold(x); });
      ok = sub.length > 1; for (j = 0; j < sub.length; j++) if (fold(sub[j]).split(' ').length < 2) ok = false;
      if (ok) o = o.concat(sub); else o.push(segs[i]);
    }
    return o;
  }
  function merge(outs) {
    var m = { id: 'cift', ids: [], parts: [], t: outs.map(function (x) { return x.t; }).join('\n\n'), acts: [], chips: [] }, seen = {};
    outs.forEach(function (x) {
      m.ids.push(x.id);
      m.parts.push({ t: x.t, steps: x.steps, tail: x.tail, news: x.news });
      if (x.legal && !m.legal) m.legal = x.legal;
      if (x.cta && !m.cta) m.cta = x.cta;
      (x.acts || []).forEach(function (a) { var k = a.href || a.go; if (!seen[k] && m.acts.length < 5) { seen[k] = 1; m.acts.push(a); } });
      (x.chips || []).forEach(function (c) { if (c !== 'Genel bilgi ver' && m.chips.indexOf(c) < 0 && m.chips.length < 4) m.chips.push(c); });
    });
    return m;
  }

  function respond(q) {
    var D = siteData(); _kn = {}; ctx.turn++;
    q = String(q || '').slice(0, 400);
    var pd = personalData(q);
    var sg = stripGreet(q), fl = sg.fl, body = sg.rest, ans = null, i, a;
    var pre = body ? prefixFor(fl) : '';
    if (!body) { ans = decideOne(q, D); }
    else {
      var parts = splitQ(body), outs = [], seen = {};
      if (parts.length > 1 && parts.length <= 3) {
        for (i = 0; i < parts.length; i++) {
          a = decideOne(parts[i], D, true);
          if (!a || a.id === 'isim' || a.id === 'hayir' || a.id === 'tamam') { outs = null; break; }
          if (TOPIC(a.id) && TOPIC(a.id).small) continue;
          if (seen[a.id]) continue;
          seen[a.id] = 1; outs.push(a);
        }
        if (outs && outs.length >= 2) ans = merge(outs);
        else if (outs && outs.length === 1) ans = outs[0];
      }
      if (!ans) ans = decideOne(body, D, !!pre);
    }
    if (!ans) ans = pd ? A('kisisel', '', { acts: contactActs(D) }) : fallback(D, body || q);
    if (ans.id !== 'bilmiyorum') ctx.miss = 0;
    var t0 = TOPIC(ans.id);
    if (pre && ans.parts) ans.parts[0].t = pre + ans.parts[0].t;
    else if (pre && ans.t && !(t0 && t0.small)) ans.t = pre + ans.t;
    if (pd) { ans.warn = vary('kisisel', S.kisisel); if (!ans.acts) ans.acts = contactActs(D); }
    ctx.offer = null; ctx.detail = ans.urgent && ans.chips ? ans.id : null;
    if (t0 && t0.offer) { ans.offerText = vary(t0.id + '-offer', t0.offer.q); ctx.offer = t0.offer.to; }
    else if (ans.id === 'isyeri') { ans.offerText = vary('isyeri-offer', ['Üyelik adımlarını anlatmamı ister misiniz?', 'İsterseniz nasıl üye olacağınızı da anlatayım.']); ctx.offer = 'uyelik'; }
    cleanChips(ans);
    if (ans.offerText) ans.chips = [ctx.offer === 'uyelik' ? 'Evet, üye olayım' : 'Evet'].concat((ans.chips || []).filter(function (c) { return c !== 'Evet'; })).slice(0, 4);
    if (ans.id === 'uyeoldum' || ans.id === 'uyelik') ctx.davet = 9;
    if (ans.id === 'hayir' || ans.id === 'sonra') ctx.davetT = ctx.turn + 3;
    if (!ans.offerText && t0 && t0.davet && !ans.urgent && ctx.davet < 3 && ctx.turn >= ctx.davetT) { ans.offerText = vary('davet', S.davet); ctx.offer = 'uyelik'; ctx.davet++; ctx.davetT = ctx.turn + 3; }
    ctx.bekle = ans.id === 'isyerikontrol' || ans.id === 'isim' || ans.id === 'yeniisci' ? ctx.turn + 1 : 0;
    ctx.last = ans.id;
    if (t0 && !t0.small && !ans.urgent) ctx.lastTopic = t0.id;
    else if (ans.id === 'cift' && ans.ids) ctx.lastTopic = ans.ids[ans.ids.length - 1];
    return ans;
  }

  var _ct = {};
  function chipTopic(c) {
    if (_ct[c] !== undefined) return _ct[c];
    var f = fold(c), W = f.split(' '), b = bestTopic(W, f);
    _ct[c] = b.t && b.s >= 4 ? b.t.id : ''; return _ct[c];
  }
  function cleanChips(ans) {
    if (!ans.chips) return;
    var done = ans.ids || [ans.id];
    ans.chips = ans.chips.filter(function (c) { return c === 'Evet' || c === 'Evet, üye olayım' || done.indexOf(chipTopic(c)) < 0; });
  }
  function greet() {
    var h = new Date().getHours(), g = h < 11 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
    return A('acilis', vary('acilis', S.acilis(g)), { welcome: g, chips: ['Nasıl üye olurum?', 'TİS nedir?', 'Hangi işyerlerindesiniz?', 'Size nasıl ulaşırım?', 'Haklarım neler?', 'Son haberler'] });
  }

  var brain = { respond: respond, greet: greet, reset: reset, topics: TOPICS, special: S, steps: STEPS, fold: fold, data: siteData, ctx: ctx, mask: maskText, duzelt: function (q) { return duzelt(fold(q), siteData()); } };

  var root = null, body, inp, chipsEl, sendBtn, opened = false, busyT = null, lastFocus = null;
  var mq = window.matchMedia ? window.matchMedia('(max-width:800px)') : { matches: false };
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function svg(path, size) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', size || 16); s.setAttribute('height', size || 16);
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2.2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    String(path).split('|').forEach(function (d) { var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.appendChild(p); });
    return s;
  }
  var TILES = [
    { t: 'Nasıl üye olurum', q: 'Nasıl üye olurum?', i: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2|M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M19 8v6|M22 11h-6' },
    { t: 'Üyelik ne kazandırır', q: 'Üye olursam ne kazanırım?', i: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z' },
    { t: 'İşverenim öğrenir mi', q: 'İşverenim öğrenir mi?', i: 'M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z|M8 11V7a4 4 0 0 1 8 0v4' },
    { t: 'İşyerimi kontrol et', q: 'İşyerimi kontrol et', i: 'M4 21V6l7-3v18|M11 9h9v12H4|M7 9h1|M7 13h1|M7 17h1|M15 13h1|M15 17h1' },
    { t: 'Sendikal haklarım', q: 'Sendikal haklarım neler?', i: 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z|M9 12l2 2 4-4' },
    { t: 'İşyerimde sorun var', q: 'İşyerimde bir sorunum var', i: 'M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z|M9 11h7|M9 14h4' }
  ];
  var IC = {
    close: 'M18 6 6 18|M6 6l12 12', send: 'M5 12h14|M13 6l6 6-6 6', reset: 'M3 12a9 9 0 1 0 3-6.7|M3 4v5h5',
    tel: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    wa: 'M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.5A8.4 8.4 0 1 1 21 11.5z',
    ext: 'M7 17 17 7|M8 7h9v9', go: 'M5 12h14|M13 6l6 6-6 6', play: 'M8 5v14l11-7z', mail: 'M4 5h16v14H4z|M4 7l8 6 8-6',
    map: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z|M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    news: 'M4 5h13v14H6a2 2 0 0 1-2-2z|M17 8h3v9a2 2 0 0 1-2 2|M8 9h5|M8 13h5'
  };

  var CSS = [
    '#dga{position:fixed;right:24px;bottom:24px;z-index:1300;width:372px;max-width:calc(100vw - 32px);height:560px;max-height:calc(100vh - 110px);display:flex;flex-direction:column;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 26px 70px rgba(11,22,40,.30),0 0 0 1px rgba(11,22,40,.07);color:#0B1628;font-size:16px;line-height:1.5;visibility:hidden;opacity:0;transform:translateY(18px) scale(.96);transform-origin:100% 100%;transition:opacity .18s ease,transform .18s ease,visibility 0s linear .18s}',
    '#dga.open{visibility:visible;opacity:1;transform:none;transition:opacity .22s ease,transform .36s cubic-bezier(.2,.9,.25,1.12)}',
    '#dga *{box-sizing:border-box}',
    '#dga button,#dga input{font-family:inherit}',
    '.dga-h{display:flex;align-items:center;position:relative;overflow:hidden;padding:14px 12px 13px 16px;background:#0B1628;background:linear-gradient(120deg,#0B1628 0%,#122849 100%);color:#fff;border-bottom:3px solid #C72119;flex:0 0 auto}',
    '.dga-h:before{content:"";position:absolute;right:-40px;top:-70px;width:190px;height:190px;border-radius:50%;border:26px solid rgba(255,255,255,.035);pointer-events:none}',
    '.dga-h>*{position:relative}',
    '.dga-h img{width:40px;height:40px;border-radius:50%;flex:0 0 auto;margin-right:12px;background:#fff;object-fit:contain;padding:3px;box-shadow:0 0 0 2px rgba(255,255,255,.16)}',
    '.dga-ht{flex:1;min-width:0;line-height:1.25}',
    '.dga-ht b{display:block;font-size:.98rem;font-weight:800;letter-spacing:.01em}',
    '.dga-st{display:flex;align-items:center;font-size:.72rem;color:rgba(255,255,255,.72);margin-top:3px}',
    '.dga-st i{width:7px;height:7px;border-radius:50%;background:#2BB95C;margin-right:6px;flex:0 0 auto;box-shadow:0 0 0 0 rgba(43,185,92,.6);animation:dgaOn 2.4s infinite}',
    '@keyframes dgaOn{0%{box-shadow:0 0 0 0 rgba(43,185,92,.55)}70%{box-shadow:0 0 0 6px rgba(43,185,92,0)}100%{box-shadow:0 0 0 0 rgba(43,185,92,0)}}',
    '.dga-ib{width:38px;height:38px;border:0;border-radius:10px;background:rgba(255,255,255,.08);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 auto;margin-left:6px;padding:0;transition:background .15s,transform .15s}',
    '.dga-ib:active{transform:scale(.92)}',
    '.dga-ib:hover{background:rgba(255,255,255,.16)}',
    '.dga-b{position:relative;flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:18px 14px 8px;background:#F5F7FA;display:flex;flex-direction:column;scroll-behavior:smooth}',
    '.dga-m{margin:0 0 12px;font-size:.93rem;line-height:1.55;word-wrap:break-word;overflow-wrap:break-word;flex:0 0 auto}',
    '.dga-r{display:flex;align-items:flex-start;flex:0 0 auto;margin:0 0 12px;animation:dgaIn .32s cubic-bezier(.2,.8,.3,1) both}',
    '.dga-av{width:28px;height:28px;border-radius:50%;background:#fff;border:1px solid #DDE4EE;padding:2px;margin:2px 8px 0 0;flex:0 0 auto;object-fit:contain}',
    '.dga-m.bot{flex:1;min-width:0;margin:0;background:#fff;border:1px solid #E3E9F1;border-radius:4px 16px 16px 16px;padding:12px 14px;box-shadow:0 1px 2px rgba(11,22,40,.04),0 6px 16px -10px rgba(11,22,40,.18)}',
    '.dga-r .dga-typing{flex:0 0 auto}',
    '@keyframes dgaIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
    '@keyframes dgaMe{from{opacity:0;transform:translateY(8px) scale(.94)}to{opacity:1;transform:none}}',
    '.dga-m.me{align-self:flex-end;max-width:84%;background:#0B1628;color:#fff;border-radius:16px 16px 4px 16px;padding:10px 14px;white-space:pre-wrap;transform-origin:100% 100%;animation:dgaMe .26s cubic-bezier(.2,.8,.3,1.1) both;box-shadow:0 6px 14px -8px rgba(11,22,40,.5)}',
    '.dga-m p{margin:0 0 8px}.dga-m p:last-child{margin-bottom:0}',
    '.dga-m ul{list-style:none;margin:2px 0 8px;padding:0}',
    '.dga-m ul:last-child{margin-bottom:0}',
    '.dga-m li{position:relative;padding-left:16px;margin:4px 0}',
    '.dga-m ul li:before{content:"";position:absolute;left:2px;top:.62em;width:6px;height:6px;border-radius:1px;background:#C72119}',
    '.dga-m ol{list-style:none;margin:6px 0 8px;padding:0;counter-reset:s}',
    '.dga-m ol li{padding-left:34px;margin:9px 0;counter-increment:s;min-height:24px;animation:dgaIn .3s ease both}',
    '.dga-m ol li:nth-child(1){animation-delay:.12s}.dga-m ol li:nth-child(2){animation-delay:.2s}.dga-m ol li:nth-child(3){animation-delay:.28s}.dga-m ol li:nth-child(4){animation-delay:.36s}.dga-m ol li:nth-child(5){animation-delay:.44s}.dga-m ol li:nth-child(6){animation-delay:.52s}',
    '.dga-m ol li:before{content:counter(s);position:absolute;left:0;top:0;width:24px;height:24px;line-height:24px;text-align:center;border-radius:50%;background:#0B1628;color:#fff;font-size:.74rem;font-weight:800}',
    '.dga-sep{height:1px;background:#E6EBF2;margin:12px 0}',
    '.dga-note{margin-top:10px;padding-top:9px;border-top:1px dashed #CDD6E3;font-size:.8rem;color:#536070}',
    '.dga-warn{margin:0 0 10px;padding:9px 11px;border-radius:10px;background:#FEF3F2;color:#9A1C14;font-size:.83rem;border:1px solid #F7C9C5}',
    '.dga-news{margin-top:8px}',
    '.dga-nw{display:flex;align-items:flex-start;text-align:left;width:100%;border:1px solid #DDE4EE;background:#F9FAFC;border-radius:10px;padding:9px 11px;cursor:pointer;font:inherit;color:inherit;margin-top:7px;transition:border-color .15s,transform .15s,background .15s}',
    '.dga-nw:active{transform:scale(.985)}',
    '.dga-nw:hover{border-color:#1A2E4A}',
    '.dga-nw svg{flex:0 0 auto;margin:3px 10px 0 0;color:#C72119}',
    '.dga-nw small{display:block;color:#536070;font-size:.7rem;margin-bottom:2px}',
    '.dga-nw b{display:block;font-size:.85rem;line-height:1.35;font-weight:700}',
    '.dga-hi-l{display:none!important}',
    '.dga-hz{justify-content:center}',
    '.dga-acts{display:flex;flex-wrap:wrap;margin:8px -3px -3px}',
    '.dga-a{display:inline-flex;align-items:center;margin:3px;padding:10px 12px;border-radius:10px;font-size:.81rem;font-weight:700;line-height:1;text-decoration:none;border:0;cursor:pointer;color:#fff;background:#0B1628;transition:transform .15s,opacity .15s}',
    '.dga-a:hover{transform:translateY(-1px)}',
    '.dga-a svg{margin-right:6px;flex:0 0 auto}',
    '.dga-a.tel{background:#0B1628}.dga-a.wa{background:#1FA855}.dga-a.red{background:#C72119}.dga-a.ocean{background:#1257A8}',
    '.dga-a.ghost{background:#fff;color:#0B1628;border:1px solid #CDD6E3}',
    '.dga-a:active{transform:scale(.97);opacity:.9}',
    '.dga-cta{margin-top:12px;padding:13px;border-radius:14px;background:#0B1628;background:linear-gradient(135deg,#0B1628,#14294A);color:#fff;animation:dgaIn .4s .12s cubic-bezier(.2,.8,.3,1) both}',
    '.dga-cta b{display:block;font-size:.92rem;font-weight:800}',
    '.dga-cta small{display:block;font-size:.74rem;color:rgba(255,255,255,.7);margin:2px 0 11px;line-height:1.4}',
    '.dga-cw{display:flex;align-items:center;justify-content:center;height:46px;border-radius:11px;background:#1FA855;color:#fff;font-size:.92rem;font-weight:800;text-decoration:none;box-shadow:0 8px 18px -8px rgba(31,168,85,.9);transition:transform .15s}',
    '.dga-cw svg{margin-right:8px}',
    '.dga-cw:active,.dga-ct:active{transform:scale(.97)}',
    '.dga-ct{display:flex;align-items:center;justify-content:center;margin-top:8px;height:40px;border-radius:11px;border:1px solid rgba(255,255,255,.22);color:#fff;font-size:.82rem;font-weight:700;text-decoration:none;transition:transform .15s,background .15s}',
    '.dga-ct svg{margin-right:7px}',
    '.dga-ct:hover{background:rgba(255,255,255,.08)}',
    '.dga-ct.solo{background:#C72119;border-color:#C72119;height:46px;margin-top:0}',
    '.dga-typing{display:flex;align-items:center;padding:14px 16px}',
    '.dga-typing i{width:7px;height:7px;margin-right:5px;border-radius:50%;background:#1A2E4A;animation:dgaDot 1.1s infinite ease-in-out}',
    '.dga-typing i:last-child{margin-right:0}',
    '.dga-typing i:nth-child(2){animation-delay:.15s}.dga-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes dgaDot{0%,70%,100%{opacity:.25;transform:translateY(0)}35%{opacity:1;transform:translateY(-5px)}}',
    '.dga-chips{display:flex;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:9px 12px 2px;background:#fff;border-top:1px solid #DDE4EE;flex:0 0 auto;scrollbar-width:none}',
    '.dga-chips::-webkit-scrollbar{display:none}',
    '.dga-chips.off{display:none}',
    '.dga-c{flex:0 0 auto;border:1px solid #CDD6E3;background:#fff;color:#0B1628;border-radius:999px;padding:8px 13px;font-size:.8rem;font-weight:600;cursor:pointer;white-space:nowrap;margin-right:7px;animation:dgaIn .28s ease both;transition:background .15s,border-color .15s,transform .15s}',
    '.dga-c:active{transform:scale(.95)}',
    '.dga-c:hover{border-color:#0B1628;background:#F5F7FA}',
    '.dga-c.yes{background:#0B1628;color:#fff;border-color:#0B1628}',
    '.dga-f{display:flex;align-items:center;padding:9px 12px 12px;background:#fff;flex:0 0 auto}',
    '.dga-chips.off+.dga-f{border-top:1px solid #DDE4EE}',
    '.dga-f input{flex:1;min-width:0;height:46px;border:1.5px solid #DDE4EE;border-radius:12px;padding:0 14px;font-size:16px;color:#0B1628;background:#F9FAFC;outline:none;-webkit-appearance:none;appearance:none;margin:0 8px 0 0}',
    '.dga-f input{transition:border-color .15s,box-shadow .15s,background .15s}',
    '.dga-f input:focus{border-color:#1A2E4A;background:#fff;box-shadow:0 0 0 3px rgba(26,46,74,.12)}',
    '.dga-send{width:46px;height:46px;flex:0 0 auto;border:0;border-radius:12px;background:#C72119;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:background .2s,transform .2s cubic-bezier(.2,.9,.3,1.4);box-shadow:0 6px 14px -6px rgba(199,33,25,.7)}',
    '.dga-send svg{transition:transform .2s}',
    '.dga-send:hover svg{transform:translateX(2px)}',
    '.dga-send:active{transform:scale(.9)}',
    '.dga-send:disabled{background:#E7B4B0;cursor:default;transform:scale(.94);box-shadow:none}',
    '.dga-foot{padding:0 12px 9px;background:#fff;font-size:.68rem;color:#6B7787;text-align:center;flex:0 0 auto}',
    '.dga-hi{align-self:stretch;text-align:center;padding:10px 4px 4px;margin:0 0 6px}',
    '.dga-hi>*{animation:dgaIn .36s cubic-bezier(.2,.8,.3,1) both}',
    '.dga-hi-l{width:62px;height:62px;border-radius:50%;background:#fff;padding:5px;margin:0 auto 10px;display:block;object-fit:contain;box-shadow:0 0 0 1px #DDE4EE,0 10px 22px -10px rgba(11,22,40,.35)}',
    '.dga-hi h4{margin:0 0 4px;font-size:1.18rem;font-weight:800;color:#0B1628;letter-spacing:-.01em;animation-delay:.05s}',
    '.dga-hi p{margin:0 auto 14px;max-width:300px;font-size:.88rem;color:#536070;line-height:1.5;animation-delay:.1s}',
    '.dga-tiles{display:flex;flex-wrap:wrap;margin:0 -4px;text-align:left;animation:none!important}',
    '.dga-t{width:calc(50% - 8px);margin:4px;display:flex;align-items:center;padding:11px 10px;border:1px solid #E3E9F1;border-radius:14px;background:#fff;color:#0B1628;cursor:pointer;font-size:.84rem;font-weight:700;line-height:1.2;text-align:left;box-shadow:0 1px 2px rgba(11,22,40,.04);animation:dgaIn .34s cubic-bezier(.2,.8,.3,1) both;transition:border-color .15s,transform .15s,box-shadow .15s}',
    '.dga-t span{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:10px;background:#0B1628;color:#fff;margin-right:9px;flex:0 0 auto;transition:background .15s}',
    '.dga-t:hover{border-color:#1A2E4A;transform:translateY(-2px);box-shadow:0 10px 18px -12px rgba(11,22,40,.4)}',
    '.dga-t:hover span{background:#C72119}',
    '.dga-t:active{transform:scale(.97)}',
    '#dga :focus-visible{outline:2px solid #1257A8;outline-offset:2px}',
    '@media(max-width:800px){',
    '#dga{left:auto;right:10px;width:360px;max-width:calc(100% - 20px);bottom:calc(78px + env(safe-area-inset-bottom));height:62vh;max-height:500px;border-radius:18px;transform:translateY(26px) scale(.96);transform-origin:80% 100%;box-shadow:0 18px 50px rgba(11,22,40,.38),0 0 0 1px rgba(11,22,40,.10)}',
    '#dga.open{transform:none}',
    '#dga.kb{bottom:auto;max-height:none;transition:none}',
    'html.dga-kb #mcta{display:none!important}',
    '.dga-h{padding:11px 8px 11px 12px}',
    '.dga-h img{width:36px;height:36px;margin-right:10px}',
    '.dga-ib{width:36px;height:36px}',
    '.dga-b{padding:14px 10px 6px}',
    '.dga-m{font-size:.92rem}',
    '.dga-m.bot{padding:11px 12px}',
    '.dga-av{width:26px;height:26px;margin-right:7px}',
    '.dga-f{padding:8px 10px 10px}',
    '.dga-foot{display:none}',
    '.dga-hz{display:none}',
    '.dga-hi-l{display:none}',
    '.dga-hi{padding-top:2px}',
    'html.dga-on #backtop{opacity:0!important;visibility:hidden!important;pointer-events:none!important}',
    'html.dga-on #mcta-ask{background:#C72119}',
    '}',
    '@media(max-width:345px){#dga:not(.kb){bottom:calc(92px + env(safe-area-inset-bottom))}.dga-st{white-space:nowrap;font-size:.66rem}.dga-h img{width:32px;height:32px}}',
    '@media(max-width:800px) and (max-height:520px){#dga{height:auto;top:10px;max-height:none}}',
    'html.dga-on #askbtn{opacity:0;visibility:hidden;pointer-events:none}',
    '@media(prefers-reduced-motion:reduce){#dga,#dga.open{transition:none}#dga *{animation:none!important;transition:none!important}.dga-b{scroll-behavior:auto}.dga-typing i{opacity:.6}}'
  ].join('\n');

  function buildUI() {
    if (root) return;
    var st = el('style'); st.id = 'dga-css'; st.textContent = CSS; document.head.appendChild(st);
    root = el('section'); root.id = 'dga'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Sendika Asistanı'); root.setAttribute('aria-hidden', 'true');
    var h = el('div', 'dga-h');
    var logo = el('img'); logo.alt = ''; logo.width = 40; logo.height = 40;
    try { if (typeof LOGOIMG === 'string' && LOGOIMG) logo.src = LOGOIMG; } catch (e) {}
    var ht = el('div', 'dga-ht'); ht.appendChild(el('b', '', 'Sendika Asistanı')); var st2 = el('span', 'dga-st'); st2.appendChild(el('i')); st2.appendChild(document.createTextNode('Çevrimiçi · 7/24 yanınızda')); ht.appendChild(st2);
    var rb = el('button', 'dga-ib'); rb.type = 'button'; rb.title = 'Sohbeti temizle'; rb.setAttribute('aria-label', 'Sohbeti temizle'); rb.appendChild(svg(IC.reset, 17));
    var cb = el('button', 'dga-ib'); cb.type = 'button'; cb.title = 'Kapat'; cb.setAttribute('aria-label', 'Asistanı kapat'); cb.appendChild(svg(IC.close, 18));
    if (logo.src) h.appendChild(logo);
    h.appendChild(ht); h.appendChild(rb); h.appendChild(cb);
    body = el('div', 'dga-b'); body.setAttribute('aria-live', 'polite');
    chipsEl = el('div', 'dga-chips off');
    var f = el('form', 'dga-f'); f.setAttribute('autocomplete', 'off'); f.setAttribute('novalidate', '');
    inp = el('input'); inp.type = 'text'; inp.placeholder = 'Sorunuzu yazın…'; inp.setAttribute('aria-label', 'Sorunuz'); inp.maxLength = 300; inp.setAttribute('enterkeyhint', 'send'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocapitalize', 'sentences');
    sendBtn = el('button', 'dga-send'); sendBtn.type = 'button'; sendBtn.setAttribute('aria-label', 'Gönder'); sendBtn.appendChild(svg(IC.send, 20)); sendBtn.disabled = true;
    f.appendChild(inp); f.appendChild(sendBtn);
    var foot = el('div', 'dga-foot', 'Yazdıklarınız kaydedilmez, hiçbir yere gönderilmez.');
    root.appendChild(h); root.appendChild(body); root.appendChild(chipsEl); root.appendChild(f); root.appendChild(foot);
    document.body.appendChild(root);

    cb.addEventListener('click', function () { close(); });
    rb.addEventListener('click', function () { clearChat(); });
    inp.addEventListener('input', function () { sendBtn.disabled = !inp.value.trim(); });
    function gonder(e) { if (e) e.preventDefault(); var v = inp.value.trim(); if (!v || busyT) return; inp.value = ''; sendBtn.disabled = true; ask(v); setTimeout(toEnd, 50); }
    f.addEventListener('submit', gonder);
    sendBtn.addEventListener('click', gonder);
    inp.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.keyCode === 13) && !e.isComposing && e.keyCode !== 229) gonder(e); });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Esc') { e.stopPropagation(); close(); } });
    var baseH = window.innerHeight, baseW = window.innerWidth;
    var setKb = function (on, top, hh) {
      var de = document.documentElement;
      if (on) {
        if (!/ kb/.test(root.className)) root.className += ' kb';
        if (!/ dga-kb/.test(de.className)) de.className += ' dga-kb';
        root.style.height = hh + 'px'; root.style.top = top + 'px';
      } else {
        root.className = root.className.replace(/ ?kb/g, ''); de.className = de.className.replace(/ ?dga-kb/g, '');
        root.style.height = ''; root.style.top = '';
      }
    };
    var fit = function () {
      if (window.innerWidth !== baseW) { baseW = window.innerWidth; baseH = window.innerHeight; }
      if (window.innerHeight > baseH) baseH = window.innerHeight;
      if (!opened || !mq.matches) { setKb(false); return; }
      var vv = window.visualViewport, vh = vv ? vv.height : window.innerHeight, vt = vv ? vv.offsetTop : 0;
      var kb = (baseH - vh) > 120 || (!vv && document.activeElement === inp && baseH === window.innerHeight && /iP(hone|od|ad)/.test(navigator.userAgent));
      if (!kb) { setKb(false); return; }
      if (!vv && baseH === window.innerHeight) { setKb(true, 8, Math.max(220, Math.round(baseH * 0.46))); toEnd(); return; }
      var hh = Math.max(200, Math.min(vh - 16, 500));
      setKb(true, Math.max(vt + 4, vt + vh - hh - 8), hh);
      toEnd();
    };
    root._fit = fit;
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', fit); window.visualViewport.addEventListener('scroll', fit); }
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', function () { setTimeout(function () { baseW = window.innerWidth; baseH = window.innerHeight; fit(); }, 350); });
    var later = function () { setTimeout(fit, 60); setTimeout(fit, 350); setTimeout(fit, 700); };
    inp.addEventListener('focus', later); inp.addEventListener('blur', later);
    sendBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });
  }

  function toEnd() { body.scrollTop = body.scrollHeight; }
  function renderText(box, t) {
    String(t || '').split(/\n{2,}/).forEach(function (block) {
      var ul = null, p = null;
      block.split('\n').forEach(function (ln) {
        if (/^•\s?/.test(ln)) { if (!ul) { ul = el('ul'); box.appendChild(ul); p = null; } ul.appendChild(el('li', '', ln.replace(/^•\s?/, ''))); }
        else { ul = null; if (!p) { p = el('p'); box.appendChild(p); } else p.appendChild(el('br')); p.appendChild(document.createTextNode(ln)); }
      });
    });
  }
  function okHref(h) { return /^(https:\/\/|tel:\+?[0-9]+$|mailto:[^\s<>"']+$)/i.test(String(h || '')); }
  function actEl(a) {
    if (a.href && !okHref(a.href)) return null;
    var n = a.href ? el('a', 'dga-a ' + (a.kind || '')) : el('button', 'dga-a ' + (a.kind || ''));
    var hr = a.href || '';
    var icon = a.kind === 'tel' ? IC.tel : a.kind === 'wa' ? IC.wa : /^mailto:/.test(hr) ? IC.mail : /google\.com\/maps/.test(hr) ? IC.map : /youtu/.test(hr) ? IC.play : a.go ? IC.go : a.ext ? IC.ext : null;
    if (icon) n.appendChild(svg(icon, 15));
    n.appendChild(document.createTextNode(a.t));
    if (a.href) { n.href = a.href; if (a.ext) { n.target = '_blank'; n.rel = 'noopener'; } }
    else { n.type = 'button'; n.addEventListener('click', function () { leaveTo(function () { try { if (typeof sGo === 'function') sGo(a.go); } catch (e) {} }); }); }
    return n;
  }
  function leaveTo(fn) {
    if (mq.matches && opened) close();
    fn();
  }
  function openNews(id) {
    leaveTo(function () {
      try {
        if (typeof sGo === 'function') sGo('haberler');
        setTimeout(function () { try { if (typeof openHaber === 'function') openHaber(id); } catch (e) {} }, 260);
      } catch (e) {}
    });
  }
  function logoSrc() { try { return typeof LOGOIMG === 'string' ? LOGOIMG : ''; } catch (e) { return ''; } }
  function addWelcome(a) {
    var w = el('div', 'dga-m dga-hi'), ls = logoSrc();
    if (ls) { var lg = el('img', 'dga-hi-l'); lg.alt = ''; lg.src = ls; w.appendChild(lg); }
    w.appendChild(el('h4', '', 'Size nasıl yardımcı olalım?'));
    w.appendChild(el('p', '', 'Bir konuya dokunun ya da sorunuzu kendi cümlelerinizle yazın.'));
    var g = el('div', 'dga-tiles');
    TILES.forEach(function (t, i) {
      var b = el('button', 'dga-t'); b.type = 'button'; b.style.animationDelay = (0.14 + i * 0.05) + 's';
      var ic = el('span'); ic.appendChild(svg(t.i, 17)); b.appendChild(ic); b.appendChild(document.createTextNode(t.t));
      b.addEventListener('click', function () { if (!busyT) ask(t.q); });
      g.appendChild(b);
    });
    w.appendChild(g);
    var hz = siteData(), ha = el('div', 'dga-acts dga-hz');
    [{ t: 'Hemen üye ol', go: 'uye', kind: 'red' }].concat(contactActs(hz).slice(hz.waHref ? 1 : 0)).forEach(function (x) { var n = actEl(x); if (n) ha.appendChild(n); });
    w.appendChild(ha); body.appendChild(w); setChips([]); body.scrollTop = 0;
  }
  function botRow(m) {
    var r = el('div', 'dga-r'), ls = logoSrc();
    if (ls) { var av = el('img', 'dga-av'); av.alt = ''; av.src = ls; r.appendChild(av); }
    r.appendChild(m); return r;
  }
  function addBot(a) {
    if (a.welcome) return addWelcome(a);
    var m = el('div', 'dga-m bot');
    if (a.warn) m.appendChild(el('div', 'dga-warn', a.warn));
    (a.parts || [a]).forEach(function (pt, k) {
      if (pt.t) { if (k) m.appendChild(el('div', 'dga-sep')); renderText(m, pt.t); }
      if (pt.steps) { var ol = el('ol'); pt.steps.forEach(function (s) { ol.appendChild(el('li', '', s)); }); m.appendChild(ol); }
      if (pt.tail) renderText(m, pt.tail);
      if (pt.news && pt.news.length) {
        var nw = el('div', 'dga-news');
        pt.news.forEach(function (n) {
          var b = el('button', 'dga-nw'); b.type = 'button'; b.appendChild(svg(IC.news, 16));
          var tx = el('span'); if (n.date) tx.appendChild(el('small', '', n.date)); tx.appendChild(el('b', '', n.title)); b.appendChild(tx);
          b.addEventListener('click', function () { openNews(n.id); }); nw.appendChild(b);
        });
        m.appendChild(nw);
      }
    });
    if (a.offerText) renderText(m, a.offerText);
    if (a.legal) m.appendChild(el('div', 'dga-note', a.legal));
    if (a.cta) {
      var cb = el('div', 'dga-cta'); cb.appendChild(el('b', '', a.cta.title)); cb.appendChild(el('small', '', a.cta.sub));
      if (a.cta.wa && okHref(a.cta.wa)) { var w1 = el('a', 'dga-cw'); w1.href = a.cta.wa; w1.target = '_blank'; w1.rel = 'noopener'; w1.appendChild(svg(IC.wa, 18)); w1.appendChild(document.createTextNode('WhatsApp\'tan yazın')); cb.appendChild(w1); }
      if (okHref(a.cta.tel)) { var t1 = el('a', 'dga-ct' + (a.cta.wa ? '' : ' solo')); t1.href = a.cta.tel; t1.appendChild(svg(IC.tel, 16)); t1.appendChild(document.createTextNode('ya da arayın: ' + a.cta.telT)); cb.appendChild(t1); }
      m.appendChild(cb);
    }
    if (a.acts && a.acts.length) { var ac = el('div', 'dga-acts'); a.acts.forEach(function (x) { var n = x && (x.href || x.go) ? actEl(x) : null; if (n) ac.appendChild(n); }); if (ac.firstChild) m.appendChild(ac); }
    if (!m.firstChild) return;
    var row = botRow(m); body.appendChild(row);
    setChips(a.chips || []);
    if (row.offsetHeight > body.clientHeight - 40) body.scrollTop = row.offsetTop - 12; else toEnd();
  }
  function setChips(list) {
    chipsEl.textContent = '';
    (list || []).forEach(function (c, i) { var b = el('button', 'dga-c' + (c === 'Evet' ? ' yes' : ''), c); b.type = 'button'; b.style.animationDelay = (0.1 + i * 0.06) + 's'; b.addEventListener('click', function () { if (!busyT) ask(c); }); chipsEl.appendChild(b); });
    chipsEl.className = 'dga-chips' + (list && list.length ? '' : ' off');
    chipsEl.scrollLeft = 0;
  }
  function ask(q) {
    if (busyT) return;
    body.appendChild(el('div', 'dga-m me', maskText(q)));
    setChips([]);
    var ty = el('div', 'dga-m bot dga-typing'); ty.setAttribute('aria-label', 'Yazıyor');
    ty.appendChild(el('i')); ty.appendChild(el('i')); ty.appendChild(el('i'));
    var tr = botRow(ty); body.appendChild(tr); toEnd();
    var a;
    try { a = brain.respond(q); } catch (e) { a = { id: 'hata', t: 'Bir sorun oluştu. Lütfen sorunuzu tekrar yazın.' }; }
    var len = (a.t || '').length + (a.steps ? 160 : 0);
    var wait = reduce ? 100 : Math.min(1100, 320 + len * 1.1 + Math.random() * 200);
    busyT = setTimeout(function () { busyT = null; if (tr.parentNode) tr.parentNode.removeChild(tr); addBot(a); }, wait);
  }
  function clearChat() {
    if (busyT) { clearTimeout(busyT); busyT = null; }
    body.textContent = ''; brain.reset(); addBot(brain.greet());
    if (!mq.matches) inp.focus();
  }
  function open(q, focus) {
    buildUI();
    if (!opened) {
      opened = true; lastFocus = document.activeElement;
      root.classList.add('open'); root.setAttribute('aria-hidden', 'false');
      document.documentElement.classList.add('dga-on');
      if (root._fit) root._fit();
      if (!body.firstChild && !q) addBot(brain.greet());
    }
    if (q) ask(String(q));
    if (focus || !mq.matches) { try { inp.focus({ preventScroll: true }); } catch (e) { try { inp.focus(); } catch (e2) {} } }
    return false;
  }
  function close() {
    if (!opened) return;
    opened = false;
    root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('dga-on');
    try { inp.blur(); } catch (e) {}
    if (root._fit) root._fit();
    if (!mq.matches) { try { if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  function toggle(q) { if (opened && !q) close(); else open(q); return false; }
  window.DGAsistan = { open: open, close: close, toggle: toggle, isOpen: function () { return opened; }, brain: brain };
})();

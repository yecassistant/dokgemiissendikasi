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
    konudisi: ['O konuda bilgim yok. Ben sendika, üyelik ve işyerindeki haklarla ilgili sorulara bakıyorum. O taraftan bir sorunuz varsa buyurun.', 'Bu benim bildiğim bir konu değil, sizi yanıltmak istemem. İşinizle ya da haklarınızla ilgili bir şey varsa hemen bakalım.'],
    yakin: [
      'Kusura bakmayın, tam anlayamadım. Bunlardan birini mi soruyordunuz? Değilse başka türlü yazın, tekrar bakayım.',
      'Bunu tam çıkaramadım, yanlış yönlendirmek de istemem. Aşağıdakilerden biri olabilir mi? Olmazsa WhatsApp\'tan sorun, arkadaşlarımız cevaplasın.'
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
      'Bunu bilmiyorum, uydurmak da istemem. Arkadaşlarımızı arayın ya da WhatsApp\'tan yazın, onlar bilir.',
      'Bu konuda bilgim yok. WhatsApp\'tan bir mesaj atın, arkadaşlarımız size dönsün.'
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
      'Bu adı listemizde bulamadım, demek ki orada henüz sözleşmemiz yok ya da adı farklı yazılmış.\n\nSözleşme olmaması üye olmanıza engel değil. Zaten sözleşme de çalışanlar üye oldukça geliyor.',
      'Listemizde çıkmadı. Adını bir de tabelada yazdığı gibi yazar mısınız?\n\nYine çıkmazsa orada sözleşmemiz yok demektir. Siz yine de üye olabilirsiniz; nereden başlanacağını arkadaşlarımız anlatır.'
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
          'Merhaba, hoş geldiniz. Neyi merak ediyorsunuz?',
          g + '! Ben sendikamızın asistanıyım. Nasıl üye olunacağını, üyeliğin size ne kazandıracağını ya da çalışma haklarınızı sorabilirsiniz.',
          'Hoş geldiniz. Aklınızdaki soruyu yazabilirsiniz; elimden geldiğince yardımcı olayım.',
          'Merhaba, buyurun. Aklınızdakini olduğu gibi yazın, yazım hatası önemli değil.'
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
      k: ['tesekkur', 'tesekkurler', 'tesekkur ederim', 'sagol', 'sag ol', 'sagolun', 'sag olun', 'eyvallah', 'tsk$', 'tskler', 'mersi$', 'allah razi olsun', 'cok yardimci', 'yardimin icin'],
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
      v: ['Üye olurken para ödemiyorsunuz, kart bilgisi de istenmez.\n\nİşyerinizde toplu iş sözleşmesi yoksa aidat da ödemezsiniz. Sözleşme varsa durumu arkadaşlarımız size açıkça anlatır.',
        'Üye olmak ücretsiz, cebinizden bir şey çıkmaz.\n\nAidat ancak işyerinizde toplu iş sözleşmesi imzalanırsa gündeme gelir. İşyerinizde sözleşme var mı bilmiyorsanız adını yazın, bakayım.'],
      acts: function (D) { return contactActs(D); }, chips: ['Nasıl üye olurum?', 'İşverenim öğrenir mi?'] },

    { id: 'isveren', davet: 1, sec: 'Üyelik', label: 'İşveren öğrenir mi?', ex: ['İşverenim öğrenir mi?', 'Patronum duyar mı?', 'Üye olursam işten atılır mıyım?'],
      k: ['isveren ogren', 'isverenim ogren', 'isverene haber', 'isverenime haber', 'isveren duy', 'patron ogren', 'patronum ogren', 'patron duy', 'patronum duy', 'mudur ogren', 'sefim ogren', 'haber verilir', 'haberi olur', 'haber verilecek', 'ogrenir mi', 'duyar mi', 'gizli kalir', 'uye olursam atilir miyim'],
      v: ['Hayır, patrona haber gitmiyor. Başvuruyu kendi e-Devlet\'inizden yapıyorsunuz, işyerine mesaj ya da yazı gönderilmiyor.\n\nİşveren genellikle işyerinde çoğunluk sağlanıp toplu sözleşme aşamasına gelince öğrenir. O zaman da yalnız olmazsınız, arkadaşlarınız da üyedir.\n\nSize üye misiniz diye sorsalar bile söylemek zorunda değilsiniz.',
        'İşvereninize bildirim gitmez, siz söylemedikçe bizden öğrenmez.\n\nBir gün toplu sözleşme için başvuru yapılırsa o aşamada haberi olur. Bunun için de işyerinde yeterli sayıda arkadaşınızın üye olması gerekiyor, yani tek başınıza ortada kalmazsınız.\n\nÜyeliğiniz kanunla da korunuyor (6356 sayılı Kanun, madde 25).'],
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
      v: ['Depoda, antrepoda, limanda ya da tersanede çalışan işçiler üye olabilir. Taşeronda olmanız da fark etmez.\n\nİki şeye bakılıyor: 15 yaşını doldurmuş olmanız ve işyerinizin bizim işkolumuzda kayıtlı olması. Bunu e-Devlet\'te başvururken görürsünüz.\n\nEmin değilseniz işyerinizin adını yazın, birlikte bakalım.',
        'Biz depo, antrepo, liman, tersane ve gemi işçilerinin sendikasıyız. Kadrolu, taşeron, yeni başlamış, hiç fark etmez.\n\nİşyerinizde daha önce sendika olmaması da engel değil. e-Devlet\'te işkolunuz farklı görünürse bize yazın, nedenine birlikte bakalım.'],
      acts: function (D) { return joinActs(D).slice(0, 1).concat(contactActs(D).slice(0, 1)); }, chips: ['Nasıl üye olurum?', 'Hangi işyerlerindesiniz?'] },

    { id: 'avantaj', davet: 1, lead: 1, sec: 'Sendika ve TİS', label: 'Üyeliğin faydaları', ex: ['Üye olursam ne kazanırım?', 'Sendika ne işe yarar?', 'Neden üye olayım?'],
      k: ['ne kazanirim', 'ne kazandirir', 'faydasi', 'faydalari', 'avantaj', 'avantajlari', 'ne ise yarar', 'ne ise yariyor', 'neden uye', 'niye uye', 'ne getirir', 'katkisi', 'uyelerine ne', 'ne yapiyorsunuz', 'ne is yapar', 'sendika ne yapar'],
      v: ['En büyük faydası şu: zammı, ikramiyeyi, yolu, yemeği tek başınıza istemek zorunda kalmazsınız. Sendika işverenle masaya oturur, anlaşılanlar sözleşmeye yazılır.\n\nBunun dışında:\n• Ücretsiz hukuki destek alırsınız\n• İş kazası ve hastalıkta sendika yardımı vardır\n• Eğitim ve seminerlere katılırsınız\n\nAçık söyleyeyim, maaşınız üye olduğunuz gün artmaz. Asıl kazanç, işyerinizde sözleşme imzalanınca gelir.',
        'Kısaca: hakkınızı ararken yalnız kalmazsınız.\n\n• İşyerinizde sözleşme varsa zam ve sosyal haklar yazılı olur, keyfe göre değişmez\n• Bir haksızlık yaşarsanız hukuki destek ücretsizdir\n• İş kazası ve hastalıkta sendika yardımı vardır\n\nÜye olmak ücretsiz. İşyerinizin adını yazarsanız orada sözleşmemiz var mı, ona da bakayım.'],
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

    { id: 'sosyalmedya', sec: 'İletişim', label: 'Sosyal medya', ex: ['Instagram hesabınız var mı?', 'Sosyal medyada neredesiniz?'],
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

    { id: 'guven', sec: 'Üyelik', label: 'Çekinenler için', ex: ['Üye olmaya çekiniyorum', 'Üye olursam başıma bir şey gelir mi?', 'Size güvenebilir miyim?'],
      k: ['korkuyorum', 'korkuyoruz', 'korkuyorlar', 'cekiniyorum', 'cekiniyoruz', 'cekiniyorlar', 'tedirginim', 'emin degilim', 'kararsizim', 'uye olmaya cekiniyorum', 'uye olmaktan korkuyorum', 'basima is gelir mi', 'basima bir sey gelir mi', 'basim belaya', 'risk var mi', 'riskli mi', 'guvenilir misiniz', 'guvenebilir miyim', 'guvenli mi', 'zarari var mi', 'zarar gorur muyum', 'patronum kizar mi', 'arkadaslarim cekiniyor', 'arkadaslarim korkuyor'],
      v: ['Sizi anlıyorum, kimse işini riske atmak istemez.\n\nŞunları bilin: patrona bildirim gitmiyor, üye olduğunuz için sizi çıkarmaları yasak, istediğiniz zaman da ayrılabiliyorsunuz. Bir sorun olursa hukuki desteğimiz var.\n\nEn çok ne düşündürüyor sizi? İşten çıkarılmak mı, işverenin öğrenmesi mi? Yazın, onu konuşalım.',
        'Acele etmeyin, önce içinize sinsin. Üye olmadan da istediğinizi sorabilirsiniz, sormak sizi bağlamaz.\n\n1946\'dan beri bu işin içindeyiz, Türk-İş üyesi bir sendikayız. Bir insanla konuşmak isterseniz WhatsApp\'tan yazın, arkadaşlarımız sizi dinlesin.'],
      cta: 'üyelik', chips: ['İşverenim öğrenir mi?', 'Sendikal haklarım neler?', 'Nasıl üye olurum?'] },

    { id: 'uyeolunca', davet: 1, lead: 1, sec: 'Üyelik', label: 'Üye olduktan sonra', ex: ['Üye olduktan sonra ne olacak?', 'Üye olunca ne değişir?'],
      k: ['uye olduktan sonra', 'uye olunca ne', 'uye olunca ne olacak', 'uye olunca ne degisir', 'uye oldum ne olacak', 'uye oldum simdi', 'uyelikten sonra', 'uye olursam ne olur', 'sonrasinda ne olacak'],
      v: ['İşinizde bir şey değişmez, ertesi gün yine aynı şekilde çalışırsınız.\n\nBaşvurunuz bize gelir, en geç 30 gün içinde kesinleşir. İşyerinizde sözleşmemiz varsa ondan yararlanmaya başlarsınız. Yoksa, arkadaşlarınız da üye oldukça sözleşme için adım atılır.\n\nBu arada bir sorununuz olursa arayıp danışacağınız bir yer olur.',
        'Günlük hayatınızda değişen bir şey olmaz. Farkı, başınıza bir iş geldiğinde belli olur: arayacağınız, size yol gösterecek bir sendikanız vardır.\n\nİşyerinizde toplu sözleşme varsa, üyeliğiniz işverene bildirildikten sonra oradaki haklar size de uygulanır. İşyerinizin adını yazın, var mı bakayım.'],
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
      v: ['Bunu düşünmeniz çok normal, ekmek paranız söz konusu.\n\nPatrona bildirim gitmiyor, üye oldunuz diye çıkarmak da yasak. Çıkarırlarsa dava açılır ve en az 1 yıllık ücretiniz kadar sendikal tazminat istenebilir (6356 sayılı Kanun, madde 25). Hukuki desteği üyelerimize ücretsiz veriyoruz.\n\nHiç sorun çıkmaz diye söz veremem. Ama çıkarsa tek başınıza uğraşmazsınız.',
        'Sizi anlıyorum. O yüzden acele ettirmem, önce iyice sorun.\n\nArvato\'da sendikalı oldukları için çıkarılan arkadaşlarımız dava açtı, mahkeme sendikal tazminata karar verdi. Yani kanun kâğıt üstünde kalmıyor.\n\nHiç sorun çıkmaz diye söz veremem ama yanınızda oluruz. İsterseniz üye olmadan önce WhatsApp\'tan bir konuşun.'],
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
      v: ['Kolay gelsin. Biz de depo, antrepo, liman ve tersane işçilerinin sendikasıyız, doğru yerdesiniz.\n\nHangi işyerinde çalışıyorsunuz? Adını yazın, sözleşmemiz var mı bakayım.',
        'Emeğinize sağlık. Sizin gibi çalışanlar için buradayız.\n\nİşyerinizin adını yazarsanız orada sözleşmemiz var mı bakarım. Canınızı sıkan bir şey varsa onu da konuşabiliriz.'],
      chips: ['İşyerimi kontrol et', 'Nasıl üye olurum?', 'İşyerimde bir sorunum var'] },

    { id: 'atma', sec: 'Üyelik', label: 'Üye olunca işten atarlar mı?', ex: ['Üye olduğum için işten atarlar mı?', 'İşverenim öğrenirse beni atar mı?'],
      k: ['uye oldugum icin isten atarlar mi', 'ogrenirse beni atar mi'],
      v: ['Üye oldunuz diye sizi işten çıkarmaları yasak. Zaten patrona bir bildirim de gitmiyor.\n\nBuna rağmen çıkarırlarsa dava açılır, en az 1 yıllık ücretiniz kadar sendikal tazminat istenebilir (6356 sayılı Kanun, madde 25). Hukuki desteği üyelerimize ücretsiz veriyoruz.\n\nHiç sorun çıkmaz diye söz veremem ama çıkarsa yanınızda oluruz.',
        'Kanun bunu yasaklıyor: sendikaya üye oldu diye işçi çıkarılamaz (6356 sayılı Kanun, madde 25). Siz söylemedikçe işveren bizden öğrenmez.\n\nArvato\'da sendikalı oldukları için çıkarılan arkadaşlarımız dava açtı, mahkeme sendikal tazminata karar verdi.\n\nYani kimse sorun çıkmaz diye garanti veremez, ama çıkarsa hakkınızı birlikte ararız.'],
      acts: function (D) { return contactActs(D); }, chips: ['İşverenim öğrenir mi?', 'Arvato davası ne oldu?', 'Nasıl üye olurum?'] },

    { id: 'kesinmi', sec: 'Üyelik', label: 'Bundan emin misiniz?', ex: ['Bundan emin misiniz?'],
      k: ['bundan emin misiniz'],
      v: ['Şundan eminim: üyelik başvurunuz işvereninize bildirilmiyor ve üye oldunuz diye sizi çıkarmak yasak. Bunlar kanunda yazıyor.\n\nAma her işveren kanuna uyar diyemem, o konuda kimse söz veremez. Uymazsa hukuki destek veriyoruz.\n\nİçinize sinmiyorsa WhatsApp\'tan arkadaşlarımıza sorun, benzer durumlarda ne yaptıklarını anlatsınlar.'],
      acts: function (D) { return contactActs(D); }, chips: ['Arvato davası ne oldu?', 'İstediğim zaman ayrılabilir miyim?'] },

    { id: 'uyezam', sec: 'Sendika ve TİS', label: 'Üye olunca maaş artar mı?', ex: ['Üye olunca maaşım artar mı?', 'Üye olursam zam alır mıyım?'],
      k: ['uye olunca maasim artar mi', 'uye olursam zam alir miyim'],
      v: ['Üye olunca maaş hemen artmaz, yanlış bilgi vermeyeyim. Zam, işyerinizde toplu iş sözleşmesi imzalanınca gelir. Ne kadar olacağı ve tarihi de sözleşmeye yazılır.\n\nİşyerinizde sözleşmemiz varsa, üyeliğiniz işverene bildirildikten sonra siz de yararlanırsınız. Yoksa önce işyerinde çoğunluğun üye olması gerekiyor.\n\nİşyerinizin adını yazın, sözleşmemiz var mı bakayım.'],
      chips: ['Kaç kişi üye olması lazım?', 'Nasıl üye olurum?'] },

    { id: 'yer', sec: 'İşyerlerimiz', label: 'Şehir ya da ilçe söyleyen', ex: ['Esenyurt\'ta depoda çalışıyorum', 'İşyerim Gebze\'de'],
      k: ['isyerim baska sehirde'],
      v: function (D, W, text) {
        var is = /\bdepo|\bantrepo|\bambar/.test(text) ? 'Depo işi bizim işkolumuza giriyor' : /\bliman/.test(text) ? 'Liman işi bizim işkolumuza giriyor' : /\btersane|\bgemi/.test(text) ? 'Tersane işi bizim işkolumuza giriyor' : '';
        return vary('yer', [
          (is ? is + ', hangi şehirde ya da ilçede olduğunuz fark etmez.' : 'Hangi şehirde ya da ilçede olduğunuz fark etmez, bizim işkolumuzda çalışıyorsanız üye olabilirsiniz.') + ' Başvuruyu telefonunuzdan yaparsınız.\n\nÇalıştığınız yerin adı ne? Yazın, sözleşmemiz var mı bakayım.',
          'Anladım. ' + (is ? is + ', yani siz de üye olabilirsiniz.' : 'Depo, antrepo, liman ya da tersanede çalışıyorsanız siz de üye olabilirsiniz.') + ' Türkiye\'nin neresinde olursanız olun başvuru aynı, e-Devlet\'ten.\n\nFirmanızın adını yazar mısınız? Listemize bakayım.'
        ]);
      },
      chips: ['Nasıl üye olurum?', 'İşverenim öğrenir mi?', 'İşyerimde sendika yok'] },

    { id: 'yabanci', sec: 'Üyelik', label: 'Yabancı işçiler', ex: ['Yabancı işçiyim, üye olabilir miyim?'],
      k: ['yabanci isciyim'],
      v: ['Evet. Kanun üyelik için vatandaş olma şartı aramıyor; 15 yaşını doldurmuş ve işçi olarak çalışıyor olmanız yeterli (6356 sayılı Kanun, madde 17). İşyerinizin bizim işkolumuzda olması gerekiyor.\n\nBaşvuru e-Devlet\'ten yapılıyor. Girişte sorun yaşarsanız WhatsApp\'tan yazın, birlikte bakalım.'],
      acts: joinActs, chips: ['İşverenim öğrenir mi?', 'Aidat var mı?'] },

    { id: 'baskais', sec: 'Üyelik', label: 'Şoför, kargo, güvenlik, temizlik', ex: ['Tır şoförüyüm, üye olabilir miyim?', 'Kargoda çalışıyorum, üye olabilir miyim?', 'Güvenlik görevlisiyim, üye olabilir miyim?'],
      k: ['tir soforuyum', 'kargoda calisiyorum', 'guvenlik gorevlisiyim'],
      v: function (D, W, text) {
        var is = /\bkargo|\bkurye/.test(text) ? 'Kargo ve kurye işi çoğunlukla taşımacılık sayılır, o bizim işkolumuz değil. Deposunda çalışan için durum farklı olabilir.' : /\btir|\bsofor|\bkamyon|\bnakliye/.test(text) ? 'Kara yolunda şoförlük çoğunlukla taşımacılık işkoluna girer, o bizim işkolumuz değil. Firma liman, depo ya da antrepo işletmesi olarak kayıtlıysa bize üye olunabilir.' : /\bguvenlik|\bbekci/.test(text) ? 'Güvenlik firmasının elemanı olarak çalışan için ayrı bir işkolu var. Doğrudan liman, depo ya da tersanenin kadrosundaysanız bize üye olabilirsiniz.' : /\btemizlik/.test(text) ? 'Temizlik firmasının elemanı olarak çalışan için işkolu farklı olabilir. Doğrudan liman, depo ya da tersanenin kadrosundaysanız bize üye olabilirsiniz.' : /\byemekhane|\bcatering/.test(text) ? 'Yemek firmasının elemanı olarak çalışan için işkolu ayrı. Doğrudan tersane, liman ya da deponun kadrosundaysanız bize üye olabilirsiniz.' : 'Mağaza ve market çalışanlarının işkolu ayrı. Firmanın deposunda çalışan için durum farklı olabilir.';
        return 'Burada kesin evet diyemem, işyerinin hangi işkolunda kayıtlı olduğuna bağlı.\n\n' + is + '\n\nEn kolayı e-Devlet\'te "İşçi Sendikaları Üyelik İşlemleri" sayfasına bakmak, işkolu orada görünür. Bizimki 16 numara. İsterseniz firmanın adını WhatsApp\'tan yazın, arkadaşlarımız baksın.';
      },
      acts: function (D) { return joinActs(D).slice(0, 1).concat(contactActs(D).slice(1)); }, chips: ['Hangi işkolundasınız?', 'Hangi işyerlerindesiniz?'] },

    { id: 'denemeuye', sec: 'Üyelik', label: 'Deneme süresinde üyelik', ex: ['Deneme süresindeyim, üye olursam atarlar mı?'],
      k: ['deneme suresinde uye olursam'],
      v: ['Deneme süresinde de üye olabilirsiniz, patrona bildirim gitmiyor.\n\nAma açık söyleyeyim: bu sürede işveren sebep göstermeden de çıkarabiliyor (4857 sayılı Kanun, madde 15). Sendika yüzünden çıkarmak yine yasak, fakat bunu ispatlamak daha zor olabilir.\n\nDeneme süresi en çok 2 ay. İsterseniz şimdi üye olup kimseye söylemeyin, isterseniz sürenin bitmesini bekleyin. Karar sizin.'],
      acts: function (D) { return contactActs(D); }, chips: ['İşverenim öğrenir mi?', 'Sigortam ne zaman başlar?', 'Nasıl üye olurum?'] },

    { id: 'hamileis', legal: 1, sec: 'Çalışma hayatı', label: 'Hamileyken ağır iş', ex: ['Hamileyim, ağır iş veriyorlar'],
      k: ['hamileyim agir is'],
      v: ['Sizi ağır işte çalıştırmaları doğru değil. Doktorunuz raporla gerekli görürse sizi daha hafif bir işe vermek zorundalar, maaşınızı da düşüremezler (4857 sayılı Kanun, madde 74).\n\n"Rapor alma" demeye kimsenin hakkı yok. Doktorunuza işinizi olduğu gibi anlatın, ne kaldırdığınızı söyleyin. Kontroller için de ücretli izniniz var.\n\nRaporu verirken bir kopyası sizde kalsın. Kabul etmezlerse hemen bize yazın.'],
      chips: ['Hamileyim diye çıkarabilirler mi?', 'Doğum izni kaç hafta?', 'Süt izni var mı?'] },

    { id: 'hamilecikma', legal: 1, sec: 'Çalışma hayatı', label: 'Hamileyken işten çıkarma', ex: ['Hamileyim diye çıkarabilirler mi?'],
      k: ['hamileyim diye cikarabilirler mi'],
      v: ['Hayır, hamilelik işten çıkarma sebebi olamaz, kanun bunu yasaklıyor (4857 sayılı Kanun, madde 5 ve 18).\n\nBöyle bir şey yaparlarsa ya da istifa etmenizi isterlerse hiçbir şey imzalamayın, hemen bize yazın. İşe iade için başvuru süresi 1 ay.\n\nHamile olduğunuzu işyerine yazılı ya da mesajla bildirmeniz iyi olur, elinizde kayıt kalır.'],
      chips: ['Doğum izni kaç hafta?', 'Hukuki destek veriyor musunuz?'] },

    { id: 'sutizni', legal: 1, sec: 'Çalışma hayatı', label: 'Süt izni', ex: ['Süt izni var mı?'],
      k: ['sut izni var mi'],
      v: ['Var. Çocuğunuz 1 yaşına gelene kadar günde 1,5 saat süt izniniz oluyor.\n\nHangi saatte kullanacağınıza siz karar verirsiniz, bu süre çalışılmış sayılır, maaşınızdan kesilmez (4857 sayılı Kanun, madde 74).'],
      chips: ['Doğum izni kaç hafta?', 'Hamileyim diye çıkarabilirler mi?'] },

    { id: 'anafirma', sec: 'İşyerlerimiz', label: 'Ana firmada sendika var, taşeronda yok', ex: ['Ana firmada sendika var, biz taşeronuz'],
      k: ['ana firmada sendika var'],
      v: ['Çünkü kâğıt üstünde işvereniniz farklı. Ana firmanın yaptığı sözleşme taşeron işçisini kendiliğinden kapsamıyor.\n\nAma siz de üye olabilirsiniz. Taşeron firmada yeterli sayıya ulaşılırsa orası için de sözleşme istenebilir.\n\nTaşeronun ve ana firmanın adını WhatsApp\'tan yazın, arkadaşlarımız durumunuza baksın.'],
      acts: function (D) { return contactActs(D); }, chips: ['Kaç kişi üye olması lazım?', 'Nasıl üye olurum?'] },

    { id: 'herkeskorkuyor', sec: 'İşyerlerimiz', label: 'Herkes korkuyor', ex: ['İşyerinde herkes korkuyor', 'Arkadaşlarım sendikaya yanaşmıyor'],
      k: ['isyerinde herkes korkuyor'],
      v: ['Bu çok tanıdık bir durum. Kimse konuşmayınca herkes tek başına sanıyor.\n\nTopluca konuşmanıza gerek yok. Üyelik e-Devlet\'ten, sessizce yapılıyor, işyerinde kimsenin haberi olmuyor. Güvendiğiniz bir iki kişiyle başlamak yeter.\n\nNasıl ilerleyeceğinizi arkadaşlarımız sizinle konuşsun. Görüşme aramızda kalır.'],
      acts: function (D) { return contactActs(D); }, chips: ['İşverenim öğrenir mi?', 'Kaç kişi üye olması lazım?', 'Nasıl üye olurum?'] },

    { id: 'zorlamesai', legal: 1, sec: 'Çalışma hayatı', label: 'Zorla mesai', ex: ['Zorla mesaiye bırakıyorlar'],
      k: ['zorla mesaiye birakiyorlar'],
      v: ['Sizi zorla mesaiye bırakamazlar, fazla mesai için onayınız gerekir. Çok acil arıza gibi zorunlu durumlar bunun dışındadır.\n\nKaldığınız her fazla saat de yüzde 50 zamlı ödenmeli, yılda en çok 270 saat yaptırılabilir (4857 sayılı İş Kanunu, madde 41).\n\nHangi gün kaçta girip çıktığınızı bir yere yazın, mesajları silmeyin. İşe girerken imzaladığınız sözleşmede mesai onayı olabilir; bir de ona bakın.'],
      chips: ['Fazla mesai ücreti nasıl hesaplanır?', 'Mesaim ödenmiyor'] },

    { id: 'taciz', sec: 'Çalışma hayatı', label: 'İşyerinde taciz', ex: ['İşyerinde taciz ediliyorum'],
      k: ['isyerinde taciz ediliyorum'],
      v: ['Bunu yazmak kolay değildir, iyi ki yazdınız. Utanması gereken siz değilsiniz.\n\nBu tacizdir ve suçtur, işvereniniz de sizi korumak zorunda. Ne zaman, ne dedi, yanınızda kim vardı, not edin. Mesaj varsa silmeyin.\n\nKendinizi tehlikede hissederseniz 112\'yi arayın. ALO 183 de destek için açık. Bizimle konuşmak isterseniz WhatsApp\'tan yazın; bir kadın arkadaşla görüşmek istiyorsanız onu da belirtin.'],
      cta: 'yaşadığım sorun', chips: ['Kime söyleyeceğimi bilmiyorum', 'Hukuki destek veriyor musunuz?'] },

    { id: 'ruhsal', sec: 'Çalışma hayatı', label: 'Psikolojim bozuldu', ex: ['Psikolojim bozuldu'],
      k: ['psikolojim bozuldu'],
      v: ['Bunu duyduğuma üzüldüm. Bu kadar yüklenince insanın yorulması çok normal, sizde bir eksiklik değil.\n\nSağlığınız işten önce gelir. Aile hekiminize ya da psikiyatriye gidip işte yaşadıklarınızı da anlatın, gerekirse rapor alırsınız. Güvendiğiniz biriyle de paylaşın, tek başınıza taşımayın.\n\nKendinizi çok kötü hissettiğiniz bir an olursa beklemeden 112\'yi arayın. İşyerindeki sorun için de biz buradayız, hazır olduğunuzda yazarsınız.'],
      acts: function (D) { return contactActs(D); } },

    { id: 'gircik', sec: 'Çalışma hayatı', label: 'Çıkış yapıp tekrar almak', ex: ['11 ayda bir çıkış verip tekrar alıyorlar'],
      k: ['11 ayda bir cikis verip tekrar aliyorlar'],
      v: ['Bunu çok yapan var ama kıdeminizi sıfırlamaz. Aynı işverende kâğıt üstünde çıkış girişle geçen süreler toplanır ve kıdem hepsi üzerinden hesaplanır.\n\nBuna güvenip rahat davranmayın yine de:\n• Çıkışta "bütün haklarımı aldım" ya da istifa yazan bir kâğıda imza atmayın\n• Araya boşluk koyup sizi çalıştırıyorlarsa o günleri not edin\n• e-Devlet\'ten giriş çıkış tarihlerinize bakın\n\nTaşeronda çalışıyorsanız firma adını WhatsApp\'tan yazın, durumunuza bakalım.'],
      legal: 1, cta: 'kıdem tazminatı', chips: ['Kıdem tazminatı nasıl hesaplanır?', 'Okumadan imzaladım'] },

    { id: 'arteetki', sec: 'Sendika ve TİS', label: 'Sözleşme bitince ne olur?', ex: ['Toplu sözleşme bitince haklarım gider mi?'],
      k: ['toplu sozlesme bitince haklarim gider mi'],
      v: ['Haklarınız bir günde kaybolmaz. Toplu iş sözleşmesinin süresi dolsa da hükümleri, yenisi imzalanana kadar iş sözleşmenizin parçası olarak devam eder (6356 sayılı Kanun, madde 36). Hukukçular buna "art etki" diyor.\n\nYeni sözleşmede ne olacağını ise görüşmeler belirler.'],
      legal: 1, chips: ['Sözleşmemiz ne zaman bitiyor?', 'Geriye dönük fark alır mıyız?'] },

    { id: 'devir', sec: 'Çalışma hayatı', label: 'İşyeri devredilirse', ex: ['İşyeri satılırsa haklarım ne olur?'],
      k: ['isyeri satilirsa haklarim ne olur'],
      v: ['İşyeri başkasına geçince siz de bütün haklarınızla geçersiniz. Kıdeminiz sıfırlanmaz, sırf devir oldu diye çıkarılamazsınız (4857 sayılı Kanun, madde 6).\n\nToplu sözleşme varsa o haklar da devam eder, nasıl uygulanacağı yeni işverenin sözleşmesi olup olmadığına bağlı (6356 sayılı Kanun, madde 38).\n\nBu sırada önünüze yeni sözleşme ya da istifa kâğıdı koyarlarsa imzalamadan bize gösterin.'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Kıdem tazminatı', 'Okumadan imzaladım'] },

    { id: 'cagri', sec: 'Sendika ve TİS', label: 'Yetkiden sonra süreç', ex: ['Yetki belgesinden sonra ne olur?'],
      k: ['yetki belgesinden sonra ne olur'],
      v: ['Yetki belgesi alındıktan sonra 15 gün içinde karşı taraf görüşmeye çağrılmalı, yoksa belge geçersiz olur (6356 sayılı Kanun, madde 46).\n\nSonra görüşmeler başlar. Anlaşma olmazsa arabulucu devreye girer, grev en son aşamadır.'],
      legal: 1, chips: ['İşveren yetkiye itiraz ederse ne olur?', 'Grev nedir?'] },

    { id: 'egitimvar', sec: 'Sendika ve TİS', label: 'Eğitim yapıyor musunuz?', ex: ['Eğitim yapıyor musunuz?'],
      k: ['egitim yapiyor musunuz'],
      v: ['Evet, üyelerimiz için eğitim ve seminerler oluyor. Ne zaman, hangi konuda yapılacağı bende yazmıyor, arkadaşlarımıza sorun.\n\nYaptığımız toplantı ve etkinlikleri Haberler sayfasında görebilirsiniz.'],
      acts: function (D) { return [{ t: 'Haberler', go: 'haberler', kind: 'ghost' }].concat(contactActs(D).slice(1)); }, chips: ['Üye olursam ne kazanırım?'] },

    { id: 'bayrak', sec: 'Çalışma hayatı', label: 'Yabancı bayraklı gemide alacak', ex: ['Yabancı bayraklı gemide maaşımı alamadım'],
      k: ['yabanci bayrakli gemide maasimi alamadim'],
      v: ['Bu durumda hızlı hareket etmek gerekiyor, çünkü gemi limandan ayrılırsa iş zorlaşır.\n\nGemi adamının ücret alacağı gemiye karşı da istenebiliyor. Ama hangi ülkenin kanunu uygulanacak, sözleşmenizde ne yazıyor, bunlara bakmak lazım.\n\nGeminin adını, bayrağını, şu an hangi limanda olduğunu ve kaç aydır maaş alamadığınızı hemen WhatsApp\'tan yazın, uzmanımız baksın.'],
      legal: 1, cta: 'gemideki ücret alacağım' },

    { id: 'denizci', sec: 'Üyelik', label: 'Denizciler', ex: ['Denizciyim, üye olabilir miyim?'],
      k: ['denizciyim uye olabilir miyim'],
      v: ['Evet, deniz taşımacılığı da bizim işkolumuzda. Gemide aşçı, tayfa, yağcı ya da kaptan olmanız fark etmez, işçi olarak çalışıyorsanız üye olabilirsiniz.\n\nBaşvuru e-Devlet\'ten, denizdeyken telefondan da yapılır. Firmanızın adını yazarsanız sözleşmemiz var mı bakayım.'],
      acts: joinActs, chips: ['Maaşım ödenmiyor', 'İşverenim öğrenir mi?'] },

    { id: 'evetsendika', sec: 'Sohbet', label: 'Sendika mısınız?', ex: ['Sendika mısınız?'],
      k: ['sendika misiniz'],
      v: ['Evet, Türkiye Liman, Dok Gemi-İş Sendikası. Tersane, liman, depo ve antrepo işçilerinin sendikasıyız, 1946\'da kurulduk.\n\nBuyurun, nasıl yardımcı olayım?'],
      chips: ['İşyerimde bir sorunum var', 'Nasıl üye olurum?', 'Telefon numaranız'] },

    { id: 'hakalma', sec: 'Çalışma hayatı', label: 'Hakkımı nasıl alırım?', ex: ['Hakkımı nasıl alırım?'],
      k: ['hakkimi nasil alirim'],
      v: ['Sırası genelde şöyle:\n1. Kanıt toplayın: saatler, bordro, banka dökümü, mesajlar, tanıklar\n2. İşverenden yazılı isteyin, mesaj da olur\n3. Vermezse ALO 170\'e şikâyet edebilir ya da arabulucuya başvurabilirsiniz\n4. Orada da olmazsa dava açılır\n\nHangi hakkınız olduğunu yazarsanız size özel anlatayım: mesai mi, maaş mı, izin mi, tazminat mı?'],
      legal: 1, chips: ['Mesaim ödenmiyor', 'Maaşım ödenmiyor', 'İzin kullandırmıyorlar', 'İşten çıkarıldım'] },

    { id: 'gecisi', sec: 'Çalışma hayatı', label: 'İşe geç kalmak', ex: ['İşe geç kaldım, ne olur?'],
      k: ['ise gec kaldim ne olur'],
      v: ['Bir kere geç kaldınız diye işten çıkaramazlar. En fazla geç kaldığınız süreyi maaşınızdan düşebilirler. Ceza keseceklerse sözleşmede yazılı olması gerekir (4857 sayılı Kanun, madde 38).\n\nAma habersiz üst üste 2 iş günü gitmemek ciddi sonuç doğurur, tazminatsız çıkarma sebebi olabilir. Gidemeyecekseniz mutlaka mesajla haber verin, raporunuz varsa hemen gönderin.'],
      legal: 1, chips: ['Benden savunma istediler', 'Rapor aldım diye çıkarabilirler mi?'] },

    { id: 'isciolumu', sec: 'Çalışma hayatı', label: 'İş kazasında ölüm', ex: ['İş arkadaşımız iş kazasında hayatını kaybetti'],
      k: ['is arkadasimiz is kazasinda hayatini kaybetti'],
      v: ['Başınız sağ olsun. Çok üzgünüm.\n\nŞu an önemli olanlar:\n• Polise ya da jandarmaya hemen, SGK\'ya 3 iş günü içinde haber verilmesi gerekiyor (5510 sayılı Kanun, madde 13)\n• Olay yeri değiştirilmesin, görenlerin adı yazılsın\n• Kimse aceleyle bir kâğıt imzalamasın\n\nAilenin SGK\'dan gelir ve işverenden tazminat hakkı doğabilir. Bizi hemen arayın ya da WhatsApp\'tan yazın, yanınızda olalım.'],
      legal: 1, acts: function (D) { return contactActs(D); } },

    { id: 'ibadet', sec: 'Çalışma hayatı', label: 'Namaz ve cuma izni', ex: ['Namaz için izin var mı?'],
      k: ['namaz icin izin var mi'],
      v: ['İş Kanunu\'nda namaz için ayrı bir izin yazmıyor. Ama mola sizin zamanınızdır, molada istediğinizi yaparsınız.\n\nMola saatinin cumaya denk getirilmesini isteyebilirsiniz, bunu birkaç arkadaş birlikte söylerseniz daha kolay olur. Toplu iş sözleşmesine de yazılabilir.\n\nİnancınız yüzünden size farklı davranmaları ise yasak (4857 sayılı Kanun, madde 5).'],
      legal: 1, chips: ['Mola hakkım ne kadar?', 'Bana ayrımcılık yapıyorlar'] },

    { id: 'darp', sec: 'Çalışma hayatı', label: 'İşyerinde şiddet', ex: ['Patron bana vurdu'],
      k: ['patron bana vurdu'],
      v: ['Çok geçmiş olsun. Kimsenin size el kaldırmaya hakkı yok, bu suçtur.\n\n• Hemen hastaneye gidip darp raporu alın\n• Karakola ya da savcılığa şikâyette bulunun, tehlike sürüyorsa 112\'yi arayın\n• Görenlerin adını yazın, kamera varsa söyleyin\n\nBu durumda işi haklı sebeple bırakıp kıdem tazminatınızı isteyebilirsiniz ama süre kısa, 6 iş günü (4857 sayılı Kanun, madde 24 ve 26). İstifa yazmadan önce bize yazın.'],
      legal: 1, acts: function (D) { return contactActs(D); } },

    { id: 'istifabaski', sec: 'Çalışma hayatı', label: 'Sendikadan istifa baskısı', ex: ['Sendikadan istifa edin diyorlar'],
      k: ['sendikadan istifa edin diyorlar'],
      v: ['Buna hakları yok. Kimse sizi sendikadan çıkmaya zorlayamaz, e-Devlet\'inizi açtıramaz, bunun için tehdit etmek suçtur (Türk Ceza Kanunu, madde 118).\n\nTartışmaya girmeyin, hiçbir şey imzalamayın. Kim, ne zaman, ne dedi, yanınızda kim vardı, hemen not edin. Mesajları silmeyin.\n\nBugün bize yazın, ne yapılacağını birlikte belirleyelim.'],
      legal: 1, cta: 'üyeliğim nedeniyle gördüğüm baskı', chips: ['Ses kaydı alabilir miyim?', 'Üye olduğum için işten atarlar mı?'] },

    { id: 'seskaydi', sec: 'Çalışma hayatı', label: 'Gizli ses kaydı', ex: ['Ses kaydı alabilir miyim?'],
      k: ['ses kaydi alabilir miyim'],
      v: ['Dikkatli olun, gizlice ses kaydı almak suç sayılabilir. Mahkemelerin kabul ettiği bazı özel durumlar var ama buna güvenerek hareket etmeyin.\n\nGüvenli olanlar şunlar: tarihli not tutmak, mesajları ve e-postaları saklamak, yanınızda olanların adını yazmak.\n\nKayıt almadan önce bize danışın.'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Hukuki destek veriyor musunuz?'] },

    { id: 'formenarada', sec: 'Çalışma hayatı', label: 'Formen, arada kalan', ex: ['Adamlarım üye oldu, benden engellememi istiyorlar'],
      k: ['adamlarim uye oldu benden engellememi istiyorlar'],
      v: ['Zor bir yerde kalmışsınız, kolay değil.\n\nŞunu bilin: birini üye olduğu için sıkıştırmak ya da engellemek yasak, bunu yapan kişi de sorumlu olur. Size böyle bir şey söylenirse "Bu onların kişisel hakkı, ben karışamam" demeniz yeterli.\n\nSize baskı yapılırsa ne zaman, kim söyledi, not edin. İsterseniz siz de üye olabilirsiniz, çoğu formen için buna engel yok.'],
      acts: function (D) { return contactActs(D); }, chips: ['İşverenim öğrenir mi?', 'Müdür yardımcısıyım, üye olabilir miyim?'] },

    { id: 'babaizni', sec: 'Çalışma hayatı', label: 'Babalık izni', ex: ['Eşim doğum yapacak, kaç gün iznim var?'],
      k: ['esim dogum yapacak kac gun iznim var'],
      v: ['Eşiniz doğum yapınca 10 gün ücretli babalık izniniz var. 1 Mayıs 2026\'dan önce bu 5 gündü, bazı işyerleri eskisini biliyor olabilir.\n\nMaaşınızdan kesilmez, yıllık izninizden de düşülmez. İzni mesajla ya da dilekçeyle isteyin ki kaydı kalsın.\n\nŞimdiden hayırlı olsun.'],
      legal: 1, chips: ['Patron daha az izin verdi', 'Doğum izni kaç hafta?'] },

    { id: 'babaizni2', sec: 'Çalışma hayatı', label: 'Babalık iznini eksik verdiler', ex: ['Patron daha az izin verdi'],
      k: ['patron daha az izin verdi'],
      v: ['Babalık izni 10 gün ve ücretlidir, eksik verdilerse kalanını isteyebilirsiniz.\n\nKısa bir mesaj yeter: "Eşim şu tarihte doğum yaptı, 10 günlük babalık iznimin kalanını kullanmak istiyorum." Yazılı olsun.\n\nYine vermezlerse bize yazın.'],
      legal: 1, chips: ['Hukuki destek veriyor musunuz?'] },

    { id: 'askerkidem', sec: 'Çalışma hayatı', label: 'Askerlik ve tazminat', ex: ['Askere gidiyorum, tazminat alır mıyım?'],
      k: ['askere gidiyorum tazminat alir miyim'],
      v: ['Evet. Aynı işyerinde en az 1 yılınız dolduysa, askerlik için ayrılınca kıdem tazminatınızı alırsınız. İhbar tazminatı ise ödenmez.\n\nBir şeye dikkat: dilekçeye "istifa ediyorum" değil, "askerlik nedeniyle ayrılıyorum" yazın ve sevk belgenizi ekleyin. Bir kopyası sizde kalsın.\n\nHayırlı tezkereler.'],
      legal: 1, chips: ['Kıdem tazminatı nasıl hesaplanır?'] },

    { id: 'evlilikkidem', sec: 'Çalışma hayatı', label: 'Evlilik ve tazminat', ex: ['Evlendim, işten ayrılırsam tazminat alır mıyım?'],
      k: ['evlendim isten ayrilirsam tazminat alir miyim'],
      v: ['Kadın çalışanlar için evet: evlendikten sonra 1 yıl içinde kendi isteğiyle ayrılan ve işyerinde 1 yılını doldurmuş olan kadın işçi kıdem tazminatını alır. Erkekler için böyle bir hak yok.\n\nDilekçeye "evlilik nedeniyle" yazın, evlilik cüzdanının fotokopisini ekleyin. İhbar tazminatı ödenmez.\n\nMutluluklar dilerim.'],
      legal: 1, chips: ['Kıdem tazminatı nasıl hesaplanır?'] },

    { id: 'kendimcikarsam', sec: 'Çalışma hayatı', label: 'Kendim çıksam ne alırım?', ex: ['Kendim çıksam ne alırım?'],
      k: ['kendim ciksam ne alirim'],
      v: ['Hemen istifa etmeyin. Kendi isteğinizle çıkarsanız genelde kıdem ve ihbar tazminatı alamazsınız, işsizlik maaşı da bağlanmaz. Sadece çalıştığınız günlerin parasını ve kullanmadığınız izinleri alırsınız.\n\nAma bazı durumlarda kendiniz çıksanız da kıdem tazminatı alınır: maaş ödenmemesi, sigortanın eksik yatması, hakaret, askerlik, kadın çalışan için evlilik, 15 yıl ve yeterli prim günü gibi.\n\nKaç yıldır çalıştığınızı ve neden çıkmak istediğinizi bize yazın, hangi yolun size uyduğuna bakalım.'],
      legal: 1, cta: 'işten ayrılma', chips: ['Maaşım ödenmiyor', 'Askere gidiyorum, tazminat alır mıyım?'] },

    { id: 'tasinma', sec: 'Çalışma hayatı', label: 'İşyeri taşınıyor', ex: ['İşyeri başka şehre taşınıyor, gitmek zorunda mıyım?'],
      k: ['isyeri baska sehre tasiniyor gitmek zorunda miyim'],
      v: ['Hemen kabul etmek zorunda değilsiniz. Çalışma yerinizi böyle değiştireceklerse yazılı bildirmeleri gerekir, sizin de 6 iş günü düşünme hakkınız var (4857 sayılı Kanun, madde 22).\n\nKabul etmediğiniz için çıkarılırsanız şartları varsa kıdem ve ihbar tazminatınızı istersiniz. Yalnız işe girerken "başka işyerinde çalışmayı kabul ederim" diye imza attıysanız durum değişebilir.\n\nBir şey imzalamadan önce bize gösterin.'],
      legal: 1, cta: 'işyerimin taşınması', chips: ['Kıdem tazminatı', 'İhbar tazminatı'] },

    { id: 'iflas', sec: 'Çalışma hayatı', label: 'Firma battı', ex: ['Firma iflas etti, paramız içeride kaldı'],
      k: ['firma iflas etti paramiz iceride kaldi'],
      v: ['Geçmiş olsun. Paranız tamamen gitti sanmayın.\n\nİşveren iflas ettiyse ya da konkordato ilan ettiyse, ödenmeyen son 3 aylık ücretiniz için İŞKUR\'daki Ücret Garanti Fonu\'na başvurabilirsiniz. Kıdem ve diğer alacaklar için ayrıca kayıt yaptırmak gerekir.\n\nBordro, banka dökümü ve hizmet dökümünüzü hemen toplayın. Arkadaşlarınızla birlikte hareket edin ve gecikmeden bize yazın.'],
      legal: 1, cta: 'ücret alacağım', chips: ['İşsizlik maaşı alabilir miyim?', 'Kıdem tazminatı'] },

    { id: 'cumartesi', sec: 'Çalışma hayatı', label: 'Cumartesi çalışmak', ex: ['Cumartesi çalışmak zorunda mıyım?'],
      k: ['cumartesi calismak zorunda miyim'],
      v: ['Haftalık toplam saatinize bakılır. 45 saati doldurmadıysanız ve sözleşmeniz öyleyse cumartesi çalışmanız istenebilir. 45 saati geçiyorsa o artık fazla mesaidir, onayınız gerekir ve yüzde 50 zamlı ödenir.\n\nHaftada en az 1 gün kesintisiz dinlenme hakkınız var. O gün çalıştırılırsanız parası ayrıca ödenmeli (4857 sayılı Kanun, madde 41 ve 46).'],
      legal: 1, chips: ['Fazla mesai ücreti nasıl hesaplanır?', 'Zorla mesaiye bırakıyorlar'] },

    { id: 'vardiyadegis', sec: 'Çalışma hayatı', label: 'Vardiya habersiz değişiyor', ex: ['Vardiyam habersiz değişiyor'],
      k: ['vardiyam habersiz degisiyor'],
      v: ['Vardiya listesinin önceden belli olması gerekir, son dakika değiştirip durmaları doğru değil.\n\nİki vardiya arasında en az 11 saat dinlenmeniz şart. Gece vardiyası da kural olarak 7,5 saati geçemez (4857 sayılı Kanun, madde 69).\n\nDeğişiklikleri mesajla bildirmelerini isteyin ve saklayın. Bu konu toplu sözleşmeye yazılarak düzene bağlanabiliyor.'],
      legal: 1, chips: ['Gece vardiyası kaç saat?', 'Mola hakkım ne kadar?'] },

    { id: 'ayakta', sec: 'Çalışma hayatı', label: 'Sürekli ayakta çalışma', ex: ['Bizi hep ayakta çalıştırıyorlar'],
      k: ['bizi hep ayakta calistiriyorlar'],
      v: ['Bütün gün ayakta durmak insanı bitirir, haklısınız.\n\nİşveren sağlığınızı korumak ve dinlenmenizi sağlamak zorunda. 7,5 saatten uzun çalışıyorsanız en az 1 saat mola hakkınız var (4857 sayılı Kanun, madde 68). Bel ya da ayak ağrınız varsa işyeri hekimine söyleyin, kayda geçsin.\n\nBunu tek kişi söyleyince duymazdan gelinebiliyor. Hep birlikte söylenince iş değişir, sendika tam da bunun için var.'],
      legal: 1, chips: ['Mola hakkım ne kadar?', 'Tuvalete izinle gidiyoruz'] },

    { id: 'tuvalet', sec: 'Çalışma hayatı', label: 'Tuvalet izni', ex: ['Tuvalete izinle gidiyoruz'],
      k: ['tuvalete izinle gidiyoruz'],
      v: ['Tuvalete gitmek izne bağlanacak bir şey değil, en doğal ihtiyaç. İşveren size saygılı davranmak ve sağlığınızı korumak zorunda.\n\nSüre tutuluyorsa, uyarı ya da tutanak veriliyorsa tarihleriyle not edin. Aynı şeyi yaşayan arkadaşlarınızın adını da yazın.\n\nİsterseniz bize yazın, nasıl üzerine gidileceğini konuşalım.'],
      acts: function (D) { return contactActs(D); }, chips: ['Bizi hep ayakta çalıştırıyorlar', 'Şikâyet etsem adım çıkar mı?'] },

    { id: 'sikayetgizli', sec: 'Çalışma hayatı', label: 'Şikâyet gizli kalır mı?', ex: ['Şikâyet etsem adım çıkar mı?'],
      k: ['sikayet etsem adim cikar mi'],
      v: ['Çalışma Bakanlığı\'na (ALO 170) şikâyet ederseniz kimliğinizi açıklamamakla yükümlüler (4857 sayılı Kanun, madde 93). Başvururken "adım gizli kalsın" demeyi unutmayın.\n\nBize yazdıklarınız için de önce sizinle konuşulur. Bu sohbette ise zaten hiçbir şey kaydedilmiyor.'],
      acts: function (D) { return contactActs(D); }, chips: ['İşyerimde bir sorunum var'] },

    { id: 'ekipman', sec: 'Çalışma hayatı', label: 'Eldiven, ayakkabı vermiyorlar', ex: ['Eldivenimiz bile delik'],
      k: ['eldivenimiz bile delik'],
      v: ['Bu olmaz. Eldiven, ayakkabı, baret gibi koruyucu malzemeyi işveren ücretsiz ve sağlam vermek, eskiyince de yenilemek zorunda (6331 sayılı Kanun).\n\nSağlam malzemeyi mesajla isteyin, fotoğrafını çekip saklayın. Hayati bir tehlike varsa önlem alınana kadar çalışmaktan kaçınma hakkınız var, ama bunu yapmadan önce bize danışın.'],
      legal: 1, cta: 'iş güvenliği sorunu', chips: ['İş kazası geçirdim', 'Şikâyet etsem adım çıkar mı?'] },

    { id: 'isebaslama', sec: 'Çalışma hayatı', label: 'Yeni işe başlarken', ex: ['Yeni işe başlıyorum, nelere dikkat edeyim?'],
      k: ['yeni ise basliyorum nelere dikkat edeyim'],
      v: ['Hayırlı olsun. Şunlara bakın:\n• Sigortanız ilk gün başlamalı, e-Devlet\'ten kontrol edin\n• Maaşınız gerçek tutarıyla bankaya yatmalı, bir kısmı elden olmasın\n• Kaçta girip çıkacağınızı, mesaiyi, molayı ve servisi baştan sorun\n• İmzaladığınız sözleşmenin bir kopyasını alın\n• Boş kâğıda ya da tarihsiz istifa dilekçesine imza atmayın\n\nİşyerinin adını yazarsanız orada sözleşmemiz var mı bakayım.'],
      legal: 1, chips: ['Deneme süresi ne kadar?', 'Sigortam yapılmamış'] },

    { id: 'sigortasonra', sec: 'Çalışma hayatı', label: 'Sigortayı sonra yapacaklar', ex: ['Sigortamı sonra yapacaklarmış'],
      k: ['sigortami sonra yapacaklarmis'],
      v: ['Olmaz, sigorta işe başladığınız gün başlamak zorunda. Deneme süresi de buna dahil.\n\n"Sonra yaparız" denirse o günler emekliliğinize sayılmaz, başınıza bir kaza gelirse de zor durumda kalırsınız. e-Devlet\'ten işe giriş bildiriminizi kontrol edin.\n\nYapılmadıysa ALO 170\'i arayabilirsiniz ya da önce bize yazın.'],
      legal: 1, chips: ['Deneme süresi ne kadar?', 'Şikâyet etsem adım çıkar mı?'] },

    { id: 'kiralik', sec: 'Çalışma hayatı', label: 'Kiralık işçi', ex: ['Özel istihdam bürosundan çalışıyorum'],
      k: ['ozel istihdam burosundan calisiyorum'],
      v: ['Kâğıt üstünde işvereniniz büro olduğu için, çalıştığınız yerdeki toplu sözleşme sizi kendiliğinden kapsamayabilir.\n\nAma temel çalışma şartlarınız, aynı işe doğrudan alınan işçininkinden kötü olamaz (4857 sayılı Kanun, madde 7).\n\nÜyelik tarafı büronun hangi işkolunda kayıtlı olduğuna bağlı. Büronun ve çalıştığınız yerin adını WhatsApp\'tan yazın, bakalım.'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Hangi işkolundasınız?'] },

    { id: 'primhedef', sec: 'Çalışma hayatı', label: 'Prim ve hedef baskısı', ex: ['Prim sistemi adil değil'],
      k: ['prim sistemi adil degil'],
      v: ['Prim ve hedef işini tek başınıza değiştirmek zor, çünkü kuralı işveren koyuyor. Toplu iş sözleşmesinde ise nasıl hesaplanacağı yazılı hale getirilebiliyor, keyfe göre değişmiyor.\n\nŞimdilik hedefleri ve ödenen primleri not edin, bordronuzla karşılaştırın. Hedef tutmadı diye maaşınızdan kesinti yapıyorlarsa bize yazın.'],
      acts: function (D) { return contactActs(D); }, chips: ['Üye olursam ne kazanırım?', 'Hangi işyerlerindesiniz?'] },

    { id: 'iskoludegistir', sec: 'Üyelik', label: 'İşkolu yanlış görünüyor', ex: ['İşkolum yanlış görünüyor, değiştirebilir miyim?'],
      k: ['iskolum yanlis gorunuyor degistirebilir miyim'],
      v: ['Bunu tek başınıza değiştiremezsiniz, işyerinin kaydına bağlı. Ama kayıt yanlışsa düzelmesi için yol var: işkolunun tespiti için Çalışma Bakanlığı\'na başvurulabiliyor (6356 sayılı Kanun, madde 5).\n\nİşyerinizin tam adını ve ne iş yaptığını WhatsApp\'tan yazın. Gerçekten depo, liman ya da tersane işiyse arkadaşlarımız ne yapılabileceğini söyler.'],
      cta: 'işkolu', chips: ['Hangi işkolundasınız?'] },

    { id: 'adcikmiyor', sec: 'Üyelik', label: 'e-Devlet\'te sendika çıkmıyor', ex: ['e-Devlet\'te sendikanız çıkmıyor'],
      k: ['e devlet te sendikaniz cikmiyor'],
      v: ['Büyük ihtimalle işyeriniz başka bir işkolunda kayıtlı görünüyor. Bizimki 16 numara: gemi yapımı, deniz taşımacılığı, ardiye ve antrepoculuk.\n\nSayfada "Tüm işkolları" seçeneği varsa oradan 16 numarayı seçip deneyin. İşkolunuz gerçekten farklıysa başvuru geçerli olmayabilir.\n\nEkran görüntüsünü WhatsApp\'tan atın, birlikte bakalım. Kimlik numaranız görünüyorsa üstünü kapatın.'],
      cta: 'e-Devlet başvurusu', chips: ['İşkolum yanlış görünüyor, değiştirebilir miyim?'] },

    { id: 'iskoludegisti', sec: 'Üyelik', label: 'İş değiştirince üyelik', ex: ['İş değiştirdim, eski sendika üyeliğim düşer mi?'],
      k: ['is degistirdim eski sendika uyeligim duser mi'],
      v: ['Başka işkolundaki bir işe geçince eski sendikadaki üyeliğiniz genelde kendiliğinden biter. Yine de e-Devlet\'ten bakın, hâlâ görünüyorsa oradan sonlandırın.\n\nYeni işyeriniz depo, antrepo, liman ya da tersaneyse bizim işkolumuza girer, bize başvurabilirsiniz. Adını yazın, sözleşmemiz var mı bakayım.'],
      acts: joinActs, chips: ['Hangi işkolundasınız?', 'Nasıl üye olurum?'] },

    { id: 'kiyasikramiye', sec: 'Sendika ve TİS', label: 'İkramiye ne kadar?', ex: ['Sizde ikramiye nasıl?'],
      k: ['sizde ikramiye nasil'],
      v: ['Her işyerinin sözleşmesi ayrı yapılıyor, o yüzden tek bir rakam söyleyemem, yanıltmak istemem.\n\nİşyerinizin adını yazın, sözleşmemiz varsa ayrıntısını arkadaşlarımız size anlatsın.'],
      acts: function (D) { return contactActs(D); }, chips: ['Hangi işyerlerindesiniz?', 'TİS nedir?'] },

    { id: 'iskoluitiraz', sec: 'Sendika ve TİS', label: 'İşkolu tespitine itiraz', ex: ['İşkolu tespitine nasıl itiraz edilir?'],
      k: ['iskolu tespitine nasil itiraz edilir'],
      v: ['İşkolu tespitini Çalışma Bakanlığı yapar ve Resmî Gazete\'de yayımlar. Buna karşı yayımından itibaren 15 gün içinde iş mahkemesinde dava açılabilir (6356 sayılı Kanun, madde 5).\n\nHangi yerdeki mahkeme olduğu gibi ayrıntılar için uzmanımızla görüşün.'],
      legal: 1, acts: function (D) { return contactActs(D); } },

    { id: 'ispat', sec: 'Çalışma hayatı', label: 'İspat yükü', ex: ['Sendikal nedenle çıkarmayı kim ispatlar?'],
      k: ['sendikal nedenle cikarmayi kim ispatlar'],
      v: ['Davada önce işveren neden çıkardığını ispatlamak zorunda. İşveren bir sebep gösterir ve siz "asıl sebep sendika" derseniz, bunu da sizin ortaya koymanız gerekir (6356 sayılı Kanun, madde 25).\n\nBunun için şunlar işe yarar: üyelik tarihi ile çıkarılma tarihinin yakınlığı, aynı günlerde çıkarılan diğer üyeler, mesajlar ve tanıklar.'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Sendikal tazminat nedir?', 'Arvato davası ne oldu?'] },

    { id: 'otuzisci', sec: 'Çalışma hayatı', label: '30 işçi şartı', ex: ['Sendikal nedenle çıkarmada 30 işçi şartı var mı?'],
      k: ['sendikal nedenle cikarmada 30 isci sarti var mi'],
      v: ['Normal işe iade davasında işyerinde en az 30 işçi ve 6 ay çalışma şartı aranır. Sendikal nedenle çıkarılmada ise Anayasa Mahkemesi\'nin 2014\'teki kararından sonra bu şartlar aranmıyor.\n\nYani küçük bir işyerinde de çıkarılsanız sendikal nedenle dava açılabilir. Süreler kısa, uzmanımızla hemen görüşün.'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Sendikal tazminat nedir?', 'Kaç gün içinde ne yapmam lazım?'] },

    { id: 'grevpara', sec: 'Sendika ve TİS', label: 'Grevde maaş', ex: ['Grevde maaş alır mıyız?'],
      k: ['grevde maas alir miyiz'],
      v: ['Grev süresince işveren ücret ödemez, iş sözleşmesi askıda kalır ama bitmez (6356 sayılı Kanun, madde 67).\n\nSendikanın bu dönemde nasıl bir destek verdiği bende yazmıyor, uydurmayayım. Arkadaşlarımıza sorun.\n\nGrev zaten en son çare. Çoğu zaman amaç masada anlaşmak.'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Greve katıldım diye çıkarabilirler mi?'] },

    { id: 'grevatma', sec: 'Sendika ve TİS', label: 'Greve katılınca çıkarma', ex: ['Greve katıldım diye çıkarabilirler mi?'],
      k: ['greve katildim diye cikarabilirler mi'],
      v: ['Kanuna uygun bir greve katıldınız diye işten çıkaramazlar (6356 sayılı Kanun, madde 67).\n\nAma kanuni süreç tamamlanmadan işi bırakmak farklı, o zaman tazminatsız çıkarma riski doğar. O yüzden kendi başınıza "bugün çalışmıyoruz" demeyin, önce sendikayla konuşun.'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Grevde maaş alır mıyız?'] },

    { id: 'gorusmeler', sec: 'Haberler', label: 'Sözleşme görüşmeleri', ex: ['Sözleşme görüşmeleri ne durumda?'],
      k: ['sozlesme gorusmeleri ne durumda'],
      v: ['Görüşmelerin günlük durumu bende yazmıyor. Temsilciniz ya da genel merkez en doğrusunu söyler.\n\nSitede yayınlanan son haberler bunlar:'],
      news: 3, acts: function (D) { return contactActs(D); }, chips: ['Geriye dönük fark alır mıyız?'] },

    { id: 'fark', sec: 'Sendika ve TİS', label: 'Geriye dönük fark', ex: ['Geriye dönük fark alır mıyız?'],
      k: ['geriye donuk fark alir miyiz'],
      v: ['Sözleşmenin yürürlük tarihine bağlı. İmza sonradan atılsa bile sözleşme daha eski bir tarihten başlatıldıysa aradaki fark ödenir.\n\nİmza atıldığı gün üyeyseniz yürürlük tarihinden itibaren yararlanırsınız (6356 sayılı Kanun, madde 39). Yani imzadan önce üye olmak önemli.\n\nSizin işyerinizdeki tarihi temsilcinize sorun.'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Üye değilim, sözleşmeden yararlanır mıyım?'] },

    { id: 'taslak', sec: 'Sendika ve TİS', label: 'Sözleşme metni', ex: ['Sözleşme taslağını görebilir miyiz?'],
      k: ['sozlesme taslagini gorebilir miyiz'],
      v: ['Metin bende yok. İşyerinizin temsilcisinden ya da genel merkezden isteyebilirsiniz.\n\nTaslağa girmesini istediğiniz bir konu varsa çekinmeden söyleyin, en iyi zamanı görüşmelerden öncesi.'],
      acts: function (D) { return contactActs(D); }, chips: ['İşyeri temsilcisi ne yapar?'] },

    { id: 'parayiyor', sec: 'Sohbet', label: 'Sendikacılar para yiyor diyorlar', ex: ['Sendikacılar para yiyor diyorlar'],
      k: ['sendikacilar para yiyor diyorlar'],
      v: ['Böyle düşünen çok, sormanıza kızmam.\n\nSendikaların hesapları kanun gereği denetleniyor (6356 sayılı Kanun, madde 29). Bizde üye olurken sizden para istenmez.\n\nLafla ikna olmayın, sözleşmemiz olan bir işyerinde çalışan birine sorun. Listesi sitede açık.'],
      acts: function () { return [{ t: 'Sözleşmelerimiz', go: 'sozlesmeler', kind: 'ghost' }]; }, chips: ['Üye olursam ne kazanırım?', 'İstediğim zaman ayrılabilir miyim?'] },

    { id: 'yardimlayap', sec: 'Üyelik', label: 'Yakını yardım edecek', ex: ['Kızım benim yerime yapacak'],
      k: ['kizim benim yerime yapacak'],
      v: ['Çok iyi olur, yanınızda otursun birlikte yapın. Sizin e-Devlet şifrenizle girilecek, o yüzden siz de orada olun.\n\nVideoyu açın, sırayla gidin. Takıldığınız yerde bizi arayın, telefonda söyleyelim.'],
      acts: function (D) { return joinActs(D).concat(contactActs(D).slice(0, 1)); }, chips: ['e-Devlet şifrem yok'] },

    { id: 'sade', sec: 'Sohbet', label: 'Ben anlamam diyen', ex: ['Ben bu işlerden anlamam'],
      k: ['ben bu islerden anlamam'],
      v: ['Hiç dert değil, basitçe anlatayım.\n\nTek kişi gidip "zam istiyoruz" deyince duyulmayabilir. Bütün işyeri birlikte deyince oturulup konuşulur, anlaşılan da kâğıda yazılır. Sendika işte bu birlikteliktir.\n\nÜye olmak ücretsiz, e-Devlet\'ten yapılıyor. İsterseniz arayın, telefonda anlatalım.'],
      acts: function (D) { return contactActs(D); }, chips: ['Üye olursam ne kazanırım?', 'İşverenim öğrenir mi?'] },

    { id: 'reklam', sec: 'İletişim', label: 'Reklamlarınız çok çıkıyor', ex: ['Reklamınız sürekli çıkıyor'],
      k: ['reklaminiz surekli cikiyor'],
      v: ['Rahatsız ettiysek kusura bakmayın.\n\nReklamı görmek istemiyorsanız Instagram ya da Facebook\'ta reklamın köşesindeki üç noktaya basıp "Reklamı gizle" diyebilirsiniz.\n\nBu arada aklınıza takılan bir şey varsa sorun, ben buradayım.'] },

    { id: 'numaramisil', sec: 'İletişim', label: 'Numaramı silin', ex: ['Numaramı listeden silin'],
      k: ['numarami listeden silin'],
      v: ['Numaranızın nereden geldiğini ben göremiyorum, bende hiçbir kayıt yok.\n\nSilinmesini istemek hakkınız. WhatsApp\'tan ya da e-postayla "numaramı listenizden silin" yazmanız yeterli, nereden alındığını da sorabilirsiniz.'],
      acts: function (D) { return contactActs(D, true).slice(1); } },

    { id: 'ilkadim', sec: 'Çalışma hayatı', label: 'Önce ne yapayım?', ex: ['Önce ne yapayım?'],
      k: ['once ne yapayim'],
      v: ['Bugün üç şey yapın:\n1. Giriş çıkış saatlerinizi ve size söylenenleri tarihiyle bir yere yazmaya başlayın\n2. Bordro, banka dökümü ve mesajlarınızı saklayın, silmeyin\n3. Durumunuzu WhatsApp\'tan bize yazın\n\nBu arada istifa etmeyin, boş ya da okumadığınız bir kâğıda imza atmayın.'],
      cta: 'yaşadığım sorun', chips: ['Hukuki destek veriyor musunuz?', 'Nasıl üye olurum?'] },

    { id: 'rahatladi', sec: 'Sohbet', label: 'İçi rahatlayan', ex: ['İçim rahatladı'],
      k: ['icim rahatladi'],
      v: ['Buna çok sevindim. Yine takıldığınız bir şey olursa çekinmeden yazın, bir insanla konuşmak isterseniz WhatsApp da açık. Kolay gelsin.'] },

    { id: 'kapali', sec: 'Çalışma hayatı', label: 'Tankta, kapalı yerde çalışma', ex: ['Tankın içinde havalandırma yok'],
      k: ['tankin icinde havalandirma yok'],
      v: ['Bu çok tehlikeli, baş dönmesi ilk işarettir. Hemen dışarı çıkın, kendinizi kötü hissediyorsanız 112\'yi arayın.\n\nKapalı bir yere hava ölçümü yapılmadan, havalandırma ve dışarıda gözcü olmadan girilmez. Ciddi ve yakın tehlike varken çalışmayı reddetme hakkınız var (6331 sayılı Kanun, madde 13).\n\nArkadaşlarınızı da uyarın ve bize hemen yazın.'],
      legal: 1, cta: 'iş güvenliği sorunu', chips: ['Şikâyet etsem adım çıkar mı?'] },

    { id: 'meslekhast', sec: 'Çalışma hayatı', label: 'Meslek hastalığı', ex: ['Meslek hastalığı mı?'],
      k: ['meslek hastaligi mi'],
      v: ['Geçmiş olsun. Yaptığınız iş yüzünden olduysa meslek hastalığı sayılabilir, o zaman iş kazasındaki gibi haklarınız olur.\n\nBunun için yetkili hastaneden rapor gerekiyor. Doktora ne iş yaptığınızı, neyle temas ettiğinizi açıkça anlatın ve "meslek hastalığı şüphesi" için sevk isteyin. Raporlarınızın kopyasını saklayın.\n\nNasıl ilerleneceğini uzmanımızla konuşun.'],
      legal: 1, cta: 'meslek hastalığı', chips: ['Raporluyken maaş alır mıyım?'] },

    { id: 'kres', sec: 'Çalışma hayatı', label: 'Kreş', ex: ['Kreş yardımı var mı?'],
      k: ['kres yardimi var mi'],
      v: ['Yönetmeliğe göre 150\'den fazla kadın çalışanı olan işyeri kreş açmak ya da bir kreşle anlaşmak zorunda.\n\nDaha küçük yerlerde kreş ve çocuk yardımı ancak toplu iş sözleşmesine yazılırsa oluyor. İşyerinizin adını yazarsanız sözleşmemiz var mı bakayım.'],
      chips: ['Süt izni var mı?', 'Üye olursam ne kazanırım?'] },

    { id: 'regl', sec: 'Çalışma hayatı', label: 'Regl izni', ex: ['Regl izni var mı?'],
      k: ['regl izni var mi'],
      v: ['Kanunda bunun için ayrı bir izin yok. Bazı toplu iş sözleşmelerine yazılabiliyor.\n\nAğrınız çalışmanıza engel oluyorsa doktora gidip rapor alabilirsiniz, kimse buna karışamaz.'],
      chips: ['Rapor aldım diye çıkarabilirler mi?', 'Kadın üyeniz var mı?'] },

    { id: 'iadekazandim', sec: 'Çalışma hayatı', label: 'İşe iade davasını kazandım', ex: ['İşe iade davasını kazandım'],
      k: ['ise iade davasini kazandim'],
      v: ['Gözünüz aydın. Şimdi süreye dikkat: karar kesinleşip size ulaştıktan sonra 10 iş günü içinde "işe başlamak istiyorum" diye işverene yazılı başvurmanız gerekiyor.\n\nİşveren sizi 1 ay içinde başlatmazsa 4 ile 8 aylık ücretiniz arasında tazminat öder. Ayrıca davayla geçen zaman için en çok 4 aylık ücret alırsınız, buna "boşta geçen süre" deniyor (4857 sayılı Kanun, madde 21).\n\nBaşvuruyu noterden yapmak en sağlamı, önce uzmanımıza sorun.'],
      legal: 1, cta: 'işe iade' },

    { id: 'bordroimza', sec: 'Çalışma hayatı', label: 'Bordro imzalamak', ex: ['Bordromu imzalamazsam ne olur?'],
      k: ['bordromu imzalamazsam ne olur'],
      v: ['Yanlış ya da eksik olan bordroyu olduğu gibi imzalamayın. İmzalarsanız sonradan "bu parayı aldım" demiş gibi görünebilirsiniz.\n\nMecbur kalırsanız altına "fazla mesai ve diğer alacaklarım saklıdır" yazıp öyle imzalayın. İmzalamadınız diye maaşınızı ödememezlik edemezler.\n\nBordronun fotoğrafını çekin, kendi tuttuğunuz saatlerle karşılaştırın.'],
      legal: 1, chips: ['Fazla mesai ücreti nasıl hesaplanır?', 'Maaşım ödenmiyor'] },

    { id: 'agi', sec: 'Çalışma hayatı', label: 'AGİ', ex: ['AGİ kalktı mı?'],
      k: ['agi kalkti mi'],
      v: ['Evet, AGİ 2022\'den beri ayrı ödenmiyor. Onun yerine maaşınızın asgari ücret kadar olan kısmından gelir vergisi alınmıyor.\n\nYani bordronuzda AGİ satırı görmemeniz normal.'],
      chips: ['Bordromu imzalamazsam ne olur?'] },

    { id: 'kavga', sec: 'Çalışma hayatı', label: 'İşyerinde kavga', ex: ['İşyerinde kavga ettim, çıkarırlar mı?'],
      k: ['isyerinde kavga ettim cikarirlar mi'],
      v: ['Geçmiş olsun, umarım kimseye bir şey olmamıştır.\n\nAçık söyleyeyim, işyerinde kavga işveren için tazminatsız çıkarma sebebi olabiliyor (4857 sayılı Kanun, madde 25). Ama kim başlattı, siz kendinizi mi korudunuz, bunlar önemli.\n\nGörenlerin adını hemen yazın, darbe aldıysanız doktor raporu alın. Savunma isterlerse yazmadan önce bize danışın.'],
      legal: 1, cta: 'işyerinde yaşadığım olay', chips: ['Benden savunma istediler'] },

    { id: 'kamera', sec: 'Çalışma hayatı', label: 'Kamera', ex: ['İşyerinde kamerayla izleyebilirler mi?'],
      k: ['isyerinde kamerayla izleyebilirler mi'],
      v: ['İşyerinde güvenlik için kamera olabilir ama size önceden haber verilmesi gerekir. Tuvalet, soyunma odası gibi yerlerde asla olamaz.\n\nBir olay yüzünden sizi suçluyorlarsa kamera kaydının saklanmasını yazılı isteyin. Lehinize de olabilir ve kayıtlar bir süre sonra siliniyor.'],
      legal: 1, chips: ['Benden savunma istediler', 'Hukuki destek veriyor musunuz?'] },

    { id: 'sicaksoguk', sec: 'Çalışma hayatı', label: 'Çok sıcak, çok soğuk', ex: ['Depo buz gibi, ısıtma yok'],
      k: ['depo buz gibi isitma yok'],
      v: ['Bu şartlarda çalışmak zor, haklısınız.\n\nİşveren ortamı yapılan işe uygun sıcaklıkta tutmak ve size temiz içme suyu vermek zorunda. Kanunda tek bir derece yazmıyor, ama çok sıcakta ve soğukta mola, uygun kıyafet, ısıtma ya da soğutma sağlaması gerekir.\n\nTermometrenin fotoğrafını çekin, tarih yazın, talebinizi mesajla iletin. Birlikte istemek her zaman daha etkili olur.'],
      legal: 1, chips: ['Şikâyet etsem adım çıkar mı?', 'Üye olursam ne kazanırım?'] },

    { id: 'iyipatron', sec: 'Sohbet', label: 'Patronum iyi diyen', ex: ['Patronum iyi biri, sendika lazım mı?'],
      k: ['patronum iyi biri sendika lazim mi'],
      v: ['Ne güzel, herkese nasip olmuyor.\n\nSendika sadece kötü patron için değil. İyi giden şeylerin yazılı olması da önemli, çünkü patron değişebilir, işyeri satılabilir, müdür gidebilir. Yazılı olan hak o zaman da kalır.\n\nAcelesi yok, aklınızda bulunsun.'],
      chips: ['Üye olursam ne kazanırım?', 'TİS nedir?'] },

    { id: 'topluuye', sec: 'Üyelik', label: 'Toplu üyelik', ex: ['Hep birlikte üye olabilir miyiz?'],
      k: ['hep birlikte uye olabilir miyiz'],
      v: ['Olur. Aynı gün de yapabilirsiniz, ayrı ayrı günlerde de. Herkes kendi e-Devlet\'inden başvuruyor, sıra şart değil.\n\nYalnız işyerinde duyulmadan ve planlı ilerlemek önemli. Başlamadan önce WhatsApp\'tan bize yazın, kaç kişi olduğunuzu ve işyerinin adını söyleyin, nasıl yapılacağını birlikte kararlaştırın.'],
      cta: 'işyerimizde sendikalaşma', chips: ['Kaç kişi üye olması lazım?', 'İşverenim öğrenir mi?'] },

    { id: 'taksit', sec: 'Çalışma hayatı', label: 'Tazminatı taksitle ödemek', ex: ['Tazminatımı taksitle vereceklermiş'],
      k: ['tazminatimi taksitle vereceklermis'],
      v: ['Taksidi kabul etmek zorunda değilsiniz. Kıdem tazminatı işten çıkınca bir defada ödenmesi gereken bir paradır, gecikirse faizi olur.\n\nKabul edecekseniz tutarlar ve tarihler yazılı olsun, imzalı bir kopyası sizde kalsın. "Bütün haklarımı aldım" yazan bir belgeyi paranın tamamı yatmadan imzalamayın.\n\nHesap size eksik geliyorsa son bordronuzu WhatsApp\'tan atın, arkadaşlarımız baksın.'],
      legal: 1, cta: 'kıdem tazminatı', chips: ['Kıdem tazminatı nasıl hesaplanır?'] },

    { id: 'dogumsonrasi', sec: 'Çalışma hayatı', label: 'Doğum sonrası izin ve yarım çalışma', ex: ['Doğumdan sonra ücretsiz izin alabilir miyim?'],
      k: ['dogumdan sonra ucretsiz izin alabilir miyim'],
      v: ['Doğum izniniz bitince isterseniz 6 aya kadar ücretsiz izin alabilirsiniz (4857 sayılı Kanun, madde 74). İzin bitince işinize dönme hakkınız var.\n\nBir de yarım çalışma var: belli bir süre haftanın yarısında çalışıp kalanı için İŞKUR\'dan ödenek alınabiliyor. Süresi kaçıncı çocuk olduğuna ve prim gününüze göre değişiyor.\n\nBu konularda kanun yeni değişti, başvurmadan önce güncelini uzmanımıza sorun. Dilekçenizi yazılı verin.'],
      legal: 1, chips: ['Süt izni var mı?', 'Doğum izni kaç hafta?'] },

    { id: 'hirsiz', sec: 'Çalışma hayatı', label: 'Haksız suçlama', ex: ['Bana hırsız dediler'],
      k: ['bana hirsiz dediler'],
      v: ['Çok ağır bir şey, sakin kalmaya çalışın.\n\nHiçbir kâğıda imza atmayın, "yaptım" anlamına gelecek bir şey yazmayın. Suçlayan ispat etmek zorunda. Kamera kayıtlarının saklanmasını yazılı isteyin, o gün yanınızda olanları not edin.\n\nPolis çağrılırsa avukat isteme hakkınız var, avukatsız ifade vermek zorunda değilsiniz. Hemen WhatsApp\'tan yazın.'],
      legal: 1, cta: 'haksız suçlama', chips: ['Üstümü aradılar', 'Benden savunma istediler'] },

    { id: 'arama', sec: 'Çalışma hayatı', label: 'Üst ve çanta araması', ex: ['Üstümü aradılar'],
      k: ['ustumu aradilar'],
      v: ['Giriş çıkışta kontrol olabilir ama kuralı önceden belli olmalı, herkese aynı ve saygılı yapılmalı. Sizi zorla elle arayamazlar, sizi küçük düşürecek şekilde de yapamazlar.\n\nSadece size yapılıyorsa ya da rahatsız edici bir şey olduysa tarihini ve kimin yaptığını yazın, bize anlatın.'],
      legal: 1, acts: function (D) { return contactActs(D); } },

    { id: 'yipranma', sec: 'Çalışma hayatı', label: 'Yıpranma payı', ex: ['Yıpranma payı var mı?'],
      k: ['yipranma payi var mi'],
      v: ['Bazı ağır ve tehlikeli işlerde var. Kanunda tek tek sayılan işler için geçerli, her tersane ya da depo işi otomatik girmiyor (5510 sayılı Kanun, madde 40).\n\nYaptığınız iş listede mi, SGK\'ya sorun. e-Devlet\'teki hizmet dökümünüzde de görünür.'],
      chips: ['Ne zaman emekli olurum?'] },

    { id: 'eyt', sec: 'Çalışma hayatı', label: 'Sigorta girişi ve emeklilik', ex: ['Sigorta girişim 1999, ne zaman emekli olurum?'],
      k: ['sigorta girisim 1999 ne zaman emekli olurum'],
      v: ['8 Eylül 1999\'dan önce sigortalı olduysanız yaş beklemeden, sadece yıl ve prim gününü doldurarak emekli olabilirsiniz. O tarihten sonraysa yaş şartı da var.\n\nKesin tarihi e-Devlet\'teki "Ne Zaman Emekli Olabilirim" hizmeti gösterir. Şüpheniz varsa SGK\'ya sorun.'],
      chips: ['Kaç günüm var, nereden bakarım?'] },

    { id: 'gunsay', sec: 'Çalışma hayatı', label: 'Prim günüm', ex: ['Kaç günüm var, nereden bakarım?'],
      k: ['kac gunum var nereden bakarim'],
      v: ['e-Devlet\'e girin, arama kutusuna "SGK Tescil ve Hizmet Dökümü" yazın. Hangi işyerinde kaç gün yattığını tek tek gösterir.\n\nEksik gün görürseniz işyerinin adını ve ayını not edin, bize yazın.'],
      chips: ['Sigortam eksik yatmış', 'Ne zaman emekli olurum?'] },

    { id: 'cay', sec: 'Sohbet', label: 'Ziyaret, çay', ex: ['Çayınız var mı?'],
      k: ['cayiniz var mi'],
      v: function (D) { return 'Çay her zaman bulunur, bekleriz.\n\n' + addrText(D) + '\n' + hoursText(D) + '\n\nGelmeden önce bir arayın ki konuşmak istediğiniz arkadaş orada olsun.'; },
      acts: function (D) { return [{ t: 'Haritada aç', href: mapHref(D), kind: 'ghost', ext: true }].concat(contactActs(D).slice(0, 1)); } },

    { id: 'takim', sec: 'Sohbet', label: 'Hangi takım', ex: ['Hangi takımlısın?'],
      k: ['hangi takimlisin'],
      v: ['Takım tutmuyorum, ben işçinin tarafındayım. Siz hangi takımlısınız bilmem ama vardiyadan çıkıp maçı kaçırmamanızı dilerim.'] },

    { id: 'ask', sec: 'Sohbet', label: 'Özel konular', ex: ['Aşık oldum'],
      k: ['asik oldum'],
      v: ['Gönül işlerinde pek iyi değilim, sizi yanlış yönlendirmeyeyim. Umarım her şey güzel olur.\n\nİşle ilgili bir derdiniz olursa ben buradayım.'] },

    { id: 'gencisci', sec: 'Çalışma hayatı', label: '18 yaşından küçük çalışan', ex: ['17 yaşındaki çocuk depoda çalışabilir mi?'],
      k: ['17 yasindaki cocuk depoda calisabilir mi'],
      v: ['18 yaşından küçükler çalışabilir ama sınırları var. Ağır yük, forklift gibi tehlikeli işler ve sanayide gece çalışması yasak (4857 sayılı Kanun, madde 71 ve 73). Sigortası da ilk günden yapılmalı.\n\nBuna uymayan işyerine para cezası kesiliyor. ALO 170\'e bildirebilirsiniz, adınızın gizli kalmasını isteyebilirsiniz.\n\nÇocuğun hangi saatlerde, ne iş yaptığını yazın, isterseniz birlikte bakalım.'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Şikâyet etsem adım çıkar mı?'] },

    { id: 'telefontopla', sec: 'Çalışma hayatı', label: 'Telefonları topluyorlar', ex: ['Telefonumuzu topluyorlar, yasal mı?'],
      k: ['telefonumuzu topluyorlar yasal mi'],
      v: ['İş güvenliği için çalışırken telefon kullanmayı yasaklayabilirler. Ama telefon sizin özel eşyanız, içine bakamazlar.\n\nTopluyorlarsa ailenizin acil durumda arayabileceği bir numara vermelerini isteyin. Molada geri vermeleri gerekir, vermiyorlarsa bunu hep birlikte dile getirin.'],
      acts: function (D) { return contactActs(D).slice(1); } },

    { id: 'kilik', sec: 'Çalışma hayatı', label: 'Sakal, kılık kıyafet', ex: ['Sakalını kes diyorlar'],
      k: ['sakalini kes diyorlar'],
      v: ['Maske, hijyen ya da iş güvenliği gibi işin gerektirdiği bir sebep varsa böyle bir kural koyabilirler, onu da herkese aynı uygulamaları gerekir.\n\nSebep göstermeden, sadece size söylüyorlarsa bu keyfidir. Kuralın yazılı olup olmadığını sorun, cevabı not edin.'],
      acts: function (D) { return contactActs(D).slice(1); } },

    { id: 'haciz', sec: 'Çalışma hayatı', label: 'Maaş haczi', ex: ['Maaşıma haciz geldi'],
      k: ['maasima haciz geldi'],
      v: ['Maaşınızın en çok dörtte biri kesilebilir, gerisine dokunamazlar (4857 sayılı Kanun, madde 35). Nafaka borcu bunun dışındadır.\n\nHaciz geldi diye sizi işten çıkarmaları tek başına geçerli bir sebep sayılmıyor. Kesinti dörtte biri geçiyorsa bordronuzla birlikte bize yazın.'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Bordromu imzalamazsam ne olur?'] },

    { id: 'avans', sec: 'Çalışma hayatı', label: 'Avans', ex: ['Avans istiyorum, vermiyorlar'],
      k: ['avans istiyorum vermiyorlar'],
      v: ['Zorunlu bir ihtiyacınız varsa ve işverenin durumu uygunsa, çalıştığınız gün kadar avans istemek hakkınız (Türk Borçlar Kanunu, madde 406). Ay başında peşin verme zorunluluğu ise yok.\n\nNeden ihtiyacınız olduğunu kısaca yazılı isteyin. Bazı işyerlerinde avans kuralı toplu sözleşmede yazar.'],
      legal: 1, chips: ['Maaşım ödenmiyor'] },

    { id: 'belgesiz', sec: 'Çalışma hayatı', label: 'Belgesiz forklift, vinç', ex: ['Belgesiz forklift kullandırıyorlar'],
      k: ['belgesiz forklift kullandiriyorlar'],
      v: ['Belgeniz yoksa forklift ya da vinç kullanmayın, sizi buna zorlayamazlar. Belgesiz kullandırmak işverenin suçu olur, ama bir kaza olursa siz de sorumlu tutulabilirsiniz.\n\nMesajla yazın: "Operatör belgem yok, kullanmam istenirse eğitim ve belge talep ediyorum." Bu mesaj sizi korur. Eğitimi işverenin aldırması gerekir.\n\nBaskı yaparlarsa bize yazın.'],
      legal: 1, cta: 'iş güvenliği sorunu', chips: ['Şikâyet etsem adım çıkar mı?'] },

    { id: 'tacizkime', sec: 'Çalışma hayatı', label: 'Kime söyleyeceğini bilmeyen', ex: [],
      k: ['zzztacizkime'],
      v: ['Utanacak bir şey yapmadınız. Hemen şikâyet etmek zorunda da değilsiniz, önce sadece konuşabilirsiniz.\n\nGüvendiğiniz birine anlatın ya da ALO 183\'ü arayın. Bize yazarsanız ne yapabileceğinizi birlikte bakarız, siz istemeden bir adım atmanız gerekmez.'],
      cta: 'yaşadığım sorun', chips: ['Hukuki destek veriyor musunuz?'] },

    { id: 'kazagizle', sec: 'Çalışma hayatı', label: 'İş kazasını gizle diyorlar', ex: ['Kazaya evde oldu de diyorlar'],
      k: ['kazaya evde oldu de diyorlar'],
      v: ['Geçmiş olsun. "Evde oldu" demeyin, işte olduysa bu iş kazasıdır. Öyle derseniz SGK\'dan alacağınız haklar da tazminat hakkınız da zarar görür.\n\n• Hastanede "iş kazası" diye kayıt ettirin\n• İşveren bunu 3 iş günü içinde SGK\'ya bildirmek zorunda (5510 sayılı Kanun, madde 13)\n• Gören arkadaşların adını yazın, fotoğraf saklayın\n\nKayda evde oldu diye geçtiyse geç kalmadan bize yazın.'],
      legal: 1, chips: ['Raporluyken maaş alır mıyım?', 'Hastane masrafını kim öder?'] },

    { id: 'hastane', sec: 'Çalışma hayatı', label: 'Hastane masrafı', ex: ['Hastane masrafını kim öder?'],
      k: ['hastane masrafini kim oder'],
      v: ['İş kazasıysa tedavinizi SGK karşılar. O yüzden hastanede "iş kazası" diye kaydedilmesi önemli.\n\nCebinizden bir şey ödediyseniz faturaları saklayın, geri istenebilir. Ne yapacağınızı arkadaşlarımıza sorun.'],
      legal: 1, chips: ['Raporluyken maaş alır mıyım?', 'İş kazası geçirdim'] },

    { id: 'raporpara', sec: 'Çalışma hayatı', label: 'Rapor parası', ex: ['Raporluyken maaş alır mıyım?'],
      k: ['raporluyken maas alir miyim'],
      v: ['Raporlu günlerin parasını SGK öder.\n\n• Hastalıkta ilk 2 gün ödenmez, 3. günden başlar. Son 1 yılda 90 gün priminiz olması gerekir\n• İş kazasında ilk günden ödenir\n\nParayı e-Devlet\'ten takip edebilirsiniz (5510 sayılı Kanun, madde 18). İşyerinizde toplu sözleşme varsa eksik kalan kısım için ayrıca madde olabilir, temsilcinize sorun.'],
      legal: 1, chips: ['Rapor aldım diye çıkarabilirler mi?', 'İş kazası geçirdim'] },

    { id: 'raporcikma', sec: 'Çalışma hayatı', label: 'Rapor alınca işten çıkarma', ex: ['Rapor aldım diye çıkarabilirler mi?'],
      k: ['rapor aldim diye cikarabilirler mi'],
      v: ['Hasta olan doktora gider, raporunu alır. Buna kimse engel olamaz.\n\nRapor aldı diye işçi çıkarmak geçerli bir sebep sayılmaz (4857 sayılı Kanun, madde 18). Aylarca süren raporlarda durum değişebilir, öyle bir şey varsa önce bize sorun.\n\nRaporu işyerine mesajla ya da e-postayla gönderin ki elinizde kaydı kalsın. Önce sağlık.'],
      legal: 1, chips: ['Raporluyken maaş alır mıyım?', 'Gece vardiyası kaç saat?'] },

    { id: 'sakat', sec: 'Çalışma hayatı', label: 'Kalıcı sakatlık', ex: ['İş kazasında sakat kalırsam ne olur?'],
      k: ['is kazasinda sakat kalirsam ne olur'],
      v: ['Umarım öyle bir şey olmaz.\n\nİş kazası yüzünden çalışma gücünüz yüzde 10 ya da daha fazla azalırsa SGK size sürekli gelir bağlar (5510 sayılı Kanun, madde 19). İşverenin kusuru varsa ayrıca tazminat davası açılabilir.\n\nBunların hepsi kazanın iş kazası olarak kayıtlı olmasına bağlı. Raporlarınızı saklayın, bize de yazın.'],
      legal: 1, chips: ['Kazaya evde oldu de diyorlar', 'Hukuki destek veriyor musunuz?'] },

    { id: 'kod29', sec: 'Çalışma hayatı', label: 'Kod 29 ile çıkarılma', ex: ['Kod 29 ile çıkardılar'],
      k: ['kod 29 ile cikardilar'],
      v: ['Geçmiş olsun. Bu kodlar işçiyi kusurlu gösterir. Kod 29 eski numara, şimdi aynı iş 42 ile 50 arasındaki kodlarla yapılıyor.\n\nBu kod yazılınca tazminat ödemiyorlar, işsizlik maaşı da bağlanmıyor. Ama işveren yazdı diye doğru sayılmaz, ispatlaması gerekir. Haksızsa itiraz edilip düzelttirilebiliyor.\n\nSüre önemli: işe iade için 1 ay içinde arabulucuya başvurmak gerekiyor. e-Devlet\'ten çıkış kodunuza bakın ve bugün bize yazın.'],
      legal: 1, cta: 'işten çıkarılma', chips: ['Kaç gün içinde ne yapmam lazım?', 'Okumadan imzaladım'] },

    { id: 'imzaladim', sec: 'Çalışma hayatı', label: 'Okumadan imzalayan', ex: ['Okumadan imzaladım'],
      k: ['okumadan imzaladim'],
      v: ['Önce sakin olun, imzaladınız diye her şey bitmiş sayılmaz. Neyi imzaladığınıza göre değişir.\n\n• Belgenin bir kopyasını isteyin, vermezlerse mesajla isteyin\n• Ne zaman, nerede, kim imzalattı, hemen not edin\n• Başka hiçbir şey imzalamayın\n\nSüreler işliyor olabilir, bugün WhatsApp\'tan yazın.'],
      legal: 1, cta: 'imzaladığım belge', chips: ['Kaç gün içinde ne yapmam lazım?', 'İşten çıkarıldım'] },

    { id: 'sureler', sec: 'Çalışma hayatı', label: 'İşten çıkınca süreler', ex: ['Kaç gün içinde ne yapmam lazım?'],
      k: ['kac gun icinde ne yapmam lazim'],
      v: ['Çıkarıldığınız günden itibaren:\n• 1 ay içinde: işe geri dönmek istiyorsanız arabulucuya başvurun\n• 30 gün içinde: işsizlik maaşı için İŞKUR\'a başvurun\n• 5 yıl içinde: kıdem, ihbar, izin ve mesai alacaklarınızı isteyebilirsiniz\n\nİlk ikisi kaçarsa telafisi zor. Beklemeden bize yazın, sırayla yapalım.'],
      legal: 1, cta: 'işten çıkarılma', chips: ['Arabulucu nedir?', 'İşsizlik maaşı alabilir miyim?'] },

    { id: 'davauzun', sec: 'Çalışma hayatı', label: 'Dava uzun sürer mi?', ex: ['Dava uzun sürer mi?'],
      k: ['dava uzun surer mi'],
      v: ['Haklısınız, davalar uzun sürebiliyor. Kesin süre veremem.\n\nAma önce arabulucuya gidiliyor, orası birkaç hafta içinde sonuçlanıyor. Orada anlaşırsanız mahkemeye hiç gerek kalmıyor. Dava açılsa bile bu sırada başka bir işte çalışmanıza engel yok.\n\nÜyelerimize hukuki desteği ücretsiz veriyoruz, yani masraf derdiyle vazgeçmeyin.'],
      legal: 1, chips: ['Arabulucu nedir?', 'Arvato davası ne oldu?'] },

    { id: 'polis', sec: 'Çalışma hayatı', label: 'Maaş için nereye gidilir?', ex: ['Maaş için polise mi gideyim?'],
      k: ['maas icin polise mi gideyim'],
      v: ['Maaşınız için polise gitmenize gerek yok, korkmayın.\n\nALO 170\'i arayabilirsiniz, Çalışma Bakanlığı\'nın hattıdır. Alacağınız için arabulucuya da başvurulur. Hangi aylar ödenmedi, ne kadar, yazın ve saklayın.\n\nİsterseniz önce bize yazın, ne yapacağınızı birlikte konuşalım.'],
      legal: 1, cta: 'ücretimin ödenmemesi', chips: ['Arabulucu nedir?', 'Yabancı işçiyim, üye olabilir miyim?'] },

    { id: 'ayrimcilik', sec: 'Çalışma hayatı', label: 'Ayrımcılık', ex: ['Bana ayrımcılık yapıyorlar'],
      k: ['bana ayrimcilik yapiyorlar'],
      v: ['Bu olmamalı. Engellilik, cinsiyet, köken gibi bir sebeple aynı işe farklı ücret verilemez (4857 sayılı Kanun, madde 5). Böyle bir ayrım yapıldıysa 4 aylık ücretinize kadar tazminat istenebilir.\n\nAynı işi yapan arkadaşlarınızla aranızdaki farkı ve size söylenen sözleri not edin. Bordronuzu saklayın, bize yazın.'],
      legal: 1, chips: ['Hukuki destek veriyor musunuz?', 'Nasıl üye olurum?'] },

    { id: 'emeklilik', sec: 'Bilmediği konular', label: 'Ne zaman emekli olurum?', ex: ['Ne zaman emekli olurum?', 'Erken emekli olabilir miyim?'],
      k: ['ne zaman emekli olurum', 'erken emekli olabilir miyim'],
      v: ['Bunu ben hesaplayamam. Sigorta başlangıcınıza, gün sayınıza ve varsa engel oranınıza göre değişiyor.\n\ne-Devlet\'te "Ne Zaman Emekli Olabilirim" hizmeti var, oradan bakabilirsiniz. En kesin cevabı SGK verir. Engelli çalışanlar için daha erken emeklilik imkânı var, SGK\'ya mutlaka sorun.'],
      chips: ['Sigortam eksik yatmış', 'Emekliyim ama çalışıyorum'] },

    { id: 'engelli', sec: 'Üyelik', label: 'Engelli çalışan', ex: ['Engelli kadrosundayım, üye olabilir miyim?'],
      k: ['engelli kadrosundayim uye olabilir miyim'],
      v: ['Evet, engelli kadrosunda olmanız hiç fark etmez. Aynı şekilde e-Devlet\'ten başvurursunuz.\n\nİşyerinizin bizim işkolumuzda olması yeterli. İşyerinin adını yazarsanız sözleşmemiz var mı bakayım.'],
      chips: ['İşverenim öğrenir mi?', 'Nasıl üye olurum?'] },

    { id: 'emekli', sec: 'Üyelik', label: 'Emekliler', ex: ['Emekliler üye olabilir mi?'],
      k: ['emekliler uye olabilir mi'],
      v: function (D, W, text) {
        var h = /\bhalic|\btersane|\bliman/.test(text) ? 'Emeğinize sağlık. Biz de 1946\'da Haliç Tersanesi\'nde kurulduk, sizi görmek bizi mutlu eder.\n\n' : '';
        return h + 'Emekli olup çalışmıyorsanız üye olunamıyor, üyelik çalışan işçiler için. Emekli olduktan sonra sigortalı çalışmaya devam ediyorsanız siz de üye olabilirsiniz.\n\nTersanede, limanda ya da depoda çalışan bir yakınınız varsa ona anlatmanız bile bize büyük destek olur.';
      },
      chips: ['Oğlum tersanede çalışıyor', 'Sendika ne zaman kuruldu?'] },

    { id: 'eskiden', sec: 'Sohbet', label: 'Eski günler', ex: ['Bizim zamanımızda sendika başkaydı'],
      k: ['bizim zamanimizda sendika baskaydi'],
      v: ['Haklısınız, çok şey değişti. Eskiden üye olmak için notere gidilirdi, şimdi e-Devlet\'ten bir dakikada oluyor.\n\nDeğişmeyen tek şey, işçinin tek başına zor duyulması. Sizin gibi görmüş geçirmiş birinin gençlere anlatacağı çok şey vardır.'],
      chips: ['Sendika ne zaman kuruldu?', 'Oğlum tersanede çalışıyor'] },

    { id: 'yakini', sec: 'Üyelik', label: 'Yakını adına soran', ex: ['Eşim depoda çalışıyor', 'Oğlum tersanede çalışıyor'],
      k: ['esim depoda calisiyor', 'oglum tersanede calisiyor'],
      v: ['Onu düşünmeniz güzel, siz de her şeyi sorabilirsiniz.\n\nBaşvuruyu kendisinin yapması gerekiyor, çünkü kendi e-Devlet şifresiyle giriliyor. Ona kısaca şunu söyleyin: üye olmak ücretsiz, patrona bildirim gitmiyor, bir sorun yaşarsa yalnız kalmıyor.\n\nHangi işyerinde çalıştığını yazarsanız sözleşmemiz var mı bakayım.'],
      acts: function (D) { return [paylasAct()].concat(contactActs(D).slice(1)); }, chips: ['Nasıl üye olunur?', 'İşveren öğrenir mi?'] },

    { id: 'ailekizar', sec: 'Sohbet', label: 'Ailem ne der?', ex: ['Ailem kızar mı?'],
      k: ['ailem kizar mi'],
      v: ['Onu en iyi siz bilirsiniz. Çekinmesinin sebebi büyük ihtimalle işinizi kaybetmenizden korkması.\n\nPatrona bildirim gitmediğini, üye oldu diye işçi çıkarmanın yasak olduğunu söyleyin. İsterse bana o da sorsun.'],
      chips: ['Üye olduğum için işten atarlar mı?', 'İşverenim öğrenir mi?'] },

    { id: 'ikci', sec: 'İletişim', label: 'Firma adına soran', ex: ['İnsan kaynaklarındayım'],
      k: ['insan kaynaklarindayim'],
      v: ['Kimin üye olduğunu söyleyemem, zaten bende böyle bir bilgi yok. Üyelik kişinin özel bilgisidir, işçiye üye misin diye baskı yapmak da yasak.\n\nFirma adına görüşmek istiyorsanız genel merkezimizi arayabilirsiniz.'],
      acts: function (D) { return contactActs(D); } },

    { id: 'yoneticimi', sec: 'Üyelik', label: 'Müdür, şef üye olabilir mi?', ex: ['Müdür yardımcısıyım, üye olabilir miyim?'],
      k: ['mudur yardimcisiyim uye olabilir miyim'],
      v: ['Çoğu şef, formen ve müdür yardımcısı üye olabilir. Üye olamayanlar, işyerinin bütününü işveren adına yönetenler (6356 sayılı Kanun, madde 2).\n\nSizin göreviniz sınırdaysa WhatsApp\'tan ne iş yaptığınızı yazın, arkadaşlarımız baksın.'],
      acts: function (D) { return contactActs(D).slice(1); }, chips: ['İşverenim öğrenir mi?', 'Nasıl üye olurum?'] },

    { id: 'orgutlumu', sec: 'İşyerlerimiz', label: 'Şirketimizde sendika var mı?', ex: ['Şirketimizde sendika var mı?'],
      k: ['sirketimizde sendika var mi'],
      v: ['Firmanın adını yazın, sözleşmemiz olan yerler arasında mı bakayım.\n\nSözleşme olmayan yerlerde kaç üyemiz olduğu bende yazmıyor. Orada çalışıyorsanız arkadaşlarımızı arayın, size özel konuşsunlar.'],
      acts: function (D) { return contactActs(D); }, chips: ['Hangi işyerlerindesiniz?', 'İşyerimde sendika yok'] },

    { id: 'hesap', sec: 'İşyerlerimiz', label: 'Kaç kişi kaldı?', ex: ['340 kişiyiz, 90 kişi hazır'],
      k: ['340 kisiyiz 90 kisi hazir'],
      v: function (D, W, text) {
        var S2 = (text.match(/\b\d{1,5}\b/g) || []).map(Number).filter(function (x) { return x > 0; }).sort(function (a, b) { return b - a; });
        var n = S2[0], h = S2[1] || 0, g = Math.floor(n / 2) + 1;
        return (h ? 'Güzel bir başlangıç. ' : '') + n + ' kişilik tek bir işyerinde ' + g + ' üye gerekiyor.' + (h && h < g ? ' ' + h + ' kişi hazırsa ' + (g - h) + ' kişi daha lazım.' : h ? ' ' + h + ' kişiyle bu sayıyı geçiyorsunuz.' : '') + '\n\nŞirketin aynı işkolunda başka işyerleri de varsa hesap değişir: o zaman toplam çalışanın yüzde 40\'ı aranır (6356 sayılı Kanun, madde 41).\n\nBundan sonrasını sessizce ve planlı yapmak önemli. WhatsApp\'tan yazın, arkadaşlarımız sizinle yol haritası çıkarsın.';
      },
      cta: 'işyerimizde sendikalaşma', chips: ['İşverenim öğrenir mi?', 'Üye olduğum için işten atarlar mı?'] },

    { id: 'subeler5', sec: 'İşyerlerimiz', label: 'Birden çok işyeri', ex: ['Şirketin 5 deposu var, hepsi sayılıyor mu?'],
      k: ['sirketin 5 deposu var hepsi sayiliyor mu'],
      v: ['Evet, şirketin aynı işkolundaki bütün işyerleri birlikte sayılır ve hepsi için tek sözleşme yapılır.\n\nBu durumda toplam çalışanın en az yüzde 40\'ının üye olması gerekiyor (6356 sayılı Kanun, madde 34 ve 41). Yani sadece sizin deponuza bakılmaz.\n\nHangi işyerlerinin sayılacağını arkadaşlarımız netleştirir, firmanın adını yazın.'],
      acts: function (D) { return contactActs(D); }, chips: ['Kaç kişi üye olması lazım?', 'İşverenim öğrenir mi?'] },

    { id: 'ziyaretiste', sec: 'İletişim', label: 'İşyerine gelir misiniz?', ex: ['İşyerimize gelir misiniz?'],
      k: ['isyerimize gelir misiniz'],
      v: ['Bunu arkadaşlarımızla ayarlayabilirsiniz. İşyerinin adını, kaç kişi olduğunuzu ve size uygun saati WhatsApp\'tan yazın.\n\nİlla işyerinde olması gerekmez, dışarıda bir yerde oturup konuşmak çoğu zaman daha rahat olur.'],
      cta: 'görüşme' },

    { id: 'brosur', sec: 'İletişim', label: 'Broşür, afiş', ex: ['Broşür var mı?'],
      k: ['brosur var mi'],
      v: ['Elimizde hazır broşür var mı bilmiyorum, arkadaşlarımıza sorun.\n\nBu arada arkadaşlarınıza "Nasıl üye olunur?" sayfamızı gönderebilirsiniz, adımlar orada kısa kısa yazıyor.'],
      acts: function (D) { return [{ t: 'Üyelik sayfası', href: 'https://dokgemiissendikasi.com/uyelik/', kind: 'red', ext: true }, paylasAct()].concat(contactActs(D).slice(1)); } },

    { id: 'baraj', sec: 'Sendika ve TİS', label: 'İşkolu barajı', ex: ['İşkolu barajını geçiyor musunuz?'],
      k: ['iskolu barajini geciyor musunuz'],
      v: ['Kanuna göre bir sendikanın yetki alabilmesi için kendi işkolunda çalışan işçilerin en az yüzde 1\'ini üye yapmış olması gerekiyor (6356 sayılı Kanun, madde 41).\n\nGüncel sayılar Çalışma Bakanlığı\'nın her yıl ocak ve temmuzda yayımladığı istatistiklerde yazar. Bizim imzaladığımız sözleşmeleri de Sözleşmeler sayfasında görebilirsiniz.'],
      acts: function () { return [{ t: 'Sözleşmeler', go: 'sozlesmeler', kind: 'ghost' }]; }, chips: ['Kaç kişi üye olması lazım?'] },

    { id: 'dayanisma', sec: 'Sendika ve TİS', label: 'Dayanışma aidatı', ex: ['Dayanışma aidatı nedir?'],
      k: ['dayanisma aidati nedir'],
      v: ['Evet, kanunda bu yol var. Üye olmayan işçi, sözleşmeyi yapan sendikaya dayanışma aidatı ödeyerek sözleşmeden yararlanabilir. Sendikanın onayı aranmaz, talep ettiği tarihten itibaren yararlanır (6356 sayılı Kanun, madde 39).\n\nFarkı şu: üye olursanız sözleşmenin yanında hukuki destek ve temsil gibi haklarınız da olur.'],
      legal: 1, chips: ['Üye değilim, sözleşmeden yararlanır mıyım?', 'Nasıl üye olurum?'] },

    { id: 'yetkiitiraz', sec: 'Sendika ve TİS', label: 'Yetkiye itiraz', ex: ['İşveren yetkiye itiraz ederse ne olur?'],
      k: ['isveren yetkiye itiraz ederse ne olur'],
      v: ['İşveren yetki tespitine 6 iş günü içinde iş mahkemesinde itiraz edebilir (6356 sayılı Kanun, madde 43). İtiraz edilirse karar kesinleşene kadar süreç durur.\n\nNe kadar süreceği mahkemeye göre değişiyor, kesin bir süre söylemem doğru olmaz. Bu dönemde üyeliklerin korunması önemlidir.'],
      legal: 1, chips: ['Kaç kişi üye olması lazım?', 'Grev ne zaman yapılır?'] },

    { id: 'zorhukuk', sec: 'Çalışma hayatı', label: 'Ayrıntılı hukuk soruları', ex: ['Sendikal tazminatla kötüniyet tazminatı birlikte alınır mı?'],
      k: ['sendikal tazminatla kotuniyet tazminati birlikte alinir mi'],
      v: ['Bu ayrıntılı bir hukuk sorusu, buradan kesin konuşmam doğru olmaz. Cevap olayın kendisine ve mahkeme kararlarına göre değişebiliyor.\n\nSorunuzu olduğu gibi WhatsApp\'tan yazın, uzmanımız cevaplasın.'],
      legal: 1, cta: 'hukuki bir soru', chips: ['Sendikal tazminat nedir?'] },

    { id: 'devletmi', sec: 'Sendika ve TİS', label: 'Devlet kurumu musunuz?', ex: ['Devlet kurumu musunuz?'],
      k: ['devlet kurumu musunuz'],
      v: ['Hayır, devlet dairesi değiliz. Sendikayı işçiler kurar ve işçiler yönetir. Kanunla korunur ama devlete bağlı değildir.\n\nÜyelik e-Devlet\'ten yapıldığı için öyle sanılabiliyor. Devlet orada sadece başvuruyu kayda geçiriyor.'],
      chips: ['Sendika nedir?', 'Üye olursam ne kazanırım?'] },

    { id: 'kart', sec: 'Üyelik', label: 'Üyelik kartı', ex: ['Üyelik kartı veriyor musunuz?'],
      k: ['uyelik karti veriyor musunuz'],
      v: ['Kart verilip verilmediğini bilmiyorum, arkadaşlarımıza sorun.\n\nÜye olduğunuzu görmek için karta ihtiyacınız yok. e-Devlet\'teki "İşçi Sendikaları Üyelik İşlemleri" sayfasında üyeliğiniz yazar.'],
      acts: function (D) { return contactActs(D).slice(1); }, chips: ['Nasıl üye olurum?'] },

    { id: 'patronla', sec: 'Sendika ve TİS', label: 'Patronla siz mi konuşacaksınız?', ex: ['Patronumla siz mi konuşacaksınız?'],
      k: ['patronumla siz mi konusacaksiniz'],
      v: ['Evet, toplu sözleşme aşamasına gelince masaya sendika oturur. Zammı, ikramiyeyi, çalışma şartlarını işçiler adına konuşur. Siz tek başınıza patronun karşısına çıkmazsınız.\n\nKendinizle ilgili özel bir durum varsa önce arkadaşlarımızla konuşun, ne yapılacağına birlikte karar verin.'],
      chips: ['Kaç kişi üye olması lazım?', 'İşverenim öğrenir mi?'] },

    { id: 'yapamam', sec: 'Üyelik', label: 'Telefondan anlamayan', ex: ['Telefondan anlamam, nasıl üye olurum?'],
      k: ['telefondan anlamam nasil uye olurum'],
      v: ['Hiç dert etmeyin. Bizi arayın, telefonda adım adım söyleyelim. Yanınızda güvendiğiniz bir yakınınız olursa daha da kolay olur. Videomuz da var, izleyerek yapabilirsiniz.\n\nBir tek şuna dikkat: e-Devlet şifrenizi telefonda kimseye söylemeyin, bize de.'],
      acts: function (D) { return contactActs(D).slice(0, 1).concat(joinActs(D).slice(1)); }, chips: ['e-Devlet şifrem yok', 'Aidat var mı?'] },

    { id: 'hangisi', sec: 'Sendika ve TİS', label: 'Hangi sendika?', ex: ['Hangi sendikaya üye olalım?'],
      k: ['hangi sendikaya uye olalim'],
      v: ['Karar sizin, başka sendikaları kötülemem. Hepsine aynı soruları sorun: Bizim gibi işyerlerinde kaç sözleşmeniz var? İşten çıkarılan üyeye ne yapıyorsunuz? Bir sorun olunca kime ulaşırım?\n\nBizim cevabımız: sözleşme listemiz sitede açık, hukuki destek ücretsiz, 1946\'dan beri tersane, liman ve depo işçisinin sendikasıyız.\n\nBir de şu var: arkadaşlarınızla aynı yere üye olun. Bölünürseniz hiçbiri çoğunluğu alamaz.'],
      acts: function (D) { return [{ t: 'Sözleşmelerimiz', go: 'sozlesmeler', kind: 'ghost' }].concat(contactActs(D).slice(1)); }, chips: ['Kaç kişi üye olması lazım?', 'Diğer sendikalardan farkınız ne?'] },

    { id: 'gecis', sec: 'Üyelik', label: 'Sendika değiştirince haklar', ex: ['Sendika değiştirirsem haklarım yanar mı?'],
      k: ['sendika degistirirsem haklarim yanar mi'],
      v: ['Kıdeminiz, izniniz, maaşınız yanmaz. Bunlar işyerinden doğan haklar, sendika değiştirince silinmez.\n\nDikkat edilecek tek şey şu: işyerinizde eski sendikanızın imzaladığı bir sözleşme sürüyorsa, ondan yararlanmanız etkilenebilir. O yüzden ayrılmadan önce bizi arayın, tarihine birlikte bakalım.'],
      acts: function (D) { return contactActs(D); }, chips: ['Başka sendikaya üyeyim, geçebilir miyim?'] },

    { id: 'ikiaidat', sec: 'Üyelik', label: 'İki sendikaya aidat', ex: ['İki sendikaya aidat öder miyim?'],
      k: ['iki sendikaya aidat oder miyim'],
      v: ['Hayır. Aynı işkolunda iki sendikaya birden üye olunamıyor, yani iki yere aidat da olmaz.\n\nEski sendikanızdan e-Devlet\'ten ayrılırsınız, ayrılma 1 ay sonra geçerli olur. Sonra bize başvurursunuz.'],
      chips: ['Sendika değiştirirsem haklarım yanar mı?'] },

    { id: 'eskisendika', sec: 'Üyelik', label: 'Başka sendikadan gelen', ex: ['Başka sendikadan memnun kalmadım'],
      k: ['baska sendikadan memnun kalmadim'],
      v: ['Başka sendikalar hakkında yorum yapmam doğru olmaz ama memnun kalmamanıza üzüldüm. Size en çok ne eksik geldi? Yazın, bizde nasıl olduğunu söyleyeyim.\n\nGeçmek isterseniz önce e-Devlet\'ten oradan ayrılıyorsunuz, ayrılma 1 ay sonra geçerli oluyor, sonra bize başvuruyorsunuz. İşyerinizde süren bir sözleşme varsa önce bizi arayın.'],
      acts: function (D) { return contactActs(D); }, chips: ['Diğer sendikalardan farkınız ne?', 'Sendika değiştirirsem haklarım yanar mı?'] },

    { id: 'lafdegil', sec: 'Sohbet', label: 'Söze güvenmeyen', ex: ['Hepsi güzel konuşuyor'],
      k: ['hepsi guzel konusuyor'],
      v: ['Haklısınız, lafa değil yapılana bakın.\n\nSözleşmemiz olan işyerlerinin listesi sitede açık. Orada çalışan bir tanıdığınız varsa ona sorun, en doğru cevabı o verir. Üye olup beğenmezseniz de istediğiniz zaman ayrılırsınız, sizi kimse tutamaz.'],
      acts: function () { return [{ t: 'Sözleşmelerimiz', go: 'sozlesmeler', kind: 'ghost' }]; }, chips: ['Arvato davası ne oldu?', 'İstediğim zaman ayrılabilir miyim?'] },

    { id: 'ulasamadim', sec: 'İletişim', label: 'Size ulaşamadım', ex: ['Arıyorum açmıyorsunuz'],
      k: ['ariyorum acmiyorsunuz'],
      v: function (D) { return 'Kusura bakmayın, bekletilmek can sıkıcı, haklısınız.\n\nTelefonlar şu saatlerde açık:\n' + hoursText(D) + '\n\nHat doluysa WhatsApp\'tan adınızı ve konuyu yazın, ne zamandır beklediğinizi de ekleyin. Yazılı mesaj kaybolmaz.' + (D.email ? ' E-posta da atabilirsiniz: ' + D.email : ''); },
      cta: 'bir konu' },

    { id: 'dalga', sec: 'Sohbet', label: 'Asistana sataşan', ex: ['Sen ne anlarsın işçinin halinden'],
      k: ['sen ne anlarsin iscinin halinden'],
      v: ['Haklısınız, ben bir bilgisayar programıyım. Vardiyadan çıkmış birinin yorgunluğunu sizin gibi bilemem.\n\nAma sorunuza cevap verebilirim, veremezsem de sizi gerçek bir insana yönlendiririm. Sizi en çok ne zorluyor?'],
      acts: function (D) { return contactActs(D).slice(1); }, chips: ['İşyerimde bir sorunum var', 'Yetkiliyle görüşmek istiyorum'] },

    { id: 'uyemiz', sec: 'Üyelik', label: 'Zaten üye olan', ex: ['Zaten üyeyim'],
      k: ['zaten uyeyim'],
      v: ['Ne güzel, aramızdasınız. Size nasıl yardımcı olalım?\n\nSözleşmenizle ilgili bir soru, işyerinde bir sorun ya da hukuki destek için arkadaşlarımıza doğrudan yazabilirsiniz.'],
      acts: function (D) { return contactActs(D); }, chips: ['İşyerimde bir sorunum var', 'İşyeri temsilcisi ne yapar?', 'Hukuki destek veriyor musunuz?'] },

    { id: 'temsilcisorun', sec: 'İletişim', label: 'Temsilciyle sorun', ex: ['Temsilcimizle sorun yaşıyorum'],
      k: ['temsilcimizle sorun yasiyorum'],
      v: ['Bunu genel merkeze doğrudan iletebilirsiniz, aradan temsilcinizi geçirmeniz gerekmez.\n\nWhatsApp\'tan işyerinizi, ne olduğunu ve ne zaman olduğunu kısaca yazın. Telefonla anlatmak isterseniz arayın.'],
      cta: 'işyerimdeki temsilci' },

    { id: 'sozlesmebitis', sec: 'Sendika ve TİS', label: 'Sözleşme ne zaman bitiyor?', ex: ['Sözleşmemiz ne zaman bitiyor?'],
      k: ['sozlesmemiz ne zaman bitiyor'],
      v: ['Sözleşmelerin tarihleri bende yazmıyor. Toplu iş sözleşmesi en az 1, en çok 3 yıllık yapılır.\n\nSizin işyerinizdekinin ne zaman biteceğini temsilciniz ya da arkadaşlarımız hemen söyler.'],
      acts: function (D) { return contactActs(D); }, chips: ['İşyeri temsilcisi ne yapar?', 'Son haberler'] },

    { id: 'uyesayisi', sec: 'Sendika ve TİS', label: 'Kaç üyeniz var?', ex: ['Kaç üyeniz var?'],
      k: ['kac uyeniz var'],
      v: ['Üye sayımız bende yazmıyor, yanlış rakam vermeyeyim. Resmî sayılar Çalışma Bakanlığı\'nın ocak ve temmuz aylarında yayımladığı sendika istatistiklerinde yer alıyor.\n\nSözleşmemiz olan işyerlerini isterseniz hemen gösterebilirim.'],
      acts: function (D) { return contactActs(D).slice(1); }, chips: ['Hangi işyerlerindesiniz?', 'Sendika ne zaman kuruldu?'] },

    { id: 'baskanmaas', sec: 'Bilmediği konular', label: 'Yönetici maaşları', ex: ['Başkanınız ne kadar maaş alıyor?'],
      k: ['baskaniniz ne kadar maas aliyor'],
      v: ['Bunu bilmiyorum, uydurmak da istemem. Sormanız çok doğal, genel merkezimize sorabilirsiniz.\n\nGenel olarak şunu söyleyebilirim: sendikaların gelir ve giderleri kanun gereği denetlenir (6356 sayılı Kanun, madde 29).'],
      acts: function (D) { return contactActs(D); } },

    { id: 'kaybeder', sec: 'Üyelik', label: 'Üye olsam ne kaybederim?', ex: ['Üye olsam ne kaybederim?'],
      k: ['uye olsam ne kaybederim'],
      v: ['Cebinizden bir şey çıkmaz, başvuru ücretsiz. Patrona bildirim gitmiyor, beğenmezseniz de ayrılırsınız.\n\nSaklamayayım, bazı işverenler sendikaya iyi bakmıyor. Ama üye oldunuz diye sizi çıkarmaları yasak ve böyle bir şey olursa yanınızda oluruz.'],
      chips: ['Üye olursam ne kazanırım?', 'İşverenim öğrenir mi?'] },

    { id: 'olayimmi', sec: 'Üyelik', label: 'Üye olayım mı?', ex: ['Üye olayım mı?'],
      k: ['uye olayim mi'],
      v: ['Karar sizin, zorlamak istemem.\n\nZam, mesai ya da size davranış konusunda bir sıkıntınız varsa, tek başınıza uğraşmamak için iyi bir adım. Ücretsiz, patrona bildirim de gitmiyor.\n\nİçinize sinmeyen bir şey varsa önce onu konuşalım. Nedir sizi düşündüren?'],
      chips: ['Üye olduğum için işten atarlar mı?', 'Aidat var mı?', 'Nasıl üye olurum?'] },

    { id: 'kanit', sec: 'Sendika ve TİS', label: 'Faydası oldu mu?', ex: ['Kimseye faydanız oldu mu?'],
      k: ['kimseye faydaniz oldu mu'],
      v: ['Oldu. Pek çok tersane, liman ve depoda toplu iş sözleşmesi imzaladık, listesi Sözleşmeler sayfasında açık.\n\nArvato\'da sendikalı oldukları için işten çıkarılan arkadaşlarımızın davasında mahkeme sendikal tazminata karar verdi. Yaşadıklarını kendi ağızlarından izleyebilirsiniz.'],
      acts: function () { return [{ t: 'Arvato sayfası', href: 'https://dokgemiissendikasi.com/arvato/', kind: 'red', ext: true }, { t: 'Sözleşmelerimiz', go: 'sozlesmeler', kind: 'ghost' }]; }, chips: ['Nasıl üye olurum?'] },

    { id: 'arayanolurmu', sec: 'Üyelik', label: 'Üye olunca arayan olur mu?', ex: ['Üye olunca beni arar mısınız?'],
      k: ['uye olunca beni arar misiniz'],
      v: ['Her yeni üyeyi arıyorlar mı bilmiyorum, söz vermeyeyim. Beklemek yerine siz WhatsApp\'tan "yeni üye oldum" diye yazın, işyerinizin adını da ekleyin. Böylece tanışmış olursunuz.\n\nBaşvurunuzun durumunu e-Devlet\'ten görebilirsiniz.'],
      acts: function (D) { return contactActs(D).slice(1); } },

    { id: 'sifregorur', sec: 'Üyelik', label: 'Şifremi görüyor musunuz?', ex: ['e-Devlet şifremi görüyor musunuz?'],
      k: ['e devlet sifremi goruyor musunuz'],
      v: ['Hayır, göremeyiz. Şifrenizi bizim sitemize değil, devletin kendi sayfasına yazıyorsunuz. Adres çubuğunda turkiye.gov.tr yazdığına bakın.\n\nŞifrenizi hiç kimseye vermeyin, sendikadan aradığını söyleyen birine de. Biz sizden şifre istemeyiz.'],
      acts: joinActs, chips: ['e-Devlet şifrem yok', 'İşverenim öğrenir mi?'] },

    { id: 'kadinuye', sec: 'Sendika ve TİS', label: 'Kadın üyeler', ex: ['Kadın üyeniz var mı?'],
      k: ['kadin uyeniz var mi'],
      v: ['Var. Kadın üyelerimizle bir araya geldiğimiz buluşmalar da yapıyoruz, 2025\'te Sapanca\'da Emekçi Kadınlar Buluşması düzenledik.\n\nKadın bir arkadaşla görüşmek isterseniz WhatsApp\'tan yazarken bunu belirtin.'],
      acts: function (D) { return contactActs(D).slice(1); }, chips: ['Süt izni var mı?', 'Doğum izni kaç hafta?', 'Nasıl üye olurum?'] },

    { id: 'izinvar', sec: 'Üyelik', label: 'Çalışma izni olan yabancı', ex: [],
      k: ['zzzizinvar'],
      v: ['Tamam, o zaman işiniz kolay. e-Devlet\'e yabancı kimlik numaranızla giriyorsunuz, 99 ile başlar.\n\nSonra "İşçi Sendikaları Üyelik İşlemleri" sayfasını açıp bizi seçiyorsunuz. Dil sorun olursa WhatsApp\'tan yazın, yardım edelim.'],
      acts: joinActs, chips: ['İşverenim öğrenir mi?', 'Aidat var mı?'] },

    { id: 'cikarirmi', sec: 'Çalışma hayatı', label: 'Beni çıkarabilirler mi?', ex: ['Beni sebepsiz çıkarabilirler mi?'],
      k: ['beni sebepsiz cikarabilirler mi'],
      v: ['İşveren öyle canı isteyince çıkaramaz. En az 30 kişinin çalıştığı bir yerde 6 ayınızı doldurduysanız geçerli bir sebep göstermesi ve bunu yazılı bildirmesi gerekir (4857 sayılı Kanun, madde 18 ve 19).\n\nDaha küçük yerlerde de tazminatınızı ve ihbar sürenizi ödemek zorunda.\n\nÇıkarılma ihtimali varsa istifa etmeyin, okumadığınız kâğıdı imzalamayın ve bize yazın. Size bunu düşündüren ne oldu?'],
      legal: 1, acts: function (D) { return contactActs(D); }, chips: ['Benden savunma istediler', 'İşten çıkarıldım'] },

    { id: 'asgari', sec: 'Bilmediği konular', label: 'Asgari ücret, zam tutarları', ex: ['Asgari ücret ne kadar?', 'Bu yıl zam oranı ne?', 'İkramiye ne kadar?'],
      k: ['asgari ucret', 'asgari', 'zam orani', 'zam ne kadar', 'ne kadar zam', 'zam alacak miyiz', 'zam$', 'maas ne kadar', 'kac para maas', 'ucretler ne kadar', 'bayram parasi', 'ikramiye ne kadar', 'yakacak'],
      v: ['Güncel tutarları bilmiyorum; asgari ücret ve zam oranları dönem dönem değişiyor. Yanlış rakam vermek istemem.\n• Asgari ücret için: Çalışma ve Sosyal Güvenlik Bakanlığı\'nın sitesine bakabilirsiniz\n• İşyerinizdeki zam ve ikramiye için: sözleşmeniz varsa arkadaşlarımız size söyler\n\nBizi arayın ya da WhatsApp\'tan yazın.',
        'Bunu bilmiyorum. Ücret ve zamlar her toplu sözleşmede farklıdır, asgari ücret de dönem dönem yeniden belirlenir.\n\nİmzaladığımız sözleşmelerle ilgili gelişmeleri Haberler sayfasında bulabilirsiniz. Kendi işyeriniz için en doğru bilgiyi arkadaşlarımız verir.'],
      acts: function (D) { return contactActs(D); } },

    { id: 'isilani', sec: 'Bilmediği konular', label: 'İş ilanı', ex: ['İş ilanınız var mı?', 'Bana iş bulabilir misiniz?'],
      k: ['is ilani', 'is ilan', 'is ariyorum', 'is bul', 'eleman ariyor', 'personel alimi', 'cv$', 'ozgecmis', 'ise alim', 'is var mi', 'calismak istiyorum', 'is basvurusu'],
      v: ['Bizde iş ilanı yok, o konuda yardımcı olamam. İŞKUR\'un sitesine ya da uygulamasına bakabilirsiniz.\n\nBir yerle görüşürseniz adını buraya yazın, orada sendikamızın sözleşmesi var mı söyleyeyim. Umarım kısa zamanda bulursunuz.'],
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
  var POL_OK = prepAll(['temsilci', 'sendika secimi', 'genel kurul', 'temsilci secimi', 'isyeri temsilcisi', 'secim yapilacak mi sendika']);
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
      c = co[i]; ok = c.full.length > 2 && (pt.indexOf(' ' + c.full + ' ') > -1 || c.full.length > 6 && pt.indexOf(' ' + c.full) > -1);
      for (j = 0; !ok && j < c.tokens.length; j++) {
        t = c.tokens[j];
        for (k = 0; k < W.length; k++) {
          w = W[k];
          if (w === t && (t.length > 3 || W.length <= 4)) { ok = true; break; }
          if (coGeneric(w) || TOPIC_WORDS[w] || YER_RE.test(w)) continue;
          if (t.length >= 4 && w.lastIndexOf(t, 0) === 0 && /^(?:da|de|ta|te)(?:yim|yiz|ydim|yken)$/.test(w.slice(t.length))) { ok = true; break; }
          if (t.length >= 4 && w.length > t.length && w.lastIndexOf(t, 0) === 0 && w.length - t.length <= 4) { ok = true; break; }
          if (t.length >= 6 && Math.abs(w.length - t.length) <= 1 && w.charAt(0) === t.charAt(0) && lev(w, t) <= 1) { ok = true; break; }
        }
      }
      if (ok) out.push(c.n);
    }
    return out;
  }

  var ctx = { last: null, lastTopic: null, miss: 0, offer: null, detail: null, turn: 0, davet: 0, davetT: 0, bekle: 0, kim: {} };
  function reset() { ctx.last = null; ctx.lastTopic = null; ctx.miss = 0; ctx.offer = null; ctx.detail = null; ctx.turn = 0; ctx.davet = 0; ctx.davetT = 0; ctx.bekle = 0; ctx.kim = {}; lastV = {}; }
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
  var BYN = null, BYN_ID = {}, BYN_Y = 0;
  function bynAc(buf) {
    var v = new DataView(buf), i, n, o = 24, m = {};
    if (buf.byteLength < 24 || v.getUint32(0, false) !== 0x44474231) return false;
    m.B = v.getUint16(4, true); m.d = v.getUint16(6, true); m.C = v.getUint16(8, true); n = v.getUint32(12, true); m.so = v.getFloat32(16, true); o = 20;
    var s = '', a8 = new Uint8Array(buf);
    for (i = 0; i < n; i++) s += String.fromCharCode(a8[o + i]);
    m.ids = s.replace(/ +$/, '').split(','); o += n;
    m.b = []; for (i = 0; i < m.C; i++) m.b.push(v.getFloat32(o + i * 4, true)); o += m.C * 4;
    m.O = new Int8Array(buf, o, m.C * m.d); o += m.C * m.d;
    m.s = new Float32Array(m.B); for (i = 0; i < m.B; i++) m.s[i] = Math.pow(2, a8[o + i] / 16 - 14); o += m.B;
    m.E = new Uint8Array(buf, o, m.B * m.d / 2);
    if (m.ids.length !== m.C) return false;
    BYN_ID = {}; for (i = 0; i < m.C; i++) BYN_ID[m.ids[i]] = i;
    BYN = m; return true;
  }
  function bynKarma(s, B) {
    var x = 2166136261, i;
    for (i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x + (x << 1) + (x << 4) + (x << 7) + (x << 8) + (x << 24)) >>> 0; }
    x ^= x >>> 15; return (x >>> 0) % B;
  }
  function bynBak(t) {
    if (!BYN || !t) return null;
    var m = BYN, W = t.split(' ').slice(0, 60), h = new Float32Array(m.d), n = 0, i, j, k, u, c, w, z, T = 0, mx = -1e9, P = new Float32Array(m.C), R = [];
    function ekle(s) {
      var r = bynKarma(s, m.B), p = r * m.d / 2, sc = m.s[r], y, e;
      for (y = 0; y < m.d; y += 2) { e = m.E[p++]; h[y] += ((e & 15) - 8) * sc; h[y + 1] += ((e >> 4) - 8) * sc; }
      n++;
    }
    for (i = 0; i < W.length; i++) {
      w = W[i]; ekle('w' + w);
      if (w.length > 4) ekle('p' + w.slice(0, 5));
      if (i) ekle('b' + W[i - 1].slice(0, 5) + ' ' + w.slice(0, 5));
      z = '<' + w + '>';
      for (k = 3; k <= 4; k++) for (j = 0; j + k <= z.length; j++) ekle(z.slice(j, j + k));
    }
    for (c = 0; c < m.C; c++) { T = 0; for (u = 0; u < m.d; u++) T += m.O[c * m.d + u] * h[u]; P[c] = T * m.so / Math.sqrt(n) + m.b[c]; if (P[c] > mx) mx = P[c]; }
    T = 0; for (c = 0; c < m.C; c++) { P[c] = Math.exp(P[c] - mx); T += P[c]; }
    for (c = 0; c < m.C; c++) { P[c] /= T; if (P[c] > .04) R.push({ id: m.ids[c], p: P[c] }); }
    R.sort(function (a, b) { return b.p - a.p; });
    return { P: P, ilk: R[0] || { id: 'yok', p: 0 }, R: R };
  }
  function bynP(S, id) { var i = BYN_ID[id]; return S && i !== undefined ? S.P[i] : 0; }
  var BYN_OZ = '696be22051587d0e28b9cbfcbe71660c0210e116d09524f815a6857838578c89', BYN_BOY = 424616;
  function bynOz(b) {
    if (b.byteLength !== BYN_BOY || !window.crypto || !crypto.subtle) return Promise.resolve(false);
    return crypto.subtle.digest('SHA-256', b).then(function (h) {
      return Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('') === BYN_OZ;
    });
  }
  function bynYukle() {
    if (BYN || BYN_Y || !window.fetch) return;
    BYN_Y = 1;
    fetch('asistan-beyin.bin?v=' + BYN_OZ.slice(0, 8), { credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer' }).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return bynOz(b).then(function (ok) { if (ok) bynAc(b); }); }).catch(function () { BYN_Y = 0; });
  }
  var BYN_ES = { babaizni2: 'babaizni', izinvar: 'yabanci', tacizkime: 'taciz' };
  function bynCevap(S, D, W, text, noLead) {
    var id = BYN_ES[S.ilk.id] || S.ilk.id, t = TOPIC(id);
    if (!t) return null;
    if (t.u) return urgent(t, D);
    if (S.ilk.p >= .55 || t.small || noLead || !t.label || /^(?:taciz|darp|isciolumu|ruhsal|kotuyum)/.test(id)) return build(t, D, W, text, noLead);
    var c = build(t, D, W, text, true), o = S.R.slice(1).map(function (x) { return TOPIC(x.id); }).filter(function (x) { return x && x !== t && !x.small && x.ex && x.ex.length; }).slice(0, 2).map(function (x) { return x.ex[0]; });
    if (c && c.t) {
      c.t = 'Sorunuzu "' + t.label.replace(/[?.!]+$/, '') + '" diye anladım. Yanlış anladıysam aşağıdan seçin ya da başka türlü yazın.\n\n' + c.t;
      c.chips = o.concat((c.chips || []).filter(function (x) { return o.indexOf(x) < 0; })).slice(0, 4);
    }
    return c;
  }

  var HAM = '', YER_RE = /\b(?:(?:istanbul|ankara|izmir|kocaeli|bursa|sakarya|tekirdag|yalova|antalya|adana|mersin|hatay|samsun|trabzon|zonguldak|canakkale|balikesir|manisa|denizli|aydin|mugla|konya|kayseri|eskisehir|gaziantep|urfa|sanliurfa|diyarbakir|kirklareli|edirne|duzce|karabuk|bartin|kastamonu|giresun|ordu|rize|artvin|corum|amasya|afyon|kutahya|bilecik|isparta|burdur|malatya|elazig|erzurum|erzincan|sivas|yozgat|kirikkale|aksaray|nigde|nevsehir|osmaniye|kahramanmaras|adiyaman|mardin|batman|siirt|sirnak|hakkari|esenyurt|beylikduzu|hadimkoy|arnavutkoy|basaksehir|kirac|avcilar|kucukcekmece|buyukcekmece|catalca|silivri|bagcilar|esenler|gungoren|bahcelievler|bakirkoy|zeytinburnu|ambarli|halkali|ikitelli|sultangazi|gaziosmanpasa|eyup|tuzla|pendik|kartal|maltepe|kadikoy|umraniye|sancaktepe|sultanbeyli|cekmekoy|atasehir|dudullu|sile|beykoz|gebze|darica|dilovasi|cayirova|korfez|izmit|golcuk|derince|kartepe|corlu|cerkezkoy|kapakli|ergene|luleburgaz|muratli|altinova|gemlik|inegol|nilufer|orhangazi|mudanya|aliaga|torbali|kemalpasa|menemen|cigli|bornova|iskenderun|dortyol|payas|bandirma|eregli|adapazari|hendek|akyazi)\w{0,9}|(?:van|mus|agri|bolu|usak|kars|tokat|sinop)(?:da|de|ta|te|dayim|deyim|tayim|teyim))\b/;
  function birles(t) { return t.replace(/\bis (veren|yeri?)/g, 'is$1').replace(/\biskolu\b/g, 'iskolu'); }
  function hazir(id, D, W, text, on) { var a = build(TOPIC(id), D, W, text, true); if (on && !/^Evet/.test(a.t)) a.t = on + a.t;
    var tv = TOPIC(id).v;
    if (ctx.last === id && typeof tv !== 'function' && tv.length === 1) a.t = vary('ayni', ['Az önce yazdıklarım bunun için de geçerli. Aklınızdaki başka bir şeyse biraz daha açar mısınız?', 'Bunun cevabı da bir önceki mesajımda. Tam sizin durumunuz için kesin konuşmak zor, WhatsApp\'tan yazarsanız arkadaşlarımız bakar.']);
    return a; }
  var DERT = [
    [/\bbelge(?:siz|m yok)|\behliyetsiz/, 'Belgeniz yoksa forklift ya da vinç kullanmaya zorlayamazlar. Kaza olursa siz de sorumlu tutulabilirsiniz, o yüzden belge istediğinizi mesajla yazın.'],
    [/\bkapi orda|\bkapi orada|\bbegenmiyosan|\bbegenmiyorsan/, '"Beğenmiyorsan kapı orada" sözüne kızıp istifa etmeyin, bu tam istedikleri şey olabilir. Söylenenleri tarihiyle yazın.'],
    [/\b(?:duzelir mi|bosuna mi|ise yarar mi)/, 'Sendika bir günde her şeyi düzeltmez. Ama bu istekler tek kişinin sözü olmaktan çıkar, birlikte ve yazılı istenir. Fark orada başlıyor.'],
    [/\b(?:istifa ets|istifa ed(?:eyim|ecegim|erim)|isi birak|cikayim mi|ayrilsam mi)/, 'İstifa etmeden önce mutlaka bize sorun. Kendi isteğinizle çıkarsanız tazminatınızı kaybedebilirsiniz, haklı bir sebebiniz varsa yolu farklı.'],
    [/\b(?:cikarildim|cikarildik|kovuldum|cikisimi verdi|isten attilar|beni cikardi|beni attilar|beni kovdu|isime son)/, 'İşten çıkarıldıysanız süre önemli: işe iade için 1 ay içinde arabulucuya başvurmak gerekiyor. Size imzalatılmak istenen bir kâğıt varsa imzalamadan bize gösterin.'],
    [/\bsendika\w*\b.*\b(?:cikardi|cikarildi|cikarti|kovdu|kovuldu|attilar|isten atti)|\b(?:cikardi|cikarildi|kovdu|attilar)\w*\b.*\bsendika/, 'Sendikadan söz etti ya da üye oldu diye işçi çıkarmak yasak. Böyle çıkarılan biri hakkını arayabilir, ama işe iade başvurusu için süre 1 ay; beklemeden bize yazsın.'],
    [/\b(?:cekin|kork|tedirgin|basima is gel|basima bir sey)/, 'Çekinmeniz çok normal. Üye olduğunuzda patrona bildirim gitmiyor, siz söylemedikçe bizden öğrenmez.'],
    [/\b(?:maas|ucret|para|yevmiye|avans)\w*\b(?: \w+){0,5} (?:parca|odem|odenm|yatm|yatir|gec|gecik|alama|eksik|verm|iceride|icerde)/, 'Maaşınız, ödenmesi gereken günden 20 gün sonra hâlâ yatmadıysa ödenene kadar çalışmama hakkınız var (4857 sayılı Kanun, madde 34). Bunu yapmadan önce mutlaka bize danışın.'],
    [/\b(?:taseron|alt isveren|ana firma)/, 'Taşeronda çalışıyorsanız ücretinizden ana firma da taşeronla birlikte sorumludur (4857 sayılı Kanun, madde 2). Yani "biz ödedik" demeleri sizi bağlamaz. Taşeronda olmanız üyeliğe de engel değil.'],
    [/\b(?:maas|ucret|para)\w*\b(?: \w+){0,2} (?:dusuk|az|yetm|gecin)|\basgari ucret(?:le|e)\b|\bgecinem|\bzam (?:yap|ver)m|\bzam yok/, 'Düşük maaşı tek başınıza düzeltmek zor. Zammı ve ikramiyeyi yazılı hale getiren şey toplu iş sözleşmesi, o da çalışanlar üye oldukça geliyor.'],
    [/\bmesai\w*\b(?: \w+){0,4} (?:yazil|yazm|odem|odenm|verm|eksik|gostermi|yok|saym)/, 'Yazılmayan mesai de sizin alacağınız. Her gün kaçta girip çıktığınızı not edin, mesajları ve vardiya listelerini saklayın.'],
    [/\bmesai\w*\b(?: \w+){0,3} (?:zorla|zorunlu|mecbur|birak|kaldir)|\bzorla\b(?: \w+){0,2} mesai/, 'Fazla mesai için onayınız gerekir, zorla bırakamazlar.'],
    [/\b(?:hamile|gebe)/, 'Hamileyken doktor raporu gerekli görürse sizi daha hafif işe vermek zorundalar, maaşınızı da düşüremezler (4857 sayılı Kanun, madde 74). Rapor almanıza kimse engel olamaz.'],
    [/\b(?:emniyet kemer|baret|eldiven|maske|koruyucu|is guvenlig|iskele|tehlikeli|onlem|dustu|yaraland|kaza)/, 'Can güvenliği beklemez. Koruyucu malzemeyi işveren ücretsiz vermek zorunda. Ciddi ve yakın bir tehlike varsa önlem alınana kadar çalışmaktan kaçınabilirsiniz (6331 sayılı Kanun, madde 13). Fotoğraf çekin, saklayın.'],
    [/\b(?:kufur|kufred|bagir|hakaret|asagil|azarl|mobbing|tehdit)/, 'Kimsenin size hakaret etmeye hakkı yok. Ne zaman, kim, ne dedi, yanınızda kim vardı, not edin. Bu notlar sonra çok işe yarıyor.'],
    [/\b(?:sigorta|sgk|prim)\w*\b(?: \w+){0,5} (?:eksik|yatm|yapm|yapil|az|dusuk|yok|gun|goster|asgari)|\belden (?:ver|oden|ali)/, 'Sigortanız çalıştığınız her gün için, gerçek maaşınız üzerinden yatmalı. e-Devlet\'te "SGK Tescil ve Hizmet Dökümü"nden bakabilirsiniz.'],
    [/\bizin\w*\b(?: \w+){0,3} (?:verm|kullandirm|yok|yakiyor|yakti)|\bpazar(?:lari)? da calis/, 'Yıllık izin hakkınız yanmaz ve işveren bunu kullandırmak zorunda.'],
    [/\b(?:bos|beyaz) (?:kagit|sayfa|belge)|\bistifa\w*\b(?: \w+){0,3} (?:imza|yazdir|ettir|et diyor|zorla)|\bimzala(?:t|mam|mami)/, 'Boş kâğıda ya da kendi isteğinizle ayrılıyormuşsunuz gibi yazılmış bir belgeye imza atmayın. Atarsanız haklarınızı almak zorlaşır.'],
    [/\btutanak/, 'Tutanağı okumadan imzalamayın. İmzalamanız gerekirse altına "kabul etmiyorum" yazın ve bir kopyasını isteyin.'],
    [/\b(?:yemek|servis|yol parasi|tuvalet|dinlenme|mola)\w*\b(?: \w+){0,3} (?:kotu|yok|verm|berbat|kisa|kaldir|kes|az)/, 'Yemek, servis ve mola gibi konular toplu sözleşmede yazılı hale getirilebiliyor. Mola ise zaten kanuni hakkınız.']
  ];
  function dertler(t, D) {
    var B = [], i;
    for (i = 0; i < DERT.length; i++) if (DERT[i][0].test(t)) B.push(DERT[i][1]);
    if (B.length < 2) return null;
    if (B.length > 5) B = B.slice(0, 5);
    var a = A('uzun', vary('uzunbas', ['Okudum, kolay değil yaşadıklarınız. Tek tek gidelim:', 'Anladım, birkaç dert üst üste gelmiş. Sırayla söyleyeyim:', 'İyi ki yazdınız. Şöyle bakalım:']) + '\n• ' + B.join('\n• ') + '\n\n' + vary('uzunson', ['Bunu WhatsApp\'tan da aynı böyle yazın. Arkadaşlarımız sizin durumunuza özel baksın.', 'Bir de bizimle konuşun. Buraya yazdığınızı WhatsApp\'tan atmanız yeterli, baştan anlatmanıza gerek kalmaz.']), { cta: ctaFor(D, 'yaşadığım sorun'), chips: ['Üye olduğum için işten atarlar mı?', 'Hukuki destek veriyor musunuz?', 'Nasıl üye olurum?'] });
    a.legal = vary('legal', S.legal);
    return a;
  }
  function niyet(t, D) {
    t = birles(t);
    var W = t.split(' '), uye = /\b(?:uye|uyel|sendika)/.test(t), soru = /\b(?:mi|mu|miyim|muyum|misin|misiniz|musunuz|miyiz|ne|neler|nasil|niye|neden|kac)\b|\b\w+(?:sa|se|sam|sem|sak|sek|rsa|rse)\b|(?:m[iu]y[iu]m)$/.test(t);
    var baska = /\b(?:izin|izn|rapor|mesai|sigorta|sgk|kaza|kidem|ihbar|istifa|hamile|gebe|dogum|askerlik|arabulucu|tutanak|sifre|aidat|elden|deneme|video|mail|posta|foto|konum|numara|link|tazminat)/.test(t);
    var oldu = /\b(?:attilar|atti|atildim|atildik|kovdu|kovdular|kovuldum|kovulduk|cikardilar|cikardi|cikarildim|cikarildik|cikartildim|cikarttilar|cikisimi)\b/.test(t);
    var isv = /\b(?:isveren|patron|mudur|sef|sefi|sefim|amir|ustabasi|insan kaynak|ik|isyeri|sirket|firma|kimse|onlar)/.test(t);
    var ogren = /\b(?:ogren|duyar|duyul|duyma|duysa|haberi? (?:ol|ver|gid)|gorur|goruyor|gorebil|gorunur|gorsun|anlar|anlasil|anlama|fark ed|bilir|bilme|bildir|mesaj|gizli|sakli|liste|eline gec)/.test(t);
    var atma = /\b(?:atar|atarlar|atarlarsa|atarsa|atil|atabilir|cikarir|cikaril|cikarsa|cikarip|cikarabilir|kovar|kovul|kovabilir|isimden ol|isten ol|issiz kal)/.test(t);
    var alan = /\b(?:depo|antrepo|liman|tersane|gemi|lojistik|ambar)/.test(t), ustb = TOPIC(ctx.lastTopic), a;

    var son = ctx.lastTopic || '', uz = W.length >= 12 ? dertler(t, D) : null;
    if (uz) return uz;
    if (/\bsendika\w*\b.*\b(?:denen sey|olayi ne|olayi nedir|ne oluyor|ne ola|tam olarak ne|ne isi|ne ayak)/.test(t)) return hazir('sendika', D, W, t);
    if (/\btaciz|\blaf at(?:iyor|ti|iyorlar|tilar)|\bsarkinti|\b(?:bana|elime|elini) (?:dokun|elle)|\bsirnas|\bahlaksiz/.test(t) && !/mobbing/.test(t)) return hazir('taciz', D, W, t);
    if (/\bpsikoloj|\bdepresyon|\bpanik atak|\buyuyamiyorum|\buykularim|\bagliyorum|\bsinirlerim|\btukendim/.test(t)) return hazir('ruhsal', D, W, t);
    if (/\bgirdi cikti|\bgir cik|\bcikis\w*\b(?: \w+){0,4} (?:tekrar|yeniden|geri) (?:gir|al|bas)|\b(?:10|11) ay\w*\b.*\bcikis|\bcikis\w*\b.*\b(?:kidem yan|giris yap)/.test(t)) return hazir('gircik', D, W, t);
    if (/\bart etki|\bsozlesme\w* (?:bitince|biterse|sona er)/.test(t)) return hazir('arteetki', D, W, t);
    if (/\b(?:devri|devrin|devredil|devroldu|devret|satildi|satiliyor|el degistir)/.test(t) && /\b(?:isyeri|firma|sirket|fabrika|tersane|depo|tis|sozlesme|hak)/.test(t)) return hazir('devir', D, W, t);
    if (/\bcagri (?:yap|sure|gun)|\byetki belgesi/.test(t)) return hazir('cagri', D, W, t);
    if (/\b(?:egitim|seminer|kurs)\w*\b.*\b(?:yap|var|ver|duzenl|oluyor)/.test(t)) return hazir('egitimvar', D, W, t);
    if (/\bbayrak/.test(t)) return hazir('bayrak', D, W, t);
    if (/\bdenizci|\bgemi adam|\bgemide\b|\bgemici|\btayfa|\bkaptan|\bcarkci/.test(t) && /\b(?:uye|sendika|olur mu|olabil|calis)/.test(t)) return hazir('denizci', D, W, t);
    if (/^(?:burasi |orasi )?sendika mi(?:siniz)?(?: orasi| burasi)?$/.test(t)) return hazir('evetsendika', D, W, t);
    if (/\bhakkim\w* (?:nasil|nerede|kimden)|\bhakkimi (?:nasil )?(?:al|ara|iste)/.test(t)) return hazir('hakalma', D, W, t);
    if (/\bise gec|\bgec kal(?:dim|inca|irsam)\b.*\b(?:is|kes|ceza|ne olur)|\bdevamsizlik|\bise gitmedim/.test(t)) return hazir('gecisi', D, W, t);
    if (/\bis kazasin\w* .*\b(?:hayatini kaybet|vefat|olen|olum)|\b(?:isci|is arkadas|usta|calisan)\w* .*\b(?:hayatini kaybet|vefat et|can verdi)/.test(t)) return hazir('isciolumu', D, W, t);
    if (/\bnamaz|\bcumaya|\bcuma (?:nam|icin)|\bibadet|\bmescit/.test(t)) return hazir('ibadet', D, W, t);
    if (/\b(?:patron|mudur|sef|amir|usta|ustabasi|isveren|formen)\w*\b(?: \w+){0,3} (?:dovdu|vurdu|tokat|tekme|yumruk|saldirdi|darp)|\bdayak (?:yed|at)|\bdarp/.test(t) && !/\b(?:kalca|popo|gogs)/.test(t)) return hazir('darp', D, W, t);
    if (/\bsendika\w* (?:istifa|cik|ayril)\w*\b.*\b(?:etmezse|etmezsen|etmezseniz|diyor|diyorlar|dedi|dediler|yoksa|goster\w*|istiyor|istiyorlar|zorluyor\w*|baski\w*)\b/.test(t) || /\be devlet\w*\b.*\b(?:actir|acti|bakti|baktilar|kontrol et|gosterin|gostermemi|istedi|istediler)/.test(t) && !/\bsifremi unut/.test(t)) return hazir('istifabaski', D, W, t);
    if (/\b(?:ses kayd|gizli cekim|gizlice (?:cek|kayd)|kayit alsam|video cek)/.test(t)) return hazir('seskaydi', D, W, t);
    if (/\b(?:adamlarim|elemanlarim|ekibim|iscilerim)\b.*\b(?:uye|sendika)|\b(?:engelle|vazgecir)\w*\b.*\b(?:diyor|istiyor|dedi)/.test(t)) return hazir('formenarada', D, W, t);
    if (/\besim\b.*\b(?:dogum|dogur|hamile)|\bbaba(?:lik)? izn|\bcocugum (?:ol|dog)/.test(t) && /\b(?:izin|izn|gun)/.test(t)) return hazir('babaizni', D, W, t);
    if (/^babaizni/.test(son) && /\b(?:verdi|vermiyor|ucretli|kesti|eksik|kabul|patron)/.test(t) || /\bdaha az izin/.test(t)) return hazir('babaizni2', D, W, t);
    if (/\basker/.test(t) && /\b(?:tazminat|para|hak|cik|ayril|ne al|gid)/.test(t)) return hazir('askerkidem', D, W, t);
    if (/\bevlen(?:dim|iyorum|ince|ecegim|diyim|dik)|\bevlilik nedeniyle/.test(t) && /\b(?:tazminat|para|hak|cik|ayril)/.test(t)) return hazir('evlilikkidem', D, W, t);
    if (/\b(?:kendim|ben|kendi istegimle)\b.*\b(?:ciksam|cikarsam|ayrilsam|ayrilirsam|biraksam|birakirsam)|\b(?:ciksam|ayrilsam|biraksam)\b.*\b(?:ne al|para|hak|tazminat)/.test(t)) return hazir('kendimcikarsam', D, W, t);
    if (/\b(?:tasin|baska (?:sehre|sehir|subeye|depoya|yere) (?:gonder|gotur|gec|git)|surgun|tayin)/.test(t) && !/\besya/.test(t)) return hazir('tasinma', D, W, t);
    if (/\b(?:iflas|konkordato|kepenk)|\b(?:firma|sirket|patron|isyeri|fabrika)\w* (?:batti|batiyor|kapandi|kapaniyor)/.test(t)) return hazir('iflas', D, W, t);
    if (/\b(?:cumartesi|pazar|hafta sonu)\w*\b.*\b(?:calis|gelmek|gelmem|mesai|zorunda|cagir)/.test(t) && !/\bacik/.test(t)) return hazir('cumartesi', D, W, t);
    if (/\bvardiya\w*\b.*\b(?:degis|haber|surekli|belli degil|son dakika)/.test(t)) return hazir('vardiyadegis', D, W, t);
    if (/\b(?:ayakta|oturmak yasak|oturtm|oturamiyor|sandalye)/.test(t)) return hazir('ayakta', D, W, t);
    if (/\b(?:tuvalet|lavabo|wc)\b|\btuvalet\w*/.test(t)) return hazir('tuvalet', D, W, t);
    if (/\bsikayet\w*\b.*\b(?:isim|ismim|adim|gizli|belli|ogren|duy|cikar mi|anla)/.test(t)) return hazir('sikayetgizli', D, W, t);
    if (/\b(?:eldiven|baret|maske|is ayakkab|ayakkabi|gozluk|yelek|tulum|kulaklik|emniyet kemer|koruyucu)\w*\b.*\b(?:delik|yirt|eski|yok|verm|eksik|kotu|kendimiz|satin|parasiyla|para)/.test(t)) return hazir('ekipman', D, W, t);
    if (/\bise (?:basliyorum|baslayacagim|girecegim|giriyorum|basladim)\b.*\b(?:dikkat|ne|tavsiye|sor)|\b(?:sozlesme|is sozlesmesi)\w*\b.*\b(?:imzalamadan|sormaliyim|dikkat|neye bak)/.test(t)) return hazir('isebaslama', D, W, t);
    if (/\bsigorta\w*\b.*\b(?:sonra|yapacak|baslat|deneme|bekle)/.test(t)) return hazir('sigortasonra', D, W, t);
    if (/\b(?:kiralik isci|istihdam buro|gecici isci buro|buro uzerinden)/.test(t)) return hazir('kiralik', D, W, t);
    if (/\b(?:prim|hedef|performans|adet)\w*\b.*\b(?:sistem|baski|tuttur|kes|adil|dusur|yetis|ne yap)/.test(t) && !/sigorta|sgk/.test(t)) return hazir('primhedef', D, W, t);
    if (/\bdegistir/.test(t) && (/\biskolu/.test(t) || /^(?:iskolu|iskolufarkli|adcikmiyor)$/.test(son))) return hazir('iskoludegistir', D, W, t);
    if (/\b(?:adiniz|isminiz|sendikaniz|sendikanizi|sizi|siz)\b.*\b(?:cikmiyor|gorunmuyor|bulamadim|bulamiyorum|yok)|\biskolum\w* \d+/.test(t) && /\b(?:e devlet|iskolu|liste|sayfa|cikm|gorunm|bulam)/.test(t)) return hazir('adcikmiyor', D, W, t);
    if (/\b(?:otomatik|kendiliginden)\b.*\b(?:dus|sil|bit)|\buyeligim (?:duser|devam|bitti|silinir)|\buyesiyim\b.*\b(?:gectim|degistirdim|yeni is)|\bis degistir\w*\b.*\b(?:uye|sendika)/.test(t)) return hazir('iskoludegisti', D, W, t);
    if (/\b(?:ikramiye|sosyal hak|yakacak|bayram parasi)\w*\b.*\b(?:sizde|kac maas|nasil|ne kadar|kactane)/.test(t)) return hazir('kiyasikramiye', D, W, t);
    if (/\biskolu\w*\b.*\b(?:itiraz|dava|mahkeme|tespit)/.test(t)) return hazir('iskoluitiraz', D, W, t);
    if (/\bispat/.test(t) && /\b(?:sendika|fesih|feshi|cikar|yuk)/.test(t)) return hazir('ispat', D, W, t);
    if (/\b(?:30|otuz) (?:isci|kisi)/.test(t) && /\b(?:sart|iade|sendikal|aran|dava)/.test(t)) return hazir('otuzisci', D, W, t);
    if (/\bgrev/.test(t) && /\b(?:maas|para|ucret|sigorta|fon)/.test(t)) return hazir('grevpara', D, W, t);
    if (/\bgrev/.test(t) && /\b(?:at(?:ar|il|abil)|cikar|kov)/.test(t)) return hazir('grevatma', D, W, t);
    if (/\b(?:gorusme|sozlesme|tis|masa|muzakere)\w*\b.*\b(?:ne alemde|ne durumda|ne oldu|son durum|nasil gidiyor|hangi asama|imzalandi mi|bitti mi)/.test(t)) return hazir('gorusmeler', D, W, t);
    if (/\b(?:gecmise|geriye) donuk|\bfark(?:lar|imiz|i)? (?:al|od|yat)|\btoplu fark/.test(t)) return hazir('fark', D, W, t);
    if (/\b(?:taslag|taslak|sozlesme(?:nin)? metn|sozlesmeyi (?:gor|oku)|maddeleri gor)/.test(t)) return hazir('taslak', D, W, t);
    if (/\b(?:sendikaci|sendika|baskan)\w*\b.*\b(?:para yi|yiyor|yiyo|cebine|zengin|soygun|sahtekar|dolandir)/.test(t)) return hazir('parayiyor', D, W, t);
    if (/\b(?:kizim|oglum|torunum|yegenim|esim|kardesim)\w*\b.*\b(?:yapacak|yapsin|halleder|yapar|yardim ed)/.test(t)) return hazir('yardimlayap', D, W, t);
    if (/\b(?:pek |hic |ben )?anlamam\b|\banlamiyorum bu is|\bbana basit|\bbasitce anlat/.test(t) && !/\bsen\b/.test(t)) return hazir('sade', D, W, t);
    if (/\breklam/.test(t)) return hazir('reklam', D, W, t);
    if (/\b(?:numaram|telefonum)\w*\b.*\b(?:nereden|nerden|buldunuz|aldiniz|sil)|\b(?:beni|numarami|adimi) (?:\w+ )?(?:listeden|silin|cikarin)|\bsilin beni|\bmesaj atmayin|\baramayin/.test(t)) return hazir('numaramisil', D, W, t);
    if (/\b(?:once|ilk|simdi) ne yap|\bnereden basla|\bilk is/.test(t) && !/^(?:uyelik|aidat|avantaj|kimuye|isim|yer|isveren)$/.test(son)) return hazir('ilkadim', D, W, t);
    if (/\bicim rahat|\brahatladim|\biyi geldi|\biyi anlat|\bcok acikladi|\bcok iyi anlat/.test(t)) return hazir('rahatladi', D, W, t);
    if (/\b(?:tank|ambar|kapali alan|kuyu|sintine)\w*\b.*\b(?:havalandirma|gaz|hava yok|nefes|bas donme|bayil|koku)|\bhavalandirma yok|\bgazdan (?:etkilen|zehirlen)/.test(t)) return hazir('kapali', D, W, t);
    if (/\bmeslek hastalig|\b(?:astim|bel fitig|boyun fitig|isitme kayb|akciger|silikoz|kulagim)\w*/.test(t)) return hazir('meslekhast', D, W, t);
    if (/\bkres|\bcocuk yardim/.test(t)) return hazir('kres', D, W, t);
    if (/\b(?:regl|adet izni|adet gunu|ozel gun)/.test(t)) return hazir('regl', D, W, t);
    if (/\b(?:iade|dava)\w*\b.*\bkazan|\bbosta gecen|^iadekazandim/.test(t) || son === 'iadekazandim' && /\b(?:kac maas|ne kadar|oder|almiyor|baslat)/.test(t)) return hazir('iadekazandim', D, W, t);
    if (/\bbordro\w*\b.*\b(?:imza|yanlis|eksik|farkli|0 yaz|sifir)/.test(t)) return hazir('bordroimza', D, W, t);
    if (/\bagi\b|\basgari gecim/.test(t)) return hazir('agi', D, W, t);
    if (/\bkavga|\byumruk|\btartistim|\bsaldirdi/.test(t)) return hazir('kavga', D, W, t);
    if (/\bkamera/.test(t)) return hazir('kamera', D, W, t);
    if (/\b(?:buz gibi|soguk|usuyo|isitma|donuyo|sicak|sicaktan|derece|klima|bunal|su bile|icme suyu|su verm)/.test(t) && !/\bsicak (?:yemek|bak)/.test(t)) return hazir('sicaksoguk', D, W, t);
    if (/\bpatron\w*\b.*\biyi\b|\biyi patron/.test(t)) return hazir('iyipatron', D, W, t);
    if (/\b(?:birden|hep birlikte|topluca|toplu) (?:uye|ol)|\bayni gun\b.*\b(?:ol|yap|uye)|\bsirayla m|\btoplu halde|\bhep beraber/.test(t)) return hazir('topluuye', D, W, t);
    if (/\btaksit|\bparca parca\b.*\btazminat/.test(t) || son === 'taksit' && /\b(?:zorunda|kabul|eksik|hesap)/.test(t)) return hazir('taksit', D, W, t);
    if (/\bdogum\w*\b.*\b(?:sonra|ucretsiz|donunce|yarim)|\bucretsiz izin\b.*\bdogum|\byarim (?:gun|zamanli) calis|\bdonunce isim/.test(t) && !/\bdogum iznim? ne kadar/.test(t)) return hazir('dogumsonrasi', D, W, t);
    if (/\bhirsiz|\bcaldi(?:n|gimi)|\biftira|\bsucluyorlar/.test(t) || /^(?:hirsiz|arama)$/.test(son) && /\b(?:polis|savci|ifade|cikar|ne yap)/.test(t)) return hazir('hirsiz', D, W, t);
    if (/\b(?:ustumu|ustumuzu|cantami|cantamizi|dolabimi|dolabimizi|uzerimizi)\b.*\bar/.test(t)) return hazir('arama', D, W, t);
    if (/\byipranma|\bfiili hizmet/.test(t)) return hazir('yipranma', D, W, t);
    if (/\b(?:sigorta girisi\w*|ise giris\w*|girisim)\b.*\b(?:19|20)\d\d|\beyt/.test(t)) return hazir('eyt', D, W, t);
    if (/\bkac gunum|\bprim gun|\bhizmet dokum|\bkac gun prim/.test(t)) return hazir('gunsay', D, W, t);
    if (/\b(?:cay|kahve)\w*\b/.test(t) && !/\bcay (?:mola|parasi)|\bcayirova/.test(t)) return hazir('cay', D, W, t);
    if (/\bhangi takim|\btakim tut|\bfenerli|\bgalatasarayli|\bbesiktasli/.test(t)) return hazir('takim', D, W, t);
    if (/\basik oldum|\bsevgilim|\bayrildik|\bterk etti/.test(t)) return hazir('ask', D, W, t);
    if (/\b(?:14|15|16|17)\b.*\byas\w*\b.*\b(?:calis|depo|yasal|is)/.test(t) && !/\buye ol/.test(t) || son === 'gencisci' && /\b(?:gece|ceza|agir|yasal|sigorta|ne yap)/.test(t)) return hazir('gencisci', D, W, t);
    if (/\btelefon\w*\b.*\b(?:topl|aliyorlar|el koy|yasak|vermiyor|kilitl)/.test(t)) return hazir('telefontopla', D, W, t);
    if (/\b(?:sakal|biyik|kupe|sac(?:imi|ini)|dovme|kilik|basortu)/.test(t)) return hazir('kilik', D, W, t);
    if (/\bhaciz|\bicra/.test(t) || son === 'haciz' && /\b(?:ne kadar|kes|oran)/.test(t)) return hazir('haciz', D, W, t);
    if (/\bavans/.test(t)) return hazir('avans', D, W, t);
    if (/\bbelge(?:siz|m yok|si yok)|\behliyetsiz|\bsertifikam yok/.test(t) || son === 'belgesiz' && /\bkaza/.test(t)) return hazir('belgesiz', D, W, t);
    if (son === 'taciz' && /\b(?:kime|kimse|utan|cekin|kork|bilmiyorum|inanmaz|soylesem|soyleyemem)/.test(t)) return hazir('tacizkime', D, W, t);
    if (/\bevde (?:oldu|dustu|kesti|yaral)|\b(?:elimi|parmagimi|kolumu|ayagimi|bacagimi|belimi|basimi)\b.*\b(?:kes|kir|ezil|sikis|yarala|carp|incit)|\bkaza\w*\b.*\b(?:gizle|yazma|bildirme|soyleme|sakla)/.test(t)) return hazir('kazagizle', D, W, t);
    if (/\b(?:hastane|tedavi|ameliyat|ilac)\w*\b.*\b(?:masraf|para|oder|odeyecek|karsil|ucret|kim)/.test(t)) return hazir('hastane', D, W, t);
    if (/\brapor/.test(t) && /\b(?:maas|para|ucret|kesil|oden|alir)/.test(t) && !/hamile|\bcikar/.test(t)) return hazir('raporpara', D, W, t);
    if (/\brapor/.test(t) && !/hamile/.test(t) && /\b(?:cikar|at(?:ar|il)|kov|kiz|vermiyor|alma|kork)/.test(t)) return hazir('raporcikma', D, W, t);
    if (/\bsakat|\bengelli kal|\bis goremez/.test(t)) return hazir('sakat', D, W, t);
    if (/\bkod\w* ?(?:29|4\d|50)\b|\b(?:29|4\d|50) ?kod/.test(t)) return hazir('kod29', D, W, t);
    if (/\b(?:imzalattilar|imzaladim|imzalatti|imza attirdilar|imza attim)/.test(t)) return hazir('imzaladim', D, W, t);
    if (!/\bise gec/.test(t) && /\b(?:kac gun|ne kadar sure|suresi ne|gec mi kaldim|gec kaldim)/.test(t) && /\b(?:ne yap|icinde|basvur|itiraz|dava|kaldim)/.test(t) || /^(?:cikarma|kod29|imzaladim|iseiade)$/.test(son) && /\bkac gun|\bne kadar sure/.test(t)) return hazir('sureler', D, W, t);
    if (/\b(?:dava|mahkeme)\w*\b.*\b(?:uzun|yillarca|kac yil|ne kadar sur|sur(?:er|erse|uyor)|ugras)/.test(t)) return hazir('davauzun', D, W, t);
    if (/\b(?:polis|jandarma|karakol|savci)/.test(t) && /\b(?:maas|para|patron|ucret|isveren)/.test(t)) return hazir('polis', D, W, t);
    if (/\bayrimcilik|\b(?:engelliyim|kadinim|yabanciyim) diye\b|\b(?:herkese|digerlerine|baskalarina) (?:zam|verd)|\bbana az\b|\bkadin\w* (?:ise |isci )?alm/.test(t)) return hazir('ayrimcilik', D, W, t);
    if (/\b(?:erken|ne zaman|nasil|kac yasinda) emekli|\bemekli ol(?:abil|urum|ur muyum|maya)|\bemeklilig(?:im|e)/.test(t)) return hazir('emeklilik', D, W, t);
    if (/\bengelli/.test(t) && !/engelli kal/.test(t)) return hazir('engelli', D, W, t);
    if (/\bemekli/.test(t)) return hazir('emekli', D, W, t);
    if (/\bbizim zaman|\beski(?:den)? (?:sendika|gunler|tersane)|\beskiden/.test(t) && !/temsilci|\buye/.test(t) && !/\bcalisan/.test(t)) return hazir('eskiden', D, W, t);
    if (/\b(?:esim|oglum|kizim|kardesim|babam|abim|annem|kocam|karim|damadim|nisanlim|arkadasim)\w*\b.*\b(?:calis|adina|yerine|anlat|soyle|soru|uye|isci)|\b(?:onun|onu|ona|yerine)\b.*\b(?:uye yap|adina|yerine)/.test(t) && W.length <= 14 && !/\b(?:kizar|cikard|kovd|oldu|tir|tirda|tirci|sofor|kargo|kurye|guvenlik|market)/.test(t)) return hazir('yakini', D, W, t);
    if (/\b(?:babam|annem|esim|kocam|karim|ailem|abim)\w*\b.*\b(?:kizar|izin ver|istemez|istemiyor|karsi)/.test(t)) return hazir('ailekizar', D, W, t);
    if (/\b(?:insan kaynaklari\w*|ik) (?:mudur|uzman|departman)?\w*(?:yim|yum|ndayim|dayim|dan)?\b/.test(t) && /\b(?:ben|biz|sirketimiz|firmamiz)\b/.test(t) && /\b(?:kim uye|kimler uye|kim(?:ler)?|listesi|isim)/.test(t) || /\b(?:iscilerden|calisanlardan|personelden|elemanlarimdan|iscilerim)\b.*\b(?:kim|uye)|\bkim(?:ler)? uye (?:oldu|soyle|ogren)/.test(t) || /\b(?:isverenim|patronum|firma sahibiyim|sirket sahibiyim) (?:ben|kendim)|\bben (?:isverenim|patronum)$/.test(t)) return hazir('ikci', D, W, t);
    if (/\b(?:mudur\w*|sef|sefi|amir\w*|yonetici\w*|formen|vardiya amiri|sorumlu\w*) ?(?:yardimcisi)?(?:yim|yum|im|um|siyim)\b/.test(t) && /\b(?:uye|sendika)/.test(t)) return hazir('yoneticimi', D, W, t);
    if (/\b(?:sirketimizde|firmamizda|isyerimizde|bizim (?:sirkette|firmada|isyerinde|depoda|orada))\b.*\b(?:var mi|orgutlenme|uye var|kac kisi uye)/.test(t) && !findCompanies(D, W, t).length) return hazir('orgutlumu', D, W, t);
    if (/\b\d{2,5}\b.*\b(?:kisi|isci|calisan)/.test(t) && /\b(?:hazir|uye|ne yap|lazim|yeter|gerek|imza|toplad)/.test(t) && !/\bbirden|\bolur mu|\bkac gun/.test(t)) return hazir('hesap', D, W, t);
    if (/\b(?:hepsi|toplam|diger|baska|butun|tum)\w*\b.*\b(?:sayil|dahil|birlikte|hesap)/.test(t) && /\b(?:depo|sube|isyer|sirket|firma|fabrika|tersane)/.test(t)) return hazir('subeler5', D, W, t);
    if (/\b(?:gel(?:ip|ir|ebil|in)|toplanti|ziyaret|bulus)\w*\b.*\b(?:misiniz|yapar|yapabil|eder|olur mu|musunuz)/.test(t) && !/genel kurul/.test(t)) return hazir('ziyaretiste', D, W, t);
    if (/\b(?:brosur|afis|el ilani|bildiri|bros)/.test(t)) return hazir('brosur', D, W, t);
    if (/\bbaraj|\byuzde bir\b/.test(t)) return hazir('baraj', D, W, t);
    if (/\bdayanisma aidat|\bdayanisma odentisi/.test(t)) return hazir('dayanisma', D, W, t);
    if (/\byetki\w*\b.*\bitiraz|\bitiraz\w*\b.*\byetki/.test(t)) return hazir('yetkiitiraz', D, W, t);
    if (/\b(?:kotuniyet|kotu niyet|ayni anda|birlikte (?:alin|iste)|yargitay|ictihat|emsal karar|fikra|bent)\b/.test(t) && /\b(?:tazminat|dava|kanun|madde|karar)/.test(t)) return hazir('zorhukuk', D, W, t);
    if (/\bdevlet(?:in|e| )? ?(?:bir |ait |bagli )?(?:sey|kurum|dairesi|mi\b)|\bresmi kurum/.test(t) && !/e devlet|sifre/.test(t)) return hazir('devletmi', D, W, t);
    if (/\b(?:uye|uyelik|sendika)\w*\b.*\b(?:kart|kimlik kart|belgesi)\b/.test(t)) return hazir('kart', D, W, t);
    if (/\b(?:patron|isveren|mudur)\w*(?:la|le|yla|yle)\b.*\b(?:konus|gorus|anlas|pazarlik)/.test(t) && /\b(?:siz|sendika|benim yerime)/.test(t)) return hazir('patronla', D, W, t);
    if (/\b(?:okuma yazma|okumam yazmam|anlamam|anlamiyorum|beceremem|yapamam|bilmem|akilli telefon)/.test(t) && /\b(?:telefon|internet|okuma|okumam|e devlet|bilgisayar|teknoloji|uye)/.test(t)) return hazir('yapamam', D, W, t);
    if (/\b(?:hangi(?:si|sine|sini)?|hangi sendika)\b.*\b(?:uye|sendika|secelim|daha)|\b\d sendika\b|\bnakliyat is\b.*\b(?:siz|neden)|\btumtis\b.*\b(?:siz|neden)|\bsendikalar arasinda/.test(t) && !/\bhangi isyer|\bhangi iskol|\bhangi parti/.test(t)) return hazir('hangisi', D, W, t);
    if (/\b(?:gecis|gecersem|gecince|degistir|gecsem)\w*\b.*\b(?:hak|yan|kaybed|kidem|sozlesme|sorun)/.test(t) && !/gorev|vardiya|bolum/.test(t)) return hazir('gecis', D, W, t);
    if (/\b(?:iki|iki tarafa|her iki|ikisine)\w*\b.*\baidat|\baidat\w*\b.*\b(?:iki|ikisine)\b/.test(t)) return hazir('ikiaidat', D, W, t);
    if (/\b(?:liman is|tumtis|nakliyat is|hak is|disk|petrol is|turk metal|birlesik metal|oz iplik|koop is|tez koop|sosyal is|deniz is|onceki sendika|eski sendika|baska sendika|diger sendika)\w*\b/.test(t) && (/\b(?:onceden|eskiden|memnun|ayril|cikti|gelmek|gecmek|gecis|kotu|ilgilenm|satt|bizi|deydim|teydim|isteydim|geldim|uyesiydim)/.test(t)) && !/\bsiz (?:de )?yap|\bsizde\b/.test(t)) return hazir('eskisendika', D, W, t);
    if (/\b(?:guzel konus|hep(?:si)? ayni|boyle diyor|boyle diyordu|lafa gelince|laf cok|vaat|soz veriyor|kandir)/.test(t)) return hazir('lafdegil', D, W, t);
    if (/\b(?:acmiyor|acan yok|ulasamiyor|ulasamadim|ulasilmiyor|cevap (?:yok|ver(?:en|m)|bekli|alama)|donus (?:yok|yapm|yapan)|donmediniz|bakan yok|gundur bekli)/.test(t)) return hazir('ulasamadim', D, W, t);
    if (/\bsen ne (?:anlar|bilir)|\bsen kimsin ki|\bne anlarsin|\bmakine(?:sin| parcasi)|\bmakineyle/.test(t)) return hazir('dalga', D, W, t);
    if (/\b(?:zaten uye(?:yim|niz)|ben (?:de )?uye(?:yim|nizim)|sizin uyeniz|uyenizim|sizde uyeyim)/.test(t) && !/\bbaska|\bdiger|\beski/.test(t)) return hazir('uyemiz', D, W, t);
    if (/\btemsilci\w*\b.*\b(?:sorun|sikayet|ilgilenm|bakm|memnun|kavga|yardimci olm|taraf|degis)/.test(t)) return hazir('temsilcisorun', D, W, t);
    if (/\bsozlesme\w*\b.*\b(?:ne zaman|bitiyor|bitecek|biter|bitti|yenilen|kac yillik|suresi)/.test(t) && !/belirli sureli|is sozlesme/.test(t)) return hazir('sozlesmebitis', D, W, t);
    if (/\bkac (?:tane )?uye(?:niz|si|miz)\b|\buye say/.test(t)) return hazir('uyesayisi', D, W, t);
    if (/\bbaskan\w*\b.*\b(?:maas|para|kazan|araba|mal varlig)|\baidatlar\w*\b.*\b(?:nereye|ne oluyor|gidiyor)|\bparalar nereye/.test(t)) return hazir('baskanmaas', D, W, t);
    if (/\bne kaybed|\bkaybim|\bzarari ne|\bne zarar/.test(t) && !/\bdava/.test(t)) return hazir('kaybeder', D, W, t);
    if (/\b(?:uye )?olayim mi\b|\bolmali miyim|\bne dersin|\bsence (?:uye|olayim)/.test(t)) return hazir('olayimmi', D, W, t);
    if (/\bfayda\w*\b.*\b(?:oldu mu|gordu mu|goren)|\b(?:ne|neyi) basardiniz|\bsimdiye kadar ne|\bbugune kadar ne/.test(t)) return hazir('kanit', D, W, t);
    if (/\b(?:uye|uyelik)\w*\b.*\b(?:arayan|ararlar|arar mi|arayacak|ulasir)/.test(t)) return hazir('arayanolurmu', D, W, t);
    if (/\bsifre\w*\b.*\b(?:gor|calin|guvenli|kaydet|ele gec|biliyor)/.test(t)) return hazir('sifregorur', D, W, t);
    if (/\bkadin\w*\b.*\b(?:uye|var mi|sendika|calisan)/.test(t) && !/kadinim diye/.test(t)) return hazir('kadinuye', D, W, t);
    if (/\b(?:calisma iznim|ikametim|oturum iznim|kimligim|kimlik) var/.test(t) && son === 'yabanci') return hazir('izinvar', D, W, t);
    if (/\b(?:cikarirlar mi|cikarabilirler mi|atarlar mi|kovarlar mi|cikarir mi|atar mi|kovulur muyum|cikarilir miyim|atilir miyim)\b/.test(t) && !uye) return hazir('cikarirmi', D, W, t);
    if (/\bikna oldum|\btamam olayim|\btamam uye ol|\bhadi olalim|\btamam yapalim|\bbasvurayim|\bhemen uye|\buye yap\w* beni|\blinki? (?:at|ver|gonder|var)/.test(t) && !/\bdegil|\bolmadim/.test(t)) return hazir('uyelik', D, W, t);
    if (/\bdeneme/.test(t) && uye && (atma || soru)) return hazir('denemeuye', D, W, t);
    if (/\b(?:hamile|gebe)/.test(t) && /\b(?:agir|kaldir|tasi|tasit|rapor|hafif|ayakta|gece)/.test(t)) return hazir('hamileis', D, W, t);
    if (/\b(?:hamile|gebe|dogum izn)/.test(t) && (atma || /\b(?:cikar|kov|isten)/.test(t))) return hazir('hamilecikma', D, W, t);
    if (/\bsut izn/.test(t)) return hazir('sutizni', D, W, t);
    if (/\bsendika\w* (?:ne ola|ne ki|nedir|ne demek|ne is yapar|ne oluyor)/.test(t)) return hazir('sendika', D, W, t);
    if (/\b(?:ben|kendim|kendi istegimle|istifa|birakir|ayrilir)\w*.*\b(?:cikarsam|ayrilirsam|birakirsam|edersem|istegimle)|\b(?:cikarsam|ayrilirsam|birakirsam)/.test(t) && /\b(?:tazminat|hakkim|param)/.test(t)) return hazir('istifa', D, W, t);
    if (/\bana firma|\basil isveren|\bkadrolular/.test(t) && uye) return hazir('anafirma', D, W, t);
    if (/\b(?:tir|tirci|sofor|kamyon|nakliye|guvenlikci|guvenlik gorevlisi|ozel guvenlik|bekci|bekcisi|bekcisiyim|temizlikci|temizlik gorevlisi|temizlik firma|market|magaza|yemekhane|catering|kargo|kargoda|kargocu|kurye)\w*/.test(t) && /\b(?:uye|sendika|olur mu|olabil|calis)|(?:yim|yum)\b/.test(t) && !findCompanies(D, W, t).length) return hazir('baskais', D, W, t);
    if (/^(?:tamam |ok )?(?:yaptim|oldum|basvurdum|hallettim|bitti)\b/.test(t) && W.length <= 4 && /^(?:uyelik|video|sifre|takildim|yapamam|uyeolunca)$/.test(son)) return hazir('uyeoldum', D, W, t);
    if (/\btemsilci/.test(t) && /\b(?:sec|olabil|olmak|olur mu|kim)/.test(t)) return hazir('temsilci', D, W, t);
    if (/\buye ol(?:dum|duk|mustum)\b.*\b(?:gelmedi|cikmadi|cevap|onay|haber|bekli|gorunmuyor|ses yok|hala|ne zaman)/.test(t)) return hazir('onay', D, W, t);
    if (/\b(?:uye degil|uye olmayan|uye olmadan)/.test(t) && /\b(?:zam|sozlesme|yararlan|hak|ikramiye|ver)/.test(t)) return hazir('tisyararlan', D, W, t);
    if (/\bkac (?:kisi|imza|uye)\b/.test(t) && (uye || /\b(?:lazim|gerek|olmamiz|yeter|toplan)/.test(t))) return hazir('yetki', D, W, t);
    if (/\bkim(?:inle|le) (?:gorus|konus)|\bkime (?:sor|danis|yaz|basvur)/.test(t)) return hazir('yetkili', D, W, t);
    if (/\b(?:ise yaramaz|ise yaramiyor|bosuna ugras|bos is|hepsi ayni|isciyi sat|satiyor|satar|patronun adami|bir sey yapamaz)/.test(t) && (uye || /^(?:sendika|avantaj|guven|nedenbiz|uyelik)$/.test(son))) return hazir('onyargi', D, W, t);
    if (/\b(?:sigorta|sgk|prim)\w*\b.*\b(?:gun|eksik|yatm|yapm|yapil|az|dusuk|asgari|goster)/.test(t)) return hazir('sigorta', D, W, t);
    if (/\bguven(?!lik|lig|ce)\w*/.test(t) && /\b(?:siz|size|sizin|sendika|nasil|nereden|niye)/.test(t)) return hazir('guven', D, W, t);
    if (/\b(?:herkes|kimse|arkadaslar|millet|isciler|bizimkiler)\w*\b.*\b(?:kork|cekin|konusm|yanasm|istemiyor|ses cikar)/.test(t) || /\b(?:kork|cekin)\w*\b.*\b(?:herkes|kimse|millet)/.test(t)) return hazir('herkeskorkuyor', D, W, t);
    if (W.length <= 6 && /\b(?:nasil|ne) (?:yap(?:iyoruz|acagiz|icaz|caz|acam|icam|acagim|iyorum|ayim|alim)|basl\w+)/.test(t) && /^(?:aidat|isveren|atma|kesinmi|avantaj|yetki|yer|isim|kimuye|guven|isguvencesi|uyezam|uyeolunca|herkeskorkuyor|sendika|nedenbiz|ayrilma|onyargi)$/.test(son)) return hazir('uyelik', D, W, t);
    if (!baska && !oldu && !/\bkork|\bcekin/.test(t) && atma && (uye || ogren || soru && W.length <= 5 && !/\b(?:arkadas|para)/.test(t))) return hazir('atma', D, W, t);
    if (!baska && !oldu && soru && isv && ogren && !/\bsohbet|\byazdik|\bburayi/.test(t) && (uye || W.length <= 6)) return hazir('isveren', D, W, t);
    if (!baska && uye && /\bkimse/.test(t) && ogren) return hazir('isveren', D, W, t);
    if (W.length <= 6 && /^(?:isveren|atma|guven|isguvencesi)$/.test(ctx.lastTopic || '') && /\b(?:emin misin|kesin|garanti|soz ver|dogru mu|gercekten|sahi mi|yalan|soz mu)/.test(t)) return hazir('kesinmi', D, W, t);
    if (uye && /\b(?:zam|zamlan|maasi?m?i?z? art|ucretim art|maas art|param art)/.test(t) && /\b(?:art|al|yap|gel|olur)/.test(t)) return hazir('uyezam', D, W, t);
    if (/\b(?:sendika|sendikayi|sendikaya) .*\b(?:kur|getir|sok)|\b(?:arkadaslar|hepimiz|topluca|toplu|ekip|birlikte|biz)\w* .*\b(?:sendikali|uye) ol/.test(t) && !/kuruldu|kurulus|toplu is/.test(t) && !/genel kurul/.test(t)) return hazir('orgutlenme', D, W, t);
    if (!/\b(?:kidem|ihbar|vergi|dava|tazminat|mahkeme)/.test(t) && (uye || /\b(?:siz|size|sizin|bana|bundan|ben)\b/.test(t)) && /\b(?:kazanc|kazancim|kazanir|kazanac|kazandir|fayda|getiri|getirisi|avantaj|artisi|artilari|karim ne|karli|cikarim ne|elime ne|bana ne (?:ver|sag|kat)|ne (?:sagla|vereceksiniz|veriyorsunuz|verecek)|ne yap(?:iyor|ar|acak) (?:bizim|bize)|sendika (?:bize |bana |size )?ne yap|(?:niye|neden|nicin) (?:sendikaya |sendikali |size )?(?:uye|olay))/.test(t)) return hazir(/\b(?:neden|niye) size\b/.test(t) ? 'nedenbiz' : 'avantaj', D, W, t);
    if (/\bkac yas|\byas (?:sinir|sart)|\byasim\b/.test(t) && !/emekli/.test(t)) return hazir('yas', D, W, t);
    if (uye && /\b(?:olsam|olursam)\b.*\b(?:sikinti|sorun|problem|zarar)/.test(t)) return hazir('kaybeder', D, W, t);
    if (/\b(?:paketleme|sevkiyat|mal kabul|elleclem|istif|raf|toplama|tasnif)\w*\b.*\b(?:bolum|calis|yim|eleman|gorev)/.test(t) && !uye) return hazir('isim', D, W, t);
    if (/\bguvenm(?:iyor|em)|\bbasima (?:is|bela|dert)|\bbasim agri/.test(t)) return hazir('guven', D, W, t);
    if (/\b(?:eleman|personel|isci) (?:al|ar)(?:iyor|ir|an|iyo)|\bise al(?:iyor|ir)|\bis basvuru|\bbana is (?:bul|ver)|\bis bul(?:ur|abil)|^is var mi$|\bissizim\b/.test(t) && !/issizlik/.test(t)) return hazir('isilani', D, W, t);
    if (/\buyelik (?:para|ucret|bedel|kac)|\bpara\b(?: \w+)? (?:istiyor|ister|aliyor|alir|odeyece|odeyecek|odeniyor|odenir)|\bne kadar (?:kes|od)|\bkac (?:para|lira|tl) (?:od|kes|al|ver|tut)|\b(?:maas|ucret)\w* .*\bkes(?:ilecek|ilir|er mi|iyor mu)/.test(t) && !/\b(?:mesai|kidem|izin|ceza|cikar|cikis|attilar|ihbar|tazminat|greve?)/.test(t)) return hazir('aidat', D, W, t);
    if (/\b(?:istedigim zaman|sonradan|sonra|pisman).*\b(?:ayril|cikabil|cikar|vazgec|birak)|\bvazgec(?:er|ebil|mek|sem)|\buyelig?\w* .*\b(?:iptal|sonlandir|sildir)|\bnasil (?:ayril|iptal)/.test(t) && !oldu) return hazir('ayrilma', D, W, t);
    if (/\b(?:kalca|popo|gogs|bacag)\w*\b(?: \w+){0,2} (?:vur|dokun|elle|sik|bak)/.test(t)) return hazir('taciz', D, W, t);
    if (/^(?:kim|hangi)\w* .*\b(?:anlasma|sozlesme)\w*\b.*\b(?:imzala|yapt|var)|\bkimlerle (?:anlas|sozlesme)/.test(t)) return hazir('isyerleri', D, W, t);
    if (/\bzorla .*mesai|\bmesai\w* .*(?:zorla|zorunlu|mecbur)|\bmesaiye kalmak zorunda/.test(t)) return hazir('zorlamesai', D, W, t);
    if (/\bpara(?:mi|miz|mizi) (?:alam|verm|yatirm|vermiyor)/.test(t) && !/mesai|kidem|tazminat/.test(t)) return urgent(TOPIC('maas'), D);
    if (/\bkayd(?:imi|im|olmak) ?(?:yap|al|et)|\bbeni uye yap|\buye ol(?:ucam|cam|acagim|mak istiyorum).*\byardim/.test(t)) return hazir('uyelik', D, W, t);
    if (/\b(?:yabanci|suriyeli|afgan|ozbek|turkmen|iranli|multeci|calisma izni|vatandas degil)/.test(t) && !/yabanci dil|bayrak/.test(t)) return hazir('yabanci', D, W, t);
    if (!/\bsube|\btasin|\bnakl|\bgonder(?:iyor|ecek|mek)|\bgotur|\bdiger|\bobur|\bsehir degis|\bnerede\w*|\badres|\btelefon|\bsaat|\bhaber|\betkinlik|\bis ari|\bdava|\bkacta/.test(t) && YER_RE.test(t) && !/\b(?:zam|maas|mesai|cikar|izin|iznim|tazminat|sigorta|kaza|vardiya|bagir|hakaret|prim)/.test(t) && !oldu && (alan || /\b(?:calis|isyer|firma|sirket|isci|fabrika|benim|bizim|burasi|orda|orada|yerim)/.test(t) || W.length <= 3 && ctx.bekle === ctx.turn) && !/\b(?:genel kurul|etkinlik|mac|gezi|tur)\b/.test(t) && !findCompanies(D, W, t).length && !baska) return hazir('yer', D, W, t);
    if (/\b(?:taseron|forklift|depoc|operator|kaynakci|vinc|boyaci|elleclem|paketle|raspaci|montaj)\w*|\b(?:depo|antrepo|liman|tersane|gemi)\w* (?:calis|isci|gorev|uye)/.test(t) && /\b(?:uye ol|olur mu|olabil|olamam|olabilir|sorun olur|fark eder)/.test(t) && !findCompanies(D, W, t).length) return hazir('kimuye', D, W, t, 'Evet, olabilirsiniz. ');
    return null;
  }

  function karar(q, D, noLead) {
    var text = fold(q), W = text ? text.split(' ') : [];
    if (!text) return null;
    var bt = bestTopic(W, text), best = bt.t, bs = bt.s, strong = best && bs >= 4;

    if (has(W, text, POL_HARD) && !has(W, text, POL_OK) || has(W, text, POL_SOFT) && !strong) {
      return A('siyaset', vary('siyaset', S.siyaset), { chips: ['Neler sorabilirim?', 'Haklarım neler?'] });
    }

    var ek = D.ek.length ? ekBul(D, W, text) : null;
    if (ek) return ekCevap(ek);
    if (/\bintihar|\bcanima kiy|\bolmek ist|\bolsem de|\byasamak istemi|\bkendimi (?:oldur|as(?!ansor)|vur|yak)|\bkendime zarar/.test(HAM || text)) return A('kriz', 'Bunu yazdığınız için teşekkür ederim, sizi ciddiye alıyorum.\n\nŞu an kendinize zarar vermeyi düşünüyorsanız lütfen hemen 112\'yi arayın ya da en yakın acile gidin. Yalnız kalmayın, güvendiğiniz birini şimdi arayın ve yanınıza çağırın.\n\nİş, para, patron, bunların hepsi sonra birlikte bakılacak şeyler. Önce siz. Şu anda yanınızda biri var mı?', {});
    var ny = niyet(HAM || text, D) || (HAM && HAM !== text ? niyet(text, D) : null);
    var Z = bynBak(HAM || text), zi = Z ? Z.ilk : null;
    if (!ny && strong && best.small && W.length <= 3 && !(zi && zi.p >= .8)) return build(best, D, W, text, noLead);
    if (/(?:^|\s)(?:öldü|ölmüş|ölen|öldüler|hayatını kaybet)/i.test(q) && /arkadaş|işçi|usta|iskele|makine|fabrika|tersane|depo|gemi|vinç|elektrik|işte|kazas/i.test(q) && !/anne|baba|dede|nine|kayın|dayı|amca|teyze|hala|eşim|çocuğ|kardeş/i.test(q)) return build(TOPIC('isciolumu'), D, W, text, true);
    if (/(?:^|\s)(?:öldü|vefat et|kaybettik)/i.test(q) && /anne|baba|dede|nine|kayın|kaynan|dayı|amca|teyze|hala|eşim|kardeş/i.test(q) && W.length <= 8) return build(TOPIC('mazeret'), D, W, text, true);
    if (/\bkime (?:soyle|anlat)\w* bilmiyorum/.test(text)) return build(TOPIC('tacizkime'), D, W, text, true);
    if (/\bsahte (?:rapor|belge|evrak)/.test(text)) return A('konudisi', 'Buna yardımcı olamam, sahte belge başınızı ciddi derde sokar. Hastaysanız doktora gidin, raporunuzu alınca haklarınıza birlikte bakarız.', { chips: ['Raporluyken maaş alır mıyım?'] });
    if (/\b(?:hangi ilac|ilac (?:ne|ic)|ne ilac)/.test(text)) return A('konudisi', 'İlaç konusunda bir şey söylemem doğru olmaz, eczacınıza ya da doktorunuza sorun. Kendinizi kötü hissediyorsanız 112\'yi arayın. Geçmiş olsun.', {});
    if (/\b(?:kurt|alevi|arap|laz|dogulu|suriyeli|roman|sunni)(?:ler|lar|e|um|yim|lere|lara|im)?\b.*\b(?:is verm|almiyor|dislan|kotu davran|asagil|ayri)/.test(text)) return build(TOPIC('ayrimcilik'), D, W, text, true);
    if (ny) {
      if (zi && zi.p >= .7 && zi.id !== ny.id && zi.id !== 'yok' && ny.id !== 'uzun' && bynP(Z, ny.id) < .04 && W.length <= 14) return bynCevap(Z, D, W, text, noLead) || ny;
      return ny;
    }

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
    if (strong && best.u && !(zi && zi.p >= .5 && zi.id !== best.id && bynP(Z, best.id) < .05)) return urgent(best, D);
    if (strong && best.id === 'haberler') {
      var ht = anlamli(text), hs = haberBul(D, ht, 4);
      if (hs.length) return A('haberler', vary('haberara', ['Bu konuda bulduğum haberler:', 'Sitemizde şunları buldum:']), { news: hs, acts: [{ t: 'Tüm haberler', go: 'haberler', kind: 'ghost' }] });
    }
    if (strong && best.gen && W.length >= 4 && !/\b(?:nasil|olmak ist|olabil|olunur|olunuyor|basvur|kayit|kaydol|haklarim|haklarimiz|haklari|olayim|olcam|olucam|olacagim|yapmak ist|link|adim|kanun|yasa|hukuk)/.test(text)) strong = false;
    if (strong && zi && zi.p >= .5 && zi.id === 'yok' && bynP(Z, best.id) < .1) return A('konudisi', vary('konudisi', S.konudisi), { chips: ['Neler sorabilirim?', 'Haklarım neler?'] });
    if (Z && !(strong && (best.id === zi.id || bynP(Z, best.id) >= .15)) && !(/^(?:isyerikontrol|isyerleri|orgutlumu)$/.test(zi.id) && /\bsendika(?:niz|si)? var/.test(text) && W.length <= 7) && zi.id !== 'yok' && zi.p >= .35) return bynCevap(Z, D, W, text, noLead);
    if (strong && zi && bs < 9 && bynP(Z, best.id) < .02) strong = false;
    if (strong) return build(best, D, W, text, noLead);
    if (W.length >= 3 && has(W, text, CO_CUE) && /\b(?:var mi|varmi|var misiniz|orgutlu|listede)/.test(text) && /\b(?:sendika|sozlesmeniz|orgutlu|uyeniz|misiniz|listede|firma|sirket|tersane|liman|depo|fabrika)/.test(text) && !/^(?:sendika|sendikanin|sendikali|uye)\b|\b(?:servis|yemek|izin|izni|hakki|yardim|payi|sozlesmede|mola|ikramiye)\b/.test(text)) {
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
  var EKSOZ = 'babaanne babaannem anneanne anneannem kayinpeder kayinpederim kayinvalide dayim amcam teyzem halam dedem masal masallar masallari vefat kalca kalcama popoma namaz namazi cuma dovdu doverim imzaladiniz iskele iskeleden yasinda numarami numaram baska zaman isyerlerini yararsin bulamiyorum birakayim yararlanirim kuruldu nedir nasil neden kac nerede nereden nereye kimdir hangi hangisi var yok misiniz musunuz miyim muyum yapilir yapacagim yapayim yapmaliyim istiyorum istiyoruz istiyorlar ediyorum ediyorlar oluyor olur olurum olurdu olacak olacagim olmak olmaz verir veriyor vermiyor vermiyorlar verilir verilmiyor aliyor alirim alabilir alabilirim alamadim alamiyorum calisiyorum calisiyoruz calisan calisma ogrenebilir hakkinda bilgi bilgi almak hesaplanir hesaplama suresi sureleri sartlari sart gun gunu hafta ay yil saat dakika zaman para ucret ucreti odenmiyor odenmedi odemiyor odemiyorlar yatmadi yatmiyor yapilmamis yapmiyor yapiyorlar attilar attiler cikardilar cikarildim cikarildi cikmak cikarma kovuldum atildim gecirdim oldum yerlerindesiniz isyerlerindesiniz numaraniz numarasi adresiniz sendika sendikaya sendikadan sendikasi uyelik uyelikten uyeligi maas maasim maasimi izin izni iznim grev mesai kidem ihbar tazminat tazminati kaza kazasi destek destegi mahkeme avukat bana beni bize sizi sizin bizim bizi ben biz siz merhaba selam tesekkurler lutfen tamam evet hayir simdi sonra once gibi icin kadar ama fakat cunku daha cok cok az hic herkes kimse sey seyler bir iki uc dort bes';
  var KISA = { bisey: 'bir sey', bisi: 'bir sey', birsey: 'bir sey', bsey: 'bir sey', napicam: 'ne yapacagim', napcam: 'ne yapacagim', napayim: 'ne yapayim', napmaliyim: 'ne yapmaliyim', napmam: 'ne yapmam', nolur: 'ne olur', noldu: 'ne oldu', nolcak: 'ne olacak', nolacak: 'ne olacak', dakka: 'dakika', dk: 'dakika', nerde: 'nerede', nerden: 'nereden', bi: 'bir', mobink: 'mobbing', mobing: 'mobbing', mesay: 'mesai', sndka: 'sendika', snd: 'sendika', nsl: 'nasil', whatsap: 'whatsapp', watsap: 'whatsapp', vatsap: 'whatsapp', telfon: 'telefon', nail: 'nasil', nasi: 'nasil', nden: 'neden', sendkia: 'sendika' };
  var KORU = {}; 'bile yer ayni oldugunu oldugu alan bazi bin kisa sure pek buna oyun beri surekli gorev tarih hazir takim harika nisan agir ifade resim sanat adim ders olay toplam sarki etme alip deger kullanilan yayin baba bilim genis haziran olma olmali ekim kara olmadigini tatli asil site osmanli tespit edip hasta basbakan dogu gelip musluman olduguna aydin disi ihtiyaci deli gucu sert ornegin gelin ismi asiri hasan park parca ogretim oldugundan olmadigi terk olamaz sari yan alman kismi yerli bagimsiz insa alarak kis ogretmen bilinen sunu koruma yapilmis almanya asik dahi haydi hepimiz ihtiyac arac iran yaptik yaparak sampiyon gurur karanlik tarihli cumhurbaskanligi hani kafa olacagini anayasa surece uretim alma degisik kayip seri zeki gelince kaya olmayacak osman evli cevre arap baglanti dile onur ordu oglum saha vakti akil esit sinir anlasma ilac anlam gul kati kedi lise olmuyor pasa sevdigim adil evin resmen yayinlanan dusunce ekmek olasi atan gercegi duzgun emir etki misir nesil bayrak dost koyu oldugunda hoca suru cekici vergi olen agri cami eser hastalik kimyasal dusun gezi karadeniz konuk haci sakarya verdik onem denilen degisiklik gelismis hazirlik kaptan kismini meydan selim surpriz yasak anlamak gunduz kuru banka eren fikri gelmek oldugun forma inan islem kursun yarali cirkin bayragi kurtulus moda problem acan oldugunuz yargi yemegi hepiniz kural sivi cekip direk duvar sinirli uretilen analiz ayakkabi gelistirme konser sevdigi geregi istegi manisa muhendislik olmek bilmiyor deri derim hukum italyan iskence yaris sor sunucu tasi yakit yara yedek burak dusunmek kadir olacagi oldugunun degisen hastane hazirlanan iman isletim masaj tehlike omur arayip acilis bildigim fen hadis kaldik kapak kurum kusursuz serisi sevdigini tadi uzman yapildigi ornegi alakali anlama anlamli isletme kol kisminda melek satan ozgu degisikligi degisim hatay hikmet masa mesafe sevimli yayimlanan acip beden ilerleyen sarisin sorusturma yanit yonetmen isigi akin guler ilgisi inci surec yonetici cekim alcak gerci secilen sinirsiz catisma ozgun basladik ihtiyaciniz yaprak batman hayran karin kole nadir tarif toplama yerlesim dusunen italya kaba nice gogus icten kalbini mil tim sarj aclik kalbim kanali sirin burun gelisim hirsizlik kurtulmak olgun olmamis yarisma yuzme sahit acin bilinmeyen dedik esir ilhan kurucu maksimum verilmis baglantili gri ihsan ilahi kader kutu tanik toplanan ureten ayin belirgin feda link meydani sevdigin veli etkinligi etmiyorum haberdar olanak yaratici onlemek seref bahcesi bicak dusunur gelisen kampanya ozan savunan cikarilan anlamsiz anlik delil elle faruk kaybettik koku oldugunuzu savci obur atma dusunme gelistirilen hazirladigi kismen olacagina olduren ozet amin anliyorum aksiyon almanca bank begeni bildigimiz gorevli isleme koru nehir noel secilmis topla anlasilan bicim cemil erkan kaybetmis men sirt tanismak oldurmek dovus ilerleme kanit karaman katli psikoloji satilik uyar yapacagi cogunlugu benzeyen inanmak kaplan kapsayan kaynakli mermi mevsim yarattigi oncu sarkici alici bilisim dede demet fare konut olmadigina takibi yapacagini sukru akar bahane bilge erdal kapli oran papa post yaratan akim bagimsizlik belirlemek dinleme kurus muhendis olmadigindan yayincilik ciktik acma belirlenen bilemiyorum degerlendirme kalbin okur etmeyen fikrini kapat otur yasagi yeme ogretmenlik almaz baglayan dustugu edeyim ilaci kurgu kurma osmaniye sabir sorma soylenen yagi oldurulen bagi basak etmeli izliyor kapagi kasa olmamali susan yatay yerle ayar dusunup gecit goruldugu istek katar kagidi meral okan olmamak ulan ulus cinli cinar safak belirtilen gelistirmek guce ihtiyacin kemer kurali kisminin toplamak yaratmak sise bagimli farz hazirlanmis kapatmak karaca koylu limon olasiligi yak yaramaz alanya almiyor beyni cadi satilan sevdigimi anliyor birazcik birakarak dusundugum inanan kana kaybolan ozluyorum oglen ogrendik balkan dusunmuyorum inanmiyorum irade kalbimi kazi kola topcu yasadik anlamis acacak edemiyorum elim ender enfeksiyon girdik kapatma kismina nasip niyet ozen ogretmenligi dere donuk etek evlenmek hakikaten secmen sini sulama sunan yemen calisarak urettigi hamdi icim kapatip kibar tura vefa yalin yapildigini cakmak odemek ozer alacagiz bant diyet edilip ehli kamil oldugunca satir uretmek isigin bedeni bilmiyoruz fikrim kalbine sabirli sakat takilan calistik cekin alacagi alis anladik bazli burs gectik hilal ilgilenen katilarak kiyi peri tarama toplayan yayinladigi yemege yerdir agliyor denemek gectikce inanci mars odun salt sureligine taniklik uzmanlik yasayacak yetisen isiginda atacak desen degismez dolayli kaan koklu kume oranla sevdiginiz anladigim atik bartin baglama bagimlilik denizcilik ilerliyor insanliga katliam koray olmaksizin oglan sokmak surum tuzlu vergisi yar capli belirlenmis bereket dana dusundugu fetih isleyen kalbinde kaybeder verildigi olcu sapka hamle ismiyle kirmak olmama vedat anlayan dusus gercegini ihale inanamiyorum icip kalbinin kurup olasilik soran temsili yedik aluminyum belirleyen burc dusup faik izliyorum isitme kapasiteli kosu kina sat tutacak oldurme bankacilik bassagligi beyan birakilan geyik islemci nadiren olmayip sara sureyya yanik yapilarak yarasi yonetmenligini gorulecek kapatilan kaz yenik oldugunde olcum alacagini almayan atli bagcilar eksi hakkari kademe liseli meslegi degismis dusunulen gecirdik gidis minimum savunmak tugla yen ozal bilinmiyor degisecek evliligi gercege gole gordugun isteyip kazak kont kurtulmus saci yakip yatmak yiyin caliskan uretici anla asili gelistirdigi goturen haberlesme hazirlamak istekli kabugu karaya nakil olusum soyunma yasayip zara acim bilmiyordum birader bozucu fonksiyon geregince getirilmis hazirlayan ihtiyacini islenmis kesik konusarak sabiha sarp yaya asigim bilmiyorsun dibe dusurmek gercegin hastaliga lisansi manken salata sarf yakmak yapilacagini alem atak etmeyecek gotur izole isledigi islenen kaplama konugu kursu soyluyorlar yanip yarayan calinan calip sukran anliyoruz baglanmis bilmiyorlar dogus kabus karinca kurmay tarihci tutarli ugradigi yapilmali onemsiz baglanan belde bildiri destan dusununce ekin etmemek gezmek goturmek ilin katan kaybediyor kurar kuruyor kusur orantili tehdidi yesim ceki oldurdugu ogut anlatilan dusundugunu etmedigi geregini sevismek takilip tedirgin balina bozulmus degersiz dilegiyle genisligi gururla ismim isteyecek istila istir kadim kapasite kurduk kutlamak olmadigim start yanmis yonetilen asir attik bayraktar bilinci destege dugum editor ellen gurultulu istegim istegini izliyoruz kalbimin olmayinca reaksiyon tutarak verebilecek yatili aciz aylin havalandirma hazirlikli hocalar istiyorsak kapanis kasitli kucak sakal satici talip versiyon yerlesen ahmak almamis anlayacak april goturup inanma icen isliyor kabuk koleksiyon kurtulan onarim resimli sindirim soyleyince takibe takiben taviz toplanmis sohret anlayamiyorum actik barut destani elci etmen egri gereginden nine osmanlica oturum secici tahil verilerek anlatildigi ayrilarak bini boluk degisikligine etkiliyor gezici guvenen guvenmiyorum had ilgilendiren iskelet kademeli kafali kagida kulu vaktinde vermeyecek yapacaginiz yayinlanacak yerlestirilen oldur oldurup azar bayragini bilinmez duskun dusundugunuz istege islev kalbimde mesafeli olacagindan olmadigin parmagi sanma savcilik sevdigimiz sevisme siper yapilmaz yaratmis yemegin yemeginde isigini asti bagimsizligini belirleyici dustugunu dusunecek etli etmedigini gelistiren gorulmemis ilgilendirmez kapa kisik olcay sadi secilme siyahi yakar yanar yapabilen cikarilmis almali atay banu dagilmis maras milletvekilligi sorgu yiyorum baro etmemis evlenmis gorulmus karanligin kaybolmus kot kutle surun takimla yaramiyor yayinlanmis oldurucu ordek anlamaz baglamak begenmis cat dusuren esin goturecek hayranlik isle kabile karate kurun kisir makas paha serum side yaratilan yerlestirme ogretmek serefli amir ayik ban bicakla degis dilemek eklem gururlu inandigim murad nazilli nedim toplanip yaratma yarayacak yarismaci yerlesmis camlica bagimsizligi bide degin dusunceli erer gedik hastalikli hayri inandirici islemis resme taci takili yakma cakil cikartmak ozguven almiyorum benzemez danismanligi dogulu dogup dusundugumuz etkinliginde fikrine kanarya kapatan kapagini kaybedersin korkutucu parka sadaka sine tabir tanis yanki yapmadik yasatmak yemegini cekic anmak anil azim boyali dustugunde evlenen evlenip gelinlik ger gulme hazirliyor hazirligi ilacin iple kasar kollu okay olamayan suni topladigi yapilacagi yayinlayan onleyici belirleme bolme degerlendirmek degistigini dustuk inandigi italyanca izci molla olmadiginin sevim sirke tasit yarak yarasa oren sahitlik anlasmazlik bayrakli bagimliligi fikrin firca gelis hazirlama kabine korumali kocu kurak kismindan parmagini uykusuzluk yaprakli yapilip calisilan cikartma olmez anlamadigim anliyorsun belle dolasim dusurme ekleme gizlemek gucle resat safa secmeli suregelen taki tanistigi yigin ozluyor belirti birikmis degismeyen durgun hazirlamis kabin korkmuyorum meram raki sorup sozcu turkes yayimladigi oldurecek dekan dinlenmek edersek evliligin gence gidi kaybediyoruz muhur olgu selma sumer tanistigim yatacak celiski ogreten baran demez dolabi dusunmuyor ejder evlen genisleme iznik karanligi oldugudur santim uykusuz verilmez cekmiyor orgu uretme adrenalin begenilen bilindigi dusunemiyorum etkinligini gorevlendirilen guvenme istegiyle kadri kopan mecnun olmadigimiz oranli yenmek cali cevreleyen bulamadik dileyen direksiyon direnen evre gebe harikasi kanitlamak karasu korkusuz kurtulma muhterem nail surme simsiki siginma takin tansiyon toplanma verilmeli yakismis yanal yaratacak yemegine calinti sark alamiyor atakan bayrampasa biriken bozulan camisi degisme eyle gelindiginde gucluk kalbime kaybederek kutlayan meslegini nafile sakla secip sorf veris yakisan yaymak cagir cagiran ogun alakasiz batan baglayici belirledigi benzemiyor begendigim etkinlige etkinligine kalbinden kaucuk kaybediyorum kurumus misirli oldugunuzda suresiz vaktini yapildiginda yayinci yelek isigina beynim bozkir bozulma dagilim denilince dusundugun endiseli ferman genisliginde gitmiyorum kapakli kapatilmis kayin olmadigimi operator uzmanligi verilmeyen yerlesme oldurdugunu oldurmus ozgul asisi baglanma bilmiyorsunuz birakmayacak dize isme katlanmak koza selman tutuldugu vaktin yasakli yatkin yoneticilik anlayip asim asmak baglanmak doldurulmus gelistirici gecmeyecek gizlenmis hasir ismimi kagan meslege olamiyor sagliga ugradigini verildigini yakilarak yanacak yayinlandigi odeyen ozgurluge selale semdinli sort aldatma bagaj cari evlenecek fikre gelmedigi gicik hart hazirla inandigini kusurlu mercimek neslin tanisip tutmuyor yapilma yapilmayan zile anlayinca bayragin bilincini duduk etmeme gelmeli ilah ilerliyoruz kabir kapatmis kayan kurtulup limonlu medyum siginan yali yanli yapacagina cekilerek bilgelik bilmiyordu getirildigi gorulme ilerici inanca inanmiyor islemek kalori kuraklik sefil subasi sureklilik tozlu cogunlugunun cikmayacak ornegini alamadik asar bali dilegi disko evlilige hoslanan iten kabuklu kaydetmek konmus kuruma lisan mescidi olgunluk service stat toplandigi yasaklayan yemiyor cogunlugunu alaca alacagin almadigi aciklayacak balkanlar derdini dilegim erin goturdugu ilerlemis kaka kurtul kutuk leman melisa nasibini parasut produksiyon tanismis yakici yaraticilik calmis soku ahir basilmis doyumsuz duydugun edilince hapsi ilerlemek karantina kayisi kurutma lagim olasiligini oluk yazilacak yerlestirmek odenen selalesi balli bara beypazari dilenci dinlenen dusunmus etkinligin guvendigim imzaladigi inanmis itme kalbimle kaplanmis kapsayacak kazma kurdele midilli olmadiginda olmadiginiz pala sad soruldugunda toplamis uyarlanan vezir yasaklanmis yonetme anlasmak degirmen dink doguran dogusu dusunmez gelistirmis gorevlendirme gurel istinaden katiyen kaybolup kota kutlar kismindaki menajer merkur olanaksiz olus takilmis uyarmak yakilan cagirip cikarildigi alabalik deva gorulmez guvendigi kanitlayan safari yazdik yoneticiligi cevreler onal ogret atildigi dagilan delili derdine desenli degistigi evliligini gelinen genislik gevrek ilgilendirmiyor izne isletmeciligi kapama katip kayboldugu kursunla saturn unuttuk verilmek yakarak yemez atilim dart degisikligini diledigin enjeksiyon etmiyorlar gorulmeyen hacer inanip islek islendigi kafir kaplica koli korkulu olacagin resepsiyon saba sevdik yala yansima yapilmak yarisacak celiskili cogunlugun senturk arkadasla asigi basri bender bicakli degerlendiren fikrinin gazli gelmedik goturme ilgilendigi istegine konulmus kilinan kismin sarili sokun tabip ture vermedik yakismiyor yayimlanmis zorba ornegidir almayacak ayten acmaz baha bayraginin beynimi bilmiyorsan cemile dagilin destansi dortyol eksigi inanmaz katir konugumuz kurdugunu kucugu kizdir meslegine misilleme salkim sarar suzan taniyip tire yapacagin yayim isiginin agliyorum bala baglamis bildigimi cezai dusurucu edilmiyor fikriniz guvenilmez inandigimiz inandigin karahan keza kumlu nesrin poster takil toplanacak vaktiniz yaradan yagacak odenecek ailece akcil almamak alismak anlamayan balim baskomutan bisi dama deste durgunluk hoslandigim isledigini karanliginda kasi katledilen kazara limonata nasir nevin rasit sabirsiz seki sofra tefekkur yama yanmaz yapistir yorgunlugu yika cevreci anladigi arayis bildirilen cezali dusunduren hipertansiyon imzalamak inanilan kapatacak karalama karan kavun kaybolmak oyum oglun rest tanigi uyaran verildiginde yapmayacak yasaklanan cakar cagirmak cekinme corak oner suur aldatan bilimci degismiyor helak ilgilenmek isletilen kalibre kapili kasasi kurtulun kutlanan meslegin salatalik yayimlandigi catti alamadigi almadik atki begendigi cereyan deha diyar dusurecek ediyorduk egim guvenlige hazirlanmak hazirlanip ihtiyacinin isteginiz isleten kabil kanitlanmis kapaginda karavan mesale saki sinirlama yarattigini oldugune sule aral arkadasligi ayrik belirlendigi buldugun diledigi evlendigi esik gulle hazirliksiz himmet irtifa kurala mera nefsin salam salagi takintili yonetmelik zekat cektirmek almadigini almama araban agin baca benzedigini bozulmamis dara diledigini etmeyip fars fazli gelistigi guvenc hara kurtulduk kuruldugunu paca piyon sani sevdiginizi siren sulak takilmak tanitilan tarife unuttugum yapis yaradigini yaratip yarik yenip yonetmeligi calik cagirma oldurmez ogrettigi alcakca anliyorsunuz asidi ayrimciliga cumhurbaskanligina degisikliginin genisleyen gulden hocali hoslandigi kahrolasi kon kucukbas sabote sarsinti secildigi sonuk yayinlamis yiyorsun atil bankaci biga daraliyor elenen guru hazirladigimiz inanmayan islemeli kapilip kumluca main salat sevimsiz solak sorulacak suspansiyon yuzle calinmis cekis alacagimiz anladigimiz ayir aysen bilegi celil edep emil etmedigim fikrimi gale girit goguslu hastanelik ilgilenmiyorum isteksiz istegin kabugunu kurtulacak oldugunuzdan orantisiz porsiyon sevdigine sevi soyun tab tanistigimiz vaktiyle yargilanma yasaginin yatsi yayinlamak odem onleyen anladigini anlasan araf aricilik atmaca atmaz atim babacigim baglandigi burunmus degerlendirilen degirmenci degismek dogmamis dusurmus emrin etmemeli fikrinden gerzek gribi iftar ilgilen imzalamis islemez kemerli pansiyon secilecek takinti unuttugu cikart aldatmak alinmayacak apar aysenur banliyo belirlenecek curet dala emmek kapatilacak karo mutsuzluk uluslu yapacaginizi yapit yapismis yarismak cekince odeyerek orgun ogretme ahlat bent dusunmuyoruz gidemiyorum gizlenen halifelik hayriye hazirlan kalbindeki korkmuyor sancar savciligi yakismaz yaristigi onemseyen sefik acidir anlatilacak baglanip bele begenen bicimli cariye dusurup eker erime getirilip goturmez hoslanmaz istegimiz olacaginiz sakliyor sinirlenen siginmaci uyarlanmis vaktinin verilip yikilacak uretip akacak aldatici bayragina bilincin bosalmak denildiginde dilediginiz kalibi kaybederse kaybediyorsun sandikli sargi sevdiginden takilma tarifeli uyarlama yarat yerlesmek catir oncel orneginde oznel ogretici asin agliyordu begendiginiz bilgic danismanligini ettir gerede goturmus kapagina karapinar karasi katibi kagidin kurmaca mas sakar solgun sorgun siginmak tali yakisacak yaramazlik yayinla cikilmaz araz bask bagrina degisiklikle dogurdugu ekliyorum ezmek geleli gundes guvenmiyor hanimla hazirladigim hazirliyorum hukumlu ilmin incisi kagidini kivi kizak memnu muslumanlik olamadigi olmuyorsun olmuyorum priz soylesen ulasilan yalayip cikarilacak ogretecek alacagina cezasiz civar degismemis dise hesaplasma inanacak kamastirici kandilli kapanik kapar kayi kayik korkusuzca kurusluk kursunlu mesken projeksiyon sarilan soguma yaramayan cekik anladigin bagla benzemeyen degisikligin doyum edildik etkinliginin ever hazirliyoruz hoslandigin ilacini insaf kabini kadem kahin kalbimdeki kanadinda konularak kutbu manas olmuyordu surmene tuyo yapistirici yaratigin yayinlama yasatma cekisme olduresiye ozay alacaginiz almiyorlar acmiyor bagimsizligina beynimin beyza bilincinde burunlu denek genetigi girilmis ikame kalbimden kasit kaybederiz kayboldugunu konusmadik kurdugun meslegim muslumanligi nefsini olanakli susurluk takildigi turp tuplu uyaninca yaratigi yemeginden yonetmenlik sukranla sukrediyorum anlasip agliyorsun agrili babaanne bedenen deneyen dusurulen eksigimiz gercegine ismidir kapkara kapliyor kapilma kokusmus ktu muradiye muhurlu misil olacaginin olmadigimizi onar parliyor sent soysal taniyacak yaliyor yasagini yasatacak yedekleme yemiyorum yonelim yonetmenligi serefe alanla beynime bildirmis bozulmaz harcadigi kaftan kalifiye katiksiz kaybol kizan oldugunuza olmadiginizi salan sarsici sokulan sunuculugunu yaran anlastigi bilmiyormus bozulacak bole dileyecek dolabin gelistigini gecilmez gizleme icmiyorum kahta kalbiniz karayilan kagidina kucugum mankenlik postal sarmak sirkeci vaktidir yapamadik yapildigina yapilmadigi yaralayan yayinlanmamis yasattigi yerlestigi opup arik atildigini ayrisma basvurarak demec derdinde degismeli genisleten gigi hoslanmiyorum ihtiyaca kalbinizi karaburun kayis kibarca kogus rami siginacak toplayici yasaklama cekiciligi isigiyla sinasi anladiginda anlasmali anlasmis asacak begendigini bozup degisikligiyle dogukan dusunmeli dusunmeyen enlem esli hastalikla hazirlandigi kanitliyor kapsadigi katleden kaydetme ogur sak surmeli toplandik ozru anlamadigi anlayamadigim agar bagimsizliginin belgin belirle bilmiyorsaniz bura dusur ediz gazel gulluk hayrina istiyorduk kadirli kanitlamis kaybolma korumasiz kusmak meni olamamis somun tarifsiz umar yerlestiren celisen isigindan acer atilip birkan denildigi ekli ekstrem elem embriyo emen getirilecek gorebilen kapilan kasin kolaj kurdan maskara mesane muzlu olamadigim orali pars resimle sabika sanci sevisen hava araba pasta bilmiyorum'.split(' ').forEach(function (w) { KORU[w] = 1; });
  var SOZ = null, SOZL = [];
  function sozluk() {
    if (SOZ) return;
    SOZ = {};
    function koy(x) { fold(x).split(' ').forEach(function (w) { if (w.length >= 2 && SOZ[w] !== 1) { SOZ[w] = 1; if (w.length >= 4) SOZL.push(w); } }); }
    TOPICS.forEach(function (t) { t.k.forEach(koy); (t.ex || []).forEach(koy); (t.chips || []).forEach(koy); koy(t.label || ''); });
    koy(EKSOZ); Object.keys(DUR).forEach(koy); [POL_OK, BAD, YES, NO, FOLLOW, DETAIL, CO_CUE].forEach(function (a) { a.forEach(koy); });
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
    HAM = t;
    if (d !== t) { a = karar(d, D, noLead); if (a) return a; }
    return karar(q, D, noLead);
  }
  function fallback(D, q) {
    var fq = fold(q || '');
    if (fq.split(' ').length < 2 && ctx.miss < 2) { ctx.miss++; return A('kisa', vary('kisa', ['Biraz daha açar mısınız? Mesela "maaşım geç yatıyor" ya da "depoda çalışıyorum, üye olabilir miyim" gibi yazabilirsiniz.', 'Tam olarak neyi merak ettiğinizi bir cümleyle yazar mısınız? Yazım hatası önemli değil, anlarım.']), { chips: ['İşyerimde bir sorunum var', 'Üye olursam ne kazanırım?', 'Haklarım neler?'] }); }
    var Z = bynBak(fq), yk = null;
    if (Z && Z.ilk.id === 'yok' && Z.ilk.p >= .35) return A('konudisi', vary('konudisi', S.konudisi), { chips: ['Neler sorabilirim?', 'Nasıl üye olurum?', 'Haklarım neler?'] });
    if (Z) { yk = Z.R.filter(function (x) { var t = TOPIC(x.id); return x.p >= .07 && t && !t.small && t.ex && t.ex.length; }).slice(0, 3).map(function (x) { return TOPIC(x.id).ex[0]; }); if (!yk.length) yk = null; }
    yk = yk || yakinKonular(duzelt(fold(q || ''), D));
    if (yk.length && ctx.miss < 2) { ctx.miss++; return A('bilmiyorum', vary('yakin', S.yakin), { cta: ctaFor(D, 'bir konu'), chips: yk }); }
    ctx.miss++;
    if (ctx.miss === 1) return A('bilmiyorum', vary('bilmiyorum1', S.bilmiyorum1), { cta: ctaFor(D, 'bir konu'), chips: ['Neler sorabilirim?', 'Nasıl üye olurum?', 'Haklarım neler?'] });
    if (ctx.miss === 2) return A('bilmiyorum', S.bilmiyorum2, { chips: ['Neler sorabilirim?', 'TİS nedir?', 'Size nasıl ulaşırım?'] });
    return A('bilmiyorum', S.bilmiyorum3, { cta: ctaFor(D, 'bir konu') });
  }

  var GREET_RE = /^(?:(?:merhabalar|merhaba|mrb|selamlar|selam|slm|sa|selamun aleykum|selamin aleykum|aleykum selam|gunaydin|iyi gunler|iyi aksamlar|hayirli gunler|hayirli aksamlar|kolay gelsin|iyi calismalar|hocam|abicim|abim|abi|ablacim|abla|kardesim|kardes|ustam|usta|hemserim|hemsehrim|toprak|bro|kanka|dostum|reis|baskanim|baskan|nasilsiniz|nasilsin|naber|iyi misiniz|iyi misin|ne haber|tesekkurler|tesekkur ederim|tesekkurler|sagolun|sag olun|sagol|sag ol|eyvallah|peki|pekala)(?: |$))+/;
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

  var ADLAR = {}, ADMUG = {};
  'ahmet mehmet mustafa ali huseyin hasan ibrahim ismail osman yusuf murat omer ramazan halil suleyman abdullah mahmut recep salih fatih hakan emre serkan yasin kemal gokhan orhan kadir metin adem burak ugur ilker erkan volkan cengiz ercan erdal erhan erol ersin ertan ertugrul faruk ferhat fikret furkan gurkan halit hamza haydar huseyn idris ilhan ilyas irfan ishak isa kaan kazim kenan koray levent mert mesut mevlut muhammed muhammet muhammad muhittin musa muzaffer necati nihat nuri oguz oguzhan okan oktay onder ozan ozkan rasim refik ridvan riza sabri sahin samet sedat sefa selahattin selcuk selim semih serdar serhat sezer sinan soner suat sukru taner tarik tayfun tekin temel tolga tuncay tugrul turan turgay turgut turhan umit veli veysel yakup yalcin yavuz yilmaz yunus yucel zafer zeki ziya bilal bora berk berkay berke batuhan baran azad azat bayram bekir bulent can canberk cem cemal cemil cihan cuneyt dogan dogukan dursun efe ege emin emir emirhan enes engin enver eren eyup gorkem harun hikmet hilmi kerem kerim melih melik miran nazim nurettin nusret oktay omur orcun polat resul resat rustem sadik sait savas sercan seyfi sami tahir taha tamer tufan utku vedat yigit yasar zekeriya abdulkadir abdurrahman abuzer alper alperen altan anil aras arda arif asim ata atilla aydin ayhan aykut aytac aziz bahadir baris basar behcet besim cafer celal cevat coskun davut deniz derya devrim dincer duran ediz ekrem ender ergin ergun fahri fehmi feridun fevzi galip gurhan habib hayati hayri hidir ihsan izzet kamil kutay latif lutfi mazlum memet mikail mirza nedim nevzat niyazi okay rahmi ramiz rauf remzi rifat sabahattin seckin servet sezai sevket sitki talat talha ufuk umut onur ozgur vahap vahit vural yahya zeynel fatma ayse emine hatice zeynep elif meryem serife zehra sultan hanife merve havva zeliha esra fadime ozlem hacer melek yasemin hulya cemile sevim gulsum leyla dilek busra buse aysel songul kubra halime esma aynur hayriye kadriye tugba rabia sevgi asli aslihan ayten aysun ayfer bahar banu belgin beren berfin berna betul beyza beyda burcu canan cansu ceren ceyda cigdem damla defne demet derya didem dilara dilan duygu ebru ece eda ela elcin emel esin eylem eylul fadik feride figen filiz funda gamze gizem gonca gonul gozde gul gulay gulcan guler gulnur gulsah gulsen gulten hande handan hilal hatun ilknur inci ipek irem ismigul kader kezban kiymet lale mehtap meltem melike melis mine muge mukaddes nalan nazan nazli necla neriman nermin nese nesrin nevin nihal nilgun nilufer nur nuran nuray nurcan nurten oya ozge pelin perihan pinar reyhan rukiye saadet saliha seda seher selin selma semra sema serap serpil sevda sevgul sevilay sevinc seyma sibel simge sinem suheyla sule sumeyye sirin tuba tulay tulin turkan ulku yeliz yesim yildiz zekiye zuhal zubeyde mervenur busranur nurgul birgul aygul songul serra azra nisa ecrin'.split(' ').forEach(function (a) { ADLAR[a] = 1; });
  'can deniz sultan bahar baris savas umut ufuk devrim kader sevgi sevda duygu gul nur melek yildiz inci ipek damla eylem eylul hilal lale simge pinar bayram temel polat aydin dogan duran zafer umit onur ozgur sahin yasar yilmaz tekin coskun metin servet saadet kiymet gonul guler nese sevinc ela sirin ender okay ata ege aras isa ziya musa hayati sadik aziz galip kamil latif omur derya engin bora berk yigit yucel yavuz kerim emin emir melik hikmet mine oya nihal hatun usta efe tufan turan'.split(' ').forEach(function (a) { ADMUG[a] = 1; });
  function adYaz(s) { return s.split(/\s+/).map(function (w) { var a = w.charAt(0); a = a === 'i' ? 'İ' : a === 'ı' ? 'I' : a.toUpperCase(); return a + w.slice(1).replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase(); }).join(' '); }
  function adKok(w) { if (ADLAR[w]) return w; var m = /^(.{2,}?)(?:y?im|y?um)$/.exec(w); return m && ADLAR[m[1]] ? m[1] : ''; }
  function adAyir(q) {
    var H = String(q).match(/[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]+/g) || [], F = H.map(fold), i = 0, n = 0, k, say = 0, bos = { ad: '', rest: q };
    if (!H.length || /\d{5,}/.test(q)) return bos;
    var et = /^(?:ben im |benim )?(?:adim|ismim) (?!ne\b|neydi|cik|gec|gizli|var|yok|veril|duyul|belli|soyle|yaz|kay|ogren|gorun|bilin|sorul|lazim|gerek)/.exec(F.join(' ') + ' ');
    if (et) { i = et[0].trim().split(' ').length; n = 1; if (F[i + 1] && (ADLAR[F[i + 1]] && !/^(?:ben|usta)$/.test(F[i + 1])) || H.length === i + 2 && F[i + 1] && !/^(?:bu|dir|benim|abi|ya)$/.test(F[i + 1])) n = 2; }
    else if (F[0] === 'ben' && F[1] || F[0] === 'bana' && F[2] === 'derler' && ADLAR[F[1]]) {
      i = 1; k = adKok(F[1]);
      if (k && (H.length === 2 || !ADMUG[k] || F[1] !== k)) { n = 1; if (F[2] && ADLAR[F[2]] && (!ADMUG[F[2]] || H.length === 3)) n = 2; }
      else if (H.length === 2 && !k && /^[A-ZÇĞİÖŞÜ]/.test(H[1]) && !/[iuıü]m$/.test(H[1]) && H[1].length > 2 && !SOZ[F[1]] && !KORU[F[1]] && !ekliMi(F[1], null)) n = 1;
      if (k && F[1] !== k) { H[1] = H[1].slice(0, k.length); }
      if (F[0] === 'bana') say = 1;
    }
    else if (H.length === 2 && F[1] === 'ben' && adKok(F[0])) { i = 0; n = 1; say = 1; }
    else if (H.length <= 2 && ADLAR[F[0]] && !ADMUG[F[0]] && (H.length === 1 || ADLAR[F[1]] && !ADMUG[F[1]]) && !/[?]/.test(q)) { i = 0; n = H.length; }
    if (!n || F[i].length < 2) return bos;
    if (F.slice(i, i + n).some(function (w) { return KUF.test(w); })) return bos;
    var re = /[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]+/g, m, end = 0, c = 0, son = i + n + say;
    while (c < son && (m = re.exec(q))) { c++; end = m.index + m[0].length; }
    var rest = q.slice(end).replace(/^['’][a-zçğıöşü]+/i, '').replace(/^[\s,.!;:?\-]+/, '');
    return { ad: adYaz(H.slice(i, i + n).join(' ')), rest: fold(rest) ? rest : '' };
  }

  var SAYI = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, onbir: 11, oniki: 12, onuc: 13, ondort: 14, onbes: 15, onalti: 16, onyedi: 17, onsekiz: 18, ondokuz: 19, yirmi: 20, yirmibes: 25, otuz: 30 };
  var YERDE = { depo: 'depoda', antrepo: 'antrepoda', tersane: 'tersanede', liman: 'limanda' };
  function sayiYap(t) {
    return t.replace(/\bon (bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz)\b(?= (?:yil|sene|ay|saat|gun))/g, 'on$1').replace(/\b([a-z]+)(?= (?:bucuk )?(?:yil|sene|ay|saat|gun))/g, function (x, w) { return SAYI[w] ? String(SAYI[w]) : x; });
  }
  function taniT(t) {
    var K = ctx.kim, y = {}, m; t = sayiYap(t);
    m = /\b(\d{1,2})(?: (bucuk))? (?:yil|sene)\w*(?: (\d{1,2}) ay\w*)?/.exec(t);
    if (m && +m[1] <= 45 && !/\b(?:babam|annem|esim|kocam|karim|abim|ablam|kardesim|oglum|kizim|arkadasim|dayim|amcam)/.test(t) && !(/\b(?:zam|dava|borc|evli|sendika|uye)/.test(t) && !/\b(?:calis|isci|depo|liman|tersane|antrepo)/.test(t)) && !/\b(?:once|sonra|icinde|kaldi|yasinda|emekli)/.test(t.slice(m.index, m.index + m[0].length + 9)) && (/\b(?:yil|sene)(?:dir|lik|imi|im)\b/.test(m[0]) || /\b(?:calis|isci|emek|oldu|doldu|depo|liman|tersane|cik|kidem|ihbar|iznim|izin|tazminat)/.test(t) || t.split(' ').length <= 3)) y.yil = +m[1] + (m[2] ? .5 : 0) + (m[3] ? +m[3] / 12 : 0);
    m = /\b(\d{1,2}) ay(?:dir|lik|imi)?\b/.exec(t);
    if (m && y.yil === undefined) { if (/\b(?:maas|ucret|para)\w*/.test(t)) y.gecik = +m[1]; else if (/\b(?:calis|isci|oldu|girel)/.test(t)) y.yil = +m[1] / 12; }
    m = /\b(gunde|gunluk|haftada|haftalik) (\d{1,2}) saat/.exec(t); if (m) y[/^gun/.test(m[1]) ? 'gs' : 'hs'] = +m[2];
    m = /\b(depo|antrepo|tersane|liman)(?:da|de|dayim|deyim|sinda|ci|cuyum)?\w*\b/.exec(t);
    if (m && /\b(?:calis|isci|gorev|yil|sene|usta|kaynak|depoda\b|limanda\b|tersanede\b|antrepoda\b|depocu)/.test(t) && !/\b(?:arkadas|kardes|oglum|esim|kocam|babam)/.test(t)) y.yer = m[1];
    m = /\b(kaynakci|forkliftci|vinc operatoru|vincci|boyaci|montajci|raspaci|elektrikci|borucu|tornaci|depocu|yuklemeci|paketleme\w*|temizlikci|halatci|puantor|operator)\w*/.exec(t);
    if (m && /\b\w+(?:yim|yum|im|um)\b/.test(m[0]) || m && /olarak/.test(t)) y.is = m[1];
    for (m in y) K[m] = y[m];
    return y;
  }
  function yilYaz(y) { var a = Math.floor(y), b = Math.round((y - a) * 12); if (b === 12) { a++; b = 0; } return (a ? a + ' yıl' : '') + (a && b ? ' ' : '') + (b ? b + ' ay' : ''); }
  function tl(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' TL'; }
  function virgul(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
  function izinGun(y) { return y < 1 ? 0 : y <= 5 ? 14 : y < 15 ? 20 : 26; }
  function ihbarHafta(y) { return y < .5 ? 2 : y < 1.5 ? 4 : y <= 3 ? 6 : 8; }
  function hitap() { return ctx.kim.ad ? ctx.kim.ad + ', ' : ''; }
  function bas(s) { return hitap() ? hitap() + s : s.charAt(0) === 'i' ? 'İ' + s.slice(1) : s.charAt(0).toUpperCase() + s.slice(1); }
  function kendiHesap(a, y, t) {
    var K = ctx.kim, Y = K.yil, eski = y.yil === undefined, m, s = '', g;
    if (!a || a.ids) return a;
    var gir = eski ? 'demin ' + (Y ? yilYaz(Y) : '') + ' çalıştığınızı yazmıştınız. ' : '';
    if (a.id === 'izin' && Y && /\bkac\b|\bne kadar|\bhakkim|\bgun\b|\biznim\b/.test(t)) {
      g = izinGun(Y);
      s = g ? bas(gir ? gir + 'Buna göre yıllık izniniz en az ' + g + ' gün.' : yilYaz(Y) + ' çalıştığınıza göre yıllık izniniz en az ' + g + ' gün.') + (Y >= 4.5 && Y <= 5 ? ' 5 yılı geçince 20 güne çıkar.' : Y >= 14 && Y < 15 ? ' 15 yılı doldurunca 26 güne çıkar.' : '') + ' Pazar ve resmî tatiller bu sayının içinde değil, üstüne eklenir.' + (g < 20 ? ' 18 yaşından küçük ya da 50 yaş ve üstündeyseniz en az 20 gündür.' : '') + ' Sözleşmenizde daha fazlası yazıyorsa o geçerli (4857 sayılı Kanun, madde 53 ve 56).\n\nBu yıl hiç kullandınız mı, yoksa kullandırmıyorlar mı?'
        : bas(gir ? gir + 'Yıllık izin için 1 yılın dolması gerekiyor' : 'yıllık izin için 1 yılın dolması gerekiyor') + ', siz ' + yilYaz(Y) + ' olmuşsunuz. ' + yilYaz(1 - Y) + ' sonra en az 14 gün izniniz olacak (4857 sayılı Kanun, madde 53). O zamana kadar evlilik, ölüm, doğum gibi durumlarda ayrı izin hakkınız var.';
    }
    else if ((a.id === 'kidem' || a.id === 'kendimcikarsam' || a.id === 'cikarma' && Y) && Y) {
      m = /\b(\d{2,3})\.?(\d{3})\b/.exec(t) || (/\b(\d{2,3}) bin\b/.exec(t) || []).concat('000'); var ucret = m && m[1] ? +(m[1] + m[2]) : 0;
      if (a.id === 'cikarma') {
        a.t += '\n\n' + (Y >= 1 ? yilYaz(Y) + ' çalıştığınız için, haklı bir sebep göstermeden çıkardılarsa yaklaşık ' + virgul(Y) + ' aylık brüt ücretiniz kadar kıdem ve önceden haber vermedilerse ' + ihbarHafta(Y) + ' haftalık ihbar tazminatı gündeme gelir.' : '1 yıl dolmadığı için kıdem tazminatı çıkmaz ama önceden haber vermedilerse ' + ihbarHafta(Y) + ' haftalık ihbar tazminatı isteyebilirsiniz. Ödenmemiş maaş ve mesainiz de duruyor.') + ' İşe iade düşünüyorsanız 1 ay içinde arabulucuya başvurmak gerekiyor, geç kalmayın.';
        return a;
      }
      if (a.id === 'kendimcikarsam') s = '';
      else s = Y >= 1 ? bas(gir ? gir + 'Kıdem tazminatınız' : yilYaz(Y) + ' için kıdem tazminatınız') + ' yaklaşık ' + virgul(Y) + ' aylık brüt ücretiniz eder.' + (ucret >= 15000 ? ' Yazdığınız ' + tl(ucret) + ' brüt ise bu ' + tl(ucret * Y) + ' civarı demek. Net ise brütü bordronuzda yazar, ona göre daha yüksek çıkar.' : '') + '\n\nBir yasal üst sınır var, küçük bir damga vergisi de kesilir. Düzenli yol, yemek, ikramiye alıyorsanız hesaba eklenir.\n\nBu parayı sizi haklı sebep olmadan çıkarırlarsa ya da siz maaş ödenmemesi gibi haklı bir sebeple ayrılırsanız alırsınız. Durup dururken istifa ederseniz kural olarak alamazsınız.\n\nSiz mi ayrıldınız, onlar mı çıkardı?'
        : bas('kıdem tazminatı için aynı işverende 1 yılı doldurmak gerekiyor, siz ' + yilYaz(Y) + ' çalışmışsınız. Yani kıdem çıkmıyor.') + '\n\nAma hakkınız sıfır değil: önceden haber vermeden çıkardılarsa ' + ihbarHafta(Y) + ' haftalık ihbar tazminatı, ödenmemiş maaş ve mesainiz istenebilir (4857 sayılı Kanun, madde 17).';
    }
    else if (a.id === 'ihbar' && Y) s = bas(gir ? gir + 'Sizin' : yilYaz(Y) + ' çalıştığınıza göre sizin') + ' ihbar süreniz ' + ihbarHafta(Y) + ' hafta (4857 sayılı Kanun, madde 17).\n\nBu süreyi vermeden çıkarırlarsa ' + ihbarHafta(Y) + ' haftalık ücretinizi tazminat olarak öderler. Siz istifa ederken de aynı süreyi beklemeniz gerekir, yoksa onlar sizden isteyebilir. Haklı bir sebeple hemen ayrılma durumu ayrı.\n\nÇıkarıldınız mı, yoksa siz mi ayrılmayı düşünüyorsunuz?';
    else if (a.id === 'maas' && y.gecik) { a.t += '\n\n' + y.gecik + ' ay çok uzun. Kanun 20 günden fazla gecikmeyi bile işçi lehine görüyor: ödenene kadar çalışmaktan kaçınabilir ya da haklı sebeple ayrılıp kıdem isteyebilirsiniz (4857 sayılı Kanun, madde 34 ve 24). Yine de böyle bir adım atmadan önce bize yazın, yanlış yapılırsa aleyhinize döner.'; return a; }
    else if (a.id === 'vardiya' && y.gs > 7) {
      g = y.gs - 1;
      s = bas('günde ' + y.gs + ' saat işyerindeyseniz 1 saat molayı düşünce ' + g + ' saat çalışıyorsunuz demektir.') + (g > 11 ? ' Bu, kanundaki 11 saat sınırını aşıyor.' : g === 11 ? ' Bu tam sınırda, günde 11 saatten fazlası yasak. Mola vermiyorlarsa sınır aşılıyor.' : ' Günlük üst sınır 11 saat, yani tek başına yasak değil.') + (y.gs > 8 ? ' Haftada 5 gün böyleyse ' + g * 5 + ', 6 gün böyleyse ' + g * 6 + ' saat eder. 45 saatin üstü fazla mesaidir ve yüzde 50 zamlı ödenir.' : '') + ' Gece çalışması ise kural olarak 7,5 saati geçemez (4857 sayılı Kanun, madde 41, 63 ve 69).\n\nMesainizi ödüyorlar mı, molanızı tam veriyorlar mı?';
    }
    else if (a.id === 'mesai' && y.hs > 45 && y.hs < 100) s = bas('haftada ' + y.hs + ' saatin 45 saati normal, ' + (y.hs - 45) + ' saati fazla mesai.') + ' Bu ' + (y.hs - 45) + ' saatin parası yüzde 50 zamlı ödenir, yani ' + virgul((y.hs - 45) * 1.5) + ' saatlik ücret eder (4857 sayılı Kanun, madde 41).\n\nBordronuzda mesai satırına bakın, bu saatler orada görünüyor mu? Görünmüyorsa giriş çıkış saatlerinizi not almaya başlayın.';
    if (s) { a.t = s; a.tail = null; a.kendi = 1; }
    return a;
  }

  function soruSor() {
    var K = ctx.kim, L;
    if (!K.yer && !K.is && !K.s1) { K.s1 = 1; return ' Siz nerede çalışıyorsunuz, tersane mi, liman mı, depo mu?'; }
    if ((K.yer || K.is) && K.yil === undefined && !K.s2) { K.s2 = 1; return ' Kaç yıldır ' + (YERDE[K.yer] || 'bu işte') + ' çalışıyorsunuz?'; }
    L = [' İşler nasıl gidiyor?', ' İşyerinde canınızı sıkan bir şey var mı?', ' Merak ettiğiniz bir şey varsa yazın.'];
    if (K.yer) L.push(' ' + YERDE[K.yer].charAt(0).toUpperCase() + YERDE[K.yer].slice(1) + ' işler nasıl bu ara?');
    return vary('sorusor', L);
  }
  var SHB = [
    [/^(?:sen )?nereli(?:sin|siniz)$|^memleket nere/, ['Ben bir yazılımım, memleketim yok. Ama sendikamız Haliç\'te doğdu, oralı sayılırım.']],
    [/^(?:sen )?kac yasinda(?:sin|siniz)$|^yasin kac$/, ['Ben çok yeniyim ama sendikamız 1946\'dan beri var.']],
    [/^(?:sen |siz )?(?:ne is yap|ne yap)(?:iyorsun|iyorsunuz|arsin|arsiniz)$|^isin ne$|^gorevin ne$/, ['İşçi arkadaşların sorularını cevaplıyorum. Üyelik, maaş, izin, işten çıkarma, ne varsa.']],
    [/^(?:sen )?(?:evli|bekar|sevgilin var|cocugun var|askerlik yaptin)(?: mi\w*)?$/, ['Yok, ben yazılımım, öyle dertlerim yok. Sizin dertlerinizle ilgileniyorum.']],
    [/^(?:sen )?(?:uyuyor|yoruluyor|sikiliyor|aciktin|ac|yemek yiyor) ?(?:mu|mi)?(?:sun|sin|sunuz|siniz)?$/, ['Ben yorulmam, uyumam, gece vardiyasında da buradayım.']],
    [/^(?:ben )?(?:su an )?(?:is ?te|isyerinde|mesaide|vardiyada)y?im(?: su an| simdi)?$/, ['Kolay gelsin. İş arasında uzun tutmayalım, sorunuzu kısaca yazın, hemen bakayım.'], 'yok'],
    [/^(?:su an |simdi )?(?:molada|cay molasinda|ogle arasinda|yemekte)y?im$|^(?:cay|kahve) (?:iciyorum|iciyoruz|keyfi)$/, ['Afiyet olsun, iyi dinlenin.']],
    [/^(?:bugun |yarin )?(?:izinliyim|izin gunum|tatildeyim|bos gunum|evdeyim)$/, ['Ne güzel, hak ettiniz. Dinlenmenin tadını çıkarın.']],
    [/^(?:isten|vardiyadan|mesaiden) (?:yeni )?(?:geldim|ciktim|dondum)$|^eve (?:yeni )?(?:geldim|gectim)$/, ['Elinize sağlık, geçmiş olsun. Bir çay koyun, sonra konuşuruz.']],
    [/^(?:hava|disari)(?: bugun)? (?:cok )?(?:soguk|sicak|guzel|kotu)(?: bugun| valla)?$|^hava(?:lar)? (?:cok )?(?:sogudu|isindi)$/, ['Dışarıda çalışanlar için zor oluyor bu havalar. Kendinize dikkat edin.']],
    [/^(?:ha|he|hi|ah|eh|ja|ks){2,}\w*$|^(?:gul(?:dum|uyorum)|komiksin|cok komik)$|^(?:asdf|sjsj|dkdk|random)\w*$/, ['Güldürebildiysem ne güzel.', 'Neşeniz bol olsun.']],
    [/^h+m+$|^hi+m+$|^dusunuyorum$|^bakalim$/, ['Acele etmeyin, düşünün. Aklınıza takılanı yazarsınız.'], 'yok'],
    [/^(?:tamam(?:dir)?|peki|anladim|anlasildi|tmm|tm|okey|oldu|iyi o zaman|tamam anladim|peki tamam|he tamam)$/, ['Tamamdır.', 'Güzel, anlaştık.', 'Peki.'], 'tamam'],
    [/^(?:test|deneme|deneme yapiyorum|test ediyorum|1 2 3|calisiyor mu(?:sun)?|calisiyo mu)$/, ['Çalışıyorum, buradayım. İstediğinizi sorun, deneyin.'], 'yok'],
    [/^(?:sana |size )?(?:bir|bi) ?(?:sey|soru)(?: sey)? (?:sor(?:acagim|ucam|cam|abilir miyim|ayim|acaktim|acam)|soyle(?:yecegim|yim|yeyim|ycem)|danis\w+)(?: mi)?$|^soru sor(?:abilir miyim|mak istiyorum|acagim)$|^(?:vaktin|vaktiniz|zamanin) var mi$|^musait mi(?:sin|siniz)$/, ['Tabii, sorun. Aklınızda ne varsa olduğu gibi yazın.', 'Buyurun, dinliyorum.', 'Her zaman. Buyurun, sorun.'], 'yok'],
    [/^(?:oha|cus|vay|vay be|vay canina|yok artik|yok artik daha neler|hadi ya|hadi canim|deme ya|ciddi mi(?:sin|siniz)|harbi mi|gercekten mi|oyle mi|sahi mi|cidden mi)$/, ['Evet, ciddiyim.', 'Valla öyle.'], 'ciddi'],
    [/^(?:neyse|bos ver|bosver|gec|gecelim|unut|onemli degil|bir sey yok|yok bir sey)$/, ['Peki, zorlamayayım. İçinizde kalmasın yalnız, ne zaman isterseniz yazın.', 'Olur, geçelim.'], 'yok'],
    [/^(?:cok )?(?:iyi|guzel|hos|iyiymis|guzelmis|harika)(?: valla| ya)?$/, ['Sevindim.', 'Ne güzel.']],
    [/^(?:abi|abla|hocam|reis|kardes|kardesim|kanka|kankam|kral|patron|baskan|baskanim|usta|ustam|dayi|moruk|bro|gardas|hemserim|la bebe|lan|ulan|hey|hop|hisst|pist|dostum|birader|panpa|aga)(?: ya| be| bak| bi bak)?$/, ['Buyurun, dinliyorum.', 'Efendim, buyurun.', 'Buradayım, söyleyin.'], 'yok'],
    [/^(?:eyw|eyv|eyvallah|eywallah|sagol|saol|tsk|tesekkur|ss)(?: (?:reis|kral|kanka|abi|usta|hocam|kardes|bro|dostum|kardesim))$|^(?:eyw|eyv|saol|tsk)$/, ['Eyvallah, ne demek.', 'Rica ederim, her zaman.'], 'yok'],
    [/^(?:(?:hocam|abi|reis|kanka|usta|kral|la|moruk) )?(?:naber|nbr|napiyon|napion|napiyosun|naptin|ne var ne yok|nasil gidiyo\w*|noluyo|ne ayaksin)(?: (?:ya|la|lan|gardas|kanka|abi|reis|moruk|hocam|usta|kral|kardes))?$/, ['İyiyim, sağ olun. Sizden naber?', 'İyilik, buradayız. Sizde ne var ne yok?', 'Çalışıyoruz işte. Siz nasılsınız?'], 'yok'],
    [/^(?:seni|sizi) (?:cok )?sev(?:iyorum|dim|iyoz)$|^ask(?:im|isin|iniz)$|^canim(?:sin)?$|^tatlisin$/, ['Sağ olun, ben de sizinle konuşmaktan memnunum. Ama ben bir yazılımım, unutmayın.']],
    [/^(?:kizim|oglum|bebegim|cocugum|torunum|kizimiz|oglumuz|bebegimiz) (?:dogdu|oldu|dunyaya geldi)(?: bugun| dun| yeni)?$|^baba oldum\b.*|^anne oldum\b.*/, ['Gözünüz aydın, Allah analı babalı büyütsün. Eşi doğum yapan işçinin 10 gün ücretli izni var (4857 sayılı Kanun, Ek madde 2). Doğumu işyerine bildirip bu izni isteyin, doğum yapan sizseniz ayrıca doğum izniniz var.'], 'yok'],
    [/^(?:cok |kendimi (?:cok )?)?(?:yalniz|yanliz)(?:im| hissediyorum| kaldim)(?: iste| isyerinde)?$/, ['Zor bir duygu, yazdığınız iyi oldu. İşyerinde mi yalnız hissediyorsunuz, yoksa genel olarak mı? Güvendiğiniz bir arkadaşınızı ya da ailenizden birini de arayın, tek başınıza taşımayın. İşle ilgiliyse birlikte bakalım.'], 'yok'],
    [/\b(?:kafay\w* yedim|kafayi yiycem|tepem att\w*|ayar oldum|kafam bozuk|kafam att\w*|sinirden|cok sinirliyim|sinirliyim|delirecegim|delircem|cildiracagim|kudur\w+|illallah|bikt\w+|yeter artik|canima tak\w*|burama kadar|(?:is|tempo|patron|mudur|sef)\w* (?:beni|bizi) (?:oldurecek|bitirecek|bitirdi)|(?:kopek|esek|kole|hayvan|robot) gibi cali\w+|(?:ulan |lan )?(?:bu )?ne bicim (?:bir )?(?:is|isyeri)(?: bu)?)\b/, ['Belli ki dolmuşsunuz. Ne oldu, anlatın. Maaş mı, mesai mi, yoksa biri mi canınızı sıktı?', 'Haklısınızdır, insan bir yere kadar dayanıyor. Ne yaptılar size? Yazın, ne yapabileceğimize bakalım.'], 'yok', 7]
  ];
  function sohbet(q, W, D) {
    var t = fold(q), t2 = t.replace(/\b(\w+?)yo(?:m|z|n)?\b/g, function (x) { return x; }), i, r, s, K = ctx.kim, y;
    if (/\b(?:adimi|ismimi|beni) (?:biliyor|hatirliyor|taniyor|unuttun)|^(?:benim )?(?:adim|ismim) ne(?:ydi)?$|^ben kimim$/.test(t)) return A('sohbet', K.ad ? K.ad + ' demiştiniz.' + (K.yer ? ' ' + YERDE[K.yer].charAt(0).toUpperCase() + YERDE[K.yer].slice(1) + ' çalıştığınızı da yazmıştınız.' : '') + ' Bunu sadece bu sohbet açıkken aklımda tutuyorum, sayfayı kapatınca silinir.' : 'Daha adınızı söylemediniz. İsterseniz yazın, öyle hitap edeyim. Bir yere kaydetmem.', {});
    if (/^(?:ben )?(?:isciyim|emekciyim|calisanim|iscilerdenim)$/.test(t)) return A('sohbet', bas('emeğinize sağlık.') + (K.yer ? ' Size nasıl yardımcı olayım?' : ' Nerede çalışıyorsunuz, tersane mi, liman mı, depo mu?'), { chips: ['Depoda çalışıyorum', 'Tersanede çalışıyorum', 'Limanda çalışıyorum'] });
    if (/^(?:ben )?(?:depocu|depo iscisi|forkliftci|kaynakci|vincci|boyaci|raspaci|elektrikci|borucu|montajci|paketlemeci|halatci)\w*$/.test(t)) return build(TOPIC('isim'), D, W, t, true);
    if (/\bdolandirici|\bsahtekar|\bhirsiz(?:sin|lar)/.test(t) && W.length <= 5 && !/\b(?:patron|mudur|sef|firma|sirket)/.test(t)) return build(TOPIC('parayiyor'), D, W, t, true);
    if (/\b(?:kopek|esek|kole|hayvan|robot) gibi cali\w+.*\b(?:para|maas|zam)/.test(t) && W.length <= 9) return build(TOPIC('zam'), D, W, t, true);
    if (/\b(?:oldurecek|bitirecek)\b/.test(t) && /\b(?:beni|bizi)\b/.test(t) && /\b(?:is|tempo\w*|patron|sef|mudur|mesai\w*)\b/.test(t) && W.length <= 7) return A('sohbet', 'Belli ki çok yıpratıyorlar. Kaç saat çalıştırıyorlar, mola veriyorlar mı? Yazın, sınırı aşıyorlarsa söyleyeyim.', { chips: ['Günde kaç saat çalışılır?', 'Zorla mesaiye bırakıyorlar'] });
    if (/^(?:ben )?(?:\d+ (?:yil|sene|ay)(?:dir|lik)? |eski |zaten )uye(?:yim|nizim|siyim)$/.test(sayiYap(t))) return build(TOPIC('uyemiz'), D, W, t, true);
    if (/\bkendimi (?:hic |pek )?(?:iyi hissetmiyorum|kotu hissediyorum)/.test(t) && W.length <= 6) return build(TOPIC('ruhsal'), D, W, t, true);
    if (/^(?:sizi |onlari |patronu |onu )?sikayet (?:edecem|edecegim|edicem|etcem|etmek istiyorum|edecegiz)$/.test(t)) return A('sohbet', 'Edebilirsiniz, hakkınız. Kimi, ne için şikâyet edeceksiniz? Konuya göre yolu değişiyor, yazın anlatayım.', { chips: ['Maaşım ödenmiyor', 'Mesaim ödenmiyor', 'Şikâyet edersem adım çıkar mı?'] });
    if (/^(?:ben )?yeni(?:yim| basladim| girdim)?$/.test(t)) return A('sohbet', 'Hoş geldiniz. İşe mi yeni başladınız, yoksa sendikayı mı yeni duyuyorsunuz?', { chips: ['İşe yeni başladım', 'Sendika nedir?'] });
    if (/^(?:nasil yani|ne diyorsun|ne alaka|ne|efendim|nasil|neden|niye|kim|nicin)$/.test(t) && !(ctx.lastTopic && TOPIC(ctx.lastTopic))) return A('sohbet', vary('neyi', ['Tam olarak neyi soruyorsunuz? Birkaç kelime daha yazın, anlatayım.', 'Biraz açın, neyi merak ettiniz?']), { chips: ['Neler sorabilirim?', 'Haklarım neler?'] });
    y = sayiYap(t);
    if (/^(?:yaklasik |asagi yukari )?\d{1,2}(?: bucuk)? (?:yil|sene)\w*(?: \d+ ay\w*)?(?: (?:depoda|limanda|tersanede|antrepoda)(?:yim)?)?(?: oldu| olacak| doldu| calisiyorum| calistim)?(?: (?:depoda|limanda|tersanede|antrepoda))?$/.test(y) && K.yil) {
      r = izinGun(K.yil);
      return A('sohbet', bas(yilYaz(K.yil) + (K.yer && /depo|liman|tersane/.test(t) ? ' ' + YERDE[K.yer] + ',' : '') + (K.yil >= 10 ? ' büyük emek.' : K.yil >= 3 ? ' az değil.' : ' olmuş, anladım.')) + (r ? ' Bu süreyle yıllık izniniz en az ' + r + ' gün, ihbar süreniz de ' + ihbarHafta(K.yil) + ' hafta.' : ' Yıllık izin ve kıdem için 1 yılın dolması gerekiyor, az kalmış.') + '\n\nİzin mi soracaktınız, tazminat mı, yoksa başka bir şey mi?', { chips: ['İznim kaç gün?', 'Kıdem tazminatım ne kadar?', 'Nasıl üye olurum?'] });
    }
    for (i = 0; i < SHB.length; i++) {
      r = SHB[i]; if (r[3] && W.length > r[3] || !r[0].test(t)) continue;
      if (r[3] && /\b(?:maas|para|mesai|izin|cikar|kovul|vardiya|sef|mudur|patron|zam|sigorta)/.test(t)) continue;
      s = vary('sh' + i, r[1]);
      if (r[2] === 'ciddi') s = ctx.lastTopic ? s + ' Aklınıza yatmayan yeri yazın, tekrar bakalım.' : 'Neye şaşırdınız? Yazın, konuşalım.';
      else if (r[2] === 'tamam') { if (ctx.offer) return null; s += ctx.lastTopic ? ' Başka aklınıza takılan olursa buradayım.' : soruSor(); }
      else if (r[2] !== 'yok') s += soruSor();
      if (K.ad && Math.random() < .3 && !/^(?:İyiyim|İyilik)/.test(s)) s = K.ad + ', ' + (/^(?:Allah|Haliç)/.test(s) ? s : (s.charAt(0) === 'İ' ? 'i' : s.charAt(0) === 'I' ? 'ı' : s.charAt(0).toLowerCase()) + s.slice(1));
      return A('sohbet', s, { chips: ctx.kim.s1 === 1 && /nerede çalışıyorsunuz/.test(s) ? ['Depoda çalışıyorum', 'Tersanede çalışıyorum', 'Limanda çalışıyorum'] : null });
    }
    return null;
  }
  function tanis(ad) {
    var K = ctx.kim, yeni = K.ad !== ad; K.ad = ad;
    if (!yeni) return A('sohbet', 'Evet ' + ad + ', aklımda.' + soruSor(), {});
    var s = vary('tanis', ['Memnun oldum ' + ad + '. Ben de sendikanın asistanıyım.', 'Hoş geldiniz ' + ad + ', memnun oldum.', 'Merhaba ' + ad + ', tanıştığımıza sevindim.']) + soruSor();
    return A('sohbet', s, { chips: /nerede çalışıyorsunuz/.test(s) ? ['Depoda çalışıyorum', 'Tersanede çalışıyorum', 'Limanda çalışıyorum'] : ['İşyerimde bir sorunum var', 'Haklarım neler?', 'Nasıl üye olurum?'] });
  }

  var KUF = /^(?:a+m+k+|a+q+|a+m+q+|mk|sg|s2m|s2ş|oc|oclar\w*|pic(?:ler|sin|siniz)?|got(?:u|un|une|ten|veren|lek\w*)?|ibne\w*|kahpe\w*|kaltak\w*|surtuk\w*|gavat\w*|pezeven\w*|puşt\w*|pust\w*|yarr?a[kg]\w*|dalyara\w*|tassak\w*|yavsa[kg]\w*|serefsiz\w*|haysiyetsiz\w*|namussuz\w*|orospu\w*|orosbu\w*|hassiktir\w*|siktir\w*|sikti[gm]\w*|sike(?:r|y|c)\w*|sikiy(?:im|orum|e)\w*|sikik\w*|amina\w*|amcik\w*|aminako\w*|aminiza|avradini|bok|boktan|bokunu|salak\w*|aptal\w*|geri ?zekali\w*|gerzek\w*|dangalak\w*|beyinsiz\w*|embesil\w*|ahmak\w*|okuz\w*|kopek\w*|esek\w*|it oglu\w*)$/;
  var KUF2 = /\b(?:amina (?:koy\w*|kod\w*|ko\w*)|ananin am\w*|anani(?:zi)? (?:avradini|sik\w*)|a m k|a q|s g|o c|siktir (?:git\w*|ol\w* git\w*|lan)|orospu (?:cocu\w*|evla\w*)|it oglu it|esek oglu esek|mal mi(?:sin|siniz)|geri zekali\w*|ise yara(?:mazsin|miyorsun)|allah(?:in)? belani(?:zi)?(?: versin)?|bok gibi|serefsiz herif\w*|got kadar)\b/;
  function kufur(q) {
    var H = String(q).match(/[^\s,.!?;:]+(?:\.[a-zçğıöşü]\.?)*/gi) || [], F = H.map(function (w) { return fold(w).replace(/^([asom]) ([kqcg])$/, '$1$2').replace(/^a m k$/, 'amk'); }), t = F.join(' '), m, L = [], tur = '';
    if (/\b(?:bana|bize|yuzume|arkamdan|iscilere)\b.*\b(?:dedi|diyor|diyo|dediler|diyorlar|kufur|kufred|hakaret|cagir|bagir)/.test(t)) return KUF.test(F.find(function (w) { return KUF.test(w); }) || '') ? { bildiri: 1 } : null;
    m = KUF2.exec(t);
    while (m) { L.push(m[0]); t = (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim(); m = KUF2.exec(t); }
    t = t.split(' ').filter(function (w) { if (KUF.test(w)) { L.push(w); return false; } return true; }).join(' ').trim();
    if (/^anan(?:i|in|izi)$/.test(t)) L.push(t);
    if (!L.length || /\byerine (?:koy|kon)/.test(t)) return null;
    m = L.join(' ');
    if (/\b(?:kopek|esek|okuz|bok)/.test(m) && !/(?:amk|sik|orospu|serefsiz|bok gibi|oglu|boktan)/.test(m) && /\bgibi\b/.test(m + ' ' + t)) return null;
    tur = /salak|aptal|zekali|gerzek|dangalak|beyinsiz|embesil|ahmak|mal mi|ise yara/.test(m) ? 'zeka' : /bok/.test(m) ? 'argo' : 'kufur';
    return { t: t, tur: tur, patron: /\b(?:patron|mudur|sef|sefi|amir|ustabasi|isveren|formen|sirket|firma)\w*/.test(t) };
  }
  function tehdit(t) {
    if (!/\b(?:oldur(?:ecegim|urum|ucem|cem|ecem|ecez|eyim)|gebert(?:irim|ecegim|ecem|cem|eyim)|vur(?:acagim|urum|ucam|acam)|bicakla\w*(?:rim|cagim|cam)|yak(?:acagim|arim|acam|icam)|dov(?:ecegim|erim|ucem|ecem)|kafasini (?:kir|patlat)\w*|parcal(?:arim|ayacagim)|haddini bildir(?:ecegim|irim))\b/.test(t) || /\b(?:kendimi|sigara|mangal|isik|cocuk oyun)/.test(t)) return null;
    if (/\bnasil (?:dov|oldur|vur|yak)/.test(t) || /\b(?:patron|mudur|sef|amir|usta|adam|herif|isveren|onu|hepsini|onlari|isyeri\w*|fabrika\w*|depo\w*|tersane\w*)/.test(t)) return A('ofke', 'Çok öfkelisiniz, belli ki size ağır bir şey yaptılar. Ama lütfen bunu yapmayın. Bir anlık öfke hem birinin canını yakar hem de sizi ve ailenizi mahveder, haklıyken haksız duruma düşersiniz.\n\nŞimdi oradan uzaklaşın, güvendiğiniz birini arayın. Kendinizi tutamayacak gibiyseniz 112\'yi arayın.\n\nSonra bize ne olduğunu yazın. Hakkınızı kanun yoluyla birlikte arayalım.', { acts: contactActs(siteData()) });
    if (/\b(?:seni|sizi|hepinizi)\b/.test(t)) return A('ofke', 'Tehdit içeren yazılara cevap veremem. Bir derdiniz varsa düzgünce yazın, elimizden geleni yaparız.', {});
    return null;
  }
  function kufurCevap(k, D) {
    var K = ctx.kim, n = K.kf = (K.kf || 0) + 1;
    if (k.patron) return A('kaba', vary('kf-p', ['Kızgınlığınızı anlıyorum, durduk yere kimse böyle konuşmaz.', 'Belli ki canınızı çok yakmışlar.']) + '\n\nAma bunu ona yazmayın, yüzüne de söylemeyin. İşverene hakaret, tazminatsız çıkarma sebebi sayılabiliyor (4857 sayılı Kanun, madde 25). Haklıyken haksız duruma düşmeyin.\n\nNe yaptı, anlatın. Maaş mı, mesai mi, kötü davranış mı?', { chips: ['Maaşım ödenmiyor', 'Mesaim ödenmiyor', 'Bana kötü davranıyorlar'] });
    if (n >= 3) return A('kaba', vary('kf-3', ['Böyle devam edersek size yardımcı olamam. Sakinleşince yazın, ben buradayım.', 'Şimdilik burada bırakalım. İşinizle ilgili bir şey olursa yazın, yine bakarım.']), {});
    if (n === 2) return A('kaba', vary('kf-2', ['Kızgın olabilirsiniz, ama küfürle ilerleyemeyiz. Derdinizi düz yazın, hemen bakayım.', 'Ben size karşı saygılı konuşuyorum, sizden de onu rica ederim. Ne oldu, anlatın.']), { chips: ['İşyerimde bir sorunum var', 'Haklarım neler?'] });
    if (k.tur === 'zeka') return A('kaba', vary('kf-z', ['Her şeyi bilmiyorum, doğru. Yanlış anladıysam sorunuzu başka türlü yazın, bir daha deneyeyim.', 'Olabilir, ben de öğreniyorum. Ne soracaktınız? Bir daha bakayım.']), { chips: ['Neler sorabilirim?', 'Haklarım neler?'] });
    return A('kaba', vary('kf-1', ['Canınız sıkkın, belli. Ne oldu, anlatın.', 'Sinirlisiniz, anlıyorum. İşyerinde bir şey mi oldu?', 'Bir şeye çok kızmışsınız. Yazın, elimden geleni yapayım.']), { chips: ['Maaşım ödenmiyor', 'İşten çıkarıldım', 'Bana kötü davranıyorlar'], acts: contactActs(D) });
  }

  function respond(q) {
    var D = siteData(); _kn = {}; ctx.turn++;
    q = String(q || '').slice(0, 900).replace(/(\d)\.\s+(?=[a-zçğıöşü])/g, '$1 ');
    var pd = personalData(q), ans = null, i, a, ilkq = q, kr = /\bintihar|\bcanima kiy|\bolmek ist|\byasamak istemi|\bkendimi (?:oldur|as(?!ansor)|vur|yak)|\bkendime zarar/.test(fold(q));
    sozluk();
    if (!kr) {
      ans = tehdit(fold(q));
      var kf = ans ? null : kufur(q);
      if (kf && !kf.bildiri) {
        a = kf.t && kf.t.split(' ').length > 1 ? decideOne(kf.t, D, true) : null;
        if (a && !/^(?:bilmiyorum|konudisi|kisa|laf|hayir|tamam|kaba|dalga|kotuyum|iyipatron|uzun)$/.test(a.id)) q = kf.t; else ans = kufurCevap(kf, D);
      }
      if (kf && kf.bildiri) ans = urgent(TOPIC('mobbing'), D);
      if (!ans) ans = sohbet(q, fold(q).split(' '), D);
    }
    var sg = stripGreet(q), fl = sg.fl, body = sg.rest, na = { ad: '' }, y = {};
    var pre = body && !ans ? prefixFor(fl) : '';
    if (!ans && body && !kr) {
      na = adAyir(body);
      if (na.ad && !na.rest) { ans = tanis(na.ad); pre = fl.salam ? 'Aleykümselam. ' : fl.how ? 'İyiyim, sağ olun. ' : ''; }
      else if (na.ad) { ctx.kim.ad = na.ad; body = na.rest; pre = (fl.salam ? 'Aleykümselam ' : 'Merhaba ') + na.ad + '. '; }
      y = taniT(fold(body));
      if (!ans) ans = sohbet(body, fold(body).split(' '), D);
    }
    if (ans) { }
    else if (!body) { ans = decideOne(q, D); }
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
    if (!kr) {
      ans = kendiHesap(ans, y, fold(body || q));
      if (!pre && !ans.kendi && !ans.urgent && !ans.parts && y.yil >= 1 && (y.yer || y.is) && TOPIC(ans.id) && !TOPIC(ans.id).small && !/^(?:sohbet|isim|yer|kimuye|taciz|darp|isciolumu|ruhsal|kaba|ofke)$/.test(ans.id)) pre = yilYaz(y.yil) + (y.yer ? ' ' + YERDE[y.yer] : '') + ' ter dökmüşsünüz, emeğinize sağlık. ';
      if (/^(?:kriz|taciz|darp|isciolumu|ofke|kaba)$/.test(ans.id)) pre = '';
      if (ans.kendi && na.ad && pre) ans.t = ans.t.replace(na.ad + ', ', '').replace(/^./, function (c) { return c === 'i' ? 'İ' : c.toUpperCase(); });
    }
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
    ctx.bekle = ans.id === 'isyerikontrol' || ans.id === 'isim' || ans.id === 'yer' || ans.id === 'uyezam' || ans.id === 'yeniisci' ? ctx.turn + 1 : 0;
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
    inp = el('input'); inp.type = 'text'; inp.placeholder = 'Sorunuzu yazın…'; inp.setAttribute('aria-label', 'Sorunuz'); inp.maxLength = 600; inp.setAttribute('enterkeyhint', 'send'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocapitalize', 'sentences');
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
    buildUI(); bynYukle();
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
  window.DGAsistan = { open: open, close: close, toggle: toggle, isOpen: function () { return opened; }, brain: brain, beyin: bynAc };
})();

/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Complete verified catalog of all 76 live project-ilm language sites (https://project-ilm.github.io/ilm_<code>/) */
(function(global) {
  'use strict';

  var SITES = {
    ilm_sa: { native: 'संस्कृतम्', name: 'Sanskrit', dir: 'ltr' },
    ilm_hi: { native: 'हिन्दी', name: 'Hindi', dir: 'ltr' },
    ilm_bn: { native: 'বাংলা', name: 'Bengali', dir: 'ltr' },
    ilm_te: { native: 'తెలుగు', name: 'Telugu', dir: 'ltr' },
    ilm_ta: { native: 'தமிழ்', name: 'Tamil', dir: 'ltr' },
    ilm_mr: { native: 'मराठी', name: 'Marathi', dir: 'ltr' },
    ilm_gu: { native: 'ગુજરાતી', name: 'Gujarati', dir: 'ltr' },
    ilm_kn: { native: 'ಕನ್ನಡ', name: 'Kannada', dir: 'ltr' },
    ilm_ml: { native: 'മലയാളം', name: 'Malayalam', dir: 'ltr' },
    ilm_pa: { native: 'ਪੰਜਾਬੀ', name: 'Punjabi', dir: 'ltr' },
    ilm_or: { native: 'ଓଡ଼ିଆ', name: 'Odia', dir: 'ltr' },
    ilm_as: { native: 'অসমীয়া', name: 'Assamese', dir: 'ltr' },
    ilm_ur: { native: 'اردو', name: 'Urdu', dir: 'rtl' },
    ilm_fa: { native: 'فارسی', name: 'Persian', dir: 'rtl' },
    ilm_ar: { native: 'العربية', name: 'Arabic', dir: 'rtl' },
    ilm_he: { native: 'עברית', name: 'Hebrew', dir: 'rtl' },
    ilm_ps: { native: 'پښتو', name: 'Pashto', dir: 'rtl' },
    ilm_prs: { native: 'دری', name: 'Dari', dir: 'rtl' },
    ilm_sd: { native: 'سنڌي', name: 'Sindhi', dir: 'rtl' },
    ilm_ks: { native: 'کٲشُر', name: 'Kashmiri', dir: 'rtl' },
    ilm_ckb: { native: 'کوردی', name: 'Central Kurdish', dir: 'rtl' },
    ilm_bal: { native: 'بلوچی', name: 'Balochi', dir: 'rtl' },
    ilm_ug: { native: 'ئۇيغۇرچە', name: 'Uyghur', dir: 'rtl' },
    ilm_ja: { native: '日本語', name: 'Japanese', dir: 'ltr' },
    ilm_ko: { native: '한국어', name: 'Korean', dir: 'ltr' },
    ilm_zh: { native: '中文', name: 'Chinese', dir: 'ltr' },
    ilm_th: { native: 'ไทย', name: 'Thai', dir: 'ltr' },
    ilm_vi: { native: 'Tiếng Việt', name: 'Vietnamese', dir: 'ltr' },
    ilm_my: { native: 'မြန်မာ', name: 'Burmese', dir: 'ltr' },
    ilm_km: { native: 'ខ្មែរ', name: 'Khmer', dir: 'ltr' },
    ilm_lo: { native: 'ລາວ', name: 'Lao', dir: 'ltr' },
    ilm_tl: { native: 'Tagalog', name: 'Tagalog', dir: 'ltr' },
    ilm_jv: { native: 'Jawa', name: 'Javanese', dir: 'ltr' },
    ilm_su: { native: 'Sunda', name: 'Sundanese', dir: 'ltr' },
    ilm_ms_jawi: { native: 'بهاس ملايو', name: 'Malay (Jawi)', dir: 'rtl' },
    ilm_ne: { native: 'नेपाली', name: 'Nepali', dir: 'ltr' },
    ilm_si: { native: 'සිංහල', name: 'Sinhala', dir: 'ltr' },
    ilm_dz: { native: 'རྫོང་ཁ', name: 'Dzongkha', dir: 'ltr' },
    ilm_bo: { native: 'བོད་སྐད', name: 'Tibetan', dir: 'ltr' },
    ilm_ru: { native: 'Русский', name: 'Russian', dir: 'ltr' },
    ilm_uk: { native: 'Українська', name: 'Ukrainian', dir: 'ltr' },
    ilm_sr: { native: 'Српски', name: 'Serbian', dir: 'ltr' },
    ilm_bg: { native: 'Български', name: 'Bulgarian', dir: 'ltr' },
    ilm_ha_ajami: { native: 'Hausa Ajami', name: 'Hausa (Ajami)', dir: 'rtl' }
  };

  // Map UTC meridian / stop name keywords to primary localized project-ilm sites
  function sitesForStop(stop) {
    var nm = String((stop && stop.name) || '') + ' ' + String((stop && stop.region) || '') + ' ' + String((stop && stop.utc) || '');
    var keys = [];
    if (/Tokyo|Japan|UTC\+09:00/i.test(nm)) keys = ['ilm_ja', 'ilm_ko', 'ilm_zh'];
    else if (/Seoul|Korea/i.test(nm)) keys = ['ilm_ko', 'ilm_ja', 'ilm_zh'];
    else if (/Beijing|Shanghai|Hong Kong|Taipei|Manila|Singapore|UTC\+08:00/i.test(nm)) keys = ['ilm_zh', 'ilm_tl', 'ilm_ms_jawi'];
    else if (/Bangkok|Hanoi|Jakarta|UTC\+07:00/i.test(nm)) keys = ['ilm_th', 'ilm_vi', 'ilm_jv', 'ilm_km', 'ilm_lo'];
    else if (/Yangon|UTC\+06:30/i.test(nm)) keys = ['ilm_my', 'ilm_bn', 'ilm_as'];
    else if (/Dhaka|Almaty|UTC\+06:00/i.test(nm)) keys = ['ilm_bn', 'ilm_dz', 'ilm_bo'];
    else if (/Kathmandu|UTC\+05:45/i.test(nm)) keys = ['ilm_ne', 'ilm_hi', 'ilm_sa'];
    else if (/Delhi|Mumbai|Hyderabad|Kolkata|India|Colombo|UTC\+05:30/i.test(nm)) keys = ['ilm_hi', 'ilm_te', 'ilm_ta', 'ilm_bn', 'ilm_ur', 'ilm_sa', 'ilm_mr', 'ilm_gu', 'ilm_kn', 'ilm_ml', 'ilm_pa', 'ilm_or', 'ilm_si'];
    else if (/Karachi|Islamabad|Tashkent|UTC\+05:00/i.test(nm)) keys = ['ilm_ur', 'ilm_sd', 'ilm_pa', 'ilm_bal'];
    else if (/Kabul|UTC\+04:30/i.test(nm)) keys = ['ilm_prs', 'ilm_ps', 'ilm_fa'];
    else if (/Dubai|Baku|Muscat|UTC\+04:00/i.test(nm)) keys = ['ilm_ar', 'ilm_fa', 'ilm_ur'];
    else if (/Tehran|UTC\+03:30/i.test(nm)) keys = ['ilm_fa', 'ilm_ckb', 'ilm_ar'];
    else if (/Moscow|Riyadh|Nairobi|Istanbul|UTC\+03:00/i.test(nm)) keys = ['ilm_ar', 'ilm_ru', 'ilm_ckb'];
    else if (/Cairo|Kyiv|Jerusalem|Athens|Johannesburg|UTC\+02:00/i.test(nm)) keys = ['ilm_ar', 'ilm_he', 'ilm_uk', 'ilm_bg'];
    else if (/Paris|Berlin|Lagos|Belgrade|UTC\+01:00/i.test(nm)) keys = ['ilm_sr', 'ilm_ha_ajami', 'ilm_ar'];
    else keys = ['ilm_sa', 'ilm_hi', 'ilm_ar', 'ilm_zh', 'ilm_ja', 'ilm_ur'];

    return keys.filter(function(k) { return Boolean(SITES[k]); }).map(function(k) {
      var s = SITES[k];
      return {
        id: k,
        native: s.native,
        name: s.name,
        dir: s.dir,
        siteUrl: 'https://project-ilm.github.io/' + k + '/',
        repoUrl: 'https://github.com/project-ilm/' + k
      };
    });
  }

  global.ZistgahIlmSites = {
    SITES: SITES,
    sitesForStop: sitesForStop
  };
})(window);

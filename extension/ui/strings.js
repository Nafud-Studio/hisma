/**
 * Every word people see, in Arabic and English. Text looks like  { en: '…', ar: '…' }.
 * tests/files.test.mjs fails if one language is missing.
 *
 * The Arabic is professional and speaks to the reader as "you" in the singular. Digits are 0123.
 */

import { line, name } from './name.js'

/* Keeps a piece of code or a number in its own direction inside a sentence. */
const ltr = (text) => `\u2066${text}\u2069`

export const ui = {
  name,
  line,
  otherLanguage: { en: 'العربية', ar: 'English' },

  checking: { en: 'Checking the page', ar: 'جارٍ فحص الصفحة' },
  again: { en: 'Check again', ar: 'إعادة الفحص' },
  report: { en: 'Open report', ar: 'عرض التقرير' },

  problems: { en: 'Problems', ar: 'المشكلات' },
  checks: { en: 'Worth checking', ar: 'يستحق المراجعة' },
  problemsHint: { en: 'Measured on the page, and wrong for an Arabic reader.', ar: 'ثبتت بالقياس على الصفحة، وتؤثر في القارئ العربي.' },
  checksHint: { en: 'May be intended. Look at each one before you decide.', ar: 'قد تكون مقصودة. راجع كل نقطة قبل الحكم عليها.' },
  clean: { en: 'Nothing to report', ar: 'فحوص بلا ملاحظات' },

  why: { en: 'Why it matters', ar: 'الأثر' },
  fix: { en: 'How to fix it', ar: 'طريقة الإصلاح' },
  code: { en: 'For the developer', ar: 'للمطوّر' },
  where: { en: 'Where it is', ar: 'المواضع' },
  wholePage: { en: 'Applies to the whole page.', ar: 'تشمل الصفحة كاملة.' },
  showAll: { en: 'Show all {n}', ar: 'عرض المواضع كلها ({n})' },
  onlyFirst: { en: 'The first {n} are listed.', ar: 'القائمة تعرض أول {n} موضعًا.' },
  cookiesAll: {
    en: 'This is in the cookie message, which may come from another service. Check its language and direction settings.',
    ar: 'يظهر هذا في رسالة ملفات تعريف الارتباط، وقد تكون مقدّمة من خدمة أخرى. راجع إعدادات اللغة والاتجاه فيها.',
  },
  cookiesSome: {
    en: 'Some of these are in the cookie message, which may come from another service. Check its language and direction settings.',
    ar: 'بعض هذه المواضع في رسالة ملفات تعريف الارتباط، وقد تكون مقدّمة من خدمة أخرى. راجع إعدادات اللغة والاتجاه فيها.',
  },
  inCookies: { en: 'In the cookie message', ar: 'في رسالة ملفات تعريف الارتباط' },
  notVisible: { en: 'This part isn’t visible now. It may be in a closed menu or another slide.', ar: 'هذا الموضع غير ظاهر الآن. قد يكون في قائمة مغلقة أو شريحة أخرى.' },
  written: { en: 'Written', ar: 'المكتوب' },
  appears: { en: 'Appears as', ar: 'يظهر هكذا' },

  noProblems: { en: 'No problems found', ar: 'لم نجد أي مشكلة' },
  noProblemsBody: { en: 'The checks found nothing wrong with the Arabic on this page.', ar: 'لم تُظهر الفحوص أي خلل في عرض العربية في هذه الصفحة.' },
  noArabic: { en: 'No Arabic on this page', ar: 'لا يوجد نص عربي في هذه الصفحة' },
  noArabicBody: { en: 'Open a page with Arabic text, then check again.', ar: 'افتح صفحة تحتوي على نص عربي، ثم أعد الفحص.' },
  hasArabicVersion: { en: 'This website has an Arabic version. Open it, then check again.', ar: 'لهذا الموقع نسخة عربية. افتحها، ثم أعد الفحص.' },

  blocked: { en: 'This page can’t be checked', ar: 'لا يمكن فحص هذه الصفحة' },
  blockedBody: { en: 'Chrome doesn’t allow extensions on its own pages, its store, or some files. Open a website and click the icon.', ar: 'لا يسمح Chrome للإضافات بالعمل في صفحاته الخاصة أو متجره أو بعض الملفات. افتح موقعًا، ثم انقر أيقونة الإضافة.' },
  access: { en: 'Click the icon to check this page', ar: 'انقر أيقونة الإضافة لفحص هذه الصفحة' },
  accessBody: { en: 'You moved to another website. The checker sees a page only after you click its icon in the toolbar.', ar: 'انتقلت إلى موقع آخر. لا تطّلع الإضافة على أي صفحة إلا بعد نقر أيقونتها في شريط الأدوات.' },
  changed: { en: 'The page has changed', ar: 'تغيّرت الصفحة' },
  changedBody: { en: 'Check again to see results for what is open now.', ar: 'أعد الفحص لعرض نتائج الصفحة المفتوحة الآن.' },
  failed: { en: 'The check didn’t finish', ar: 'لم يكتمل الفحص' },
  failedBody: { en: 'Reload the page, then check again.', ar: 'أعد تحميل الصفحة، ثم أعد الفحص.' },

  coverage: { en: 'What this covers', ar: 'حدود الفحص' },
  coveragePage: { en: 'This page only, as it appeared during the check, at that window size.', ar: 'الصفحة المفتوحة وحدها، كما ظهرت وقت الفحص وبعرض النافذة حينها.' },
  coverageHidden: { en: 'Hidden text, such as closed menus, wasn’t checked.', ar: 'لم تُفحص النصوص المخفية، مثل القوائم المغلقة.' },
  coverageFrames: { en: 'Content embedded from other pages, such as maps and videos, wasn’t checked.', ar: 'لم يُفحص المحتوى المضمّن من صفحات أخرى، مثل الخرائط ومقاطع الفيديو.' },
  coverageFonts: { en: 'Fonts couldn’t be checked on this page.', ar: 'تعذّر فحص الخطوط في هذه الصفحة.' },
  coverageCapped: { en: 'The page is very long, so only its first part was checked.', ar: 'الصفحة طويلة جدًا، ففُحص الجزء الأول منها فقط.' },
  privacy: { en: 'Nothing about this page leaves your browser.', ar: 'لا تغادر أي معلومات عن هذه الصفحة متصفحك.' },

  reportTitle: { en: 'Arabic display report', ar: 'تقرير عرض العربية' },
  reportPage: { en: 'Page', ar: 'الصفحة' },
  reportAddress: { en: 'Address', ar: 'العنوان' },
  reportDate: { en: 'Date', ar: 'التاريخ' },
  reportResult: { en: 'Result', ar: 'النتيجة' },
  reportEmpty: { en: 'This report is no longer available', ar: 'لم يعد هذا التقرير متاحًا' },
  reportEmptyBody: { en: 'Check the page again, then open a new report.', ar: 'أعد فحص الصفحة، ثم افتح تقريرًا جديدًا.' },
  reportFooter: { en: `Checked automatically by ${name.en}, the Arabic website checker.`, ar: `أُجري هذا الفحص آليًا بأداة «${name.ar}» لفحص المواقع العربية.` },
  more: { en: 'and {n} more', ar: 'ومواضع أخرى عددها {n}' },
  print: { en: 'Print', ar: 'طباعة' },
  copy: { en: 'Copy text', ar: 'نسخ النص' },
  copied: { en: 'Copied', ar: 'نُسخ النص' },
  copyFailed: { en: 'Couldn’t copy. Select the text and copy it instead.', ar: 'تعذّر النسخ. حدّد النص وانسخه يدويًا.' },
}

/* ── Counted words ──────────────────────────────────────────────────────────── */

const counted = {
  problems: {
    en: { one: '1 problem', other: '{n} problems' },
    ar: { zero: 'لا مشكلات', one: 'مشكلة واحدة', two: 'مشكلتان', few: '{n} مشكلات', many: '{n} مشكلة', other: '{n} مشكلة' },
  },
  checks: {
    en: { one: '1 worth checking', other: '{n} worth checking' },
    ar: { zero: 'لا نقاط للمراجعة', one: 'نقطة واحدة للمراجعة', two: 'نقطتان للمراجعة', few: '{n} نقاط للمراجعة', many: '{n} نقطة للمراجعة', other: '{n} نقطة للمراجعة' },
  },
  places: {
    en: { zero: 'Whole page', one: '1 place', other: '{n} places' },
    ar: { zero: 'الصفحة كاملة', one: 'موضع واحد', two: 'موضعان', few: '{n} مواضع', many: '{n} موضعًا', other: '{n} موضع' },
  },
}
const rules = { en: new Intl.PluralRules('en'), ar: new Intl.PluralRules('ar') }

export function countOf(what, n, lang) {
  const forms = counted[what][lang]
  const form = n === 0 && forms.zero ? 'zero' : rules[lang].select(n)
  return (forms[form] ?? forms.other).replace('{n}', n)
}

/* ── The checks, as groups people recognise ─────────────────────────────────── */

export const groups = [
  { ids: ['dir-page', 'dir-section'], name: { en: 'Page direction', ar: 'اتجاه الصفحة' } },
  { ids: ['lang-page', 'lang-section', 'lang-english', 'language-mismatch'], name: { en: 'Declared language', ar: 'تعريف اللغة' } },
  { ids: ['letter-spacing'], name: { en: 'Joined letters', ar: 'اتصال الحروف' } },
  { ids: ['font-fallback'], name: { en: 'Arabic fonts', ar: 'الخطوط العربية' } },
  { ids: ['align-left', 'spacing-side'], name: { en: 'Alignment and spacing', ar: 'المحاذاة والمسافات' } },
  { ids: ['arrow-side'], name: { en: 'Arrows', ar: 'الأسهم' } },
  { ids: ['order-number', 'order-address', 'order-text'], name: { en: 'Order of numbers and punctuation', ar: 'ترتيب الأرقام وعلامات الترقيم' } },
  { ids: ['text-cut'], name: { en: 'Cut-off text', ar: 'النصوص المقصوصة' } },
  { ids: ['text-small', 'small-share', 'lines-touch'], name: { en: 'Text size and line height', ar: 'حجم النص وارتفاع السطر' } },
  { ids: ['untranslated', 'alternate-same'], name: { en: 'Arabic and English versions', ar: 'النسختان العربية والإنجليزية' } },
]

/* ── What each result says ──────────────────────────────────────────────────────
 *  `id:level` is used when the two levels need different words, `id` otherwise. */

const words = {
  'dir-page': {
    title: { en: 'The Arabic page runs left to right', ar: 'الصفحة العربية معروضة من اليسار إلى اليمين' },
    why: {
      en: 'The text is Arabic, but the page is laid out for English. Paragraphs start on the wrong side, and punctuation lands out of place.',
      ar: 'محتوى الصفحة عربي، لكن تخطيطها مُعدّ للإنجليزية. لذلك تبدأ الفقرات من الجهة الخطأ، وتظهر علامات الترقيم في غير مكانها.',
    },
    fix: { en: 'Set the whole page to run right to left.', ar: 'يُضبط اتجاه الصفحة كاملة من اليمين إلى اليسار.' },
    code: '<html lang="ar" dir="rtl">',
  },
  'lang-page': {
    title: { en: 'The page isn’t marked as Arabic', ar: 'الصفحة غير معرّفة بالعربية' },
    why: {
      en: 'Screen readers and translation tools rely on this setting. Without it, they can read the Arabic with the wrong voice or skip it.',
      ar: 'تعتمد برامج قراءة الشاشة وأدوات الترجمة على هذا التعريف. ومن دونه قد تنطق النص العربي بلغة أخرى أو تتجاوزه.',
    },
    fix: { en: 'Mark the page as Arabic.', ar: 'تُعرّف لغة الصفحة بالعربية.' },
    code: '<html lang="ar" dir="rtl">',
  },
  'lang-section': {
    title: { en: 'An Arabic section isn’t marked as Arabic', ar: 'قسم عربي غير معرّف بالعربية' },
    why: {
      en: 'A screen reader may read this section with the voice of another language.',
      ar: 'قد تنطق برامج قراءة الشاشة هذا القسم بلغة أخرى.',
    },
    fix: { en: 'Mark the section as Arabic.', ar: 'تُعرّف لغة القسم بالعربية.' },
    code: '<section lang="ar" dir="rtl">',
  },
  'language-mismatch': {
    title: { en: 'The page is marked as Arabic, but its text isn’t', ar: 'الصفحة معرّفة بالعربية ونصها بلغة أخرى' },
    why: {
      en: 'Screen readers will read this text with an Arabic voice. Visitors who asked for Arabic won’t find it here.',
      ar: 'ستنطق برامج قراءة الشاشة هذا النص بالعربية، ولن يجد الزائر المحتوى العربي الذي اختاره.',
    },
    fix: { en: 'Translate the page, or mark it with its real language.', ar: 'يُترجم محتوى الصفحة، أو تُعرّف بلغتها الفعلية.' },
    code: '<html lang="en" dir="ltr">',
  },
  'letter-spacing': {
    title: { en: 'Spacing that can pull Arabic letters apart', ar: 'تباعد قد يفصل حروف الكلمة العربية' },
    why: {
      en: 'Arabic letters join. In Safari, including on iPhone, this spacing can break a word into pieces, depending on the font. Chrome hides it, so open the page on an iPhone to see.',
      ar: 'حروف الكلمة العربية متصلة، وهذا التباعد قد يقطّعها في متصفح Safari، ومنه أجهزة iPhone، بحسب الخط المستخدم. أما Chrome فيخفي ذلك، فافتح الصفحة على iPhone للتأكد.',
    },
    fix: { en: 'Remove the letter-spacing from Arabic text. English text can keep it.', ar: 'يُلغى تباعد الحروف في النصوص العربية، ويمكن إبقاؤه في الإنجليزية.' },
    code: ':lang(ar) { letter-spacing: 0; }',
  },
  'order-number:problem': {
    title: { en: 'A phone number appears in the wrong order', ar: 'رقم هاتف يظهر بترتيب خاطئ' },
    why: {
      en: 'Inside Arabic text, the parts of the number or its plus sign change places. Customers may copy or dial it wrongly.',
      ar: 'داخل النص العربي تتبدّل مواضع أجزاء الرقم أو علامة الجمع، فقد ينقله العميل أو يطلبه خطأً.',
    },
    fix: { en: 'Keep the number in its own left-to-right element.', ar: 'يوضع الرقم في عنصر مستقل اتجاهه من اليسار إلى اليمين.' },
    code: '<bdi dir="ltr">+966 50 123 4567</bdi>',
  },
  'order-number:check': {
    title: { en: 'A phone number may be read in the wrong order', ar: 'رقم هاتف قد يُقرأ بترتيب خاطئ' },
    why: {
      en: 'The parts of this number run from right to left, and not every reader will start from the same side.',
      ar: 'أجزاء هذا الرقم مرتبة من اليمين إلى اليسار، وقد لا يبدأ كل القراء من الجهة نفسها.',
    },
    fix: { en: 'Write the number without spaces, or keep it in its own left-to-right element.', ar: 'يُكتب الرقم دون مسافات، أو يوضع في عنصر مستقل اتجاهه من اليسار إلى اليمين.' },
    code: '<bdi dir="ltr">٠٥٠ ١٢٣ ٤٥٦٧</bdi>',
  },
  'order-address:problem': {
    title: { en: 'A street number appears at the wrong end', ar: 'رقم الشارع يظهر في الطرف الخطأ' },
    why: {
      en: 'On an Arabic page, the number at the start of an English address moves to the other end. Visitors may copy the address wrongly.',
      ar: 'في الصفحة العربية ينتقل الرقم من بداية العنوان الإنجليزي إلى طرفه الآخر، فقد ينقل الزائر العنوان خطأً.',
    },
    fix: { en: 'Keep the whole address in its own left-to-right element.', ar: 'يوضع العنوان كاملًا في عنصر مستقل اتجاهه من اليسار إلى اليمين.' },
    code: '<bdi dir="ltr">48 Example Street</bdi>',
  },
  'order-address:check': {
    title: { en: 'A street number on the wrong side of its street', ar: 'رقم شارع على الجهة الأخرى من اسمه' },
    why: {
      en: 'Inside Arabic text, the number sits to the right of the English street name. Someone copying the address may miss it.',
      ar: 'داخل النص العربي يظهر الرقم على يمين اسم الشارع الإنجليزي، فقد لا ينتبه له من ينقل العنوان.',
    },
    fix: { en: 'Keep the number and the street name together in one left-to-right element.', ar: 'يوضع الرقم واسم الشارع معًا في عنصر واحد اتجاهه من اليسار إلى اليمين.' },
    code: '<bdi dir="ltr">210–216 Example Street</bdi>',
  },
  'arrow-side': {
    title: { en: 'An arrow points the wrong way', ar: 'سهم في الاتجاه المعاكس' },
    why: {
      en: 'Arabic moves forward to the left. This arrow points right, back towards its own text, so it looks like “go back”.',
      ar: 'التقدّم في العربية يكون نحو اليسار، وهذا السهم يشير إلى اليمين، فيبدو كأنه يعني الرجوع.',
    },
    fix: { en: 'Use a left arrow on the Arabic page, or flip this one.', ar: 'يُستخدم سهم يشير إلى اليسار في الصفحة العربية، أو يُعكس هذا السهم.' },
    code: '[dir="rtl"] .arrow { display: inline-block; scale: -1 1; }',
  },
  'order-text:problem': {
    title: { en: 'Punctuation on the wrong side', ar: 'علامة ترقيم في الجهة الخطأ' },
    why: {
      en: 'The sentence runs against the direction of its language, so its closing mark appears at the beginning.',
      ar: 'اتجاه الجملة لا يوافق لغتها، فتظهر علامة نهايتها في أولها.',
    },
    fix: { en: 'Let each sentence follow the direction of its language.', ar: 'يُضبط اتجاه كل جملة بحسب لغتها.' },
    code: '<p dir="auto">…</p>',
  },
  'order-text:check': {
    title: { en: 'A mark may be out of place', ar: 'علامة قد تكون في غير مكانها' },
    why: {
      en: `Beside English words in Arabic text, a mark can move to the other side, as when ${ltr('C++')} appears as ${ltr('++C')}.`,
      ar: `بجوار الكلمات الإنجليزية في النص العربي قد تنتقل العلامة إلى الجهة الأخرى، مثل ظهور ${ltr('C++')} بهذا الشكل: ${ltr('++C')}.`,
    },
    fix: { en: 'Keep the English words and their marks in their own element.', ar: 'توضع الكلمات الإنجليزية وعلاماتها في عنصر مستقل.' },
    code: '<bdi dir="ltr">C++</bdi>',
  },
  'text-cut:problem': {
    title: { en: 'Arabic letters are cut off', ar: 'حروف عربية مقصوصة' },
    why: {
      en: 'The box is shorter than the letters, so their tips or dots disappear.',
      ar: 'الإطار أقصر من الحروف، فتختفي أطرافها أو نقاطها.',
    },
    fix: { en: 'Give Arabic text a taller line, or let the box grow with it.', ar: 'يُزاد ارتفاع السطر للنص العربي، أو يُترك الإطار يتمدد معه.' },
    code: 'line-height: 1.6; height: auto;',
  },
  'text-cut:check': {
    title: { en: 'Text runs past its box', ar: 'نص يتجاوز إطاره' },
    why: {
      en: 'Part of the text is hidden, with nothing to show that there is more.',
      ar: 'جزء من النص مخفي، ولا شيء يدل على وجود بقية له.',
    },
    fix: { en: 'Let the box grow with the text, or end it with an ellipsis.', ar: 'يُترك الإطار يتمدد مع النص، أو يُختم بعلامة الحذف (…).' },
    code: 'height: auto;',
  },
  'dir-section': {
    title: { en: 'An Arabic paragraph runs left to right', ar: 'فقرة عربية اتجاهها من اليسار إلى اليمين' },
    why: {
      en: 'Its lines start on the left and its punctuation lands out of place, which makes it harder to read.',
      ar: 'تبدأ أسطرها من اليسار، وتظهر علامات الترقيم في غير مكانها، فتصعب قراءتها.',
    },
    fix: { en: 'Set the Arabic section to run right to left.', ar: 'يُضبط اتجاه القسم العربي من اليمين إلى اليسار.' },
    code: '<section lang="ar" dir="rtl">',
  },
  'font-fallback:problem': {
    title: { en: 'The chosen font has no Arabic letters', ar: 'الخط المختار لا يتضمن حروفًا عربية' },
    why: {
      en: 'The browser shows the Arabic in a substitute font from the visitor’s device, so the website looks different from one device to another.',
      ar: 'يعرض المتصفح النص العربي بخط بديل من جهاز الزائر، فيختلف مظهر الموقع من جهاز إلى آخر.',
    },
    fix: { en: 'Add an Arabic font that suits the English one.', ar: 'يُضاف خط عربي يناسب الخط الإنجليزي.' },
    code: 'font-family: "{font}", "Noto Sans Arabic", sans-serif;',
  },
  'font-fallback:check': {
    title: { en: 'Arabic shown in a substitute font', ar: 'نص عربي معروض بخط بديل' },
    why: {
      en: 'The font set here has no Arabic letters or didn’t load, so the visitor’s device chooses another one.',
      ar: 'الخط المحدد هنا لا يتضمن حروفًا عربية أو لم يُحمّل، فيختار جهاز الزائر خطًا آخر.',
    },
    fix: { en: 'Add an Arabic font after it, and make sure it loads.', ar: 'يُضاف بعده خط عربي، مع التأكد من تحميله.' },
    code: 'font-family: "{font}", "Noto Sans Arabic", sans-serif;',
  },
  'align-left:problem': {
    title: { en: 'An Arabic paragraph is aligned to the left', ar: 'فقرة عربية محاذاة إلى اليسار' },
    why: {
      en: 'Arabic readers return to the right for each new line. Here that side is uneven, so lines are harder to follow.',
      ar: 'يعود القارئ إلى اليمين عند كل سطر جديد. وهذه الجهة غير منتظمة هنا، فيصعب تتبّع الأسطر.',
    },
    fix: { en: 'Align the text to the start of the line, so it follows the language.', ar: 'تُضبط المحاذاة على بداية السطر لتتبع لغة النص.' },
    code: 'text-align: start;',
  },
  'align-left:check': {
    title: { en: 'An Arabic line sits on the left', ar: 'سطر عربي في جهة اليسار' },
    why: {
      en: 'The text is Arabic, but it is aligned to the left of its place. Make sure the design means it.',
      ar: 'النص عربي، لكنه محاذى إلى يسار موضعه. تأكد من أن ذلك مقصود في التصميم.',
    },
    fix: { en: 'If it isn’t intended, align the text to the start of the line.', ar: 'إن لم يكن مقصودًا، تُضبط المحاذاة على بداية السطر.' },
    code: 'text-align: start;',
  },
  'text-small:problem': {
    title: { en: 'Arabic text too small to read comfortably', ar: 'نص عربي أصغر من أن يُقرأ بسهولة' },
    why: {
      en: 'Arabic letters depend on dots and fine details, and these fade at small sizes, above all on a phone.',
      ar: 'تعتمد الحروف العربية على النقاط والتفاصيل الدقيقة، وهي تضيع في الأحجام الصغيرة، خصوصًا على الجوال.',
    },
    fix: { en: 'Use at least 14 for short text and 16 for paragraphs.', ar: 'يُرفع الحجم إلى 14 على الأقل للنصوص القصيرة، و16 للفقرات.' },
    code: 'font-size: 16px;',
  },
  'text-small:check': {
    title: { en: 'Arabic text in a small size', ar: 'نص عربي بحجم صغير' },
    why: {
      en: 'The dots and fine details of Arabic letters are hard to see at this size, above all on a phone.',
      ar: 'تصعب رؤية نقاط الحروف العربية وتفاصيلها بهذا الحجم، خصوصًا على الجوال.',
    },
    fix: { en: 'Use at least 14 for short text and 16 for paragraphs.', ar: 'يُرفع الحجم إلى 14 على الأقل للنصوص القصيرة، و16 للفقرات.' },
    code: 'font-size: 14px;',
  },
  'small-share': {
    title: { en: 'Much of the page’s Arabic is small', ar: 'جزء كبير من النص العربي صغير' },
    why: {
      en: 'Labels, prices and short lines are small on most websites. Here they add up, which makes the page tiring to read, above all on a phone.',
      ar: 'تكون التسميات والأسعار والأسطر القصيرة صغيرة في معظم المواقع، لكنها كثيرة هنا، فتصبح قراءة الصفحة متعبة، خصوصًا على الجوال.',
    },
    fix: { en: 'Raise the small sizes to at least 12. Start with prices and product names.', ar: 'تُرفع الأحجام الصغيرة إلى 12 على الأقل، بدءًا بالأسعار وأسماء المنتجات.' },
    code: 'font-size: 12px;',
  },
  'lines-touch': {
    title: { en: 'Arabic lines are very close together', ar: 'أسطر عربية متقاربة جدًا' },
    why: {
      en: 'The letters and dots of one line may touch the line below it.',
      ar: 'قد تلامس حروف السطر ونقاطه السطر الذي يليه.',
    },
    fix: { en: 'Give Arabic text more line height.', ar: 'يُزاد ارتفاع السطر للنصوص العربية.' },
    code: ':lang(ar) { line-height: 1.6; }',
  },
  'spacing-side': {
    title: { en: 'A space on the wrong side', ar: 'مسافة في الجهة الخطأ' },
    why: {
      en: 'The space was made for a left-to-right page and didn’t move with the Arabic. An icon may touch its label, or a list lose its edge.',
      ar: 'أُعدّت المسافة لصفحة من اليسار إلى اليمين ولم تنعكس مع العربية، فقد تلتصق الأيقونة بالنص، أو تخرج علامات القائمة عن مكانها.',
    },
    fix: { en: 'Tie the space to the start and end of the line, not to left and right.', ar: 'تُربط المسافة ببداية السطر ونهايته، لا باليمين واليسار.' },
    code: 'margin-inline-end: 8px; padding-inline-start: 24px;',
  },
  'lang-english': {
    title: { en: 'English text isn’t marked as English', ar: 'نص إنجليزي غير معرّف بالإنجليزية' },
    why: {
      en: 'It looks right. But a screen reader may read it with an Arabic voice, which makes it hard to understand.',
      ar: 'يظهر النص بشكل سليم، لكن برامج قراءة الشاشة قد تنطقه بالعربية، فيصعب فهمه.',
    },
    fix: { en: 'Mark it as English. Names and addresses don’t need this.', ar: 'يُعرّف النص بالإنجليزية. ولا يلزم ذلك لأسماء الأشخاص والأماكن وعناوين الشوارع.' },
    code: '<p lang="en" dir="ltr">',
  },
  untranslated: {
    title: { en: 'English sentences on the Arabic page', ar: 'جمل إنجليزية في الصفحة العربية' },
    why: {
      en: 'This text may still need translating. If it is meant to be English, it should be marked as English.',
      ar: 'قد يكون هذا النص لم يُترجم بعد. وإن كان مقصودًا، فينبغي تعريفه بالإنجليزية.',
    },
    fix: { en: 'Translate it, or mark it as English.', ar: 'يُترجم النص، أو يُعرّف بالإنجليزية.' },
    code: '<p lang="en" dir="ltr">',
  },
  'alternate-same': {
    title: { en: 'Arabic and English share one address', ar: 'النسختان العربية والإنجليزية بعنوان واحد' },
    why: {
      en: 'The website declares a version for each language, but both have the same address. Search engines may not find the Arabic one.',
      ar: 'يعلن الموقع عن نسخة لكل لغة، لكن العنوان واحد. وقد لا تصل محركات البحث إلى النسخة العربية.',
    },
    fix: { en: 'Give each language its own address.', ar: 'يُخصّص عنوان مستقل لكل لغة.' },
    code: '<link rel="alternate" hreflang="ar" href="https://example.com/ar">',
  },
}
export const findingKeys = Object.keys(words)

/** The words for one result, in one language. */
export function wordsFor(finding, lang) {
  const entry = words[`${finding.id}:${finding.level}`] ?? words[finding.id]
  const font = finding.places[0]?.font ?? ''
  return {
    title: entry.title[lang],
    why: entry.why[lang],
    fix: entry.fix[lang],
    code: entry.code.replace('{font}', font),
  }
}

/** A short measured fact about one place, or an empty string. */
export function factFor(place, lang) {
  const isArabic = lang === 'ar'
  if (place.cookies && !place.size && !place.spacing && !place.font) return ui.inCookies[lang]
  if (place.size) return isArabic ? `الحجم ${ltr(`${place.size}px`)}` : `Size ${place.size}px`
  if (place.spacing) return isArabic ? `التباعد ${ltr(`${place.spacing}px`)}` : `Spacing ${place.spacing}px`
  if (place.reason === 'not-loaded') return isArabic ? `لم يُحمّل الخط ${ltr(place.font)}` : `${place.font} didn’t load`
  if (place.font) return isArabic ? `الخط ${ltr(place.font)}` : `Font: ${place.font}`
  return ''
}

/** One measured fact about the whole page, or an empty string. */
export function pageFact(finding, lang) {
  if (finding.data.share) {
    return lang === 'ar' ? `نحو ${finding.data.share}% من النص العربي في هذه الصفحة أصغر من 12.` : `About ${finding.data.share}% of the Arabic on this page is under 12 pixels.`
  }
  if (finding.id !== 'lang-page' && finding.id !== 'language-mismatch') return ''
  const declared = finding.data.lang
  if (!declared) return lang === 'ar' ? 'لا تحدد الصفحة لغتها.' : 'The page doesn’t say which language it is in.'
  return lang === 'ar' ? `التعريف الحالي: ${ltr(declared)}` : `It is marked as: ${declared}`
}

/** Who can fix it, when a result is inside a message about cookies. Or an empty string. */
export function cookieNote(finding, lang) {
  const inside = finding.places.filter((place) => place.cookies).length
  if (!inside) return ''
  return ui[inside === finding.places.length ? 'cookiesAll' : 'cookiesSome'][lang]
}

export const pick = (text, lang, values = {}) =>
  Object.entries(values).reduce((result, [name, value]) => result.replace(`{${name}}`, value), text[lang])

# حسمى · Hisma

<div dir="rtl" lang="ar">

من تطوير [نفود ستوديو](https://nafudstudio.com) · Made by [Nafud Studio](https://nafudstudio.com)

**[العربية](#حسمى-فاحص-المواقع-العربية) · [English](#hisma-arabic-website-checker)**

## حسمى: فاحص المواقع العربية

إضافة مجانية لمتصفح Chrome تفحص طريقة عرض العربية في صفحات الويب. افتح أي صفحة وانقر أيقونة الإضافة، فتظهر النتائج بجانب الصفحة: موضع كل مشكلة، وأثرها في القارئ العربي، وطريقة إصلاحها. والواجهة متاحة بالعربية والإنجليزية.

![لوحة حسمى بجانب صفحة تجريبية، وفيها رقم هاتف يظهر بترتيب خاطئ ومحاط بإطار في الصفحة](screenshots/panel-ar.png)

### ما الذي تفحصه

- الصفحات والفقرات العربية المعروضة من اليسار إلى اليمين
- أرقام الهواتف والشوارع وعلامات الترقيم التي تظهر بترتيب خاطئ
- أسهم الروابط والأزرار التي تشير إلى الاتجاه المعاكس
- التباعد الذي يفصل حروف الكلمة العربية
- الخطوط التي لا تتضمن حروفًا عربية
- الحروف المقصوصة من أعلاها أو أسفلها، والنصوص التي تصعب قراءتها لصغرها
- الصفحات غير المعرّفة بالعربية

تُصنَّف كل نتيجة على أنها مشكلة، أو نقطة تستحق المراجعة إن كان التصميم قد يقصدها. ويمكنك فتح تقرير كامل لطباعته أو نسخ نصه.

### التثبيت

إلى أن تتوفر «حسمى» في سوق Chrome الإلكتروني، يمكنك تثبيتها من ملفات المشروع:

1. نزّل المشروع من زر **Code** ثم **Download ZIP**، وفُكّ ضغط الملف.
2. افتح الصفحة `chrome://extensions` وفعّل وضع المطوّر (**Developer mode**) أعلى الصفحة.
3. انقر زر تحميل الإضافة غير المضغوطة (**Load unpacked**)، واختر مجلد `extension`.
4. انقر أيقونة الإضافات في شريط الأدوات وثبّت «حسمى»، ثم افتح أي صفحة وانقر أيقونتها.

تحتاج إلى Chrome بالإصدار 123 أو أحدث.

### الخصوصية

- لا تقرأ «حسمى» أي صفحة إلا بعد نقر أيقونتها أو زر «إعادة الفحص»، وفي علامة التبويب المفتوحة وحدها.
- تقرأ نص الصفحة وتنسيقها وعنوانها ورابطها، ويجري الفحص كاملًا داخل متصفحك.
- لا ترسل أي بيانات إلى أي جهة، ولا تستخدم أدوات تحليل ولا حسابات. وتمنع قواعد الإضافة نفسها صفحاتها من الاتصال بالإنترنت.
- لا تعدّل محتوى الصفحة. وعند اختيار نتيجة، تضع إطارًا مؤقتًا حول موضعها يزول عند إغلاق اللوحة.
- لا تحفظ على جهازك إلا اللغة التي تختارها. ويبقى التقرير في علامة تبويبه حتى تغلقها، ويتضمن رابط الصفحة وعنوانها، فإن طبعته أو نسخته فأنت من يقرر أين يذهب.

### الإبلاغ عن مشكلة

إذا ظهرت نتيجة غير صحيحة، أو فاتت الإضافة مشكلة واضحة، [أضف بلاغًا](../../issues) واذكر فيه:

- رابط الصفحة إن كانت عامة، أو صورة للجزء المقصود
- النتيجة التي ظهرت، وما كنت تتوقعه
- إصدار Chrome ونظام التشغيل

يُرجى عدم إرفاق بيانات شخصية، أو صفحات لا تُفتح إلا بعد تسجيل الدخول.

### عن الاسم

حسمى صحراء في منطقة تبوك، شمال غرب المملكة العربية السعودية، تحمل صخورها نقوشًا أثرية كثيرة ([المصدر](https://www.aleqt.com/2022/01/15/article_2246376.html)).

### الترخيص

جميع الحقوق محفوظة © 2026 نفود ستوديو. يمكنك الاطلاع على الشيفرة المصدرية، وتثبيت الإضافة في متصفحك لاستخدامك الشخصي، ولا يجوز نسخها أو تعديلها أو إعادة نشرها إلا بإذن كتابي. للاستفسار أو طلب الإذن: hello@nafudstudio.com. التفاصيل في ملف [LICENSE](LICENSE).

أما الخطوط المضمّنة فمرخّصة برخصة SIL Open Font License 1.1، ونصوص تراخيصها في مجلد `extension/fonts`.

</div>

---

## Hisma: Arabic website checker

A free Chrome extension that checks how a web page shows Arabic. Open any page and click the icon. The results appear beside the page: where each problem is, why it matters to an Arabic reader, and how to fix it. The interface is in Arabic and English.

![The Hisma panel beside a test page, with a phone number in the wrong order outlined on the page](screenshots/panel-en.png)

### What it checks

- Arabic pages and paragraphs laid out from left to right
- Phone numbers, street numbers and punctuation that appear in the wrong order
- Arrows on links and buttons that point the wrong way
- Spacing that pulls Arabic letters apart
- Fonts that have no Arabic letters
- Letters cut off at the top or bottom, and text too small to read
- Pages that aren't marked as Arabic

Each result is marked as a problem, or as worth checking when the design may intend it. A full report can be printed or copied as text.

### Install

Until Hisma is in the Chrome Web Store, you can install it from this project:

1. Download the project: **Code**, then **Download ZIP**. Unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**, at the top right.
3. Click **Load unpacked** and choose the `extension` folder.
4. Click the puzzle icon in the toolbar and pin **Hisma**. Open a page and click its icon.

It needs Chrome 123 or later.

### Privacy

- Hisma reads a page only when you click its icon or **Check again**, and only the page in that tab.
- It reads the page's text, styles, title and address. The whole check runs in your browser.
- It sends nothing anywhere, and uses no analytics or accounts. The extension's own rules block its pages from connecting to the internet.
- It doesn't change the page. When you choose a result, it draws a temporary outline around it, which goes when you close the panel.
- The only thing it keeps on your device is the language you choose. A report stays in its tab until you close it, and includes the page's address and title. If you print or copy it, you decide where it goes.

### Report a problem

If a result is wrong, or Hisma misses a clear problem, [open an issue](../../issues) with:

- the page's address if it's public, or a picture of the part you mean
- the result you saw, and what you expected
- your Chrome version and operating system

Please don't include personal details, or pages that need a sign-in.

### About the name

Hisma is a desert in the Tabuk region, in the north-west of Saudi Arabia. Its rocks carry many ancient inscriptions ([source, in Arabic](https://www.aleqt.com/2022/01/15/article_2246376.html)).

### Licence

Copyright © 2026 Nafud Studio. All rights reserved. You may read the code and install the extension in your own browser for your own use, but not copy, change or share it without written permission. To ask: hello@nafudstudio.com. See [LICENSE](LICENSE).

The fonts included are under the SIL Open Font License 1.1. Their licences are in `extension/fonts`.

### For developers

There is no build step and nothing to install. The checks are in `extension/core/checker.js`, and the numbers you can adjust are at the top of that file.

```bash
node --test tests/
```

Then run `node tools/serve.mjs` and open http://localhost:4188/tests/ and http://localhost:4188/tests/interface.html. All tests use invented pages. To see the real panel beside any test page, open http://localhost:4188/tests/try.html.

The pictures above come from `swift tools/make-screenshots.swift`, on a Mac, with the server running.

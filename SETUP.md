# خطوات لازم تعملها إنت (مرة وحدة)

هاي الخطوات على حسابك وجهازك، وClaude ما بيقدر يعملها عنك. علّم على كل وحدة لما تخلصها.

## 1. حماية فرع main على GitHub
حتى ما يوصل كود معطوب لتلفون الوالد.
1. افتح https://github.com/zaidtrad9211-art/zaidbox- واضغط **Settings** (فوق على اليمين).
2. من القائمة اليسار اختار **Branches**، بعدين **Add branch ruleset** (أو **Add rule**).
3. بخانة اسم الفرع اكتب `main`.
4. فعّل:
   - **Require a pull request before merging**.
   - **Require status checks to pass**، واضغط **Add checks** واختار `check`.
   - **Do not allow bypassing** (حتى عليك إنت كمدير).
5. اضغط **Create** أو **Save**.
6. إذا طلب منك ترقية مدفوعة لأن المستودع خاص، احكي لـClaude ومنلاقي بديل.

## 2. الموصلات على claude.ai
افتح https://claude.ai/customize/connectors
1. **Binance:** إذا ما بتستخدمه مع Claude، اضغط عليه واختار **Disconnect**. إذا بتستخدمه، روح على موقع Binance ← **API Management** ← المفتاح المربوط ← **Edit restrictions**. خلي **Enable Reading** بس، وشيل التداول والسحب والتحويل، وبعدين **Save**.
2. **Gmail:** خلي `send_message` و`reply` و`forward` على **Ask**.
3. **Slack:** خلي `send_message` و`schedule_message` على **Ask**.
4. **Hostinger:** خلي كل أداة فيها `destructive` على **Ask**.

## 3. تنظيف الإضافات
بأي جلسة Claude Code اكتب `/plugin` واضغط Enter، وعطّل:
`superpowers`، `adspirer-ads-agent`، `searchfit-seo`، `small-business`، `figma`، `canva`، `cloudflare`، `desktop-commander`، `design`، `product-management`، `customer-support`.

خلّي شغّال: `sales`، `engineering`، `data`، `marketing`، ومهاراتك الخاصة (odoo، potash، الزيارات).

## 4. فحص مهاراتك الخاصة (على جهازك)
بـClaude Code على اللابتوب:
1. اكتب `/doctor prompt-audit` واقرأ اقتراحاته، ووافق على اللي منطقي.
2. اكتب `/permissions` واحذف أي قاعدة Allow عامة مثل `Bash(git push *)`.

## تم
- [x] التفضيلات الجديدة بـclaude.ai (18 ديسمبر 2026)
- [x] `superpowers` مطفي على اللابتوب ومش منزّل، وفولدره الفاضي `superpowers-inline` انحذف (18 ديسمبر 2026). باقي الإضافات من نوع `inline` على اللابتوب مطفية.
- [x] `prompt-audit` اشتغل على هاد المشروع، وتصلّح ترتيب مهارة `verify` (PR رقم 4، 18 ديسمبر 2026).

## قرارات
- **Binance وGmail وSlack وHostinger** ضلّوا مشبوكين زي ما هم، بدون **Ask** (قرارك، 18 ديسمبر 2026). حمايتهم هي قاعدة "اسألني قبل" اللي بتفضيلاتك، بس ما في قفل تقني تحتها. إذا غيّرت رأيك، الخطوات بالقسم 2.

## ضايل (مش مستعجل)
- [ ] تتأكد إن `superpowers` مطفي بجلسات السحابة كمان: بأول جلسة جديدة، إذا ما بلّش الرد بـ"Using [skill]…" فهو مطفي.
- [ ] حماية فرع `main` (القسم 1).
- [ ] `/permissions` على اللابتوب (القسم 4، الخطوة 2).

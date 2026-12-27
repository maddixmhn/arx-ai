<div dir="rtl">

# ARX AI

[English](README.md)

یک پنجره برای ایجنت‌های کدنویسی، مدل‌های محلی و صفحه‌های ARX.

ARX AI ایجنت‌های نصب‌شده روی رایانهٔ شما (Claude Code، Codex، OpenCode و هر ایجنت ACP) را اجرا می‌کند و گفتگوها، تغییرها، ترمینال و تأییدها را کنار هم نگه می‌دارد. در مرورگر یا به‌صورت برنامهٔ دسکتاپ کار می‌کند. صفحه‌های ARX هم داخل آن‌اند: ایجنت می‌تواند آناتومی، کرهٔ زمین، نقشهٔ فنی و صفحه‌های علمی را باز کند.

## دریافت و اجرا

نسخه‌های آماده در [Releases](https://github.com/maddixmhn/arx-ai/releases) هستند. برای اجرا از کد، Node 26.14 و pnpm 12 برای برنامه و Node 22 برای پوشهٔ `arx/` لازم است.

</div>

```sh
cd arx && npm ci && npm run build && cd ..
pnpm install
pnpm exec vp run build:desktop
node scripts/arx/start.mjs
```

<div dir="rtl">

اسکریپت آخر ARX را روی پورت 38773 اجرا می‌کند و نشانی ARX AI را نشان می‌دهد. داده‌ها در `~/.arx-ai` می‌مانند.

## حریم خصوصی

ARX AI آمار استفاده نمی‌فرستد. پیام‌های شما به ایجنت‌ها و مدل‌هایی می‌رود که خودتان وصل می‌کنید. فهرست مدل‌ها و افزونه‌ها از GitHub گرفته می‌شود.

## مجوز

MIT. ARX AI یک انشعاب غیررسمی از T3 Code است و به شرکت T3 Tools وابسته نیست. [LICENSE](LICENSE) · [مجوز بخش‌های دیگران](third-party-licenses)

</div>

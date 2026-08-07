import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const www = path.join(__dirname, "..", "www");
const APP_URL = "https://www.tawlah.rest/app";

await mkdir(www, { recursive: true });

const html = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="viewport-fit=cover, width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
    <title>طاولة</title>
    <style>
      html,body{margin:0;height:100%;background:#0B0B0C;color:#fff;font-family:system-ui,sans-serif;display:grid;place-items:center}
      .box{max-width:20rem;padding:1.5rem;text-align:center}
      h1{font-size:1.1rem;margin:0 0 .75rem}
      p{opacity:.75;font-size:.9rem;line-height:1.5;margin:0 0 1rem}
      a{border-radius:999px;background:#E11D2E;color:#fff;padding:.7rem 1.2rem;font-weight:700;text-decoration:none;display:inline-block}
    </style>
  </head>
  <body>
    <div class="box">
      <h1>طاولة</h1>
      <p id="msg">جاري فتح تطبيق المطعم…</p>
      <a href="${APP_URL}">فتح التطبيق</a>
    </div>
    <script>
      (function () {
        try {
          if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SplashScreen) {
            /* keep splash until remote shell hides it */
          }
        } catch (e) {}
        setTimeout(function () {
          if (location.hostname.indexOf("tawlah.rest") === -1) {
            var msg = document.getElementById("msg");
            if (msg) msg.textContent = "تعذر الاتصال بالخادم. تأكد من الإنترنت ثم أعد المحاولة.";
            try {
              if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SplashScreen) {
                window.Capacitor.Plugins.SplashScreen.hide();
              }
            } catch (e) {}
          }
        }, 8000);
        location.replace("${APP_URL}");
      })();
    </script>
  </body>
</html>
`;

await writeFile(path.join(www, "index.html"), html, "utf8");
console.log(`Prepared mobile/www bootstrap → ${APP_URL}`);

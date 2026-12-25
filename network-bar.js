/* شريط شبكة المعرفة — مكوّن واحد يُضاف إلى المواقع الأربعة بنفس الترتيب ونفس الأيقونات.
   الاستخدام في أي صفحة:
     <script src="/preview/network-bar.js" defer></script>
     <sami-net-bar></sami-net-bar>
   خصائص اختيارية: current="jannat|shuyukh|quran|miraj" · theme="auto|light|dark" */
(function () {
  "use strict";
  if (window.__samiNetBar) return;
  window.__samiNetBar = 1;

  var SITES = [
    {
      id: "jannat", name: "جَنَّة القرءان", short: "جَنَّة", desc: "الموسوعة الإسلامية",
      url: "https://samisaleh875-ai.github.io/",
      icon: '<path d="M12 6.6C10.2 5.3 7.8 4.7 5 4.7H3.4v13.1H5c2.8 0 5.2.6 7 1.9 1.8-1.3 4.2-1.9 7-1.9h1.6V4.7H19c-2.8 0-5.2.6-7 1.9Z"/><path d="M12 6.6v13.1"/>'
    },
    {
      id: "shuyukh", name: "موسوعة الشيوخ", short: "الشيوخ", desc: "خطب ودروس وسلاسل",
      url: "https://samisaleh875-ai.github.io/shuyukh/",
      icon: '<rect x="9" y="2.8" width="6" height="10.2" rx="3"/><path d="M5.8 11.2a6.2 6.2 0 0 0 12.4 0M12 17.4V21M8.8 21h6.4"/>'
    },
    {
      id: "quran", name: "القرآن والقبلة", short: "القرآن", desc: "المصحف والمواقيت",
      url: "https://samisaleh875-ai.github.io/app/",
      icon: '<circle cx="12" cy="12" r="8.6"/><path d="M15.3 8.7l-1.9 4.6-4.7 1.9 1.9-4.6z"/>'
    },
    {
      id: "miraj", name: "مِعراج", short: "مِعراج", desc: "مكتبة المعرفة",
      url: "https://samisaleh875-ai.github.io/miraj/",
      icon: '<path d="M3.6 20.6V9.1L12 3.4l8.4 5.7v11.5"/><path d="M7.6 20.6v-6.1a4.4 4.4 0 0 1 8.8 0v6.1"/><path d="M2.4 20.6h19.2"/>'
    }
  ];

  var HOSTS = {
    "samisaleh875-ai.github.io": "jannat",
    "jannat-alquran.github.io": "jannat",
    "samisaleh875-ai.github.io/shuyukh": "shuyukh",
    "samisaleh875-ai.github.io/app": "quran",
    "quran-qibla.pages.dev": "quran",
    "samisaleh875-ai.github.io/miraj": "miraj"
  };

  var CSS = [
    ":host{display:block;direction:rtl;font-family:inherit;line-height:1.35;-webkit-text-size-adjust:100%}",
    "*{box-sizing:border-box}",
    ".bar{container-type:inline-size;padding:0;border-radius:16px;border:1px solid var(--snb-line);background:var(--snb-bg);color:var(--snb-ink);font-family:inherit}",
    ".bar[data-t=light]{--snb-bg:#fffdf9;--snb-line:#e7dcc2;--snb-ink:#16202c;--snb-mut:#5b6a7c;--snb-acc:#9a7326;--snb-chip:#f7f1e3;--snb-hi:rgba(201,162,78,.15);--snb-ring:#b8902f}",
    ".bar[data-t=dark]{--snb-bg:#111f33;--snb-line:rgba(228,199,120,.32);--snb-ink:#eef3fa;--snb-mut:#a9b8cc;--snb-acc:#e4c778;--snb-chip:rgba(228,199,120,.13);--snb-hi:rgba(228,199,120,.1);--snb-ring:#e4c778}",
    ".in{display:flex;align-items:stretch;gap:14px;padding:10px 12px}",
    ".lead{display:flex;align-items:center;gap:10px;padding-inline-end:15px;border-inline-end:1px solid var(--snb-line);flex:0 0 auto}",
    ".lead .mark{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--snb-chip);color:var(--snb-acc);border:1px solid var(--snb-line);flex:0 0 auto}",
    ".lead .mark svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}",
    ".lead b{display:block;font-size:1.02rem;font-weight:800}",
    ".lead small{display:block;font-size:.79rem;font-weight:600;color:var(--snb-mut);margin-top:2px}",
    ".items{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;flex:1 1 auto;min-width:0}",
    ".it{display:flex;align-items:center;gap:10px;min-height:58px;padding:8px 10px;border-radius:13px;text-decoration:none;color:inherit;border:1px solid transparent}",
    ".it:hover{background:var(--snb-hi)}",
    ".it:focus-visible{outline:3px solid var(--snb-ring);outline-offset:2px}",
    ".ico{width:38px;height:38px;flex:0 0 auto;border-radius:11px;display:grid;place-items:center;background:var(--snb-chip);color:var(--snb-acc);border:1px solid var(--snb-line)}",
    ".ico svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}",
    ".tx{min-width:0}",
    ".tx b{display:block;font-size:1.02rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".tx small{display:block;font-size:.78rem;font-weight:600;color:var(--snb-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}",
    ".it[aria-current=page]{background:var(--snb-hi);border-color:var(--snb-ring)}",
    ".it[aria-current=page] .ico{background:var(--snb-ring);color:var(--snb-bg);border-color:var(--snb-ring)}",
    ".tx .short{display:none}",
    ".sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}",
    "@container (max-width:1000px){.in{flex-direction:row;align-items:center;gap:6px;padding:6px 8px}.lead{display:none}.items{gap:4px}.it{flex-direction:row;align-items:center;justify-content:center;gap:4px;padding:5px 3px;min-height:40px;border:1px solid var(--snb-line);background:var(--snb-chip)}.ico{width:20px;height:20px;border-radius:6px}.ico svg{width:13px;height:13px}.tx{width:auto}.tx b{font-size:.82rem;white-space:nowrap;text-align:center;letter-spacing:-.1px}.tx small{display:none}}","@container (max-width:560px){.tx .full{display:none}.tx .short{display:block}}","@media (max-width:1000px){.in{flex-direction:row;align-items:center;gap:6px;padding:6px 8px}.lead{display:none}.items{gap:4px}.it{flex-direction:row;align-items:center;justify-content:center;gap:4px;padding:5px 3px;min-height:40px;border:1px solid var(--snb-line);background:var(--snb-chip)}.ico{width:20px;height:20px;border-radius:6px}.ico svg{width:13px;height:13px}.tx{width:auto}.tx b{font-size:.82rem;white-space:nowrap;text-align:center;letter-spacing:-.1px}.tx small{display:none}}","@media (max-width:560px){.tx .full{display:none}.tx .short{display:block}}","@media (prefers-reduced-motion:reduce){*{transition:none!important}}"
  ].join("");

  var MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 3.6 8.1v7.8L12 20.8l8.4-4.9V8.1Z"/><path d="M12 8.2l4 2.3v4.6l-4 2.3-4-2.3v-4.6Z"/></svg>';

  function detectTheme(el) {
    var t = (el.getAttribute("theme") || "auto").toLowerCase();
    if (t === "light" || t === "dark") return t;
    var h = document.documentElement;
    if (h.hasAttribute("data-jn-dark")) return "dark";
    var dt = (h.getAttribute("data-theme") || h.getAttribute("data-jn-theme") || "").toLowerCase();
    if (dt === "dark") return "dark";
    if (dt === "light") return "light";
    if (document.body && document.body.classList.contains("dark")) return "dark";
    try {
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
    } catch (e) {}
    return "light";
  }

  function detectCurrent(el) {
    var c = (el.getAttribute("current") || "").toLowerCase();
    if (c) return c;
    var host = (location.hostname || "").toLowerCase();
    var id = HOSTS[host] || "";
    if (id === "jannat" && /^\/app(\/|$)/.test(location.pathname)) return "quran";
    return id;
  }

  function build(el) {
    var root = el.shadowRoot || el.attachShadow({ mode: "open" });
    var style = document.createElement("style");
    style.textContent = CSS;
    root.appendChild(style);

    var bar = document.createElement("div");
    bar.className = "bar";
    var cur = detectCurrent(el);
    var items = SITES.map(function (s) {
      var here = s.id === cur;
      return '<li><a class="it" href="' + s.url + '"' + (here ? ' aria-current="page"' : '') + '>' +
        '<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + s.icon + '</svg></span>' +
        '<span class="tx"><b class="full">' + s.name + '</b><b class="short">' + (s.short || s.name) + '</b><small>' + s.desc + '</small></span>' +
        (here ? '<span class="sr">الصفحة الحالية</span>' : '') +
        '</a></li>';
    }).join("");

    bar.innerHTML =
      '<div class="in">' +
        '<div class="lead"><span class="mark" aria-hidden="true">' + MARK + '</span>' +
          '<span><b>شبكة المعرفة</b><small>أربعة أبواب من مشروع واحد</small></span>' +
        '</div>' +
        '<ul class="items">' + items + '</ul>' +
      '</div>';
    root.appendChild(bar);
    el.__bar = bar;
    sync(el);
  }

  function sync(el) {
    if (!el.__bar) return;
    el.__bar.setAttribute("data-t", detectTheme(el));
  }

  var Base = window.HTMLElement || function () {};
  var SamiNetBar = class extends Base {
    static get observedAttributes() { return ["theme", "current"]; }
    attributeChangedCallback(name, oldV, newV) {
      if (!this.__built || oldV === newV) return;
      if (name === "current") { this.__rebuild(); }
      else { sync(this); }
    }
    __rebuild() {
      var root = this.shadowRoot;
      if (!root) return;
      var old = root.querySelector(".bar");
      if (old) old.remove();
      this.__built = 0;
      build(this);
    }
    connectedCallback() {
      if (!this.__built) { this.__built = 1; build(this); }
      else { sync(this); }
      if (!this.__obs) {
        var self = this;
        this.__obs = new MutationObserver(function () { sync(self); });
        this.__obs.observe(document.documentElement, {
          attributes: true, attributeFilter: ["data-theme", "data-jn-theme", "data-jn-dark", "class"]
        });
      }
      if (!this.__mq && window.matchMedia) {
        try {
          var s = this;
          this.__mq = window.matchMedia("(prefers-color-scheme: dark)");
          if (this.__mq.addEventListener) this.__mq.addEventListener("change", function () { sync(s); });
        } catch (e) {}
      }
    }
    disconnectedCallback() {
      if (this.__obs) { this.__obs.disconnect(); this.__obs = null; }
    }
  };

  if (window.customElements && !customElements.get("sami-net-bar")) {
    customElements.define("sami-net-bar", SamiNetBar);
  }
})();

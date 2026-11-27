/* ==========================================================================
   P.M.A · Private Mobile Apps — Reactive App Controller v3.5
   - Animated Neural Network Nav & Hero Synapse Mesh
   - Header: P.M.A · Private Mobile Apps (NO author in header; kept on footer)
   - Live Interactive Real-User App Demo (Before Download)
   - Synchronized 4-Language Real-Screen Video Voice across EVERY translated page
   ========================================================================== */

(function () {
  const CMS_KEY = "oudani_cms_override_v1";
  const SUBS_KEY = "oudani_subscribers_v1";
  const LANG_KEY = "oudani_site_lang";
  const PIN_KEY = "oudani_admin_pin";
  const GH_CFG_KEY = "oudani_gh_cfg_v1";

  const VIEW_FILES = {
    home: "./index.html",
    demo: "./demo.html",
    features: "./features.html",
    screenshots: "./screenshots.html",
    updates: "./updates.html",
    about: "./about.html",
    admin: "./admin.html"
  };

  let state = {
    view: window.__INITIAL_VIEW__ || "home",
    lang: localStorage.getItem(LANG_KEY) || "en",
    videoLang: localStorage.getItem(LANG_KEY) || "en",
    moduleFilter: "all",
    lightboxIdx: -1,
    adminUnlocked: false,
    animateNext: true,
    cms: {
      latestVersion: "1.7",
      apkSize: "25.38 MB",
      apkDownloadUrl: "https://github.com/OUDANIRABI/oudanirabi.github.io/releases/download/v1.7/Al-Dhikra-v1.7-signed.apk",
      sha256Fingerprint: "5F:26:18:39:05:A3:10:0F:B9:59:16:9B:0E:0B:10:0E:69:CB:3D:CA:C9:5E:60:2A:41:60:13:A6:8E:48:9C:26",
      announcement: {},
      releases: []
    }
  };

  if (!window.PM_DATA[state.lang]) state.lang = "en";
  if (!window.PM_DATA[state.videoLang]) state.videoLang = state.lang;

  function t() {
    return window.PM_DATA[state.lang] || window.PM_DATA.en;
  }

  async function loadCmsData() {
    try {
      const r = await fetch("./data/site-data.json?t=" + Date.now());
      if (r.ok) {
        const base = await r.json();
        state.cms = Object.assign({}, state.cms, base);
      }
    } catch (_) {}
    const local = localStorage.getItem(CMS_KEY);
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Number(parsed.versionCode || 0) >= Number(state.cms.versionCode || 0)) {
          state.cms = Object.assign({}, state.cms, parsed);
        } else {
          localStorage.removeItem(CMS_KEY);
        }
      } catch (_) {}
    }
    state.animateNext = false;
    renderApp();
  }

  function setLanguage(lang) {
    if (!window.PM_DATA[lang]) lang = "en";
    if (window.PMA_DEMO) window.PMA_DEMO.stopAudio();
    state.lang = lang;
    state.videoLang = lang; // Auto-sync Video voice to page language!
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    renderApp();
  }

  function navigate(view, pushUrl = true) {
    if (!VIEW_FILES[view]) view = "home";
    if (window.PMA_DEMO) window.PMA_DEMO.stopAudio();
    state.view = view;
    if (pushUrl && window.history && window.history.pushState) {
      try { window.history.pushState({ view }, "", VIEW_FILES[view]); } catch (_) {}
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    renderApp();
  }

  window.addEventListener("popstate", e => {
    if (e.state && e.state.view) {
      state.view = e.state.view;
      renderApp();
    }
  });

  function renderTopShell(dict) {
    const ribbonText = (state.cms.announcement && state.cms.announcement[state.lang]) || dict.ribbon;
    return `
      <div class="status-strip">
        <div class="status-strip-inner">
          <span><span class="pulse-dot" style="display:inline-block;vertical-align:middle;margin-inline-end:7px;"></span>${ribbonText}</span>
          <button type="button" data-nav="updates">${dict.ctaGet}</button>
        </div>
      </div>

      <header class="app-topbar">
        <canvas id="nn-nav-canvas" aria-hidden="true"></canvas>
        <div class="wrap topbar-inner">
          <button type="button" class="pma-brand" data-nav="home" aria-label="P.M.A Private Mobile Apps Home">
            <div class="pma-mark-wrap">
              <img src="./assets/brand/pma-logo.png" alt="P.M.A">
            </div>
            <div class="pma-wordstack">
              <span class="pma-letters">
                P<span class="dot">.</span>M<span class="dot">.</span>A
                <span class="pma-ver">Al-Dhikra v${state.cms.latestVersion}</span>
              </span>
              <span class="pma-sub">Private Mobile Apps</span>
            </div>
          </button>

          <nav class="nn-seg-nav" aria-label="Neural Network Navigation">
            ${["home", "demo", "features", "screenshots", "updates", "about", "admin"].map(v => `
              <button type="button" class="seg-tab ${state.view === v ? "active" : ""}" data-nav="${v}">
                <span class="node-dot"></span>
                <span>${dict.nav[v]}</span>
              </button>
            `).join("")}
          </nav>

          <div class="topbar-actions">
            <div class="lang-pills" role="group" aria-label="Language Switcher">
              ${[
                { k: "en", l: "EN" },
                { k: "ar", l: "عربي" },
                { k: "es", l: "ES" },
                { k: "fr", l: "FR" }
              ].map(x => `
                <button type="button" class="lang-pill ${state.lang === x.k ? "active" : ""}" data-lang="${x.k}">${x.l}</button>
              `).join("")}
            </div>
            <button type="button" class="btn btn-blue btn-sm" data-nav="updates">${dict.ctaGet}</button>
          </div>
        </div>
      </header>
    `;
  }

  function renderVideoSection(dict) {
    const vLang = state.videoLang;
    const vSrc = `./assets/video/aldhikra-showcase-${vLang}.mp4`;
    const poster = `./assets/video/poster-${vLang}.jpg`;
    return `
      <section class="sec soft" id="cinema-section">
        <div class="wrap">
          <div class="sec-head center">
            <div class="chip">${dict.videoSec.chip}</div>
            <h2>${dict.videoSec.title}</h2>
            <p>${dict.videoSec.sub}</p>
          </div>

          <div class="media-app-card">
            <div class="video-toolbar">
              <span style="font-size:12.5px; font-weight:700; color:var(--navy);">${dict.videoSec.voiceLabel}</span>
              <div class="voice-track-pills">
                ${["en", "ar", "es", "fr"].map(vl => `
                  <button type="button" class="vtrack-btn ${vLang === vl ? "active" : ""}" data-vlang="${vl}">
                    ${window.PM_ICONS.play}
                    <span>${dict.videoSec.voices[vl]}</span>
                  </button>
                `).join("")}
              </div>
            </div>

            <div class="video-frame">
              <video id="pm-video" controls playsinline webkit-playsinline preload="metadata" poster="${poster}" key="${vSrc}">
                <source src="${vSrc}" type="video/mp4">
              </video>
            </div>

            <div class="chapter-bar">
              ${dict.videoSec.chapters.map(ch => `
                <button type="button" class="chap-btn" data-seek="${ch.t}">
                  <span class="chap-time">${ch.code}</span>
                  <span class="chap-lbl">${ch.lbl}</span>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="engine-grid">
            <div class="code-card">
              <div class="code-head">
                <div class="code-dots">
                  <i style="background:#EF4444;"></i>
                  <i style="background:#F59E0B;"></i>
                  <i style="background:#10B981;"></i>
                </div>
                <span class="mono">AlDikraAiEngine.kt · MiniMaxNeuralTtsPlayer.kt</span>
                <span style="color:#34D399; font-weight:700;">v${state.cms.latestVersion} APK</span>
              </div>
              <pre class="code-pre"><code><span class="cm">// Fast Grounded 4-Language Voice Pipeline (Al-Dhikra v1.7)</span>
<span class="kw">suspend fun</span> <span class="fn">streamVoiceCall</span>(spokenQuery: String, uiLang: String) {
  <span class="kw">val</span> lang = QuranDomainGuard.resolveLanguage(spokenQuery, uiLang)
  <span class="kw">val</span> rag  = quranDb.instantOfflineRag(spokenQuery, limit = 6)

  <span class="kw">val</span> voice = <span class="kw">when</span> (lang) {
    <span class="st">"ar"</span> -&gt; <span class="st">"Arabic_FriendlyGuy"</span>
    <span class="st">"es"</span> -&gt; <span class="st">"Spanish_WiseScholar"</span>
    <span class="st">"fr"</span> -&gt; <span class="st">"French_MaleNarrator"</span>
    <span class="kw">else</span> -&gt; <span class="st">"English_Steadymentor"</span>
  }
  miniMaxM27Fast.streamClean(spokenQuery, rag, lang).collect { sentence -&gt;
    neuralTts.streamPlaySentence(sentence, model = <span class="st">"speech-2.6-turbo"</span>, voiceId = voice)
  }
}</code></pre>
            </div>

            <div class="ai-steps">
              ${dict.aiSteps.map((st, idx) => `
                <div class="ai-step">
                  <span class="ai-num">${idx + 1}</span>
                  <div>
                    <h4>${st.t}</h4>
                    <p>${st.d}</p>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderBentoModules(dict) {
    const filtered = state.moduleFilter === "all"
      ? dict.modules
      : dict.modules.filter(m => m.cat === state.moduleFilter);

    return `
      <div class="filter-bar">
        ${Object.entries(dict.bentoSec.filters).map(([k, lbl]) => `
          <button type="button" class="filter-btn ${state.moduleFilter === k ? "active" : ""}" data-filter="${k}">${lbl}</button>
        `).join("")}
      </div>
      <div class="bento-grid">
        ${filtered.map(m => `
          <div class="bento-card reveal-up">
            <div class="card-top">
              <div class="ico-badge">${window.PM_ICONS[m.icon]}</div>
              <span class="tag-mini">${m.ref}</span>
            </div>
            <h3>${m.title}</h3>
            <p>${m.desc}</p>
            <div class="card-tags">
              ${m.specs.map(s => `<span class="spec-pill">${s}</span>`).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderSubscribeBox(dict) {
    return `
      <div class="sub-card">
        <div class="sub-text">
          <h3>${dict.sub.title}</h3>
          <p>${dict.sub.desc}</p>
          <p class="sub-ok-msg" style="display:none; color:var(--emerald-dark); font-weight:700; margin-top:8px;"></p>
        </div>
        <form class="sub-form">
          <input type="email" class="input" required placeholder="${dict.sub.ph}">
          <button type="submit" class="btn btn-blue">${dict.sub.btn}</button>
        </form>
      </div>
    `;
  }

  function renderHomeView(dict) {
    return `
      <div class="view-enter">
        <section class="hero-sec">
          <canvas id="nn-hero-canvas" aria-hidden="true"></canvas>
          <div class="wrap">
            <div class="hero-top">
              <div class="chip">
                <span class="pulse-dot"></span>
                <span>${dict.hero.chip}</span>
              </div>
              <h1>${dict.hero.h1}</h1>
              <p class="hero-sub">${dict.hero.sub}</p>
              <div class="btns center">
                <a href="${state.cms.apkDownloadUrl}" class="btn btn-blue btn-lg">
                  ${window.PM_ICONS.download}
                  <span>${dict.hero.btnPrimary}</span>
                </a>
                <button type="button" class="btn btn-ghost btn-lg" id="btn-jump-video">
                  ${window.PM_ICONS.play}
                  <span>${dict.hero.btnVideo}</span>
                </button>
              </div>
              <div class="hero-trust-line">${dict.hero.trust}</div>
            </div>

            <!-- Live Interactive Real-User App Demo Simulator right on Home -->
            ${window.PMA_DEMO.renderSection(dict, state.lang)}

            <div class="kpi-strip">
              ${dict.kpis.map(k => `
                <div class="kpi-card">
                  <span class="kpi-val">${k.v}</span>
                  <span class="kpi-lbl">${k.l}</span>
                </div>
              `).join("")}
            </div>
          </div>
        </section>

        <section class="sec">
          <div class="wrap">
            <div class="sec-head center">
              <div class="chip">${dict.bentoSec.chip}</div>
              <h2>${dict.bentoSec.title}</h2>
              <p>${dict.bentoSec.sub}</p>
            </div>
            ${renderBentoModules(dict)}
          </div>
        </section>

        ${renderVideoSection(dict)}

        <section class="sec">
          <div class="wrap">
            <div class="dua-banner">
              <div class="dua-arabic">${dict.dua.verse}</div>
              <p class="dua-caption">${dict.dua.note}</p>
            </div>

            <div style="margin-top:42px;">
              <div class="sec-head center"><h2>${dict.stepsSec.title}</h2></div>
              <div class="steps-row">
                ${dict.stepsSec.items.map((s, i) => `
                  <div class="step-box">
                    <span class="step-n">0${i + 1}</span>
                    <h3>${s.t}</h3>
                    <p>${s.d}</p>
                  </div>
                `).join("")}
              </div>
            </div>

            <div style="margin-top:38px;">${renderSubscribeBox(dict)}</div>
          </div>
        </section>
      </div>
    `;
  }

  function renderDemoView(dict) {
    return `
      <div class="view-enter">
        <section class="sec">
          <div class="wrap">
            ${window.PMA_DEMO.renderSection(dict, state.lang)}
          </div>
        </section>
        ${renderVideoSection(dict)}
      </div>
    `;
  }

  function renderFeaturesView(dict) {
    return `
      <div class="view-enter">
        <section class="sec soft">
          <div class="wrap">
            <div class="sec-head center">
              <div class="chip">${dict.bentoSec.chip}</div>
              <h1>${dict.bentoSec.title}</h1>
              <p>${dict.bentoSec.sub}</p>
            </div>
            ${renderBentoModules(dict)}
          </div>
        </section>
        ${renderVideoSection(dict)}
      </div>
    `;
  }

  function renderScreenshotsView(dict) {
    return `
      <div class="view-enter">
        <section class="sec soft">
          <div class="wrap">
            <div class="sec-head center">
              <div class="chip">${dict.screensSec.chip}</div>
              <h1>${dict.screensSec.title}</h1>
              <p>${dict.screensSec.sub}</p>
            </div>
            <div class="shots-grid">
              ${dict.screensSec.items.map((s, idx) => `
                <div class="shot-card" data-lb="${idx}">
                  <div class="shot-phone"><img src="${s.img}" alt="${s.t}" loading="lazy"></div>
                  <h3>${s.t}</h3>
                  <p>${s.d}</p>
                </div>
              `).join("")}
            </div>
          </div>
        </section>
        ${renderVideoSection(dict)}
      </div>
    `;
  }

  function renderUpdatesView(dict) {
    const releases = Array.isArray(state.cms.releases) && state.cms.releases.length
      ? state.cms.releases
      : [{
          version: "1.7", date: "November 2026", badge: "LATEST STABLE",
          highlights: {
            en: [
              "MiniMax-M2.7-highspeed + streaming Speech-2.6-Turbo Fast Voice Call (AR, ES, FR, EN).",
              "Fixed cut/garbled AI replies with 4096-token budget & zero-leakage native prompts.",
              "4 Lossless HD Mushafs, Per-Salat Alerts, Interactive 8-Page Guide & 11 Adhkar MP3s."
            ]
          }
        }];

    return `
      <div class="view-enter">
        <section class="sec soft">
          <div class="wrap">
            <div class="bento-card" style="border:1.5px solid var(--line-blue); box-shadow:var(--shadow-blue); padding:clamp(20px,3.5vw,34px);">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:18px;">
                <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
                  <img src="./assets/app/al_dhikra_logo.png" alt="Al-Dhikra" style="width:62px; height:62px; border-radius:16px; box-shadow:0 6px 18px rgba(29,78,216,0.22);">
                  <div>
                    <div class="chip" style="margin-bottom:6px;"><span class="pulse-dot"></span><span>${dict.updatesView.chip}</span></div>
                    <h1 style="font-size:clamp(24px,3.4vw,32px);">Al-Dhikra (الذِّكْرَ) v${state.cms.latestVersion}</h1>
                    <p style="margin-top:4px; font-size:14px; color:var(--muted);">
                      <strong style="color:var(--navy);">${state.cms.apkSize}</strong> · ${dict.hero.trust}
                    </p>
                  </div>
                </div>
                <a href="${state.cms.apkDownloadUrl}" class="btn btn-blue btn-lg">
                  ${window.PM_ICONS.download}
                  <span>${dict.hero.btnPrimary}</span>
                </a>
              </div>

              <div style="margin-top:16px; padding-top:12px; border-top:1px solid var(--line); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; font-size:12px; color:var(--muted);">
                <span>✓ ${dict.updatesView.verifiedLine}</span>
                <button type="button" id="btn-copy-sha" class="btn btn-ghost btn-sm mono" style="font-size:11px;">${dict.updatesView.copySha}</button>
              </div>
              <div class="mono" style="margin-top:6px; font-size:11px; color:var(--subtle);">SHA-256: ${state.cms.sha256Fingerprint}</div>
            </div>

            <div style="margin-top:36px;">
              <div class="sec-head"><div class="chip">${dict.updatesView.logChip}</div><h2>${dict.updatesView.logTitle}</h2></div>
              <div style="display:grid; gap:14px;">
                ${releases.map(rel => {
                  const bullets = (rel.highlights && (rel.highlights[state.lang] || rel.highlights.en)) || [];
                  return `
                    <div class="bento-card">
                      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                        <div style="display:flex; align-items:center; gap:10px;">
                          <h3 style="margin:0;">Al-Dhikra v${rel.version}</h3>
                          <span class="tag-mini">${rel.badge || "RELEASE"}</span>
                        </div>
                        <span style="font-size:12px; color:var(--subtle); font-weight:600;">${rel.date || ""}</span>
                      </div>
                      <ul style="margin:0; padding-inline-start:18px; color:var(--muted); display:grid; gap:5px; font-size:14px;">
                        ${bullets.map(b => `<li>${b}</li>`).join("")}
                      </ul>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>

            <div style="margin-top:32px;">${renderSubscribeBox(dict)}</div>
          </div>
        </section>
        ${renderVideoSection(dict)}
      </div>
    `;
  }

  function renderAboutView(dict) {
    return `
      <div class="view-enter">
        <section class="sec">
          <div class="wrap">
            <div class="sec-head center">
              <div class="chip">${dict.aboutView.chip}</div>
              <h1>${dict.aboutView.title}</h1>
              <p>${dict.aboutView.sub}</p>
            </div>
            <div class="dua-banner">
              <div class="dua-arabic">${dict.dua.verse}</div>
              <p class="dua-caption">${dict.dua.note}</p>
            </div>
            <div class="bento-grid" style="margin-top:30px;">
              ${dict.aboutView.pillars.map(p => `
                <div class="bento-card">
                  <div class="ico-badge" style="margin-bottom:12px;">${window.PM_ICONS[p.icon]}</div>
                  <h3>${p.t}</h3>
                  <p>${p.d}</p>
                </div>
              `).join("")}
            </div>
          </div>
        </section>

        <section class="sec soft">
          <div class="wrap">
            <div class="sec-head"><div class="chip">${dict.aboutView.tableChip}</div><h2>${dict.aboutView.tableTitle}</h2></div>
            <div class="table-shell">
              <table class="data-table">
                <thead><tr>${dict.aboutView.cols.map(c => `<th>${c}</th>`).join("")}</tr></thead>
                <tbody>${dict.aboutView.rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody>
              </table>
            </div>

            <div class="sub-card" style="margin-top:30px;">
              <div class="sub-text">
                <div class="chip" style="margin-bottom:6px;">${dict.aboutView.contactChip}</div>
                <h3>${dict.aboutView.contactTitle}</h3>
                <p>${dict.aboutView.contactDesc}</p>
              </div>
              <a href="mailto:ra.oudani.es@gmail.com" class="btn btn-blue">${window.PM_ICONS.mail}<span>${dict.aboutView.contactBtn}</span></a>
            </div>
          </div>
        </section>
        ${renderVideoSection(dict)}
      </div>
    `;
  }

  function renderAdminView(dict) {
    if (!state.adminUnlocked) {
      return `
        <div class="view-enter">
          <section class="sec soft">
            <div class="wrap">
              <div class="bento-card" style="max-width:420px; margin:24px auto; text-align:center; align-items:center;">
                <div class="ico-badge" style="margin-bottom:12px;">${window.PM_ICONS.lock}</div>
                <h3>${dict.adminView.gateTitle}</h3>
                <p style="margin-bottom:16px;">${dict.adminView.gateDesc}</p>
                <input type="password" id="adm-pin" class="input" placeholder="${dict.adminView.pinPh}" style="text-align:center; margin-bottom:10px;">
                <button type="button" id="adm-unlock" class="btn btn-blue" style="width:100%;">${dict.adminView.unlockBtn}</button>
                <p id="adm-err" style="display:none; color:#DC2626; font-size:13px; font-weight:700; margin-top:10px;">${dict.adminView.pinErr}</p>
              </div>
            </div>
          </section>
        </div>
      `;
    }

    const ghCfg = JSON.parse(localStorage.getItem(GH_CFG_KEY) || "{}");
    const subs = JSON.parse(localStorage.getItem(SUBS_KEY) || "[]");

    return `
      <div class="view-enter">
        <section class="sec soft">
          <div class="wrap">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px; margin-bottom:20px;">
              <h2>${dict.adminView.dashTitle}</h2>
              <div class="btns">
                <button type="button" id="adm-save-local" class="btn btn-ghost btn-sm">${dict.adminView.btnPreview}</button>
                <button type="button" id="adm-dl-json" class="btn btn-ghost btn-sm">${dict.adminView.btnJson}</button>
                <button type="button" id="adm-push-gh" class="btn btn-blue btn-sm">${dict.adminView.btnPush}</button>
              </div>
            </div>
            <p id="adm-status" style="display:none; padding:12px 16px; border-radius:12px; font-weight:700; font-size:13.5px; margin-bottom:16px;"></p>

            <div class="bento-grid two">
              <div class="bento-card">
                <h3>Release Metadata</h3>
                <div style="display:grid; gap:10px; margin-top:10px;">
                  <input id="f-ver" class="input" value="${state.cms.latestVersion || "1.7"}" placeholder="Version">
                  <input id="f-size" class="input" value="${state.cms.apkSize || "25.38 MB"}" placeholder="APK Size">
                  <input id="f-url" class="input" value="${state.cms.apkDownloadUrl || ""}" placeholder="APK URL">
                  <input id="f-ann-en" class="input" value="${(state.cms.announcement && state.cms.announcement.en) || ""}" placeholder="Announcement EN">
                  <input id="f-ann-ar" class="input" dir="rtl" value="${(state.cms.announcement && state.cms.announcement.ar) || ""}" placeholder="شريط الإعلان AR">
                </div>
              </div>
              <div class="bento-card">
                <h3>Add Changelog Version</h3>
                <div style="display:grid; gap:10px; margin-top:10px;">
                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                    <input id="n-ver" class="input" placeholder="1.7">
                    <input id="n-date" class="input" placeholder="2026">
                  </div>
                  <textarea id="n-en" class="input" rows="3" placeholder="English highlights (1 per line)"></textarea>
                  <textarea id="n-ar" class="input" dir="rtl" rows="3" placeholder="نقاط التحديث بالعربية"></textarea>
                  <button type="button" id="adm-add-rel" class="btn btn-blue btn-sm">+ Prepend Release</button>
                </div>
              </div>
            </div>

            <div class="bento-card" style="margin-top:16px;">
              <h3>GitHub Pages REST API Sync</h3>
              <div class="bento-grid" style="margin-top:10px;">
                <input id="gh-repo" class="input" value="${ghCfg.repo || ""}" placeholder="user/user.github.io">
                <input id="gh-branch" class="input" value="${ghCfg.branch || "main"}" placeholder="main">
                <input id="gh-token" type="password" class="input" value="${ghCfg.token || ""}" placeholder="GitHub Token">
              </div>
            </div>

            <div class="bento-card" style="margin-top:16px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <h3>Subscribers (${subs.length} Local · Live → ra.oudani.es@gmail.com)</h3>
                <button type="button" id="adm-csv" class="btn btn-ghost btn-sm">Export CSV</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function renderFooterAndDock(dict) {
    const screens = dict.screensSec.items;
    const lbOpen = state.lightboxIdx >= 0 && screens[state.lightboxIdx];

    return `
      <footer class="app-footer">
        <div class="wrap foot-row">
          <div style="display:flex; align-items:center; gap:12px;">
            <img src="./assets/brand/pma-logo.png" alt="P.M.A" style="width:32px; height:32px; border-radius:9px;">
            <div>
              <div style="font-weight:700; color:#FFF;">${dict.footerCopy}</div>
              <div class="mono" style="font-size:11px; color:#93C5FD; margin-top:2px;">RSA-4096 SHA-256 Verified APK</div>
            </div>
          </div>
          <div class="foot-nav">
            ${["home", "demo", "features", "screenshots", "updates", "about", "admin"].map(v => `
              <button type="button" data-nav="${v}">${dict.nav[v]}</button>
            `).join("")}
            <a href="mailto:ra.oudani.es@gmail.com">ra.oudani.es@gmail.com</a>
          </div>
        </div>
      </footer>

      <nav class="mobile-bottom-dock" aria-label="Mobile Navigation">
        ${[
          { v: "home", ico: "home" },
          { v: "demo", ico: "touch" },
          { v: "features", ico: "grid" },
          { v: "screenshots", ico: "phone" },
          { v: "updates", ico: "download" },
          { v: "about", ico: "info" }
        ].map(d => `
          <button type="button" class="dock-item ${state.view === d.v ? "active" : ""}" data-nav="${d.v}">
            ${window.PM_ICONS[d.ico]}
            <span>${dict.nav[d.v]}</span>
          </button>
        `).join("")}
      </nav>

      <div class="lightbox ${lbOpen ? "open" : ""}" id="pm-lightbox">
        ${lbOpen ? `
          <div class="lb-inner" onclick="event.stopPropagation()">
            <img src="${lbOpen.img}" alt="${lbOpen.t}">
            <div class="lb-controls">
              <button type="button" class="lb-btn" id="lb-prev">${dict.lightbox.prev}</button>
              <span>${lbOpen.t}</span>
              <button type="button" class="lb-btn" id="lb-next">${dict.lightbox.next}</button>
              <button type="button" class="lb-btn" id="lb-close">${dict.lightbox.close}</button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderApp() {
    const root = document.getElementById("pm-app");
    if (!root) return;
    const dict = t();

    let bodyHtml = "";
    if (state.view === "demo") bodyHtml = renderDemoView(dict);
    else if (state.view === "features") bodyHtml = renderFeaturesView(dict);
    else if (state.view === "screenshots") bodyHtml = renderScreenshotsView(dict);
    else if (state.view === "updates") bodyHtml = renderUpdatesView(dict);
    else if (state.view === "about") bodyHtml = renderAboutView(dict);
    else if (state.view === "admin") bodyHtml = renderAdminView(dict);
    else bodyHtml = renderHomeView(dict);

    root.innerHTML = renderTopShell(dict) + `<main id="app-root">${bodyHtml}</main>` + renderFooterAndDock(dict);
    if (!state.animateNext) {
      root.querySelectorAll(".view-enter, .reveal-up").forEach(el => el.style.animation = "none");
      state.animateNext = true;
    }
    bindEvents(dict);
    if (window.PMA_NEURAL) window.PMA_NEURAL.mount();
  }

  function bindEvents(dict) {
    document.querySelectorAll("[data-nav]").forEach(btn => {
      btn.addEventListener("click", () => navigate(btn.dataset.nav));
    });
    document.querySelectorAll("[data-lang]").forEach(btn => {
      btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
    });
    document.querySelectorAll("[data-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.moduleFilter = btn.dataset.filter;
        renderApp();
      });
    });

    if (window.PMA_DEMO) {
      window.PMA_DEMO.bindEvents(dict, state.lang, setLanguage, renderApp);
    }

    document.querySelectorAll("[data-vlang]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.videoLang = btn.dataset.vlang;
        renderApp();
        const vid = document.getElementById("pm-video");
        if (vid) { vid.load(); vid.play().catch(() => {}); }
      });
    });

    document.querySelectorAll("[data-seek]").forEach(btn => {
      btn.addEventListener("click", () => {
        const vid = document.getElementById("pm-video");
        if (vid) { vid.currentTime = Number(btn.dataset.seek); vid.play().catch(() => {}); }
      });
    });

    const jumpVid = document.getElementById("btn-jump-video");
    if (jumpVid) {
      jumpVid.addEventListener("click", () => {
        const el = document.getElementById("cinema-section");
        if (el) el.scrollIntoView({ behavior: "smooth" });
        const vid = document.getElementById("pm-video");
        if (vid) vid.play().catch(() => {});
      });
    }

    document.querySelectorAll("[data-lb]").forEach(el => {
      el.addEventListener("click", () => {
        state.lightboxIdx = Number(el.dataset.lb);
        renderApp();
      });
    });
    const lb = document.getElementById("pm-lightbox");
    if (lb) lb.addEventListener("click", () => { state.lightboxIdx = -1; renderApp(); });
    const lbClose = document.getElementById("lb-close");
    if (lbClose) lbClose.addEventListener("click", () => { state.lightboxIdx = -1; renderApp(); });
    const lbPrev = document.getElementById("lb-prev");
    if (lbPrev) lbPrev.addEventListener("click", () => {
      const len = dict.screensSec.items.length;
      state.lightboxIdx = (state.lightboxIdx - 1 + len) % len;
      renderApp();
    });
    const lbNext = document.getElementById("lb-next");
    if (lbNext) lbNext.addEventListener("click", () => {
      const len = dict.screensSec.items.length;
      state.lightboxIdx = (state.lightboxIdx + 1) % len;
      renderApp();
    });

    const copyBtn = document.getElementById("btn-copy-sha");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard && navigator.clipboard.writeText(state.cms.sha256Fingerprint);
        copyBtn.textContent = dict.updatesView.copied;
      });
    }

    document.querySelectorAll(".sub-form").forEach(form => {
      form.addEventListener("submit", e => {
        e.preventDefault();
        const inp = form.querySelector("input[type='email']");
        const okEl = form.closest(".sub-card").querySelector(".sub-ok-msg");
        const email = (inp.value || "").trim();
        if (!email || !email.includes("@")) return;
        const subs = JSON.parse(localStorage.getItem(SUBS_KEY) || "[]");
        if (!subs.some(s => s.email.toLowerCase() === email.toLowerCase())) {
          subs.unshift({ email, lang: state.lang, date: new Date().toISOString() });
          localStorage.setItem(SUBS_KEY, JSON.stringify(subs));
        }
        try {
          fetch("https://formsubmit.co/ajax/ra.oudani.es@gmail.com", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({ _subject: "New P.M.A Al-Dhikra Subscriber!", subscriber_email: email, language: state.lang })
          }).catch(() => {});
        } catch (_) {}
        inp.value = "";
        if (okEl) { okEl.textContent = dict.sub.ok; okEl.style.display = "block"; }
      });
    });

    const unlockBtn = document.getElementById("adm-unlock");
    if (unlockBtn) {
      const tryPin = () => {
        const expected = localStorage.getItem(PIN_KEY) || "2026";
        if (document.getElementById("adm-pin").value === expected) {
          state.adminUnlocked = true;
          renderApp();
        } else {
          document.getElementById("adm-err").style.display = "block";
        }
      };
      unlockBtn.addEventListener("click", tryPin);
      document.getElementById("adm-pin").addEventListener("keydown", e => { if (e.key === "Enter") tryPin(); });
    }

    const collectAdmin = () => {
      state.cms.latestVersion = document.getElementById("f-ver").value.trim() || "1.7";
      state.cms.apkSize = document.getElementById("f-size").value.trim() || "25.38 MB";
      state.cms.apkDownloadUrl = document.getElementById("f-url").value.trim();
      state.cms.announcement = state.cms.announcement || {};
      state.cms.announcement.en = document.getElementById("f-ann-en").value.trim();
      state.cms.announcement.ar = document.getElementById("f-ann-ar").value.trim();
      return state.cms;
    };
    const showAdmMsg = (msg, err = false) => {
      const el = document.getElementById("adm-status");
      if (!el) return;
      el.textContent = msg; el.style.display = "block";
      el.style.background = err ? "#FEF2F2" : "#ECFDF5";
      el.style.color = err ? "#DC2626" : "#059669";
    };
    const btnSaveLocal = document.getElementById("adm-save-local");
    if (btnSaveLocal) btnSaveLocal.addEventListener("click", () => { localStorage.setItem(CMS_KEY, JSON.stringify(collectAdmin())); showAdmMsg("✓ Saved locally."); });
    const btnAddRel = document.getElementById("adm-add-rel");
    if (btnAddRel) btnAddRel.addEventListener("click", () => {
      collectAdmin();
      const ver = document.getElementById("n-ver").value.trim();
      const dt = document.getElementById("n-date").value.trim() || new Date().toISOString().slice(0, 10);
      const enL = document.getElementById("n-en").value.split("\n").map(s => s.trim()).filter(Boolean);
      const arL = document.getElementById("n-ar").value.split("\n").map(s => s.trim()).filter(Boolean);
      if (!ver || !enL.length) return showAdmMsg("Enter version & highlights.", true);
      state.cms.releases = state.cms.releases || [];
      state.cms.releases.unshift({ version: ver, date: dt, badge: "LATEST STABLE", highlights: { en: enL, ar: arL.length ? arL : enL, es: enL, fr: enL } });
      state.cms.latestVersion = ver;
      localStorage.setItem(CMS_KEY, JSON.stringify(state.cms));
      renderApp();
    });
    const btnDlJson = document.getElementById("adm-dl-json");
    if (btnDlJson) btnDlJson.addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(collectAdmin(), null, 2)], { type: "application/json" }));
      a.download = "site-data.json";
      a.click();
    });
    const btnPushGh = document.getElementById("adm-push-gh");
    if (btnPushGh) btnPushGh.addEventListener("click", async () => {
      const updated = collectAdmin();
      const repo = document.getElementById("gh-repo").value.trim();
      const branch = document.getElementById("gh-branch").value.trim() || "main";
      const token = document.getElementById("gh-token").value.trim();
      if (!repo || !token) return showAdmMsg("Enter repo & GitHub token.", true);
      localStorage.setItem(GH_CFG_KEY, JSON.stringify({ repo, branch, token }));
      try {
        const url = `https://api.github.com/repos/${repo}/contents/data/site-data.json`;
        const gr = await fetch(`${url}?ref=${branch}`, { headers: { Authorization: `Bearer ${token}` } });
        const sha = gr.ok ? (await gr.json()).sha : undefined;
        const pr = await fetch(url, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ message: `CMS v${updated.latestVersion}`, content: btoa(unescape(encodeURIComponent(JSON.stringify(updated, null, 2)))), branch, sha })
        });
        if (!pr.ok) throw new Error("HTTP " + pr.status);
        localStorage.removeItem(CMS_KEY);
        showAdmMsg("✓ Published live to GitHub Pages!");
      } catch (e) { showAdmMsg("GitHub Error: " + e.message, true); }
    });
    const btnCsv = document.getElementById("adm-csv");
    if (btnCsv) btnCsv.addEventListener("click", () => {
      const subs = JSON.parse(localStorage.getItem(SUBS_KEY) || "[]");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["email,lang,date\n" + subs.map(s => `${s.email},${s.lang},${s.date}`).join("\n")], { type: "text/csv" }));
      a.download = "pma-subscribers.csv";
      a.click();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    renderApp();
    loadCmsData();
  });
})();

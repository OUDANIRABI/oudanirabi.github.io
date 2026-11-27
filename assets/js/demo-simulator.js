/* ==========================================================================
   Interactive Real-User App Demo Simulator (Before Download)
   Lets visitors actually try Al-Dhikra v1.7 inside a virtual Android Phone:
   0: Intro & Language | 1: 4 HD Mushafs & 3-Tap Stop | 2: Per-Salat Alerts
   3: Qibla Astrolabe | 4: 3D Tap Tasbih | 5: Adhkar 11-MP3 | 6: 4-Lang Voice AI
   ========================================================================== */

(function () {
  const SALAT_MODES = ["Athan", "Silent", "Vibrate", "Voice"];
  const ADHKAR_TRACKS = [
    "Morning Adhkar · Al-Afasy",
    "Evening Adhkar · Al-Afasy",
    "Before Sleep · Fares Abbad",
    "Surah Al-Kahf · M. Jibril"
  ];

  const demoState = {
    scenario: 1,
    script: "Madinah 1920px",
    stopPinned: false,
    tapBurst: 0,
    prayerModes: { Fajr: "Athan", Dhuhr: "Silent", Asr: "Athan", Maghrib: "Vibrate", Isha: "Voice" },
    heading: 138,
    tasbihCount: 5,
    tasbihGoal: 33,
    beadColor: "#10B981",
    adhkarIdx: 1,
    adhkarPlaying: false,
    dhikrProgress: 1,
    aiPromptIdx: 0,
    aiSpeaking: false,
    feedbackMsg: ""
  };

  let aiAudio = null;

  function playBeadClickSound() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(620, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(190, ctx.currentTime + 0.045);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.055);
    } catch (_) {}
  }

  function renderPhoneScreen(dict, lang) {
    const sc = demoState.scenario;
    const tr = dict.demo;

    if (sc === 0) {
      return `
        <div class="v-screen-bg" style="background-image:url('./assets/screenshots/00-onboarding-intro.png');">
          <div class="v-overlay">
            <span class="tap-hint-pill">👆 ${tr.hints[0]}</span>
            <div class="v-light-panel">
              <div style="font-size:12px; font-weight:800; color:#0A1D3B; margin-bottom:8px;">${tr.introPick}</div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                ${[
                  { k: "en", l: "English" },
                  { k: "ar", l: "العربية" },
                  { k: "es", l: "Español" },
                  { k: "fr", l: "Français" }
                ].map(x => `
                  <button type="button" class="v-btn ${lang === x.k ? "v-btn-blue" : ""}" style="${lang !== x.k ? "background:#EEF2F9;color:#0F172A;" : ""}" data-demo-lang="${x.k}">
                    ${x.l} ${lang === x.k ? "✓" : ""}
                  </button>
                `).join("")}
              </div>
              <button type="button" class="v-btn v-btn-gold" style="width:100%; margin-top:8px;" data-sc="1">${tr.introStart} →</button>
            </div>
          </div>
        </div>
      `;
    }

    if (sc === 1) {
      return `
        <div class="v-screen-bg" style="background-image:url('./assets/screenshots/02-quran-reader.png');">
          <div class="v-overlay" style="background:linear-gradient(180deg, rgba(7,19,42,0.18) 0%, rgba(7,19,42,0.55) 55%, rgba(7,19,42,0.96) 100%);">
            <span class="tap-hint-pill">👆 ${tr.hints[1]}</span>
            ${demoState.stopPinned ? `
              <div style="background:rgba(16,185,129,0.92); color:#FFF; padding:6px 10px; border-radius:10px; font-size:11px; font-weight:700;">
                ✓ ${tr.stopSaved} (${demoState.script})
              </div>
            ` : ""}
            <div class="v-panel">
              <div style="font-size:11px; color:#FDE68A; font-weight:700; margin-bottom:6px;">${tr.pickMushaf}</div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:8px;">
                ${["Madinah 1920px", "Moroccan Warsh", "Tajweed Color V4", "Qaloon Tunis"].map(ed => `
                  <button type="button" class="v-btn v-btn-soft ${demoState.script === ed ? "on" : ""}" style="font-size:10.5px;" data-script="${ed}">${ed}</button>
                `).join("")}
              </div>
              <button type="button" class="v-btn v-btn-gold" style="width:100%;" id="demo-pin-stop">
                🔖 ${tr.btnPinStop}
              </button>
            </div>
          </div>
        </div>
      `;
    }

    if (sc === 2) {
      const times = [
        { p: "Fajr", t: "06:36" },
        { p: "Dhuhr", t: "13:01" },
        { p: "Asr", t: "15:32" },
        { p: "Maghrib", t: "17:50" },
        { p: "Isha", t: "19:21" }
      ];
      return `
        <div class="v-screen-bg" style="background:#081733;">
          <div style="padding:12px; display:flex; flex-direction:column; gap:7px;">
            <span class="tap-hint-pill">👆 ${tr.hints[2]}</span>
            <div class="v-panel" style="background:linear-gradient(135deg,#0E2854,#163C7A);">
              <div style="font-size:10.5px; color:#FDE68A; font-weight:700;">${tr.nextPrayer}</div>
              <div style="font-size:20px; font-weight:800;">Asr · 15:32</div>
              <div style="font-size:11px; color:#BAE6FD;">Muslim World League / Habous Sync ✓</div>
            </div>
            ${times.map(row => {
              const mode = demoState.prayerModes[row.p] || "Athan";
              const col = mode === "Silent" ? "#64748B" : mode === "Vibrate" ? "#0EA5E9" : mode === "Voice" ? "#10B981" : "#F5C443";
              return `
                <div class="v-light-panel" style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; border-radius:12px;">
                  <div>
                    <strong style="font-size:12.5px;">${row.p}</strong>
                    <span style="font-size:11.5px; color:#64748B; margin-inline-start:6px;">${row.t}</span>
                  </div>
                  <button type="button" class="v-btn" style="background:${col}; color:${mode === "Athan" ? "#091933" : "#FFF"}; padding:5px 9px; font-size:10.5px;" data-prayer="${row.p}">
                    ${mode} ↻
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    if (sc === 3) {
      const qiblaTarget = 104;
      const diff = ((qiblaTarget - demoState.heading + 540) % 360) - 180;
      const aligned = Math.abs(diff) <= 5;
      const turnText = aligned
        ? tr.qiblaAligned
        : (diff > 0 ? `${tr.turnRight} ${Math.round(diff)}°` : `${tr.turnLeft} ${Math.round(-diff)}°`);

      return `
        <div class="v-screen-bg" style="background:#081630;">
          <div style="padding:12px; display:flex; flex-direction:column; align-items:center; gap:10px;">
            <span class="tap-hint-pill">👆 ${tr.hints[3]}</span>
            <div style="padding:6px 14px; border-radius:999px; font-size:11.5px; font-weight:800; background:${aligned ? "rgba(16,185,129,0.22)" : "rgba(245,196,67,0.18)"}; color:${aligned ? "#6EE7B7" : "#FDE68A"}; border:1px solid ${aligned ? "#10B981" : "#F5C443"};">
              ${turnText}
            </div>

            <!-- Live Rotating Astrolabe Compass -->
            <div style="width:186px; height:186px; position:relative; display:flex; align-items:center; justify-content:center;">
              <svg viewBox="0 0 200 200" width="186" height="186">
                <circle cx="100" cy="100" r="92" fill="#0B1F44" stroke="${aligned ? "#10B981" : "#E5B842"}" stroke-width="3"/>
                <circle cx="100" cy="100" r="76" fill="none" stroke="rgba(255,255,255,0.14)" stroke-dasharray="3 4"/>
                <g transform="rotate(${-demoState.heading + qiblaTarget} 100 100)">
                  <polygon points="100,18 93,92 107,92" fill="${aligned ? "#10B981" : "#F5C443"}"/>
                  <circle cx="100" cy="24" r="7" fill="${aligned ? "#34D399" : "#FDE68A"}"/>
                </g>
                <circle cx="100" cy="100" r="14" fill="#061228" stroke="#10B981" stroke-width="2"/>
                <circle cx="100" cy="100" r="5" fill="#10B981"/>
              </svg>
            </div>

            <div class="v-panel" style="width:100%;">
              <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:6px;">
                <span>${tr.headingLbl}: <strong>${demoState.heading}°</strong></span>
                <span style="color:#6EE7B7;">Level ✓ · 46 μT</span>
              </div>
              <input type="range" min="0" max="359" value="${demoState.heading}" id="demo-heading-slider" style="width:100%; accent-color:#38BDF8; cursor:pointer;">
            </div>
          </div>
        </div>
      `;
    }

    if (sc === 4) {
      const pct = Math.min(100, Math.round((demoState.tasbihCount / demoState.tasbihGoal) * 100));
      return `
        <div class="v-screen-bg" style="background:linear-gradient(180deg,#081A28,#05101A);">
          <div style="padding:12px; display:flex; flex-direction:column; align-items:center; gap:10px;">
            <span class="tap-hint-pill">👆 ${tr.hints[4]}</span>
            <div style="font-family:'Amiri',serif; font-size:22px; color:#FFF;">سُبْحَانَ اللَّهِ</div>

            <button type="button" id="demo-tap-bead" style="width:172px; height:172px; border-radius:50%; background:radial-gradient(circle at 30% 30%, rgba(255,255,255,0.16), #071923); border:5px solid ${demoState.beadColor}; color:#FFF; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow:0 0 36px rgba(16,185,129,0.28); transition:transform 0.1s ease;">
              <span style="font-size:44px; font-weight:800; line-height:1;">${demoState.tasbihCount}</span>
              <span style="font-size:12px; color:#FDE68A; margin-top:4px;">/ ${demoState.tasbihGoal} (${pct}%)</span>
              <span style="font-size:10px; color:#94A3B8; margin-top:6px;">${tr.tapCount}</span>
            </button>

            <div style="display:flex; gap:6px;">
              ${[33, 99, 100].map(g => `
                <button type="button" class="v-btn ${demoState.tasbihGoal === g ? "v-btn-gold" : "v-btn-soft"}" data-goal="${g}">${g}</button>
              `).join("")}
              <button type="button" class="v-btn v-btn-soft" id="demo-tasbih-reset">↺</button>
            </div>

            <div style="display:flex; gap:8px;">
              ${["#10B981", "#2563EB", "#D97706", "#E2E8F0"].map(col => `
                <button type="button" data-beadcol="${col}" style="width:22px; height:22px; border-radius:50%; border:2px solid ${demoState.beadColor === col ? "#FFF" : "transparent"}; background:${col}; cursor:pointer;"></button>
              `).join("")}
            </div>
          </div>
        </div>
      `;
    }

    if (sc === 5) {
      return `
        <div class="v-screen-bg" style="background:#F3F6FB;">
          <div style="padding:12px; display:flex; flex-direction:column; gap:9px; color:#0F172A;">
            <span class="tap-hint-pill" style="background:#DBEAFE; color:#1D4ED8; border-color:#93C5FD; animation:none;">👆 ${tr.hints[5]}</span>
            <div style="border-radius:14px; overflow:hidden; position:relative; height:96px; background:url('./assets/app/illus_adhkar_sky.jpg') center/cover;">
              <div style="position:absolute; inset:0; background:linear-gradient(90deg, rgba(10,29,59,0.85), rgba(10,29,59,0.35)); padding:10px; display:flex; flex-direction:column; justify-content:flex-end; color:#FFF;">
                <span style="font-size:10px; color:#FDE68A;">Hisn Al-Muslim · 11 Tracks</span>
                <strong style="font-size:13.5px;">Evening &amp; Morning Adhkar</strong>
              </div>
            </div>

            <div class="v-light-panel" style="display:flex; justify-content:space-between; align-items:center;">
              <div style="overflow:hidden;">
                <div style="font-size:11.5px; font-weight:800; color:#1D4ED8; white-space:nowrap; text-overflow:ellipsis; overflow:hidden;">${ADHKAR_TRACKS[demoState.adhkarIdx]}</div>
                <div style="font-size:10px; color:#64748B;">${demoState.adhkarPlaying ? "▶ Streaming MP3..." : "Ready · Offline Cache"}</div>
              </div>
              <div style="display:flex; gap:4px;">
                <button type="button" class="v-btn v-btn-soft" style="color:#0A1D3B;background:#E2E8F0;" id="demo-trk-play">${demoState.adhkarPlaying ? "⏸" : "▶"}</button>
                <button type="button" class="v-btn v-btn-soft" style="color:#0A1D3B;background:#E2E8F0;" id="demo-trk-next">⏭</button>
              </div>
            </div>

            <div class="v-light-panel">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <strong style="font-size:11.5px; color:#1D4ED8;">Evening Dhikr #1</strong>
                <button type="button" class="v-btn v-btn-blue" id="demo-dhikr-tap" style="padding:4px 10px;">
                  ${demoState.dhikrProgress} / 3 ✓
                </button>
              </div>
              <div style="font-family:'Amiri',serif; font-size:16px; text-align:right; direction:rtl; color:#0F172A;">
                أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // Scenario 6: 4-Language AI Voice Call
    const sampleQ = tr.aiSampleQ;
    const sampleA = tr.aiSampleA;
    return `
      <div class="v-screen-bg" style="background:#F8FAFF;">
        <div style="background:linear-gradient(135deg,#0A1D3B,#1D4ED8); padding:10px 12px; color:#FFF;">
          <div style="font-size:12.5px; font-weight:800;">Al-Dhikra Voice AI · 4 Langs</div>
          <div style="font-size:10px; color:#BAE6FD;">MiniMax-M2.7-highspeed + Streaming Speech-2.6-Turbo</div>
        </div>
        <div style="padding:10px 12px; display:flex; flex-direction:column; gap:8px; color:#0F172A;">
          <span class="tap-hint-pill" style="background:#DBEAFE; color:#1D4ED8; border-color:#93C5FD;">👆 ${tr.hints[6]}</span>

          <div style="background:#EFF6FF; border:1px solid #BFDBFE; border-radius:12px; padding:8px 10px; font-size:11.5px; font-weight:600; color:#1E3A8A;">
            🎙️ "${sampleQ}"
          </div>

          <div style="background:#FFFFFF; border:1px solid rgba(10,29,59,0.12); border-radius:14px; padding:10px; font-size:11.5px; line-height:1.45; color:#334155;">
            <div style="font-weight:800; color:#1D4ED8; margin-bottom:4px;">✓ Grounded Tafsir RAG Reply</div>
            ${sampleA}
          </div>

          <button type="button" class="v-btn v-btn-blue" id="demo-play-ai-voice" style="width:100%; padding:9px;">
            ${demoState.aiSpeaking ? "🔊 Playing Studio Neural Voice..." : `🔊 ${tr.btnHearAi}`}
          </button>
        </div>
      </div>
    `;
  }

  window.PMA_DEMO = {
    stopAudio: function () {
      if (aiAudio) {
        aiAudio.pause();
        aiAudio = null;
      }
      demoState.aiSpeaking = false;
    },
    renderSection: function (dict, lang) {
      const tr = dict.demo;
      const sc = demoState.scenario;
      const dockMap = [
        { s: 1, lbl: dict.demo.dock[0], ico: window.PM_ICONS.book },
        { s: 2, lbl: dict.demo.dock[1], ico: window.PM_ICONS.clock },
        { s: 4, lbl: dict.demo.dock[2], ico: window.PM_ICONS.beads },
        { s: 5, lbl: dict.demo.dock[3], ico: window.PM_ICONS.audio },
        { s: 6, lbl: dict.demo.dock[4], ico: window.PM_ICONS.mic }
      ];

      return `
        <div class="demo-studio" id="live-app-demo">
          <div class="demo-layout">
            <div class="demo-steps-panel">
              <div>
                <div class="chip" style="background:rgba(56,189,248,0.16); color:#BAE6FD; border-color:rgba(56,189,248,0.3); margin-bottom:10px;">
                  <span class="pulse-dot"></span>
                  <span>${tr.chip}</span>
                </div>
                <h2>${tr.title}</h2>
                <p style="margin:8px 0 0; color:#CBD5E1; font-size:14.5px;">${tr.sub}</p>
              </div>

              <div class="scenario-grid">
                ${tr.scenarios.map((label, idx) => `
                  <button type="button" class="scenario-btn ${sc === idx ? "active" : ""}" data-sc="${idx}">
                    <span class="sc-num">${idx + 1}</span>
                    <span>${label}</span>
                  </button>
                `).join("")}
              </div>

              <div class="guide-card">
                <h4>${tr.howTitle}</h4>
                <ul class="guide-bullets">
                  ${(tr.guides[sc] || []).map(line => `<li>${line}</li>`).join("")}
                </ul>
              </div>

              ${demoState.feedbackMsg ? `
                <div class="demo-live-status">✓ ${demoState.feedbackMsg}</div>
              ` : ""}
            </div>

            <div class="demo-phone-wrap">
              <div class="phone-device">
                <div class="phone-screen">
                  <div class="phone-statusbar">
                    <span>1:30</span>
                    <span>Al-Dhikra v1.7 · 5G</span>
                  </div>
                  <div class="phone-content">
                    ${renderPhoneScreen(dict, lang)}
                  </div>
                  <div class="v-dock">
                    ${dockMap.map(d => `
                      <button type="button" class="v-dock-btn ${(sc === d.s || (d.s === 2 && sc === 3)) ? "active" : ""}" data-sc="${d.s}">
                        ${d.ico}
                        <span>${d.lbl}</span>
                      </button>
                    `).join("")}
                  </div>
                </div>
              </div>
              <span style="font-size:11.5px; color:#93C5FD; font-weight:600;">${tr.tryNotice}</span>
            </div>
          </div>
        </div>
      `;
    },
    bindEvents: function (dict, lang, onSwitchLang, onRedraw) {
      document.querySelectorAll("[data-sc]").forEach(btn => {
        btn.addEventListener("click", () => {
          window.PMA_DEMO.stopAudio();
          demoState.scenario = Number(btn.dataset.sc);
          demoState.feedbackMsg = dict.demo.scenarios[demoState.scenario];
          onRedraw();
        });
      });

      document.querySelectorAll("[data-demo-lang]").forEach(btn => {
        btn.addEventListener("click", () => {
          onSwitchLang(btn.dataset.demoLang);
        });
      });

      document.querySelectorAll("[data-script]").forEach(btn => {
        btn.addEventListener("click", () => {
          demoState.script = btn.dataset.script;
          demoState.feedbackMsg = demoState.script;
          onRedraw();
        });
      });

      const pinBtn = document.getElementById("demo-pin-stop");
      if (pinBtn) {
        pinBtn.addEventListener("click", () => {
          demoState.stopPinned = true;
          demoState.feedbackMsg = dict.demo.stopSaved;
          playBeadClickSound();
          onRedraw();
        });
      }

      document.querySelectorAll("[data-prayer]").forEach(btn => {
        btn.addEventListener("click", () => {
          const p = btn.dataset.prayer;
          const idx = SALAT_MODES.indexOf(demoState.prayerModes[p]);
          const next = SALAT_MODES[(idx + 1) % SALAT_MODES.length];
          demoState.prayerModes[p] = next;
          demoState.feedbackMsg = `${p} → ${next}`;
          onRedraw();
        });
      });

      const slider = document.getElementById("demo-heading-slider");
      if (slider) {
        slider.addEventListener("input", () => {
          demoState.heading = Number(slider.value);
          onRedraw();
        });
      }

      const tapBead = document.getElementById("demo-tap-bead");
      if (tapBead) {
        tapBead.addEventListener("click", () => {
          demoState.tasbihCount = demoState.tasbihCount >= demoState.tasbihGoal ? 1 : demoState.tasbihCount + 1;
          demoState.feedbackMsg = `${demoState.tasbihCount} / ${demoState.tasbihGoal}`;
          playBeadClickSound();
          onRedraw();
        });
      }

      const resetBead = document.getElementById("demo-tasbih-reset");
      if (resetBead) {
        resetBead.addEventListener("click", () => {
          demoState.tasbihCount = 0;
          onRedraw();
        });
      }

      document.querySelectorAll("[data-goal]").forEach(btn => {
        btn.addEventListener("click", () => {
          demoState.tasbihGoal = Number(btn.dataset.goal);
          demoState.tasbihCount = 0;
          onRedraw();
        });
      });

      document.querySelectorAll("[data-beadcol]").forEach(btn => {
        btn.addEventListener("click", () => {
          demoState.beadColor = btn.dataset.beadcol;
          onRedraw();
        });
      });

      const trkPlay = document.getElementById("demo-trk-play");
      if (trkPlay) {
        trkPlay.addEventListener("click", () => {
          demoState.adhkarPlaying = !demoState.adhkarPlaying;
          onRedraw();
        });
      }
      const trkNext = document.getElementById("demo-trk-next");
      if (trkNext) {
        trkNext.addEventListener("click", () => {
          demoState.adhkarIdx = (demoState.adhkarIdx + 1) % ADHKAR_TRACKS.length;
          demoState.adhkarPlaying = true;
          onRedraw();
        });
      }
      const dhikrTap = document.getElementById("demo-dhikr-tap");
      if (dhikrTap) {
        dhikrTap.addEventListener("click", () => {
          demoState.dhikrProgress = demoState.dhikrProgress >= 3 ? 1 : demoState.dhikrProgress + 1;
          playBeadClickSound();
          onRedraw();
        });
      }

      const playAi = document.getElementById("demo-play-ai-voice");
      if (playAi) {
        playAi.addEventListener("click", () => {
          window.PMA_DEMO.stopAudio();
          aiAudio = new Audio(`./assets/audio/ai-demo-${lang}.mp3`);
          demoState.aiSpeaking = true;
          aiAudio.onended = () => { demoState.aiSpeaking = false; onRedraw(); };
          aiAudio.play().catch(() => { demoState.aiSpeaking = false; onRedraw(); });
          onRedraw();
        });
      }
    }
  };
})();

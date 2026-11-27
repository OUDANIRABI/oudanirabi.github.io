/* ==========================================================================
   Animated Neural Network Navigation & Hero Synapse Canvas
   Connects floating neurons dynamically to active/hovered navigation nodes
   and emits subtle glowing electrical data packets along royal-blue axons.
   ========================================================================== */

(function () {
  let navRaf = 0;
  let heroRaf = 0;
  let hoverTarget = null;
  let pulses = [];
  let mouseHero = { x: -999, y: -999 };

  function initNeuralNav() {
    const canvas = document.getElementById("nn-nav-canvas");
    if (!canvas) return;
    if (navRaf) cancelAnimationFrame(navRaf);

    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(14, Math.min(28, Math.floor(w / 46)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: ((i + 0.5) / count) * w + (Math.random() - 0.5) * 32,
        y: 10 + Math.random() * (h - 20),
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.18,
        r: 1.4 + Math.random() * 1.4
      }));
    }

    function getNavAnchors() {
      const parentRect = canvas.parentElement.getBoundingClientRect();
      const anchors = [];
      document.querySelectorAll(".nn-seg-nav .seg-tab").forEach(btn => {
        const r = btn.getBoundingClientRect();
        if (r.width > 0) {
          anchors.push({
            x: r.left - parentRect.left + r.width / 2,
            y: r.top - parentRect.top + r.height / 2,
            active: btn.classList.contains("active"),
            el: btn
          });
        }
      });
      return anchors;
    }

    resize();
    window.removeEventListener("resize", resize);
    window.addEventListener("resize", resize);

    document.querySelectorAll(".nn-seg-nav .seg-tab").forEach(btn => {
      btn.addEventListener("mouseenter", () => {
        const parentRect = canvas.parentElement.getBoundingClientRect();
        const r = btn.getBoundingClientRect();
        hoverTarget = { x: r.left - parentRect.left + r.width / 2, y: r.top - parentRect.top + r.height / 2 };
        emitSynapseBurst(hoverTarget.x, hoverTarget.y, nodes, pulses);
      });
      btn.addEventListener("mouseleave", () => { hoverTarget = null; });
    });

    function drawFrame() {
      ctx.clearRect(0, 0, w, h);
      const anchors = getNavAnchors();

      for (const n of nodes) {
        if (!reduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 8 || n.x > w - 8) n.vx *= -1;
          if (n.y < 6 || n.y > h - 6) n.vy *= -1;
        }
      }

      // Draw subtle synaptic mesh between background nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 115) {
            const alpha = (1 - dist / 115) * 0.14;
            ctx.strokeStyle = `rgba(37, 99, 235, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Connect nearby neurons directly into nav button hubs
      for (const a of anchors) {
        for (const n of nodes) {
          const dist = Math.hypot(n.x - a.x, n.y - a.y);
          if (dist < 120) {
            const boost = a.active ? 0.28 : 0.1;
            ctx.strokeStyle = `rgba(29, 78, 216, ${((1 - dist / 120) * boost).toFixed(3)})`;
            ctx.lineWidth = a.active ? 1.25 : 0.75;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(a.x, a.y);
            ctx.stroke();
          }
        }
        if (a.active && !reduced && Math.random() < 0.045) {
          emitSynapseBurst(a.x, a.y, nodes, pulses, 1);
        }
      }

      // Background neural nodes
      for (const n of nodes) {
        ctx.fillStyle = "rgba(37, 99, 235, 0.28)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Animated traveling signal packets
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += 0.045;
        if (p.t >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const px = p.sx + (p.tx - p.sx) * p.t;
        const py = p.sy + (p.ty - p.sy) * p.t;
        ctx.fillStyle = `rgba(56, 189, 248, ${(1 - p.t) * 0.95})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) navRaf = requestAnimationFrame(drawFrame);
    }

    drawFrame();
  }

  function emitSynapseBurst(tx, ty, nodes, list, maxCount = 3) {
    let added = 0;
    for (const n of nodes) {
      if (Math.hypot(n.x - tx, n.y - ty) < 135) {
        list.push({ sx: n.x, sy: n.y, tx, ty, t: 0 });
        added++;
        if (added >= maxCount || list.length > 24) break;
      }
    }
  }

  function initHeroNeuralField() {
    const canvas = document.getElementById("nn-hero-canvas");
    if (!canvas) return;
    if (heroRaf) cancelAnimationFrame(heroRaf);

    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pts = [];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const n = Math.max(18, Math.min(34, Math.floor(w / 40)));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.22,
        r: 1.5 + Math.random() * 1.8
      }));
    }

    resize();
    const heroEl = canvas.parentElement;
    heroEl.addEventListener("mousemove", e => {
      const r = heroEl.getBoundingClientRect();
      mouseHero = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    heroEl.addEventListener("mouseleave", () => { mouseHero = { x: -999, y: -999 }; });

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (dist < 155) {
            ctx.strokeStyle = `rgba(29, 78, 216, ${((1 - dist / 155) * 0.085).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
        const md = Math.hypot(pts[i].x - mouseHero.x, pts[i].y - mouseHero.y);
        if (md < 180) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${((1 - md / 180) * 0.3).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(mouseHero.x, mouseHero.y);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(37, 99, 235, 0.22)";
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, pts[i].r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) heroRaf = requestAnimationFrame(tick);
    }

    tick();
  }

  window.PMA_NEURAL = {
    mount: function () {
      requestAnimationFrame(() => {
        initNeuralNav();
        initHeroNeuralField();
      });
    },
    pulseActive: function () {
      const btn = document.querySelector(".nn-seg-nav .seg-tab.active");
      const canvas = document.getElementById("nn-nav-canvas");
      if (!btn || !canvas) return;
      const pr = canvas.parentElement.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      hoverTarget = { x: br.left - pr.left + br.width / 2, y: br.top - pr.top + br.height / 2 };
    }
  };
})();

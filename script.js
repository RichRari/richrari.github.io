document.getElementById("year").textContent = new Date().getFullYear();

// Scroll reveal
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Typing roles in the hero
(() => {
  const el = document.getElementById("typed");
  if (!el) return;
  const roles = ["Security+ Certified", "SOC Analyst in Training", "AI Builder", "App Developer"];
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = roles.join(" · ");
    return;
  }
  let r = 0, i = 0, deleting = false;
  function tick() {
    const word = roles[r];
    i += deleting ? -1 : 1;
    el.textContent = word.slice(0, i);
    let delay = deleting ? 45 : 85;
    if (!deleting && i === word.length) { deleting = true; delay = 1600; }
    else if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
    setTimeout(tick, delay);
  }
  tick();
})();

// Live GitHub stats
(async () => {
  const list = document.getElementById("gh-repo-list");
  if (!list) return;
  const user = "RichRari";
  const langColors = { Python: "#3572A5", JavaScript: "#f1e05a", HTML: "#e34c26", CSS: "#563d7c", TypeScript: "#3178c6", Shell: "#89e051", PowerShell: "#012456" };
  const set = (id, v) => { const n = document.getElementById(id); if (n) n.textContent = v; };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function timeAgo(date) {
    const s = (Date.now() - new Date(date)) / 1000;
    const units = [["y", 31536000], ["mo", 2592000], ["d", 86400], ["h", 3600], ["m", 60]];
    for (const [u, sec] of units) if (s >= sec) return `${Math.floor(s / sec)}${u} ago`;
    return "just now";
  }

  try {
    const [profile, repos] = await Promise.all([
      fetch(`https://api.github.com/users/${user}`).then((r) => { if (!r.ok) throw r; return r.json(); }),
      fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`).then((r) => { if (!r.ok) throw r; return r.json(); }),
    ]);
    const own = repos.filter((r) => !r.fork && r.name.toLowerCase() !== user.toLowerCase());
    set("gh-repos", profile.public_repos);
    set("gh-followers", profile.followers);
    set("gh-stars", own.reduce((sum, r) => sum + r.stargazers_count, 0));
    set("gh-updated", own.length ? timeAgo(own[0].pushed_at) : "–");

    list.innerHTML = own.slice(0, 6).map((r) => `
      <a class="repo reveal visible" href="${esc(r.html_url)}" target="_blank" rel="noopener">
        <div class="repo-name">${esc(r.name)}</div>
        <p class="repo-desc">${esc(r.description || "No description yet.")}</p>
        <div class="repo-meta">
          ${r.language ? `<span><span class="lang-dot" style="background:${langColors[r.language] || "#8a91a3"}"></span>${esc(r.language)}</span>` : ""}
          <span>★ ${r.stargazers_count}</span>
          <span>updated ${timeAgo(r.pushed_at)}</span>
        </div>
      </a>`).join("") || `<p class="muted">No public repositories yet.</p>`;
  } catch {
    list.innerHTML = `<p class="muted">Couldn't reach GitHub right now. <a class="accent" href="https://github.com/${user}" target="_blank" rel="noopener">See my profile ↗</a></p>`;
  }
})();

// Particle constellation background
(() => {
  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = { x: -9999, y: -9999 };
  let w, h, dpr, points = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(110, Math.floor((w * h) / 14000));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const linkDist = 130;

    for (const p of points) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      // gentle push away from the cursor
      const dx = p.x - mouse.x, dy = p.y - mouse.y;
      const md = Math.hypot(dx, dy);
      if (md < 120 && md > 0) {
        p.x += (dx / md) * 1.2;
        p.y += (dy / md) * 1.2;
      }
    }

    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < linkDist) {
          ctx.strokeStyle = `rgba(94,234,212,${(1 - d / linkDist) * 0.18})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = "rgba(200,240,235,.7)";
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener("mouseleave", () => { mouse.x = mouse.y = -9999; });

  resize();
  draw();
})();

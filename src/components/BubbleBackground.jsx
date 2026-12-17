import { useEffect, useRef } from "react";

// Harus sama dengan atribut id pada tiap <section>, urut dari atas ke bawah.
const SECTION_IDS = ["home", "about", "portfolio", "contact"];

// Bentuk garis untuk tiap section (urutannya sama dengan SECTION_IDS).
// Nilai y, amp, spread = pecahan dari tinggi layar.
const SHAPES = [
  { y: 0.78, amp: 0.09, freq: 1.3, spread: 0.3, tilt: -0.18, twist: 0.16 }, // gelombang di bawah
  { y: 0.5, amp: 0.2, freq: 0.9, spread: 0.12, tilt: 0.42, twist: 0.34 },   // pita diagonal
  { y: 0.5, amp: 0.035, freq: 2.2, spread: 0.95, tilt: 0, twist: 0.12 },    // garis kontur penuh
  { y: 0.72, amp: 0.15, freq: 1.0, spread: 0.08, tilt: -0.36, twist: 0.42 }, // simpul yang menyatu
];

const LINE_COUNT = 22;
const BUBBLE_COUNT = 22;
const REPEL_RADIUS = 130;
const MAX_TRAIL = 70;

const random = (min, max) => Math.random() * (max - min) + min;
const mix = (a, b, t) => a + (b - a) * t;

function createBubble(width, height, fromBottom = false) {
  const size = random(10, 46);
  return {
    r: size / 2,
    x: random(0, width),
    y: fromBottom ? height + size + random(0, 120) : random(0, height),
    speed: random(14, 34),
    phase: random(0, Math.PI * 2),
    sway: random(8, 26),
    vx: 0,
    vy: 0,
  };
}

// Posisi scroll dalam satuan section, mis. 1.5 = di antara About dan Portfolio.
function readProgress() {
  const middle = window.innerHeight * 0.5;
  const tops = SECTION_IDS.map((id) => document.getElementById(id)?.getBoundingClientRect().top);
  let progress = 0;
  for (let i = 1; i < tops.length; i += 1) {
    if (tops[i] === undefined) continue;
    // Peralihan terjadi saat section berikutnya naik dari bawah ke tengah layar.
    const t = (window.innerHeight - tops[i]) / (window.innerHeight - middle);
    if (t > 0) progress = i - 1 + Math.min(t, 1);
  }
  return progress;
}

function shapeAt(progress) {
  const index = Math.min(Math.floor(progress), SHAPES.length - 2);
  const t = progress - index;
  const eased = t * t * (3 - 2 * t);
  const from = SHAPES[index];
  const to = SHAPES[index + 1];
  return Object.fromEntries(Object.keys(from).map((key) => [key, mix(from[key], to[key], eased)]));
}

export default function BubbleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let bubbles = [];
    let trail = [];
    let ripples = [];
    let drops = [];
    let frame = 0;
    let time = 0;
    let last = performance.now();
    let lastScroll = window.scrollY;
    let progress = readProgress();
    let lastTrail = { x: 0, y: 0 };
    const pointer = { x: -9999, y: -9999 };

    const drawX = (b) => b.x + Math.sin(b.phase) * b.sway;

    function drawLines() {
      const shape = shapeAt(progress);
      const step = Math.max(10, width / 110);

      for (let i = 0; i < LINE_COUNT; i += 1) {
        const k = i / (LINE_COUNT - 1) - 0.5; // -0.5 .. 0.5
        const accent = i % 7 === 3; // beberapa garis emas
        const edge = 1 - Math.abs(k); // garis tengah lebih jelas

        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const n = x / width;
          const wave =
            Math.sin(n * Math.PI * 2 * shape.freq + time * 0.25 + k * shape.twist * 12) +
            0.4 * Math.sin(n * Math.PI * 5 - time * 0.18 + k * 4);
          const y =
            height * (shape.y + k * shape.spread + (n - 0.5) * shape.tilt + wave * shape.amp * 0.7);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = accent
          ? `rgba(198,166,107,${0.08 + edge * 0.16})`
          : `rgba(169,200,220,${0.03 + edge * 0.11})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    function drawBubble(x, y, r, alpha = 1) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(169,200,220,${0.05 * alpha})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(217,224,228,${0.26 * alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // pantulan kecil
      ctx.beginPath();
      ctx.arc(x, y, r * 0.65, Math.PI * 1.1, Math.PI * 1.45);
      ctx.strokeStyle = `rgba(232,232,227,${0.5 * alpha})`;
      ctx.stroke();
    }

    function draw(dt) {
      ctx.clearRect(0, 0, width, height);
      time += dt;
      progress += (readProgress() - progress) * Math.min(1, dt * 4);
      const scrolled = window.scrollY - lastScroll;
      lastScroll = window.scrollY;

      drawLines();

      bubbles.forEach((b, i) => {
        b.y -= b.speed * dt + scrolled * (b.r / 120);
        b.phase += dt * 0.8;

        const dx = drawX(b) - pointer.x;
        const dy = b.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < REPEL_RADIUS) {
          const force = (1 - distance / REPEL_RADIUS) * 200 * dt;
          b.vx += (dx / distance) * force;
          b.vy += (dy / distance) * force;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const damping = Math.pow(0.15, dt);
        b.vx *= damping;
        b.vy *= damping;

        if (b.y < -b.r * 2 || b.x < -80 || b.x > width + 80) {
          bubbles[i] = createBubble(width, height, true);
        } else if (b.y > height + 200) {
          b.y = -b.r;
        }
        drawBubble(drawX(bubbles[i]), bubbles[i].y, bubbles[i].r);
      });

      // Jejak gelembung kecil dari kursor
      trail = trail.filter((t) => t.life > 0);
      trail.forEach((t) => {
        t.life -= dt * 0.9;
        t.y -= t.rise * dt;
        t.x += t.drift * dt;
        drawBubble(t.x, t.y, t.r, Math.max(0, t.life) * 2);
      });

      ripples = ripples.filter((r) => r.life > 0);
      ripples.forEach((r) => {
        r.life -= dt * 1.1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, Math.max(0, (1 - r.life) * 80), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(169,200,220,${Math.max(0, r.life) * 0.4})`;
        ctx.stroke();
      });

      drops = drops.filter((d) => d.life > 0);
      drops.forEach((d) => {
        d.life -= dt * 1.5;
        d.vy += 200 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        drawBubble(d.x, d.y, 2.5, Math.max(0, d.life) * 2);
      });
    }

    function animate(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      draw(dt);
      frame = requestAnimationFrame(animate);
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = width < 640 ? BUBBLE_COUNT / 2 : BUBBLE_COUNT;
      if (bubbles.length !== count) {
        bubbles = Array.from({ length: count }, () => createBubble(width, height));
      }
      if (reduceMotion) draw(0);
    }

    function handleMove(event) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (Math.hypot(pointer.x - lastTrail.x, pointer.y - lastTrail.y) < 16) return;
      lastTrail = { x: pointer.x, y: pointer.y };
      trail.push({
        x: pointer.x + random(-8, 8),
        y: pointer.y + random(-8, 8),
        r: random(2, 6),
        rise: random(18, 45),
        drift: random(-14, 14),
        life: 1,
      });
      if (trail.length > MAX_TRAIL) trail.shift();
    }

    function handleLeave() {
      pointer.x = -9999;
      pointer.y = -9999;
    }

    function handleUp(event) {
      if (event.pointerType !== "mouse") handleLeave();
    }

    function handleClick(event) {
      // Jangan ganggu klik pada tombol, link, atau form.
      if (event.target.closest?.("a, button, input, textarea, select, label")) return;
      const { clientX: x, clientY: y } = event;
      ripples.push({ x, y, life: 1 });

      const gaps = bubbles.map((b) => Math.hypot(drawX(b) - x, b.y - y) - b.r);
      const nearest = Math.min(...gaps);
      if (nearest > 45) return;
      const index = gaps.indexOf(nearest);
      const popped = bubbles[index];
      for (let i = 0; i < 10; i += 1) {
        const angle = (Math.PI * 2 * i) / 10;
        drops.push({
          x: drawX(popped) + Math.cos(angle) * popped.r,
          y: popped.y + Math.sin(angle) * popped.r,
          vx: Math.cos(angle) * 85,
          vy: Math.sin(angle) * 85,
          life: 1,
        });
      }
      bubbles[index] = createBubble(width, height, true);
    }

    resize();
    window.addEventListener("resize", resize);

    const redraw = () => draw(1); // mode tanpa gerakan: gambar ulang saat scroll
    if (reduceMotion) {
      window.addEventListener("scroll", redraw, { passive: true });
    } else {
      window.addEventListener("pointermove", handleMove);
      window.addEventListener("pointerup", handleUp);
      window.addEventListener("pointercancel", handleLeave);
      window.addEventListener("click", handleClick);
      document.documentElement.addEventListener("pointerleave", handleLeave);
      frame = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleLeave);
      window.removeEventListener("click", handleClick);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-[#101B32]"
      aria-hidden="true"
    >
      <div className="absolute -top-48 -left-40 h-[600px] w-[600px] rounded-full bg-[#263F60]/40 blur-[150px]" />
      <div className="absolute -bottom-48 -right-40 h-[600px] w-[600px] rounded-full bg-[#263F60]/35 blur-[160px]" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

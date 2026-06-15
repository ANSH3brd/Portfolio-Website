/* ============================================================
   app.js  —  3D Portfolio Website Logic
   Three.js scenes + interactions + animations
   ============================================================ */

'use strict';

// ─── CUSTOM CURSOR ───────────────────────────────────────────
const cursorDot  = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');

let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

(function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateRing);
})();

document.querySelectorAll('a, button, .skill-card, .project-card, .cert-card, .contact-item').forEach(el => {
  el.addEventListener('mouseenter', () => cursorRing.classList.add('hovered'));
  el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovered'));
});

// ─── THREE.JS HELPER ──────────────────────────────────────────
function getThree() { return window.THREE; }

// ─── LOADER SCENE ────────────────────────────────────────────
(function initLoader() {
  const canvas  = document.getElementById('loaderCanvas');
  const bar     = document.getElementById('loaderBar');
  const pct     = document.getElementById('loaderPercent');
  const loader  = document.getElementById('loader');

  const W = canvas.width  = window.innerWidth;
  const H = canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');

  // Spinning rings animation
  let angle = 0;
  let progress = 0;
  let raf;

  function drawLoader() {
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    angle += 0.015;

    // Outer ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.arc(0, 0, 90, 0, Math.PI * 2 * 0.7);
    ctx.strokeStyle = 'rgba(108,99,255,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Middle ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-angle * 1.5);
    ctx.beginPath();
    ctx.arc(0, 0, 60, 0, Math.PI * 2 * 0.5);
    ctx.strokeStyle = 'rgba(67,232,200,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Inner ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle * 2.2);
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2 * 0.6);
    ctx.strokeStyle = 'rgba(255,101,132,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Particles
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + angle * 0.5;
      const r = 130 + Math.sin(angle * 3 + i) * 10;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      const alpha = 0.3 + 0.5 * Math.abs(Math.sin(angle * 2 + i));
      ctx.beginPath();
      ctx.arc(px, py, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(108,99,255,${alpha})`;
      ctx.fill();
    }
    ctx.restore();

    raf = requestAnimationFrame(drawLoader);
  }

  drawLoader();

  // Fake progress bar
  const interval = setInterval(() => {
    progress += Math.random() * 4 + 1;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(hideLoader, 400);
    }
    bar.style.width = progress + '%';
    pct.textContent = Math.floor(progress) + '%';
  }, 40);

  function hideLoader() {
    cancelAnimationFrame(raf);
    loader.classList.add('hidden');
    document.body.style.overflowY = 'auto';
    startHeroCounter();
  }

  document.body.style.overflowY = 'hidden';
})();

// ─── HERO CANVAS — PARTICLE FIELD (Pure Canvas 2D, no dependencies) ──────────
(function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, mx = 0, my = 0;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  });

  // ── Particle system ──────────────────────────────────────────
  const COLORS = ['rgba(108,99,255,', 'rgba(67,232,200,', 'rgba(255,101,132,'];
  const COUNT  = 180;

  const particles = Array.from({ length: COUNT }, () => ({
    x:    Math.random() * window.innerWidth,
    y:    Math.random() * window.innerHeight,
    vx:   (Math.random() - 0.5) * 0.35,
    vy:   (Math.random() - 0.5) * 0.35,
    r:    Math.random() * 1.8 + 0.4,
    col:  COLORS[Math.floor(Math.random() * COLORS.length)],
    alpha: Math.random() * 0.5 + 0.2,
  }));

  // ── Connection lines ─────────────────────────────────────────
  const CONNECT_DIST = 120;

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Mouse influence
    const mxn = mx / W - 0.5;
    const myn = my / H - 0.5;

    // Update & draw particles
    for (const p of particles) {
      p.x += p.vx + mxn * 0.08;
      p.y += p.vy + myn * 0.08;

      if (p.x < 0)  p.x = W;
      if (p.x > W)  p.x = 0;
      if (p.y < 0)  p.y = H;
      if (p.y > H)  p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col + p.alpha + ')';
      ctx.shadowBlur  = 8;
      ctx.shadowColor = p.col + '0.6)';
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Draw connecting lines between nearby particles
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECT_DIST) {
          const a = (1 - dist / CONNECT_DIST) * 0.18;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(108,99,255,${a})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  draw();
})();

// ─── ABOUT AVATAR — 3D HOLOGRAPHIC CUBE ──────────────────────
(function initAboutScene() {
  const THREE = getThree();
  if (!THREE) return;

  const container = document.getElementById('aboutAvatarScene');
  const W = container.clientWidth || 320;
  const H = container.clientHeight || 320;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 100);
  camera.position.z = 5;

  // Wireframe rotating cube
  const cubeGeo = new THREE.BoxGeometry(2, 2, 2);
  const wireGeo = new THREE.EdgesGeometry(cubeGeo);
  const wireMat = new THREE.LineBasicMaterial({ color: 0x6c63ff, transparent: true, opacity: 0.8 });
  const cube    = new THREE.LineSegments(wireGeo, wireMat);
  scene.add(cube);

  // Inner cube
  const innerGeo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
  const innerWire = new THREE.EdgesGeometry(innerGeo);
  const innerMat  = new THREE.LineBasicMaterial({ color: 0x43e8c8, transparent: true, opacity: 0.6 });
  const innerCube = new THREE.LineSegments(innerWire, innerMat);
  scene.add(innerCube);

  // Floating "AS" text plane (drawn on canvas texture)
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 256; texCanvas.height = 256;
  const tCtx = texCanvas.getContext('2d');
  tCtx.clearRect(0, 0, 256, 256);
  tCtx.font = 'bold 100px Outfit, sans-serif';
  tCtx.textAlign = 'center';
  tCtx.textBaseline = 'middle';
  const grad = tCtx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#6c63ff');
  grad.addColorStop(1, '#43e8c8');
  tCtx.fillStyle = grad;
  tCtx.fillText('AS', 128, 128);

  const texture  = new THREE.CanvasTexture(texCanvas);
  const planeMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.9 });
  const plane    = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), planeMat);
  scene.add(plane);

  // Orbiting particles
  const orbGeo = new THREE.BufferGeometry();
  const orbPos = [];
  for (let i = 0; i < 80; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.random() * Math.PI;
    const r     = 2.5 + Math.random() * 0.5;
    orbPos.push(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
  }
  orbGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(orbPos), 3));
  const orbMat = new THREE.PointsMaterial({ size: 0.06, color: 0x43e8c8, transparent: true, opacity: 0.8 });
  const orbParticles = new THREE.Points(orbGeo, orbMat);
  scene.add(orbParticles);

  // Ambient light
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const pointLight = new THREE.PointLight(0x6c63ff, 2, 20);
  pointLight.position.set(3, 3, 3);
  scene.add(pointLight);

  (function animate() {
    requestAnimationFrame(animate);
    cube.rotation.x += 0.005;
    cube.rotation.y += 0.007;
    innerCube.rotation.x -= 0.007;
    innerCube.rotation.y -= 0.005;
    orbParticles.rotation.y += 0.003;
    orbParticles.rotation.x += 0.001;
    plane.rotation.y = cube.rotation.y * 0.2;
    renderer.render(scene, camera);
  })();
})();

// ─── STACK CANVAS — ORBITING SPHERES ─────────────────────────
(function initStackCanvas() {
  const THREE = getThree();
  if (!THREE) return;

  const canvas   = document.getElementById('stackCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 180;

  // Orbiting torus rings
  const ringColors = [0x6c63ff, 0x43e8c8, 0xff6584];
  ringColors.forEach((color, i) => {
    const geo  = new THREE.TorusGeometry(40 + i * 25, 0.4, 8, 100);
    const mat  = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.15 + i * 0.05, wireframe: false });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = (i * 0.5) + 0.3;
    ring.rotation.z = i * 0.4;
    ring.userData.speed = (0.001 + i * 0.0005) * (i % 2 === 0 ? 1 : -1);
    scene.add(ring);
  });

  // Stars field
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(3000 * 3);
  for (let i = 0; i < 3000; i++) {
    starPos[i * 3]     = (Math.random() - 0.5) * 1000;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 1000;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 500;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.5, color: 0x8888ff, transparent: true, opacity: 0.5 })));

  (function animate() {
    requestAnimationFrame(animate);
    scene.children.forEach(child => {
      if (child.userData.speed) child.rotation.y += child.userData.speed;
    });
    renderer.render(scene, camera);
  })();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

// ─── CERT CANVAS — FLOATING HEXAGONS ─────────────────────────
(function initCertCanvas() {
  const THREE = getThree();
  if (!THREE) return;

  const canvas   = document.getElementById('certCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 120;

  // Gold hexagonal rings
  for (let i = 0; i < 5; i++) {
    const geo  = new THREE.TorusGeometry(20 + i * 15, 0.3, 6, 6);
    const mat  = new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.05 + i * 0.03 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(
      (Math.random() - 0.5) * 80,
      (Math.random() - 0.5) * 80,
      (Math.random() - 0.5) * 30
    );
    mesh.userData.rx = (Math.random() - 0.5) * 0.002;
    mesh.userData.ry = (Math.random() - 0.5) * 0.003;
    scene.add(mesh);
  }

  (function animate() {
    requestAnimationFrame(animate);
    scene.children.forEach(c => {
      if (c.userData.rx != null) {
        c.rotation.x += c.userData.rx;
        c.rotation.y += c.userData.ry;
      }
    });
    renderer.render(scene, camera);
  })();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

// ─── TYPEWRITER HERO ROLE ─────────────────────────────────────
(function initTypewriter() {
  const el    = document.getElementById('heroRole');
  const roles = [
    'Full Stack Developer',
    'Cloud Architect',
    'AI & ML Engineer',
    '3D Web Specialist',
    'Open Source Contributor',
  ];
  let ri = 0, ci = 0, deleting = false;

  function type() {
    const role    = roles[ri];
    el.textContent = (deleting ? role.slice(0, ci) : role.slice(0, ci)) + '|';
    if (!deleting) {
      if (ci < role.length) { ci++; setTimeout(type, 70); }
      else setTimeout(() => { deleting = true; type(); }, 1800);
    } else {
      if (ci > 0) { ci--; setTimeout(type, 40); }
      else { deleting = false; ri = (ri + 1) % roles.length; setTimeout(type, 400); }
    }
  }

  setTimeout(type, 1500);
})();

// ─── NAV SCROLL BEHAVIOR ─────────────────────────────────────
(function initNav() {
  const nav = document.getElementById('nav');
  const btn = document.getElementById('navMenuBtn');
  const mob = document.getElementById('mobileMenu');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
    updateActiveNav();
  });

  btn.addEventListener('click', () => {
    btn.classList.toggle('open');
    mob.classList.toggle('open');
  });

  mob.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      btn.classList.remove('open');
      mob.classList.remove('open');
    });
  });
})();

function updateActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');
  let current    = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  links.forEach(l => {
    l.classList.toggle('active', l.dataset.section === current);
  });
}

// ─── HERO STAT COUNTER ───────────────────────────────────────
function startHeroCounter() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    let current  = 0;
    const step   = target / 40;
    const t      = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(t); }
      el.textContent = Math.floor(current);
    }, 30);
  });
}

// ─── INTERSECTION OBSERVER — REVEAL ANIMATIONS ───────────────
(function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.timeline-item, .cert-card').forEach(el => io.observe(el));

  // Stagger cert cards
  document.querySelectorAll('.cert-card').forEach((card, i) => {
    card.style.transitionDelay = (i * 0.07) + 's';
  });
})();

// ─── PROJECT CARDS — MOUSE TILT & GLOW ───────────────────────
(function initProjectTilt() {
  document.querySelectorAll('.project-card[data-tilt]').forEach(card => {
    const glow = card.querySelector('.project-card-glow');

    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = e.clientX - cx;
      const dy     = e.clientY - cy;
      const rotX   = -(dy / rect.height) * 14;
      const rotY   =  (dx / rect.width)  * 14;

      card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.03)`;

      const px = ((e.clientX - rect.left) / rect.width)  * 100;
      const py = ((e.clientY - rect.top)  / rect.height) * 100;
      glow.style.setProperty('--mouse-x', px + '%');
      glow.style.setProperty('--mouse-y', py + '%');
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

// ─── CERT CARD — SHIMMER ON HOVER ────────────────────────────
(function initCertShimmer() {
  document.querySelectorAll('.cert-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const px   = e.clientX - rect.left;
      const py   = e.clientY - rect.top;
      card.querySelector('.cert-shine').style.background =
        `radial-gradient(circle at ${px}px ${py}px, rgba(255,255,255,0.08) 0%, transparent 60%)`;
    });
    card.addEventListener('mouseleave', () => {
      card.querySelector('.cert-shine').style.background = '';
    });
  });
})();

// ─── CONTACT FORM ─────────────────────────────────────────────
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  const btn     = document.getElementById('submitBtn');

  form.addEventListener('submit', e => {
    e.preventDefault();
    btn.querySelector('span').textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      btn.querySelector('span').textContent = 'Send Message';
      btn.disabled = false;
      success.classList.add('show');
      form.reset();
      setTimeout(() => success.classList.remove('show'), 5000);
    }, 1200);
  });
})();

// ─── SMOOTH SCROLL for all anchor links ──────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

// ─── ABOUT SECTION — 3D CANVAS RESIZE ────────────────────────
window.addEventListener('resize', () => {
  const container = document.getElementById('aboutAvatarScene');
  if (container && container.querySelector('canvas')) {
    // renderer handles its own resize via the canvas
  }
});

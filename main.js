/* ============================================================
   ELYSIUM CALI PARK — main.js
   Three.js hero scene + scroll animations + tilt cards
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. NAVBAR: scroll state + mobile hamburger
  ---------------------------------------------------------- */
  const navbar      = document.getElementById('navbar');
  const navbarBgBar = document.getElementById('navbarBgBar');
  const hamburger   = document.getElementById('hamburger');
  const navLinks    = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 60;
    navbar.classList.toggle('scrolled', scrolled);
    if (navbarBgBar) navbarBgBar.classList.toggle('scrolled', scrolled);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close mobile menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* ----------------------------------------------------------
     2. THREE.JS HERO CANVAS — disabled (3D objects removed)
  ---------------------------------------------------------- */
  (function initHeroScene() {
    // Hide the canvas entirely
    const canvas = document.getElementById('hero-canvas');
    if (canvas) canvas.style.display = 'none';
    return; // early exit — no 3D objects rendered

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W(), H());
    renderer.setClearColor(0x000000, 0);

    // Scene & Camera
    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, W() / H(), 0.1, 100);
    camera.position.set(0, 0, 12);

    // Colors
    const ACCENT  = 0xDFFF00;
    const ACCENT2 = 0xA6FF00;
    const GREEN   = 0x1C5A1C;

    // Materials
    const wireMat1 = new THREE.MeshBasicMaterial({ color: ACCENT2, wireframe: true, opacity: 0.35, transparent: true });
    const wireMat2 = new THREE.MeshBasicMaterial({ color: ACCENT,  wireframe: true, opacity: 0.2,  transparent: true });
    const wireMat3 = new THREE.MeshBasicMaterial({ color: GREEN,   wireframe: true, opacity: 0.45, transparent: true });

    // Geometry factory
    function makeShape(geo, mat, x, y, z, scale) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(scale);
      mesh.userData.rotSpeed = {
        x: (Math.random() - 0.5) * 0.008,
        y: (Math.random() - 0.5) * 0.012,
        z: (Math.random() - 0.5) * 0.006,
      };
      mesh.userData.floatOffset = Math.random() * Math.PI * 2;
      mesh.userData.floatAmp   = 0.15 + Math.random() * 0.25;
      mesh.userData.baseY      = y;
      scene.add(mesh);
      return mesh;
    }

    const geoIco   = new THREE.IcosahedronGeometry(1, 0);
    const geoTorus = new THREE.TorusGeometry(1, 0.28, 8, 20);
    const geoOct   = new THREE.OctahedronGeometry(1, 0);

    const shapes = [
      makeShape(geoIco,   wireMat1,  5.5,  1.5, -4, 1.4),
      makeShape(geoIco,   wireMat2, -5.0,  2.0, -5, 1.0),
      makeShape(geoTorus, wireMat1,  4.0, -2.0, -3, 0.9),
      makeShape(geoTorus, wireMat3, -4.5, -1.5, -6, 1.2),
      makeShape(geoOct,   wireMat2,  6.5, -1.0, -7, 1.6),
      makeShape(geoIco,   wireMat3, -6.5,  0.5, -8, 1.8),
      makeShape(geoTorus, wireMat2,  2.0,  3.5, -6, 0.7),
      makeShape(geoOct,   wireMat1, -3.0, -3.5, -5, 1.0),
      makeShape(geoIco,   wireMat1,  8.0,  2.5,-10, 2.2),
      makeShape(geoTorus, wireMat3, -8.0, -2.0, -9, 1.5),
      makeShape(geoOct,   wireMat2,  0.5, -4.5, -4, 0.8),
      makeShape(geoIco,   wireMat3, -2.0,  4.5, -7, 1.1),
    ];

    // Particle field
    const particleCount = 200;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 15 - 5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({ color: ACCENT2, size: 0.04, transparent: true, opacity: 0.55 });
    scene.add(new THREE.Points(particleGeo, particleMat));

    // Mouse parallax
    let mouseX = 0, mouseY = 0;
    window.addEventListener('mousemove', e => {
      mouseX = (e.clientX / W() - 0.5) * 2;
      mouseY = (e.clientY / H() - 0.5) * 2;
    }, { passive: true });

    // Resize
    window.addEventListener('resize', () => {
      camera.aspect = W() / H();
      camera.updateProjectionMatrix();
      renderer.setSize(W(), H());
    });

    // Animation loop
    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      shapes.forEach(mesh => {
        mesh.rotation.x += mesh.userData.rotSpeed.x;
        mesh.rotation.y += mesh.userData.rotSpeed.y;
        mesh.rotation.z += mesh.userData.rotSpeed.z;
        mesh.position.y  = mesh.userData.baseY +
          Math.sin(t + mesh.userData.floatOffset) * mesh.userData.floatAmp;
      });

      // Smooth camera parallax
      camera.position.x += (mouseX * 1.5 - camera.position.x) * 0.04;
      camera.position.y += (-mouseY * 1.0 - camera.position.y) * 0.04;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    }
    animate();
  })();

  /* ----------------------------------------------------------
     3. SECTION REVEAL (Intersection Observer)
  ---------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.section-reveal');
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => revealObs.observe(el));

  /* ----------------------------------------------------------
     4. 3D CARD TILT on mouse move
  ---------------------------------------------------------- */
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const rotX   = -dy * 10;
      const rotY   =  dx * 10;
      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
  });

  /* ----------------------------------------------------------
     5. COUNTER ANIMATION for stats
  ---------------------------------------------------------- */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    if (!target) return;
    const duration = 1800;
    const start    = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  const statsObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('[data-target]').forEach(animateCounter);
        statsObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  document.querySelectorAll('.stats').forEach(el => statsObs.observe(el));

  /* ----------------------------------------------------------
     6. SMOOTH SCROLL for anchor links
  ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ----------------------------------------------------------
     7. HERO PARALLAX on scroll
  ---------------------------------------------------------- */
  const heroLayout = document.querySelector('.hero-layout');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < window.innerHeight && heroLayout) {
      heroLayout.style.transform = `translateY(${y * 0.2}px)`;
      heroLayout.style.opacity   = 1 - (y / window.innerHeight) * 1.4;
    }
  }, { passive: true });

  /* ----------------------------------------------------------
     8. GALLERY DRAG-TO-SCROLL
  ---------------------------------------------------------- */
  const galleryTrack = document.getElementById('galleryTrack');
  if (galleryTrack) {
    let isDown = false, startX, scrollLeft;

    galleryTrack.addEventListener('mousedown', e => {
      isDown = true;
      galleryTrack.style.cursor = 'grabbing';
      startX = e.pageX - galleryTrack.offsetLeft;
      scrollLeft = galleryTrack.scrollLeft;
    });
    galleryTrack.addEventListener('mouseleave', () => { isDown = false; galleryTrack.style.cursor = 'grab'; });
    galleryTrack.addEventListener('mouseup',    () => { isDown = false; galleryTrack.style.cursor = 'grab'; });
    galleryTrack.addEventListener('mousemove',  e => {
      if (!isDown) return;
      e.preventDefault();
      const x    = e.pageX - galleryTrack.offsetLeft;
      const walk = (x - startX) * 1.4;
      galleryTrack.scrollLeft = scrollLeft - walk;
    });
  }

})();

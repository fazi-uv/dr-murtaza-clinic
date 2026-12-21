"use client";
import { useEffect, useRef } from "react";

/* Premium Three.js background: navy waves + light particles + rotating
   wireframe orbs. Scrolling rotates/drifts the whole scene behind content.
   Calm, mobile-safe, respects prefers-reduced-motion. */
export default function ThreeBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer, scene, camera, group, raf, cleanupFns = [];
    let disposed = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = (THREE) => {
      if (disposed) return;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      renderer.setSize(window.innerWidth, window.innerHeight);
      mount.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.set(0, 0, 14);

      group = new THREE.Group();
      scene.add(group);

      // --- Flowing wave lines (premium navy/blue ribbons) ---
      const waveColors = [0x2f6fd0, 0x3b82d6, 0x7db4f2, 0x2563b8, 0x93c5fd];
      const waves = [];
      for (let w = 0; w < 5; w++) {
        const points = [];
        for (let i = 0; i <= 140; i++) {
          const x = -16 + (32 * i) / 140;
          points.push(new THREE.Vector3(x, 0, 0));
        }
        const geo = new THREE.BufferGeometry().setFromPoints(points);
        const mat = new THREE.LineBasicMaterial({ color: waveColors[w], transparent: true, opacity: 0.34 - w * 0.045 });
        const line = new THREE.Line(geo, mat);
        line.position.y = -4.6 + w * 0.85;
        line.position.z = -3 - w * 0.7;
        group.add(line);
        waves.push({ line, geo, offset: w * 1.35, baseY: line.position.y });
      }

      // --- Light particles ---
      const isMobile = window.innerWidth < 700;
      const count = isMobile ? 260 : 520;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 30;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
        pos[i * 3 + 2] = -6 + Math.random() * 6;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
        color: 0xbfdbfe, size: 0.055, transparent: true, opacity: 0.75, depthWrite: false,
      }));
      group.add(particles);

      // --- Rotating premium wireframe orbs (ghoomti cheezen) ---
      const orb1 = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.5, 1),
        new THREE.MeshBasicMaterial({ color: 0x3b82d6, wireframe: true, transparent: true, opacity: 0.20 })
      );
      orb1.position.set(6.4, 3.4, -4);
      group.add(orb1);

      const orb2 = new THREE.Mesh(
        new THREE.TorusGeometry(1.7, 0.55, 10, 42),
        new THREE.MeshBasicMaterial({ color: 0x7db4f2, wireframe: true, transparent: true, opacity: 0.15 })
      );
      orb2.position.set(-6.8, -2.6, -4.5);
      group.add(orb2);

      const orb3 = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.15, 0),
        new THREE.MeshBasicMaterial({ color: 0x93c5fd, wireframe: true, transparent: true, opacity: 0.22 })
      );
      orb3.position.set(-5.4, 4.6, -3.5);
      group.add(orb3);

      let scrollP = 0, targetP = 0;
      const onScroll = () => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        targetP = Math.min(1, Math.max(0, window.scrollY / max));
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanupFns.push(() => window.removeEventListener("scroll", onScroll));

      const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        if (reduced) renderer.render(scene, camera);
      };
      window.addEventListener("resize", onResize);
      cleanupFns.push(() => window.removeEventListener("resize", onResize));

      const clock = new THREE.Clock();
      const draw = () => {
        const t = clock.getElapsedTime();
        // Smooth scroll-linked rotation: scrolling ghoomata hai scene ko
        scrollP += (targetP - scrollP) * 0.055;
        group.rotation.y = scrollP * Math.PI * 1.15;
        group.rotation.x = Math.sin(scrollP * Math.PI) * 0.22;
        group.position.y = scrollP * 2.4;
        camera.position.z = 14 - scrollP * 1.6;
        camera.lookAt(0, 0, 0);

        for (const w of waves) {
          const arr = w.geo.attributes.position.array;
          for (let i = 0; i <= 140; i++) {
            const x = arr[i * 3];
            arr[i * 3 + 1] = Math.sin(x * 0.42 + t * 0.55 + w.offset) * 0.62
              + Math.cos(x * 0.21 + t * 0.34 + w.offset) * 0.4;
          }
          w.geo.attributes.position.needsUpdate = true;
        }
        particles.rotation.y = t * 0.016 + scrollP * 0.9;
        particles.rotation.x = scrollP * 0.35;
        orb1.rotation.x = t * 0.11 + scrollP * 4.2;
        orb1.rotation.y = t * 0.14 + scrollP * 5.0;
        orb2.rotation.x = t * 0.09 + scrollP * 3.4;
        orb2.rotation.z = t * 0.07 + scrollP * 4.4;
        orb3.rotation.x = t * 0.16 + scrollP * 5.6;
        orb3.rotation.y = t * 0.12 + scrollP * 4.6;
        renderer.render(scene, camera);
      };

      if (reduced) {
        draw(); // one calm static frame
      } else {
        const loop = () => { draw(); raf = requestAnimationFrame(loop); };
        loop();
        const onVis = () => {
          if (document.hidden) { cancelAnimationFrame(raf); }
          else { cancelAnimationFrame(raf); loop(); }
        };
        document.addEventListener("visibilitychange", onVis);
        cleanupFns.push(() => document.removeEventListener("visibilitychange", onVis));
      }
    };

    if (window.THREE) {
      start(window.THREE);
    } else {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js";
      s.async = true;
      s.onload = () => start(window.THREE);
      document.head.appendChild(s);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cleanupFns.forEach((fn) => fn());
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="threeBg" aria-hidden="true" />;
}

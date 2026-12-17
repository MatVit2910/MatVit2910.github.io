import { useEffect, useRef, useState } from 'react';

const MOBILE_BREAKPOINT = 768;

// measures the hero text and buttons box so the cat and hint stay clear
const measureHeroBounds = () => {
  const heroContent = document.querySelector('.hero-content');
  if (!heroContent) return null;
  const contentRect = heroContent.getBoundingClientRect();
  const actions = heroContent.querySelector('.hero-actions');
  const actionsRect = actions ? actions.getBoundingClientRect() : contentRect;
  return {
    left: Math.min(contentRect.left, actionsRect.left),
    right: Math.max(contentRect.right, actionsRect.right),
    top: Math.min(contentRect.top, actionsRect.top),
    bottom: Math.max(contentRect.bottom, actionsRect.bottom),
  };
};

const InkCanvas = ({ isHome }) => {
  const canvasRef = useRef(null);
  const hintRef = useRef(null);
  const isHomeRef = useRef(isHome);
  const heroBoundsRef = useRef(null);
  const [hasClicked, setHasClicked] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= MOBILE_BREAKPOINT);
  // touch devices get "tap" instead of "click" in the desktop hint text
  const [isTouchDevice] = useState(() => window.matchMedia('(pointer: coarse)').matches);

  useEffect(() => {
    isHomeRef.current = isHome;
    if (!isHome) {
      heroBoundsRef.current = null;
      return;
    }
    const frameId = requestAnimationFrame(() => {
      heroBoundsRef.current = measureHeroBounds();
    });
    return () => cancelAnimationFrame(frameId);
  }, [isHome]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = window.innerWidth;
    let height = window.innerHeight;

    // Size the backing store to the device pixel ratio so the ink stays crisp
    // on high-DPI screens; all drawing math stays in CSS pixels.
    const applyCanvasSize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    applyCanvasSize();

    // Cat geometry in unscaled px, anchored at (cat.x, cat.y). Shared by
    // draw(), the paw rest position and the hint offset so they stay in sync.
    const CAT = {
      bodyY: 90,         // body ellipse centre offset below the anchor
      bodyRadiusY: 105,  // bodyY + bodyRadiusY is the cat's visual bottom
      pawRestX: -55,
      pawRestY: 80,
      // Vertical midpoint of the drawn cat (ear tip -75 to body bottom 195),
      // used to center its visual mass rather than the anchor point
      visualCenterY: 60,
    };

    // cat grows on larger viewports so big screens don't feel empty
    const getCatScale = () => width <= MOBILE_BREAKPOINT ? 1 : Math.min(1.8, Math.max(1, Math.min(width, height) / 700));
    const getBaseX = () => {
      if (!isHomeRef.current || width <= MOBILE_BREAKPOINT) return width * 0.5;
      const defaultX = width * 0.75;
      const heroBounds = heroBoundsRef.current;
      if (!heroBounds) return defaultX;
      const horizontalReach = 90 * getCatScale();
      const minCatX = heroBounds.right + 20 + horizontalReach;
      const maxCatX = width - horizontalReach;
      return Math.min(maxCatX, Math.max(defaultX, minCatX));
    };
    // center the cat's visual mass; mobile keeps the low peek position
    const getBaseY = () => (isHomeRef.current && width <= MOBILE_BREAKPOINT)
      ? height * 0.72
      : height / 2 - CAT.visualCenterY * getCatScale();

    heroBoundsRef.current = measureHeroBounds();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (isHomeRef.current) {
          heroBoundsRef.current = measureHeroBounds();
        }
      });
    }

    const initialBaseX = getBaseX();
    let mouseX = initialBaseX;
    let mouseY = getBaseY();

    class InkDrop {
      constructor(x, y, swipeDx = 0, swipeDy = 0) {
        this.x = x;
        this.y = y;

        const speed = Math.random() * 15 + 8;
        let angle;
        if (swipeDx === 0 && swipeDy === 0) {
          angle = Math.random() * Math.PI * 2;
        } else {
          angle = Math.atan2(swipeDy, swipeDx) + (Math.random() - 0.5) * 1.5;
        }

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.size = Math.random() * 5 + 2;
        this.opacity = Math.random() * 0.8 + 0.2;
        this.decay = Math.random() * 0.03 + 0.01;

        // Teardrop outline: round bottom, pointed top (in local space)
        this.blobPoints = [];
        const numPoints = 16;
        for (let i = 0; i < numPoints; i++) {
          const t = i / numPoints;
          const a = t * Math.PI * 2;
          let r;
          if (a <= Math.PI) {
            r = this.size; // bottom half: round
          } else {
            // top half: taper to a point at the tip
            const u = (a - Math.PI) / Math.PI;
            r = this.size * Math.pow(Math.cos((u * Math.PI) / 2), 0.8);
          }
          this.blobPoints.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
        }
      }

      update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        const drag = Math.pow(0.85, dt);
        this.vx *= drag;
        this.vy *= drag;
        this.opacity -= this.decay * dt;
      }

      draw(c) {
        if (this.opacity <= 0) return;
        c.save();
        c.translate(this.x, this.y);
        // Rotate so the pointed tip trails behind the direction of travel
        c.rotate(Math.atan2(this.vy, this.vx) + Math.PI / 2);
        c.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        c.beginPath();
        this.blobPoints.forEach((p, i) => {
          if (i === 0) c.moveTo(p.x, p.y);
          else c.lineTo(p.x, p.y);
        });
        c.closePath();
        c.fill();
        c.restore();
      }
    }

    let particles = [];
    let time = 0;
    let lastTouchTime = 0;

    class InkCat {
      constructor() {
        this.x = initialBaseX;
        this.y = getBaseY();
        this.scale = getCatScale();
        this.pawX = this.x;
        this.pawY = this.y + CAT.pawRestY * this.scale;
        this.isSwiping = false;
        this.swipeProgress = 0;
        this.targetX = 0;
        this.targetY = 0;
      }

      swipe(tx, ty) {
        this.isSwiping = true;
        this.swipeProgress = 0;
        this.targetX = tx;
        this.targetY = ty;
      }

      update(dt) {
        const baseX = getBaseX();
        const baseY = getBaseY();
        const targetBodyX = baseX + (mouseX - baseX) * 0.04;
        const targetBodyY = baseY + (mouseY - baseY) * 0.04;
        // Per-frame lerp factors converted to be frame-rate independent
        const follow = (k) => 1 - Math.pow(1 - k, dt);
        this.x += (targetBodyX - this.x) * follow(0.05);
        this.y += (targetBodyY - this.y) * follow(0.05);

        if (this.isSwiping) {
          this.swipeProgress += 0.07 * dt;
          if (this.swipeProgress >= 1) {
            this.isSwiping = false;
            const dx = this.targetX - this.pawX;
            const dy = this.targetY - this.pawY;
            for (let i = 0; i < 60; i++) {
              particles.push(new InkDrop(this.targetX, this.targetY, dx, dy));
            }
          } else {
            const t = this.swipeProgress;
            const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
            this.pawX = this.x + (this.targetX - this.x) * ease;
            this.pawY = this.y + (this.targetY - this.y) * ease;
          }
        } else {
          this.pawX += (this.x + CAT.pawRestX * this.scale - this.pawX) * follow(0.1);
          this.pawY += (this.y + CAT.pawRestY * this.scale - this.pawY) * follow(0.1);
        }
      }

      draw(c) {
        c.save();
        // Scale the whole cat around its anchor point
        c.translate(this.x, this.y);
        c.scale(this.scale, this.scale);
        c.translate(-this.x, -this.y);

        c.fillStyle = '#ffffff';
        c.strokeStyle = '#ffffff';

        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const angle = Math.atan2(dy, dx);
        const dist = Math.min(Math.hypot(dx, dy), 12);

        c.beginPath();
        c.ellipse(this.x, this.y + CAT.bodyY, 65, CAT.bodyRadiusY, 0, 0, Math.PI * 2);
        c.fill();

        c.beginPath();
        c.moveTo(this.x, this.y + 170);
        const tailWave = Math.sin(time * 0.03) * 60;
        c.quadraticCurveTo(this.x + 95, this.y + 210, this.x + 65 + tailWave, this.y + 80);
        c.lineWidth = 20;
        c.lineCap = 'round';
        c.stroke();

        c.beginPath();
        c.arc(this.x, this.y, 60, 0, Math.PI * 2);
        c.fill();
        // left ear
        c.beginPath();
        c.moveTo(this.x - 22, this.y - 55);
        c.quadraticCurveTo(this.x - 30, this.y - 70, this.x - 45, this.y - 75);
        c.quadraticCurveTo(this.x - 55, this.y - 60, this.x - 50, this.y - 33);
        c.fill();

        // right ear
        c.beginPath();
        c.moveTo(this.x + 22, this.y - 55);
        c.quadraticCurveTo(this.x + 30, this.y - 70, this.x + 45, this.y - 75);
        c.quadraticCurveTo(this.x + 55, this.y - 60, this.x + 50, this.y - 33);
        c.fill();

        c.lineWidth = 2;
        c.strokeStyle = '#ffffff';
        c.beginPath();
        c.moveTo(this.x - 55, this.y + 5); c.lineTo(this.x - 90, this.y);
        c.moveTo(this.x - 55, this.y + 15); c.lineTo(this.x - 88, this.y + 20);
        c.moveTo(this.x + 55, this.y + 5); c.lineTo(this.x + 90, this.y);
        c.moveTo(this.x + 55, this.y + 15); c.lineTo(this.x + 88, this.y + 20);
        c.stroke();

        c.fillStyle = '#050505';
        c.beginPath();
        c.arc(this.x - 24 + Math.cos(angle) * dist * 0.12, this.y - 5 + Math.sin(angle) * dist * 0.12, 12, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.arc(this.x + 24 + Math.cos(angle) * dist * 0.12, this.y - 5 + Math.sin(angle) * dist * 0.12, 12, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(this.x - 24 + Math.cos(angle) * dist * 0.5, this.y - 5 + Math.sin(angle) * dist * 0.5, 4, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.arc(this.x + 24 + Math.cos(angle) * dist * 0.5, this.y - 5 + Math.sin(angle) * dist * 0.5, 4, 0, Math.PI * 2);
        c.fill();

        // Paw
        c.fillStyle = '#ffffff';
        c.strokeStyle = '#050505';
        c.lineWidth = 4;

        c.beginPath();
        c.arc(this.pawX, this.pawY, 24, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.restore();
      }
    }

    const cat = new InkCat();
    // Constant gap below the cat's visual bottom so the hint never drifts with viewport size
    const hintOffset = () => (CAT.bodyY + CAT.bodyRadiusY) * cat.scale + 24;

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        mouseX = e.touches[0].clientX;
        mouseY = e.touches[0].clientY;
      }
    };

    // triggers the hint ink splatter animation when visible
    const burstHintText = () => {
      if (!hintRef.current) return;
      if (hintRef.current.style.visibility === 'hidden') {
        setHasClicked(true);
        return;
      }
      const innerText = hintRef.current.querySelector('.hint-inner');
      if (!innerText || innerText.classList.contains('droplet-burst-animation')) return;

      innerText.classList.add('droplet-burst-animation');
      setTimeout(() => setHasClicked(true), 350);
      
      const textX = parseFloat(hintRef.current.style.left) || cat.x;
      const textY = parseFloat(hintRef.current.style.top) || cat.y + hintOffset();
      for (let i = 0; i < 30; i++) {
        const drop = new InkDrop(textX, textY, 0, 0);
        drop.size = Math.random() * 3 + 1.5;
        drop.opacity = 1;
        drop.vx *= 1.8;
        drop.vy *= 1.8;
        drop.decay = Math.random() * 0.1 + 0.05;
        particles.push(drop);
      }
    };

    const handleClick = (e) => {
      // On touch devices a tap fires touchstart and then a synthetic click;
      // skip the click so the swipe isn't triggered twice.
      if (Date.now() - lastTouchTime < 500) return;
      cat.swipe(e.clientX, e.clientY);
      burstHintText();
    };

    const handleTouchStart = (e) => {
      lastTouchTime = Date.now();
      if (e.touches.length > 0) {
        cat.swipe(e.touches[0].clientX, e.touches[0].clientY);
        burstHintText();
      }
    };

    const handleLayoutShift = () => {
      if (isHomeRef.current) {
        heroBoundsRef.current = measureHeroBounds();
      }
    };

    const handleResize = () => {
      applyCanvasSize();
      setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
      heroBoundsRef.current = measureHeroBounds();
      cat.scale = getCatScale();
      cat.x = getBaseX();
      cat.y = getBaseY();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('click', handleClick);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleLayoutShift, { passive: true });
    window.addEventListener('animationend', handleLayoutShift);

    let lastFrameTime = performance.now();

    const animate = (now = performance.now()) => {
      // Elapsed time in 60fps frame units (clamped) so motion is identical on
      // 60Hz and 120Hz displays and survives tab switches
      const dt = Math.min(Math.max((now - lastFrameTime) / (1000 / 60), 0), 3);
      lastFrameTime = now;
      time += dt;
      ctx.clearRect(0, 0, width, height);

      cat.update(dt);
      cat.draw(ctx);

      particles = particles.filter(p => p.opacity > 0);
      particles.forEach(p => {
        p.update(dt);
        p.draw(ctx);
      });
      
      if (hintRef.current) {
        const hintElement = hintRef.current;
        const hintWidth = hintElement.offsetWidth;
        const hintHeight = hintElement.offsetHeight;
        const heroBounds = heroBoundsRef.current;
        const edgeMargin = 16;
        const heroClearance = 20;
        const mobileBottomMargin = 24;

        if (width <= MOBILE_BREAKPOINT) {
          const targetX = cat.x;
          const targetY = cat.y + hintOffset();
          const halfWidth = hintWidth / 2;
          const halfHeight = hintHeight / 2;
          const fitsHorizontal =
            targetX - halfWidth >= edgeMargin &&
            targetX + halfWidth <= width - edgeMargin;
          const fitsBottom = targetY + halfHeight <= height - mobileBottomMargin;
          const clearsHero =
            !heroBounds ||
            targetY - halfHeight >= heroBounds.bottom + heroClearance ||
            targetX + halfWidth <= heroBounds.left - heroClearance ||
            targetX - halfWidth >= heroBounds.right + heroClearance;

          if (hintWidth > 0 && fitsHorizontal && fitsBottom && clearsHero) {
            hintElement.style.left = `${targetX}px`;
            hintElement.style.top = `${targetY}px`;
            hintElement.style.visibility = 'visible';
          } else {
            hintElement.style.visibility = 'hidden';
          }
        } else {
          const halfWidth = hintWidth / 2;
          const halfHeight = hintHeight / 2;
          const minCenterX = heroBounds
            ? heroBounds.right + heroClearance + halfWidth
            : edgeMargin + halfWidth;
          const maxCenterX = width - edgeMargin - halfWidth;

          if (hintWidth > 0 && minCenterX <= maxCenterX) {
            const clampedX = Math.min(Math.max(cat.x, minCenterX), maxCenterX);
            const targetY = Math.min(cat.y + hintOffset(), height - edgeMargin - halfHeight);
            hintElement.style.left = `${clampedX}px`;
            hintElement.style.top = `${targetY}px`;
            hintElement.style.visibility = 'visible';
          } else {
            hintElement.style.visibility = 'hidden';
          }
        }
      }
      
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleLayoutShift);
      window.removeEventListener('animationend', handleLayoutShift);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: -1,
          pointerEvents: isHome ? 'auto' : 'none',
          opacity: isHome ? 0.9 : 0.08,
          transition: 'opacity 0.8s ease'
        }}
      />
      {!hasClicked && isHome && (
        <div ref={hintRef} className="hint-fixed" style={{
          position: 'fixed',
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
          pointerEvents: 'none'
        }}>
          <div className="hint-inner hint-text" style={{
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(0.8rem, 2vw, 1rem)',
            whiteSpace: 'nowrap'
          }}>
            {isMobile
              ? '[ Tap ]'
              : (isTouchDevice ? '[ Tap anywhere to interact ]' : '[ Click anywhere to interact ]')}
          </div>
        </div>
      )}
    </>
  );
};

export default InkCanvas;

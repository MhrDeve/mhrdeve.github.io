import { useCallback, useEffect, useRef, useState } from 'react';

export interface DeskPose {
  x: number;
  y: number;
  rot: number;
  z: number;
}

interface BodyState extends DeskPose {
  vx: number;
  vy: number;
  vr: number;
  dragging: boolean;
  startPx: number;
  startPy: number;
  startX: number;
  startY: number;
  lastPx: number;
  lastPy: number;
  lastT: number;
  movedDist: number;
}

export function buildTidyLayout(ids: string[], width: number, height: number): Record<string, DeskPose> {
  const poses: Record<string, DeskPose> = {};
  const cx = width / 2;
  const cy = Math.max(260, Math.min(height / 2 - 12, height - 280));
  const wide = width >= 1140;

  const identityId = 'identity';
  const projectIds = ids.filter((id) => id.startsWith('proj:'));
  const upcomingIds = ids.filter((id) => id.startsWith('up:'));

  if (projectIds.length === 1 && wide) {
    poses[identityId] = { x: cx - 372, y: cy - 8, rot: -1.4, z: 2 };
    poses[projectIds[0]] = { x: cx + 28, y: cy, rot: 0, z: 3 };
    upcomingIds.forEach((uid, i) => {
      poses[uid] = {
        x: cx + 382 + (i % 2 === 0 ? -4 : 8),
        y: cy - 72 + i * 144,
        rot: i % 2 === 0 ? 2.4 : -2.0,
        z: 1,
      };
    });
    return poses;
  }

  const identityOffsetX = projectIds.length > 0 ? -Math.min(230, width * 0.22) : 0;
  poses[identityId] = { x: cx + identityOffsetX, y: cy - 42, rot: -1.4, z: 2 };

  projectIds.forEach((pid, i) => {
    if (projectIds.length === 1) {
      poses[pid] = {
        x: cx + Math.min(200, width * 0.21),
        y: cy - 20,
        rot: 0,
        z: 3,
      };
    } else {
      const col = i % 2;
      const row = Math.floor(i / 2);
      poses[pid] = {
        x: cx + 80 + col * 240 - row * 36,
        y: cy - 75 + row * 120 + col * 22,
        rot: (i % 2 === 0 ? 1 : -1) * (1.5 + (i % 3) * 0.7),
        z: 3 + i,
      };
    }
  });

  upcomingIds.forEach((uid, i) => {
    const spread = Math.min(220, width * 0.24);
    const startX = cx - ((upcomingIds.length - 1) * spread) / 2;
    poses[uid] = {
      x: startX + i * spread,
      y: Math.min(height - 110, cy + 230),
      rot: i % 2 === 0 ? -2.2 : 2.0,
      z: 1,
    };
  });

  return poses;
}

export function useDeskPhysics(ids: string[], enabled: boolean) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bodiesRef = useRef<Record<string, BodyState>>({});
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const zCounterRef = useRef(10);
  const rafRef = useRef<number | null>(null);
  const [hasMoved, setHasMoved] = useState(false);

  const applyTransform = useCallback((id: string) => {
    const el = nodeRefs.current[id];
    const b = bodiesRef.current[id];
    if (!el || !b) return;
    const x = Math.round(b.x);
    const y = Math.round(b.y);
    const rot = Math.abs(b.rot) < 0.05 ? '' : ` rotate(${b.rot.toFixed(2)}deg)`;
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)${rot}`;
    el.style.zIndex = String(b.z);
  }, []);

  const syncAllPositions = useCallback(() => {
    Object.keys(bodiesRef.current).forEach(applyTransform);
  }, [applyTransform]);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    const step = () => {
      const box = containerRef.current?.getBoundingClientRect();
      const maxW = box ? box.width : window.innerWidth;
      const maxH = box ? box.height : window.innerHeight;
      let active = false;

      for (const id of Object.keys(bodiesRef.current)) {
        const b = bodiesRef.current[id];
        if (!b || b.dragging) continue;

        if (Math.abs(b.vx) > 0.08 || Math.abs(b.vy) > 0.08 || Math.abs(b.vr) > 0.015) {
          b.x += b.vx;
          b.y += b.vy;
          b.rot += b.vr;

          b.vx *= 0.91;
          b.vy *= 0.91;
          b.vr *= 0.88;

          const padX = 110;
          const padTop = 90;
          const padBottom = 90;

          if (b.x < padX) {
            b.x = padX;
            b.vx = Math.abs(b.vx) * 0.5;
          } else if (b.x > maxW - padX) {
            b.x = maxW - padX;
            b.vx = -Math.abs(b.vx) * 0.5;
          }

          if (b.y < padTop) {
            b.y = padTop;
            b.vy = Math.abs(b.vy) * 0.5;
          } else if (b.y > maxH - padBottom) {
            b.y = maxH - padBottom;
            b.vy = -Math.abs(b.vy) * 0.5;
          }

          applyTransform(id);
          active = true;
        }
      }

      if (active) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [applyTransform]);

  const animateToPoses = useCallback(
    (targets: Record<string, DeskPose>, immediate = false) => {
      stopLoop();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const shouldSnap = immediate || reduced;

      const starts: Record<string, { x: number; y: number; rot: number }> = {};
      for (const id of Object.keys(targets)) {
        const cur = bodiesRef.current[id];
        if (!cur) {
          bodiesRef.current[id] = {
            ...targets[id],
            vx: 0,
            vy: 0,
            vr: 0,
            dragging: false,
            startPx: 0,
            startPy: 0,
            startX: targets[id].x,
            startY: targets[id].y,
            lastPx: 0,
            lastPy: 0,
            lastT: 0,
            movedDist: 0,
          };
        } else {
          cur.vx = 0;
          cur.vy = 0;
          cur.vr = 0;
          cur.z = targets[id].z;
        }
        starts[id] = {
          x: bodiesRef.current[id].x,
          y: bodiesRef.current[id].y,
          rot: bodiesRef.current[id].rot,
        };
      }

      if (shouldSnap) {
        for (const id of Object.keys(targets)) {
          Object.assign(bodiesRef.current[id], targets[id]);
          applyTransform(id);
        }
        return;
      }

      const startTime = performance.now();
      const duration = 380;
      const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

      const tick = (now: number) => {
        const p = Math.min(1, (now - startTime) / duration);
        const e = easeOut(p);
        for (const id of Object.keys(targets)) {
          const b = bodiesRef.current[id];
          const s = starts[id];
          const t = targets[id];
          if (!b || !s || !t) continue;
          b.x = s.x + (t.x - s.x) * e;
          b.y = s.y + (t.y - s.y) * e;
          b.rot = s.rot + (t.rot - s.rot) * e;
          applyTransform(id);
        }
        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [applyTransform, stopLoop],
  );

  useEffect(() => {
    if (!enabled) {
      stopLoop();
      return;
    }

    const rect = containerRef.current?.getBoundingClientRect();
    const w = rect ? rect.width : window.innerWidth;
    const h = rect ? rect.height : window.innerHeight;
    const layout = buildTidyLayout(ids, w, h);

    for (const key of Object.keys(bodiesRef.current)) {
      if (!ids.includes(key)) delete bodiesRef.current[key];
    }

    for (const id of ids) {
      if (!bodiesRef.current[id] && layout[id]) {
        bodiesRef.current[id] = {
          ...layout[id],
          vx: 0,
          vy: 0,
          vr: 0,
          dragging: false,
          startPx: 0,
          startPy: 0,
          startX: layout[id].x,
          startY: layout[id].y,
          lastPx: 0,
          lastPy: 0,
          lastT: 0,
          movedDist: 0,
        };
      }
    }

    syncAllPositions();
    return () => stopLoop();
  }, [enabled, ids.join('|'), stopLoop, syncAllPositions]);

  useEffect(() => {
    if (!enabled) return;
    const onResize = () => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      for (const id of Object.keys(bodiesRef.current)) {
        const b = bodiesRef.current[id];
        if (!b) continue;
        b.x = Math.min(Math.max(b.x, 120), Math.max(120, rect.width - 120));
        b.y = Math.min(Math.max(b.y, 95), Math.max(95, rect.height - 95));
        applyTransform(id);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [enabled, applyTransform]);

  const tidy = useCallback(() => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHasMoved(false);
    animateToPoses(buildTidyLayout(ids, rect.width, rect.height), false);
  }, [animateToPoses, ids]);

  const registerNode = useCallback(
    (id: string) => (el: HTMLDivElement | null) => {
      nodeRefs.current[id] = el;
      if (el && bodiesRef.current[id]) applyTransform(id);
    },
    [applyTransform],
  );

  const getDragHandlers = useCallback(
    (id: string) => {
      if (!enabled) return {};

      return {
        onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
          if (e.button !== 0) return;
          const target = e.target as HTMLElement;
          if (target.closest('a, button, input, textarea, select')) return;

          const b = bodiesRef.current[id];
          if (!b) return;

          stopLoop();
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.setAttribute('data-dragging', 'true');
          b.dragging = true;
          b.vx = 0;
          b.vy = 0;
          b.vr = 0;
          b.startPx = e.clientX;
          b.startPy = e.clientY;
          b.startX = b.x;
          b.startY = b.y;
          b.lastPx = e.clientX;
          b.lastPy = e.clientY;
          b.lastT = performance.now();
          b.movedDist = 0;
          b.z = ++zCounterRef.current;
          applyTransform(id);
        },
        onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
          const b = bodiesRef.current[id];
          if (!b || !b.dragging) return;
          const now = performance.now();
          const dt = Math.max(8, now - b.lastT);
          const dx = e.clientX - b.lastPx;
          const dy = e.clientY - b.lastPy;
          b.x = b.startX + (e.clientX - b.startPx);
          b.y = b.startY + (e.clientY - b.startPy);
          b.movedDist += Math.hypot(dx, dy);
          if (b.movedDist > 6) setHasMoved(true);
          b.vx = (dx / dt) * 14;
          b.vy = (dy / dt) * 14;
          b.vr = Math.max(-1.2, Math.min(1.2, dx * 0.03));
          b.rot = Math.max(-10, Math.min(10, b.rot + b.vr * 0.3));
          b.lastPx = e.clientX;
          b.lastPy = e.clientY;
          b.lastT = now;
          applyTransform(id);
        },
        onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
          const b = bodiesRef.current[id];
          if (!b || !b.dragging) return;
          b.dragging = false;
          e.currentTarget.removeAttribute('data-dragging');
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
          ensureLoop();
        },
        onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => {
          const b = bodiesRef.current[id];
          if (!b) return;
          b.dragging = false;
          e.currentTarget.removeAttribute('data-dragging');
        },
        onClickCapture: (e: React.MouseEvent<HTMLDivElement>) => {
          const b = bodiesRef.current[id];
          if (b && b.movedDist > 8) {
            e.preventDefault();
            e.stopPropagation();
            b.movedDist = 0;
          }
        },
      };
    },
    [applyTransform, enabled, ensureLoop, stopLoop],
  );

  return { containerRef, registerNode, getDragHandlers, tidy, hasMoved };
}

// components/invoices/SignaturePad.tsx
"use client";

import { useEffect, useRef, useState } from "react";

type Pt = { x: number; y: number; t: number };

export default function SignaturePad({ onSave }: { onSave: (dataUrl: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  const [drawing, setDrawing] = useState(false);
  const strokesRef = useRef<Pt[][]>([]);     // smoothed strokes
  const currentRawRef = useRef<Pt[]>([]);    // raw points for the active stroke

  // style
  const strokeColor = "#111827";
  const strokeWidth = 2.2;                   // fixed width gives a steadier look

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;

    function resize() {
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const rect = c.getBoundingClientRect();
      c.width = Math.max(1, Math.round(rect.width * dpr));
      c.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = strokeColor;
      ctx.fillStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctxRef.current = ctx;
      redraw(); // keep what we have
    }

    const ro = new ResizeObserver(resize);
    ro.observe(c);
    resize();
    return () => ro.disconnect();
  }, []);

  function toLocal(e: PointerEvent | React.PointerEvent<HTMLCanvasElement>) {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: (e.clientX ?? 0) - r.left, y: (e.clientY ?? 0) - r.top, t: performance.now() };
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrawing(true);
    currentRawRef.current = [];
    // seed with a dot so taps create a mark
    const p = toLocal(e.nativeEvent as PointerEvent);
    currentRawRef.current.push(p);
    const ctx = ctxRef.current!;
    ctx.beginPath();
    ctx.arc(p.x, p.y, strokeWidth * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing) return;
    const native = e.nativeEvent as any;
    const coalesced: PointerEvent[] =
      typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [native];
    for (const ev of coalesced) {
      currentRawRef.current.push(toLocal(ev));
    }
    // live preview simple line, keeps UI responsive
    const pts = currentRawRef.current;
    if (pts.length < 2) return;
    const ctx = ctxRef.current!;
    const a = pts[pts.length - 2];
    const b = pts[pts.length - 1];
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function onPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDrawing(false);

    const raw = currentRawRef.current.slice();
    if (raw.length < 2) return;

    // 1) simplify to drop jittery points
    const simplified = simplifyRDP(raw, 0.8);

    // 2) smooth with two rounds of Chaikin
    let smooth = simplified;
    smooth = chaikin(smooth);
    smooth = chaikin(smooth);

    // 3) store stroke and redraw all cleanly with quadratic curves
    strokesRef.current.push(smooth);
    redraw();

    currentRawRef.current = [];
  }

  function redraw() {
    const c = canvasRef.current;
    const ctx = ctxRef.current;
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);

    for (const stroke of strokesRef.current) {
      if (stroke.length === 1) {
        const p = stroke[0];
        ctx.beginPath();
        ctx.arc(p.x, p.y, strokeWidth * 0.5, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      // midpoints plus quadratic curves
      for (let i = 0; i < stroke.length - 1; i++) {
        const p0 = stroke[i];
        const p1 = stroke[i + 1];
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2;

        if (i === 0) {
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
        }
        ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
      }
      ctx.stroke();
    }
  }

  function clearCanvas() {
    strokesRef.current = [];
    const c = canvasRef.current;
    const ctx = ctxRef.current;
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
  }

  function saveImage() {
    const c = canvasRef.current;
    if (!c) return;
    onSave(c.toDataURL("image/png"));
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-white">
        <canvas
          ref={canvasRef}
          className="block w-full h-40 touch-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={clearCanvas}>
          Clear
        </button>
        <button type="button" className="rounded-lg bg-blue-600 text-white px-3 py-2 text-sm" onClick={saveImage}>
          Save
        </button>

        {/* Upload image, keep as alternative */}
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => onSave(String(reader.result || ""));
              reader.readAsDataURL(f);
            }}
          />
          Upload image
        </label>
      </div>
    </div>
  );
}

/* Ramer Douglas Peucker simplification */
function simplifyRDP(points: Pt[], epsilon = 3) {
  if (points.length <= 2) return points.slice();

  const dmaxInfo = findMaxDist(points);
  if (dmaxInfo.d > epsilon) {
    const left = simplifyRDP(points.slice(0, dmaxInfo.i + 1), epsilon);
    const right = simplifyRDP(points.slice(dmaxInfo.i), epsilon);
    return left.slice(0, -1).concat(right);
  }
  return [points[0], points[points.length - 1]];

  function findMaxDist(pts: Pt[]) {
    const a = pts[0];
    const b = pts[pts.length - 1];
    let maxD = 0;
    let idx = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const d = perpendicularDistance(pts[i], a, b);
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    return { d: maxD, i: idx };
  }
}

function perpendicularDistance(p: Pt, a: Pt, b: Pt) {
  const x = p.x;
  const y = p.y;
  const x1 = a.x;
  const y1 = a.y;
  const x2 = b.x;
  const y2 = b.y;

  const num = Math.abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1);
  const den = Math.hypot(y2 - y1, x2 - x1) || 1;
  return num / den;
}

/* Chaikin corner cutting, one iteration */
function chaikin(points: Pt[]) {
  if (points.length < 2) return points.slice();
  const out: Pt[] = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const p = points[i];
    const q = points[i + 1];
    const Q: Pt = { x: 0.75 * p.x + 0.25 * q.x, y: 0.75 * p.y + 0.25 * q.y, t: q.t };
    const R: Pt = { x: 0.25 * p.x + 0.75 * q.x, y: 0.25 * p.y + 0.75 * q.y, t: q.t };
    out.push(Q, R);
  }
  out.push(points[points.length - 1]);
  return out;
}

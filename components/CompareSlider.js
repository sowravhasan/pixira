"use client";
import { useRef, useState } from "react";
export default function CompareSlider({ before, after, aspect = "4/3", caption = "" }) {
  const [pos, setPos] = useState(50);
  const [follow, setFollow] = useState(true);
  const [bg, setBg] = useState("checker");
  const stageRef = useRef(null);
  const dragging = useRef(false);
  function move(clientX) {
    const r = stageRef.current.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }
  const bgStyle = bg === "checker"
    ? { background: "repeating-conic-gradient(#ddd 0% 25%, #fff 0% 50%) 0 0/24px 24px" }
    : { background: bg };
  return <div>
    <div ref={stageRef} className="compare-stage" style={{ aspectRatio: aspect, "--pos": pos + "%", touchAction: "pan-y" }}
      onPointerMove={(e) => { if (dragging.current || (follow && e.pointerType === "mouse")) move(e.clientX); }}
      onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX); }}
      onPointerUp={() => { dragging.current = false; }}
      onDoubleClick={() => setPos(50)}>
      <img src={before} alt="Before" decoding="async" className="compare-img" />
      <div className="compare-after" style={{ clipPath: `inset(0 0 0 ${pos}%)`, ...bgStyle }}>
        <img src={after} alt="After" decoding="async" className="compare-img" />
      </div>
      {pos > 12 && <span className="compare-label left">Before</span>}
      {pos < 88 && <span className="compare-label right">After</span>}
      <div className="compare-divider" style={{ left: pos + "%" }}>
        <button type="button" className="compare-handle" role="slider" aria-label="Compare before and after"
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 10 : 2;
            if (e.key === "ArrowLeft") setPos(Math.max(0, pos - step));
            if (e.key === "ArrowRight") setPos(Math.min(100, pos + step));
            if (e.key === "Home") setPos(0);
            if (e.key === "End") setPos(100);
          }}>‹ ›</button>
      </div>
    </div>
    <div className="preset-row">
      <label className="check"><input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} /> Follow mouse</label>
      <select aria-label="Compare background" value={bg} onChange={(e) => setBg(e.target.value)}>
        <option value="checker">Checkerboard</option><option value="#ffffff">White</option><option value="#201A17">Dark</option>
      </select>
    </div>
    {caption && <p className="muted">{caption}</p>}
  </div>;
}

"use client";
import { useEffect, useRef, useState } from "react";

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = units[0];
  for (let i = 1; i < units.length && value >= 1024; i += 1) {
    value /= 1024;
    unit = units[i];
  }
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${unit}`;
}

async function hasTransparency(src) {
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = src;
    });
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 250) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export default function CompareSlider({
  before,
  after,
  beforeInfo = {},
  afterInfo = {},
  download = null,
  keepOriginal = null,
  onRemove = null,
  transparentHint = false,
  showLargerWarning = true,
}) {
  const [pos, setPos] = useState(50);
  const [follow, setFollow] = useState(true);
  const [bg, setBg] = useState("auto");
  const [zoomLevel, setZoomLevel] = useState("fit"); // fit | 100 | 200
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [natural, setNatural] = useState({
    width: beforeInfo.width || 4,
    height: beforeInfo.height || 3,
  });
  const [stageWidth, setStageWidth] = useState(0);
  const [transparent, setTransparent] = useState(transparentHint);
  const [announced, setAnnounced] = useState(50);
  const stageRef = useRef(null);
  const pointers = useRef(new Map());
  const dragMode = useRef(null); // divider | pan | pinch
  const lastPoint = useRef(null);
  const pinchDistance = useRef(0);
  const announceTimer = useRef(null);

  const aspect = natural.width && natural.height ? natural.width / natural.height : 4 / 3;

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled && img.naturalWidth) {
        setNatural({ width: img.naturalWidth, height: img.naturalHeight });
      }
    };
    img.src = before;
    return () => { cancelled = true; };
  }, [before]);

  useEffect(() => {
    let cancelled = false;
    setTransparent(transparentHint);
    Promise.all([hasTransparency(before), hasTransparency(after)]).then(([a, b]) => {
      if (!cancelled) setTransparent(transparentHint || a || b);
    });
    return () => { cancelled = true; };
  }, [before, after, transparentHint]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => setStageWidth(el.clientWidth));
    observer.observe(el);
    setStageWidth(el.clientWidth);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setPos(50);
    setPan({ x: 0, y: 0 });
    setZoomLevel("fit");
  }, [before, after]);

  // 100% = actual pixels relative to the fitted stage width (capped so a
  // very large photo does not jump to an unusable scale); 200% = twice that.
  const actualScale = stageWidth && natural.width ? natural.width / stageWidth : 2;
  const scale100 = Math.min(8, Math.max(1.5, actualScale));
  const scale = zoomLevel === "fit" ? 1 : zoomLevel === "100" ? scale100 : Math.min(16, scale100 * 2);

  function clampPan(next, nextScale = scale) {
    const el = stageRef.current;
    if (!el || nextScale <= 1) return { x: 0, y: 0 };
    const maxX = (el.clientWidth * (nextScale - 1)) / 2;
    const maxY = (el.clientHeight * (nextScale - 1)) / 2;
    return {
      x: Math.min(maxX, Math.max(-maxX, next.x)),
      y: Math.min(maxY, Math.max(-maxY, next.y)),
    };
  }

  function setZoom(level) {
    setZoomLevel(level);
    if (level === "fit") setPan({ x: 0, y: 0 });
    else {
      const nextScale = level === "100" ? scale100 : Math.min(16, scale100 * 2);
      setPan((current) => clampPan(current, nextScale));
    }
  }

  function announce(value) {
    if (announceTimer.current) return;
    announceTimer.current = setTimeout(() => {
      announceTimer.current = null;
      setAnnounced(Math.round(value));
    }, 250);
  }

  function moveDivider(clientX) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // Convert the pointer position back into image space, undoing zoom/pan,
    // so the divider always compares the same pixels on both layers.
    const fraction = (clientX - rect.left - pan.x) / rect.width;
    const imageFraction = 0.5 + (fraction - 0.5) / scale;
    const next = Math.min(100, Math.max(0, imageFraction * 100));
    setPos(next);
    announce(next);
  }

  function onPointerDown(event) {
    const el = stageRef.current;
    if (!el) return;
    el.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchDistance.current = Math.hypot(a.x - b.x, a.y - b.y);
      dragMode.current = "pinch";
      return;
    }
    lastPoint.current = { x: event.clientX, y: event.clientY };
    const onHandle = Boolean(event.target.closest(".compare-handle"));
    if (onHandle || scale <= 1) {
      dragMode.current = "divider";
      moveDivider(event.clientX);
    } else {
      dragMode.current = "pan";
    }
  }

  function onPointerMove(event) {
    if (pointers.current.has(event.pointerId)) {
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    if (dragMode.current === "pinch" && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDistance.current > 0) {
        if (distance > pinchDistance.current * 1.25 && zoomLevel === "fit") setZoom("100");
        else if (distance > pinchDistance.current * 1.25 && zoomLevel === "100") setZoom("200");
        else if (distance < pinchDistance.current * 0.8 && zoomLevel === "200") setZoom("100");
        else if (distance < pinchDistance.current * 0.8 && zoomLevel === "100") setZoom("fit");
      }
      pinchDistance.current = distance;
      return;
    }
    if (dragMode.current === "divider") {
      moveDivider(event.clientX);
      return;
    }
    if (dragMode.current === "pan" && lastPoint.current) {
      const dx = event.clientX - lastPoint.current.x;
      const dy = event.clientY - lastPoint.current.y;
      lastPoint.current = { x: event.clientX, y: event.clientY };
      setPan((current) => clampPan({ x: current.x + dx, y: current.y + dy }));
      return;
    }
    if (follow && event.pointerType === "mouse" && scale <= 1) moveDivider(event.clientX);
  }

  function endPointer(event) {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size === 0) {
      dragMode.current = null;
      lastPoint.current = null;
    }
  }

  function onWheel(event) {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    if (event.deltaY < 0) setZoom(zoomLevel === "fit" ? "100" : "200");
    else setZoom(zoomLevel === "200" ? "100" : "fit");
  }

  function reset() {
    setPos(50);
    setPan({ x: 0, y: 0 });
    setZoomLevel("fit");
    setAnnounced(50);
  }

  const effectiveBg = bg === "auto" ? (transparent ? "checker" : "page") : bg;
  const bgStyle =
    effectiveBg === "checker"
      ? { background: "repeating-conic-gradient(#ddd 0% 25%, #fff 0% 50%) 0 0/24px 24px" }
      : effectiveBg === "light"
        ? { background: "#ffffff" }
        : effectiveBg === "dark"
          ? { background: "#201A17" }
          : { background: "var(--paper)" };

  // Visual divider position after the shared zoom/pan transform.
  const dividerLeft = `calc(${50 + (pos - 50) * scale}% + ${pan.x}px)`;
  const dividerPx = stageWidth ? (stageWidth * (50 + (pos - 50) * scale)) / 100 + pan.x : null;
  const showBeforeLabel = dividerPx === null || dividerPx > 80;
  const showAfterLabel = dividerPx === null || stageWidth - dividerPx > 80;

  const beforeSize = beforeInfo.size;
  const afterSize = afterInfo.size;
  const savedPercent =
    beforeSize && afterSize ? ((beforeSize - afterSize) / beforeSize) * 100 : null;
  const larger = beforeSize && afterSize && afterSize > beforeSize;
  const dimensionsDiffer =
    beforeInfo.width && afterInfo.width &&
    (beforeInfo.width !== afterInfo.width || beforeInfo.height !== afterInfo.height);
  const aspectDiffers =
    beforeInfo.width && afterInfo.width && beforeInfo.height && afterInfo.height &&
    Math.abs(beforeInfo.width / beforeInfo.height - afterInfo.width / afterInfo.height) > 0.01;
  const formatChange =
    beforeInfo.format && afterInfo.format &&
    beforeInfo.format.toLowerCase() !== afterInfo.format.toLowerCase()
      ? `${beforeInfo.format.toUpperCase()} → ${afterInfo.format.toUpperCase()}`
      : null;

  const segmented = (label, value, options, onChange) => (
    <div className="compare-segmented" role="group" aria-label={label}>
      <span className="compare-toolbar-label">{label}</span>
      <div className="compare-segmented-buttons">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            className={value === option.value ? "active" : ""}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="compare">
      <div className="compare-main">
        <div
          ref={stageRef}
          className="compare-stage"
          style={{
            aspectRatio: `${aspect}`,
            width: `min(100%, calc(min(70vh, 720px) * ${aspect}))`,
            touchAction: scale > 1 ? "none" : "pan-y",
            ...bgStyle,
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onWheel={onWheel}
          onDoubleClick={reset}
        >
          <div
            className="compare-zoom"
            style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }}
          >
            <img
              src={before}
              alt="Before"
              decoding="async"
              draggable="false"
              className="compare-img"
              style={bgStyle}
            />
            <div
              className="compare-after"
              style={{ clipPath: `inset(0 0 0 ${pos}%)`, ...bgStyle }}
            >
              <img
                src={after}
                alt="After"
                decoding="async"
                draggable="false"
                className="compare-img"
                style={bgStyle}
              />
            </div>
          </div>
          {showBeforeLabel && <span className="compare-label left">Before</span>}
          {showAfterLabel && <span className="compare-label right">After</span>}
          <div className="compare-divider" style={{ left: dividerLeft }}>
            <button
              type="button"
              className="compare-handle"
              role="slider"
              aria-label="Compare before and after"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pos)}
              onKeyDown={(event) => {
                const step = event.shiftKey ? 10 : 2;
                let next = null;
                if (event.key === "ArrowLeft") next = Math.max(0, pos - step);
                if (event.key === "ArrowRight") next = Math.min(100, pos + step);
                if (event.key === "Home") next = 0;
                if (event.key === "End") next = 100;
                if (next !== null) {
                  event.preventDefault();
                  setPos(next);
                  announce(next);
                }
              }}
            >
              ‹ ›
            </button>
          </div>
          <span className="compare-live" aria-live="polite">
            Divider at {announced}%
          </span>
        </div>

        <div className="compare-toolbar">
          <label className="compare-switch">
            <input
              type="checkbox"
              checked={follow}
              onChange={(event) => setFollow(event.target.checked)}
            />
            <span aria-hidden="true" />
            Follow mouse
          </label>
          {segmented("Background", bg, [
            { value: "auto", label: "Auto" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "checker", label: "Checker" },
          ], setBg)}
          {segmented("Zoom", zoomLevel, [
            { value: "fit", label: "Fit" },
            { value: "100", label: "100%" },
            { value: "200", label: "200%" },
          ], setZoom)}
          <button type="button" className="btn secondary compare-reset" onClick={reset}>
            Reset
          </button>
        </div>
        {aspectDiffers && (
          <p className="muted compare-note">
            The result has a slightly different aspect ratio, so it is scaled to the
            original frame for comparison.
          </p>
        )}
      </div>

      <aside className="compare-info">
        <p className="eyebrow">Before / after</p>
        {beforeInfo.name && (
          <h3 className="compare-filename" title={beforeInfo.name}>{beforeInfo.name}</h3>
        )}
        {(beforeSize || afterSize) && (
          <p className="compare-sizes">
            {formatBytes(beforeSize)} → {formatBytes(afterSize)}
            {savedPercent !== null && savedPercent > 0
              ? ` · saved ${savedPercent.toFixed(1)}%`
              : ""}
          </p>
        )}
        {dimensionsDiffer && (
          <p className="muted">
            {beforeInfo.width}×{beforeInfo.height} → {afterInfo.width}×{afterInfo.height}px
          </p>
        )}
        {formatChange && <p className="muted">{formatChange}</p>}
        {larger && showLargerWarning && (
          <p className="notice">
            This result is larger than the original. Keep the original, or try a
            smaller quality setting.
          </p>
        )}
        <div className="compare-info-actions">
          {download && (
            <a className="btn" href={download.href} download={download.filename}>
              {download.label || "Download"}
            </a>
          )}
          {larger && keepOriginal && (
            <a className="btn secondary" href={keepOriginal.href} download={keepOriginal.filename}>
              Keep original
            </a>
          )}
          {onRemove && (
            <button type="button" className="linklike compare-remove" onClick={onRemove}>
              Remove
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

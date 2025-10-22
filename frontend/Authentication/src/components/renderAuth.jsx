// [TEAM NOTE]: Main canvas rendering (watermark, visuals).
// Later connect with Visuals.jsx and AIImageGenerator module.

import { useEffect, useRef, useState } from "react";

export default function RenderEngine({ logoSrc = "./Logo.png", topLeft = false }) {
  const canvasRef = useRef(null);
  const [applyWatermark, setApplyWatermark] = useState(true);
  const [logo, setLogo] = useState(null);

  async function recompute() {
    let wantDisabled = false;
    try {
      const app = JSON.parse(localStorage.getItem("app") || "{}");
      wantDisabled = app.wmDisabled === true;
    } catch {}

    let premium = false;
    try {
      const res = await fetch("/auth/me", { credentials: "include" });
      if (res.ok) {
        const me = await res.json();
        premium = me.plan === "premium";
      }
    } catch {}

    const shouldApply = !(premium && wantDisabled);
    setApplyWatermark(shouldApply);
  }

  useEffect(() => {
    const img = new Image();
    img.onload = () => setLogo(img);
    img.src = logoSrc;
  }, [logoSrc]);

  useEffect(() => {
    recompute();
    const onLS = () => recompute();
    window.addEventListener("storage", onLS);
    window.addEventListener("app:wm-change", onLS);
    return () => {
      window.removeEventListener("storage", onLS);
      window.removeEventListener("app:wm-change", onLS);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let raf;
    function draw() {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // [TEAM NOTE]: placeholder visuals. Replace with connected visualiser logic.
      ctx.fillStyle = "#0b1220";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 48px system-ui, sans-serif";
      ctx.fillText("RenderEngine Stage", 48, 96);

      if (applyWatermark && logo) {
        const logoW = Math.round(W * 0.1);
        const aspect = logo.height / logo.width;
        const logoH = Math.round(logoW * aspect);
        const pad = Math.round(W * 0.015);
        const x = topLeft ? pad : W - logoW - pad;
        const y = pad;

        ctx.globalAlpha = 0.9;
        ctx.drawImage(logo, x, y, logoW, logoH);
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(raf);
  }, [applyWatermark, logo, topLeft]);

  return <canvas ref={canvasRef} width={1920} height={1080} />;
}



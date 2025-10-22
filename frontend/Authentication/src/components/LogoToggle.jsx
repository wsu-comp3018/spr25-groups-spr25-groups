// [TEAM NOTE]: Standalone watermark toggle.
// Later replace fetch("/auth/me") with shared global user context.

import { useEffect, useState } from "react";

export default function LogoToggle() {
  const [plan, setPlan] = useState(null);
  const [remove, setRemove] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/auth/me", { credentials: "include" });
        if (!res.ok) return setPlan("none");
        const me = await res.json();
        setPlan(me.plan);
      } catch {
        setPlan("none");
      }
    })();
  }, []);

  const isPremium = plan === "premium";

  function updateAppLS(next) {
    const app = JSON.parse(localStorage.getItem("app") || "{}");
    app.wmDisabled = !!next;
    localStorage.setItem("app", JSON.stringify(app));
    window.dispatchEvent(new Event("app:wm-change"));
  }

  function onChange(e) {
    const checked = e.target.checked;
    setRemove(checked);
    updateAppLS(isPremium && checked);
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ fontSize: 12 }}>Plan: {plan ?? "…"}</span>
      <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <input
          type="checkbox"
          checked={remove}
          onChange={onChange}
          disabled={!isPremium}
          title={!isPremium ? "Premium required to remove watermark" : ""}
        />
        Remove watermark
      </label>
    </div>
  );
}



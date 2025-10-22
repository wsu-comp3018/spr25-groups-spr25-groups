import "../styles/TopBar.css";

// NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY ADITI
// THE FOLLOWING JS CODE WAS WRITTEN BY STEVEN PHAM 
// BELOW ARE CHANGES MADE BY ADITI ON: 22nd OCT, 2025. 
// - Linked "Login" → /login.html and "Sign Up" → /register.html (standalone auth pages)
// - Added /auth/me check to dynamically show Account/Premium or Login menu
// - Added /auth/logout + refresh to reset user state after logout
// - Improved accessibility with role="button" and aria-haspopup

import { useEffect, useState } from "react";
import "../styles/TopBar.css";

export default function TopBar() {
  const [me, setMe] = useState(null); // null = guest; object = { id, email, plan }

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const r = await fetch("/auth/me", { credentials: "include" });
        if (!ignore && r.ok) setMe(await r.json());
      } catch {}
    })();
    return () => { ignore = true; };
  }, []);

  async function onLogout(e) {
    e.preventDefault();
    try {
      await fetch("/auth/logout", { method: "POST", credentials: "include" });
    } catch {}
    window.location.reload();
  }

  return (
    <div className="top">
      <div className="brand">
        <a href="https://www.gemtracks.com/" aria-label="Gemtracks home">
          <img src="/Logo.svg" alt="Gemtracks Logo" />
        </a>
      </div>

      <nav id="right-menu">
        <ul>
          <li className="menu-item-has-children">
            <a
              href="#"
              className="profile"
              role="button"
              aria-haspopup="true"
              onClick={(e) => e.preventDefault()}
            >
              <img src="/images/UserIcon.jpg" alt="User" />
              <span>{me ? (me.plan === "premium" ? "Premium" : "Account") : "Login"}</span>
            </a>

            {!me ? (
              <ul className="submenu sub__menu sub__menu__one__col">
                <li className="g-submenu-item"><a href="/Authentication/public/login.html">Login</a></li>
                <li className="g-submenu-item"><a href="/Authentication/public/register.html">Sign Up</a></li>
              </ul>
            ) : (
              <ul className="submenu sub__menu sub__menu__one__col">
                {/* If Visuals is a React route, use "/" */}
                <li className="g-submenu-item"><a href="/">Go to Visuals</a></li>
                <li className="g-submenu-item">
                  <a href="#" role="button" onClick={onLogout}>Log out</a>
                </li>
              </ul>
            )}
          </li>
        </ul>
      </nav>
    </div>
  );
}



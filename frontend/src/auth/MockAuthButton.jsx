import React from "react";
import "./MockAuth.css";

export default function MockAuthButton({
                                           isLoggedIn,
                                           username,
                                           userSubscriptionStatus,
                                           showLoginForm,
                                           setShowLoginForm,
                                           setUsername,
                                           handleLogin,
                                           handleLogout,
                                           className = "",
                                       }) {
    const containerClass =
        "gt-auth-container " + (isLoggedIn ? "gt-auth--logged-in " : "") + className;

    const statusClass =
        "gt-auth-status " + (userSubscriptionStatus ? "gt-auth-status--premium" : "");

    return (
        <div className="gt-auth-wrap">
            <div className={containerClass}>
                {isLoggedIn ? (
                    <div className="gt-auth-row">
            <span className={statusClass}>
              {userSubscriptionStatus ? "✓" : "○"} {username} (
                {userSubscriptionStatus ? "Premium" : "Free"})
            </span>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="gt-auth-btn gt-auth-btn--danger"
                        >
                            Logout
                        </button>
                    </div>
                ) : (
                    <div>
                        {!showLoginForm ? (
                            <div className="gt-auth-center">
                                <button
                                    type="button"
                                    onClick={() => setShowLoginForm(true)}
                                    className="gt-auth-btn gt-auth-btn--primary"
                                >
                                    Login
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleLogin} className="gt-auth-form">
                                <input
                                    type="text"
                                    placeholder="Username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    className="gt-auth-input"
                                />
                                <div className="gt-auth-actions">
                                    <button type="submit" className="gt-auth-btn gt-auth-btn--success">
                                        Login
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowLoginForm(false)}
                                        className="gt-auth-btn gt-auth-btn--secondary"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

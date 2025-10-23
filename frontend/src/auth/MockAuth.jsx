import { useState, useMemo, useCallback } from "react";
// CODE WRITTEN BY MOBEENA

export default function useMockAuth() {
    const registeredUsers = useMemo(
        () => ({
            John: { id: 1, username: "john", email: "john@example.com", isSubscribed: false },
            Jane: { id: 2, username: "jane", email: "jane@example.com", isSubscribed: true },
            Mike: { id: 3, username: "mike", email: "mike@example.com", isSubscribed: false },
        }),
        []
    );

    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState("");
    const [userSubscriptionStatus, setUserSubscriptionStatus] = useState(false);
    const [showLoginForm, setShowLoginForm] = useState(false);

    const handleLogin = useCallback(
        (e) => {
            e.preventDefault();
            const user = registeredUsers[username.trim()];
            if (user) {
                setIsLoggedIn(true);
                setUserSubscriptionStatus(user.isSubscribed);
                setShowLoginForm(false);
            } else {
                alert(`User "${username}" not found.`);
            }
        },
        [username, registeredUsers]
    );

    const handleLogout = useCallback(() => {
        setIsLoggedIn(false);
        setUsername("");
        setUserSubscriptionStatus(false);
    }, []);

    return {
        isLoggedIn,
        username,
        userSubscriptionStatus,
        showLoginForm,
        setUsername,
        setShowLoginForm,
        handleLogin,
        handleLogout,
    };
}

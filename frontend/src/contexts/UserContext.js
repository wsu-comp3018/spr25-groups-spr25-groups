import React, { createContext, useContext, useState } from 'react';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState({
        id: null,
        username: '',
        email: '',
        isSubscribed: false,
        isAuthenticated: false
    });

    const login = (userData) => {
        setUser({
            ...userData,
            isAuthenticated: true
        });
    };

    const logout = () => {
        setUser({
            id: null,
            username: '',
            email: '',
            isSubscribed: false,
            isAuthenticated: false
        });
    };

    const updateSubscription = (isSubscribed) => {
        setUser(prev => ({
            ...prev,
            isSubscribed
        }));
    };

    return (
        <UserContext.Provider value={{
            user,
            login,
            logout,
            updateSubscription
        }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};

export default UserContext;
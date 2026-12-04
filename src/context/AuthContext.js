import { createContext, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { supabase } from '../api/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    async function restoreSession() {
        setLoading(true);
        setError('');
        try {
            const { data, error } = await supabase.auth.getSession();
            if (error) throw error;
            setSession(data.session);
        } catch {
            setError('Could not restore your session. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let active = true;
        supabase.auth.getSession()
            .then(({ data, error }) => {
                if (!active) return;
                if (error) throw error;
                setSession(data.session);
            })
            .catch(() => {
                if (active) setError('Could not restore your session. Please try again.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
            if (active) setSession(newSession);
        });

        function handleAppState(state) {
            if (state === 'active') supabase.auth.startAutoRefresh();
            else supabase.auth.stopAutoRefresh();
        }

        handleAppState(AppState.currentState);
        const listener = AppState.addEventListener('change', handleAppState);

        return () => {
            active = false;
            subscription.unsubscribe();
            listener.remove();
            supabase.auth.stopAutoRefresh();
        };
    }, []);

    async function login(email, password) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
    }

    async function register(email, password) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        return Boolean(data.session);
    }

    async function logout() {
        const { error } = await supabase.auth.signOut({ scope: 'local' });
        if (error) throw error;
    }

    return (
        <AuthContext.Provider value={{ user: session?.user, loading, error, restoreSession, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    async function handleLogout() {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            await logout();
        } catch {
            setError('Could not log out. Please try again.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right']}>
            <Text style={styles.title}>My Profile</Text>
            <Text style={styles.text}>{user.email}</Text>
            {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
            <TouchableOpacity style={styles.button} onPress={handleLogout} disabled={busy} accessibilityRole="button">
                <Text style={styles.buttonText}>{busy ? 'Logging out...' : 'Log out'}</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 24, backgroundColor: colors.background },
    title: { fontSize: 24, fontWeight: '600', color: colors.text, marginBottom: 16 },
    text: { fontSize: 16, color: colors.muted, marginBottom: 24 },
    button: { backgroundColor: colors.primary, padding: 16, borderRadius: 8, alignItems: 'center' },
    buttonText: { color: colors.white, fontSize: 16, fontWeight: '600' },
    error: { color: '#A32222', marginBottom: 12 },
});

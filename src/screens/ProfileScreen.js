import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
            <View style={styles.card}>
                <Text style={styles.title}>My Profile</Text>
                <Text style={styles.text}>{user.email}</Text>
            </View>
            {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
            <TouchableOpacity style={styles.button} onPress={handleLogout} disabled={busy} accessibilityRole="button">
                <Text style={styles.buttonText}>{busy ? 'Logging out...' : 'Log out'}</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 24, backgroundColor: colors.background },
    card: { padding: 24, borderRadius: 24, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, marginBottom: 24 },
    title: { fontSize: 28, fontWeight: '600', color: colors.text, marginBottom: 16 },
    text: { fontSize: 16, color: colors.muted, marginBottom: 0 },
    button: { backgroundColor: colors.primary, padding: 16, borderRadius: 16, minHeight: 52, justifyContent: 'center', alignItems: 'center' },
    buttonText: { color: colors.white, fontSize: 16, fontWeight: '600' },
    error: { color: '#A32222', marginBottom: 12 },
});

import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import styles from './authStyles';

export default function RegisterScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const { register } = useAuth();

    async function handleSubmit() {
        if (busy) return;
        setError('');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError('Enter a valid email address.');
            return;
        }
        if (!password) {
            setError('Enter your password.');
            return;
        }
        if (password.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setBusy(true);
        try {
            const signedIn = await register(email.trim(), password);
            if (!signedIn) {
                Alert.alert('Check your email', 'Confirm your email address, then log in.');
                navigation.navigate('Login');
            }
        } catch (err) {
            setError(err.message || 'Something went wrong. Please try again.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <Text style={styles.title}>Create account</Text>
                    <Text style={styles.label}>Email</Text>
                    <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} accessibilityLabel="Email" editable={!busy} />
                    <Text style={styles.label}>Password</Text>
                    <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} accessibilityLabel="Password" editable={!busy} />
                    <Text style={styles.label}>Confirm password</Text>
                    <TextInput style={styles.input} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} accessibilityLabel="Confirm password" editable={!busy} />
                    {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
                    <TouchableOpacity style={[styles.button, busy && styles.disabled]} onPress={handleSubmit} disabled={busy} accessibilityRole="button">
                        <Text style={styles.buttonText}>{busy ? 'Please wait...' : 'Register'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Login')} disabled={busy} accessibilityRole="button">
                        <Text style={styles.linkText}>Already have an account? Log in</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import styles from './authStyles';

export default function LoginScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const { login } = useAuth();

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
        
        setBusy(true);
        try {
            await login(email.trim(), password);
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
                    <Text style={styles.title}>Welcome to Travel Diary</Text>
                    <Text style={styles.label}>Email</Text>
                    <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} accessibilityLabel="Email" editable={!busy} />
                    <Text style={styles.label}>Password</Text>
                    <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} accessibilityLabel="Password" editable={!busy} />
                    
                    {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
                    <TouchableOpacity style={[styles.button, busy && styles.disabled]} onPress={handleSubmit} disabled={busy} accessibilityRole="button">
                        <Text style={styles.buttonText}>{busy ? 'Please wait...' : 'Log in'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Register')} disabled={busy} accessibilityRole="button">
                        <Text style={styles.linkText}>Create an account</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

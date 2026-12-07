import { StyleSheet } from 'react-native';
import { colors } from '../theme';

export default StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
    title: { fontSize: 32, fontWeight: '700', color: colors.primary, marginBottom: 24 },
    label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16, fontSize: 16, backgroundColor: colors.white, color: colors.text, marginBottom: 16 },
    button: { backgroundColor: colors.primary, padding: 16, borderRadius: 16, minHeight: 52, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
    disabled: { opacity: 0.6 },
    buttonText: { color: colors.white, fontSize: 16, fontWeight: '600' },
    link: { padding: 16, alignItems: 'center' },
    linkText: { color: colors.primary, fontSize: 16 },
    error: { color: '#A32222', marginBottom: 12, fontSize: 15 },
});

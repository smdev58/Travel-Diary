import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors } from '../theme';

export default function AppButton({ title, onPress, disabled, color = colors.primary }) {
    return (
        <TouchableOpacity
            style={[styles.button, { backgroundColor: color }, disabled && styles.disabled]}
            onPress={onPress}
            disabled={disabled}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ disabled: Boolean(disabled) }}
        >
            <Text style={styles.text}>{title}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        minHeight: 50,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: { color: colors.white, fontSize: 16, fontWeight: '600' },
    disabled: { opacity: 0.5 },
});

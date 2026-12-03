import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';

export default function TripsScreen({ navigation }) {
    return (
        <SafeAreaView style={styles.container} edges={['left', 'right']}>
            <Text style={styles.title}>Travel Diary</Text>
            <Text style={styles.description}>Keep your favorite travel memories in one place.</Text>
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('About')} accessibilityRole="button">
                <Text style={styles.buttonText}>About the app</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        backgroundColor: colors.background,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.primary,
        marginTop: 16,
        marginBottom: 12,
    },
    description: {
        fontSize: 16,
        lineHeight: 24,
        color: colors.muted,
        marginBottom: 24,
    },
    button: {
        backgroundColor: colors.primary,
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    buttonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
});

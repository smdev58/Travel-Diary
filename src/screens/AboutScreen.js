import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';

export default function AboutScreen() {
    return (
        <SafeAreaView style={styles.container} edges={['left', 'right']}>
            <Text style={styles.title}>About Travel Diary</Text>
            <Text style={styles.text}>A personal diary for the places you visit and the memories you make.</Text>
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
        fontSize: 30,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 16,
    },
    text: {
        fontSize: 16,
        lineHeight: 28,
        color: colors.muted,
    },
});

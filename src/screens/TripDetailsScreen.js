import AppButton from '../components/AppButton';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { deleteTrip, getTrip } from '../api/trips';
import { colors } from '../theme';

export default function TripDetailsScreen({ route, navigation }) {
    const { tripId } = route.params;
    const { user } = useAuth();
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const [reload, setReload] = useState(0);

    useFocusEffect(useCallback(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        setTrip(null);
        getTrip(tripId, user.id, controller.signal)
            .then(data => {
                if (!controller.signal.aborted) setTrip(data);
            })
            .catch(() => {
                if (!controller.signal.aborted) setError('Could not load this trip. Please try again.');
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [tripId, user.id, reload]));

    function confirmDelete() {
        Alert.alert('Delete trip?', 'This will permanently delete this visit.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: removeTrip },
        ]);
    }

    async function removeTrip() {
        setDeleting(true);
        setDeleteError('');
        try {
            const warning = await deleteTrip(tripId, user.id);
            if (warning) Alert.alert('Photo cleanup', warning);
            navigation.popTo('Trips');
        } catch {
            setDeleteError('Could not delete this trip. Please try again.');
            setDeleting(false);
        }
    }

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right']}>
            <ScrollView contentContainerStyle={styles.content}>
                {loading ? <ActivityIndicator size="large" color={colors.primary} /> :
                    error ? <View><Text style={styles.error} accessibilityRole="alert">{error}</Text><AppButton title="Try again" onPress={() => setReload(value => value + 1)} /></View> :
                    trip ? <>
                        {trip.photo_url ? <Image source={{ uri: trip.photo_url }} style={styles.image} accessibilityLabel={trip.place_name} /> : null}
                        <Text style={styles.title}>{trip.place_name}</Text>
                        <Text style={styles.text}>{trip.country}</Text>
                        <Text style={styles.text}>Visited on {trip.visit_date}</Text>
                        <Text style={styles.description}>{trip.description}</Text>
                        <Text style={styles.text}>{trip.would_visit_again ? 'Would visit again' : 'Would not visit again'}</Text>
                        <View style={styles.action}><AppButton title="Edit trip" onPress={() => navigation.navigate('EditTrip', { tripId })} disabled={deleting} color={colors.primary} /></View>
                        <AppButton title={deleting ? 'Deleting...' : 'Delete trip'} onPress={confirmDelete} disabled={deleting} color="#A32222" />
                        {deleteError ? <Text style={styles.error} accessibilityRole="alert">{deleteError}</Text> : null}
                    </> : <View><Text style={styles.text}>This trip is unavailable.</Text><AppButton title="Back to My Trips" onPress={() => navigation.navigate('Trips')} /></View>
                }
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, paddingBottom: 36 },
    action: { marginBottom: 12 },
    image: { height: 240, width: '100%', borderRadius: 24, marginBottom: 24 },
    title: { fontSize: 32, fontWeight: '700', color: colors.primary, marginBottom: 12 },
    text: { fontSize: 16, lineHeight: 24, color: colors.muted, marginBottom: 8 },
    description: { fontSize: 17, lineHeight: 28, color: colors.text, marginVertical: 24, padding: 20, backgroundColor: colors.white, borderRadius: 20 },
    error: { color: '#A32222', fontSize: 16, marginBottom: 12 },
});

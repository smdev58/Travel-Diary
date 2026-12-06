import { useCallback, useState } from 'react';
import { ActivityIndicator, Button, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { getTrips } from '../api/trips';
import { colors } from '../theme';

export default function TripsScreen({ navigation }) {
    const { user } = useAuth();
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [reload, setReload] = useState(0);

    useFocusEffect(useCallback(() => {
        const controller = new AbortController();
        setError('');
        getTrips(user.id, controller.signal)
            .then(data => {
                if (!controller.signal.aborted) setTrips(data);
            })
            .catch(() => {
                if (!controller.signal.aborted) setError('Could not load your trips. Please try again.');
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                    setRefreshing(false);
                }
            });
        return () => controller.abort();
    }, [user.id, reload]));

    function refreshTrips() {
        setRefreshing(true);
        setReload(value => value + 1);
    }

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right']}>
            <FlatList
                data={trips}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.content}
                refreshing={refreshing}
                onRefresh={refreshTrips}
                ListHeaderComponent={
                    <View style={styles.header}>
                        <Text style={styles.title}>My Trips</Text>
                        <Button title="Add trip" color={colors.primary} onPress={() => navigation.navigate('AddTrip')} />
                        <Button title="About the app" color={colors.primary} onPress={() => navigation.navigate('About')} />
                        {error ? <View><Text style={styles.error} accessibilityRole="alert">{error}</Text><Button title="Try again" onPress={refreshTrips} /></View> : null}
                    </View>
                }
                ListEmptyComponent={
                    loading ? <ActivityIndicator size="large" color={colors.primary} /> :
                        !error ? <Text style={styles.text}>Your travel diary is empty.</Text> : null
                }
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('TripDetails', { tripId: item.id })} accessibilityRole="button">
                        {item.photo_url ? <Image source={{ uri: item.photo_url }} style={styles.image} accessibilityLabel={item.place_name} /> : null}
                        <Text style={styles.name}>{item.place_name}</Text>
                        <Text style={styles.text}>{item.country}</Text>
                        <Text style={styles.text}>{item.visit_date}</Text>
                    </TouchableOpacity>
                )}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { flexGrow: 1, padding: 24 },
    header: { marginBottom: 24 },
    title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginBottom: 16 },
    card: { backgroundColor: colors.white, padding: 16, borderRadius: 8, marginBottom: 16 },
    image: { height: 180, width: '100%', borderRadius: 8, marginBottom: 12 },
    name: { fontSize: 20, fontWeight: '600', color: colors.text, marginBottom: 8 },
    text: { fontSize: 16, lineHeight: 24, color: colors.muted },
    error: { color: '#A32222', fontSize: 16, marginTop: 16, marginBottom: 8 },
});

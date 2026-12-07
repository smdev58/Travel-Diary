import AppButton from '../components/AppButton';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { useAuth } from '../context/AuthContext';
import { createTrip, getTrip, updateTrip, uploadPhoto } from '../api/trips';
import { formatDate, validateTrip } from '../utils/trip-validation';
import { colors } from '../theme';

export default function TripFormScreen({ route, navigation }) {
    const tripId = route.params?.tripId;
    const { user } = useAuth();
    const [place, setPlace] = useState('');
    const [country, setCountry] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(new Date());
    const [visitAgain, setVisitAgain] = useState(false);
    const [showDate, setShowDate] = useState(false);
    const [photo, setPhoto] = useState(null);
    const [photoPath, setPhotoPath] = useState(null);
    const [photoUrl, setPhotoUrl] = useState(null);
    const [loading, setLoading] = useState(Boolean(tripId));
    const [loadError, setLoadError] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [picking, setPicking] = useState(false);
    const [reload, setReload] = useState(0);
    const saving = useRef(false);

    useEffect(() => {
        if (!tripId) return;
        const controller = new AbortController();
        setLoading(true);
        setLoadError('');
        getTrip(tripId, user.id, controller.signal)
            .then(trip => {
                if (controller.signal.aborted) return;
                if (!trip) throw new Error('This trip is unavailable.');
                setPlace(trip.place_name);
                setCountry(trip.country);
                setDescription(trip.description);
                const [year, month, day] = trip.visit_date.split('-').map(Number);
                setDate(new Date(year, month - 1, day));
                setVisitAgain(trip.would_visit_again);
                setPhotoPath(trip.photo_path);
                setPhotoUrl(trip.photo_url);
            })
            .catch(err => {
                if (!controller.signal.aborted) setLoadError(err.message);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [tripId, user.id, reload]);

    async function choosePhoto() {
        setPicking(true);
        setError('');
        try {
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permission.granted) {
                setError('Allow photo access in your phone settings to choose a photo.');
                return;
            }
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                quality: 0.8,
            });
            if (result.canceled) return;
            const image = result.assets[0];
            const actions = image.width > 1400 ? [{ resize: { width: 1400 } }] : [];
            const converted = await manipulateAsync(image.uri, actions, {
                compress: 0.75,
                format: SaveFormat.JPEG,
                base64: true,
            });
            setPhoto(converted);
        } catch {
            setError('Could not open this photo. Please try another one.');
        } finally {
            setPicking(false);
        }
    }

    async function saveTrip() {
        if (saving.current || picking) return;
        const values = {
            place_name: place.trim(),
            country: country.trim(),
            description: description.trim(),
            visit_date: formatDate(date),
            would_visit_again: visitAgain,
        };
        const validationError = validateTrip(values);
        setError(validationError);
        if (validationError) return;

        saving.current = true;
        setBusy(true);
        try {
            let path = photoPath;
            if (photo) {
                path = await uploadPhoto(user.id, photo.base64);
                setPhotoPath(path);
                setPhotoUrl(photo.uri);
                setPhoto(null);
            }
            values.photo_path = path;
            let savedTrip;
            if (tripId) {
                if (path) values.photo_url = null;
                savedTrip = await updateTrip(tripId, user.id, values);
            } else {
                savedTrip = await createTrip(values);
            }
            saving.current = false;
            if (navigation.isFocused()) navigation.replace('TripDetails', { tripId: savedTrip.id });
        } catch (err) {
            setError(err.message || 'Could not save your trip. Please try again.');
        } finally {
            saving.current = false;
            setBusy(false);
        }
    }

    if (loading) {
        return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
    }
    if (loadError) {
        return (
            <View style={styles.center}>
                <Text style={styles.error} accessibilityRole="alert">{loadError}</Text>
                <AppButton title="Try again" onPress={() => setReload(value => value + 1)} />
            </View>
        );
    }

    const preview = photo?.uri || photoUrl;

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <Text style={styles.label}>Place name</Text>
                    <TextInput style={styles.input} value={place} onChangeText={setPlace} accessibilityLabel="Place name" editable={!busy} maxLength={80} />
                    <Text style={styles.label}>Country</Text>
                    <TextInput style={styles.input} value={country} onChangeText={setCountry} accessibilityLabel="Country" editable={!busy} maxLength={60} />
                    <Text style={styles.label}>Description</Text>
                    <TextInput style={[styles.input, styles.description]} value={description} onChangeText={setDescription} accessibilityLabel="Description" editable={!busy} multiline maxLength={1000} />
                    <Text style={styles.label}>Visit date: {formatDate(date)}</Text>
                    <AppButton title="Choose date" onPress={() => setShowDate(true)} disabled={busy} color={colors.primary} />
                    {showDate && <>
                        <DateTimePicker value={date} mode="date" maximumDate={new Date()} onChange={(event, selected) => {
                            if (Platform.OS === 'android') setShowDate(false);
                            if (selected) setDate(selected);
                        }} />
                        {Platform.OS === 'ios' && <AppButton title="Done" onPress={() => setShowDate(false)} />}
                    </>}
                    <View style={styles.row}>
                        <Text style={styles.label}>Would visit again</Text>
                        <Switch value={visitAgain} onValueChange={setVisitAgain} disabled={busy} accessibilityLabel="Would visit again" trackColor={{ false: colors.border, true: colors.primary }} />
                    </View>
                    {preview ? <Image source={{ uri: preview }} style={styles.photo} accessibilityLabel="Trip photo" /> : null}
                    <AppButton title={picking ? 'Opening photos...' : 'Choose photo'} onPress={choosePhoto} disabled={busy || picking} color={colors.primary} />
                    {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
                    <View style={styles.save}>
                        <AppButton title={busy ? 'Saving trip...' : 'Save trip'} onPress={saveTrip} disabled={busy || picking} color={colors.primary} />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24, paddingBottom: 40 },
    center: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background },
    label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16, fontSize: 16, color: colors.text, backgroundColor: colors.white, marginBottom: 20 },
    description: { minHeight: 120, textAlignVertical: 'top' },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 24, backgroundColor: colors.softGreen, padding: 16, borderRadius: 16 },
    photo: { width: '100%', height: 220, borderRadius: 20, marginBottom: 16 },
    error: { color: '#A32222', fontSize: 16, marginVertical: 16 },
    save: { marginTop: 24 },
});

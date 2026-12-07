import { decode } from 'base64-arraybuffer';
import { supabase } from './supabase';

export async function getTrips(userId, signal) {
    const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('owner_id', userId)
        .order('visit_date', { ascending: false })
        .order('created_at', { ascending: false })
        .abortSignal(signal);
    if (error) throw error;
    return Promise.all(data.map(addPhotoUrl));
}

export async function getTrip(id, userId, signal) {
    const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('id', id)
        .eq('owner_id', userId)
        .abortSignal(signal)
        .maybeSingle();
    if (error) throw error;
    return data ? addPhotoUrl(data) : null;
}

async function addPhotoUrl(trip) {
    if (!trip.photo_path) return trip;
    const { data, error } = await supabase.storage
        .from('trip-photos')
        .createSignedUrl(trip.photo_path, 3600);
    if (error) throw new Error('Could not load a trip photo. Please try again.');
    return { ...trip, photo_url: data.signedUrl };
}

export async function uploadPhoto(userId, base64) {
    const bytes = decode(base64);
    if (bytes.byteLength > 5 * 1024 * 1024) {
        throw new Error('Choose a smaller photo. The limit is 5 MB.');
    }
    const path = userId + '/' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.jpg';
    const { error } = await supabase.storage
        .from('trip-photos')
        .upload(path, bytes, { contentType: 'image/jpeg' });
    if (error) throw error;
    return path;
}

export async function createTrip(values) {
    const { data, error } = await supabase.from('trips').insert(values).select().single();
    if (error) throw error;
    return data;
}

export async function updateTrip(id, userId, values) {
    const { data, error } = await supabase.from('trips')
        .update(values).eq('id', id).eq('owner_id', userId).select().single();
    if (error) throw error;
    return data;
}

export async function deleteTrip(id, userId) {
    const { data, error } = await supabase.from('trips')
        .delete().eq('id', id).eq('owner_id', userId).select().single();
    if (error) throw error;
    if (data.photo_path) {
        try {
            const { error: photoError } = await supabase.storage.from('trip-photos').remove([data.photo_path]);
            if (photoError) throw photoError;
        } catch {
            return 'The trip was deleted, but its photo could not be removed from storage.';
        }
    }
    return '';
}

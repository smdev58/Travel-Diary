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
    return data;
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
    return data;
}

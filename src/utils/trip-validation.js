export function formatDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
}

export function validateTrip(values) {
    if (values.place_name.length < 3 || values.place_name.length > 80) {
        return 'Place name must contain 3 to 80 characters.';
    }
    if (values.country.length < 2 || values.country.length > 60) {
        return 'Country must contain 2 to 60 characters.';
    }
    if (values.description.length < 10 || values.description.length > 1000) {
        return 'Description must contain 10 to 1000 characters.';
    }
    if (!values.visit_date || values.visit_date > formatDate(new Date())) {
        return 'Choose a visit date up to today.';
    }
    return '';
}

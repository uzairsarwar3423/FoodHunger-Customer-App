import { format } from 'date-fns';

export const formatCurrency = (amount) => {
    return `Rs. ${new Intl.NumberFormat('en-IN').format(amount)}`;
};

export const formatDate = (date) => {
    return format(new Date(date), 'MMM dd, yyyy');
};

export const formatTime = (date) => {
    return format(new Date(date), 'h:mm b');
};

export const formatDistance = (meters) => {
    if (meters < 1000) {
        return `${meters} m`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
};

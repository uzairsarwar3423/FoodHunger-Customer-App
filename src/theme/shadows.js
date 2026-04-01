import { Platform } from 'react-native';
import colors from './colors';

export const shadows = {
    sm: {
        ...Platform.select({
            ios: {
                shadowColor: colors.black,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.18,
                shadowRadius: 1.0,
            },
            android: {
                elevation: 1,
            },
        }),
    },
    md: {
        ...Platform.select({
            ios: {
                shadowColor: colors.black,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    lg: {
        ...Platform.select({
            ios: {
                shadowColor: colors.black,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.30,
                shadowRadius: 4.65,
            },
            android: {
                elevation: 6,
            },
        }),
    },
};

export default shadows;

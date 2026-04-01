import { colors } from '../theme';

export const Colors = {
    light: {
        text: colors.textPrimary,
        background: colors.background,
        tint: colors.primary[500],
        icon: colors.gray[400],
        tabIconDefault: colors.gray[400],
        tabIconSelected: colors.primary[500],
    },
    dark: {
        text: colors.white,
        background: colors.black,
        tint: colors.primary[400],
        icon: colors.gray[500],
        tabIconDefault: colors.gray[500],
        tabIconSelected: colors.primary[400],
    },
};

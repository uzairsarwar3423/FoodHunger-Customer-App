import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export function IconSymbol({ name, size, color }) {
    // Map some common names used in templates to MaterialCommunityIcons names
    const iconMap = {
        'house.fill': 'home',
        'paperplane.fill': 'send',
        'chevron.right': 'chevron-right',
    };

    const iconName = iconMap[name] || name;

    return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
}

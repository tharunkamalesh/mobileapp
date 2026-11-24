import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RescueStatus } from '../../types';

interface StatusBadgeProps {
  status: RescueStatus | 'Available' | 'Pending' | 'Adopted' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Rejected' | 'Approved';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getColors = () => {
    switch (status) {
      case 'Pending':
        return { bg: '#FEF3C7', text: '#D97706' }; // Amber
      case 'Accepted':
      case 'Rescue In Progress':
      case 'Confirmed':
        return { bg: '#DBEAFE', text: '#2563EB' }; // Blue
      case 'Rescued':
      case 'Completed':
      case 'Adopted':
      case 'Approved':
        return { bg: '#D1FAE5', text: '#059669' }; // Emerald
      case 'Available':
        return { bg: '#E0E7FF', text: '#4F46E5' }; // Indigo
      case 'Cancelled':
      case 'Rejected':
        return { bg: '#FEE2E2', text: '#DC2626' }; // Red
      default:
        return { bg: '#F3F4F6', text: '#4B5563' };
    }
  };

  const { bg, text } = getColors();

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: text }]}>{status}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

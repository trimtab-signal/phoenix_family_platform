// Type definitions for the Family Connection Platform

export interface User {
  id: string;
  username: string;
  email?: string;
  isAuthenticated: boolean;
}

export interface FamilyProfile {
  id: string;
  family_name: string;
  family_type:
    | 'nuclear'
    | 'coparenting'
    | 'single_parent'
    | 'blended'
    | 'extended'
    | 'chosen_family';
  parent_count: number;
  child_count: number;
  adult_count: number;
  senior_count: number;
  created_by: string;
}

export interface TemperatureLevel {
  name: string;
  color: string;
  emoji: string;
}

export interface HeatmapData {
  user_id: string;
  temperature_level: number;
}

export interface Game {
  id: string;
  name: string;
  emoji: string;
}

export interface Insight {
  title: string;
  description: string;
  recommendations?: string[];
}

export interface EmotionOption {
  emoji: string;
  name: string;
  desc: string;
}

export interface EmergencyContact {
  id: string;
  contact_name: string;
  relationship: string;
  phone_primary: string;
  phone_secondary?: string;
  email?: string;
  address?: string;
  priority_level: 'high' | 'medium' | 'low';
  notes?: string;
  family_profile_id: string;
  created_by: string;
}

export interface TabInfo {
  icon: React.ReactElement;
  label: string;
  id: number;
}

export interface ThemeConfig {
  palette: {
    mode: 'light' | 'dark';
    primary: { main: string; light: string; dark: string };
    secondary: { main: string; light: string; dark: string };
    success: { main: string };
    warning: { main: string };
    error: { main: string };
    background: { default: string; paper: string };
  };
  name: string;
}

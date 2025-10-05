// Enhanced API response types for better type safety

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface User {
  id: string;
  username: string;
  email?: string;
  isAuthenticated: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AuthResponse {
  user: User;
  token?: string;
  expires_at?: string;
}

export interface TemperatureData {
  id: number;
  user_a_id?: number;
  user_b_id?: number;
  member1?: string;
  member2?: string;
  temperature_level?: number;
  temperature?: number;
  reason?: string;
  notes?: string;
  timestamp?: string;
  recorded_date?: string;
  interaction_type?: string;
  interaction_description?: string;
}

export interface LearningInsight {
  id: string;
  title: string;
  description: string;
  recommendations?: string[];
  confidence_score: number;
  created_at: string;
  category:
    | 'family_dynamics'
    | 'communication'
    | 'emotion'
    | 'behavior'
    | 'schedule';
}

export interface Game {
  id: string;
  name: string;
  emoji: string;
  description?: string;
  difficulty_level: 'easy' | 'medium' | 'hard';
  category: 'cognitive' | 'emotional' | 'social' | 'educational';
  min_age?: number;
  max_age?: number;
  estimated_duration_minutes?: number;
}

export interface FamilyMember {
  id: string;
  username: string;
  role: 'parent' | 'child' | 'guardian' | 'adult' | 'senior';
  age?: number;
  avatar_url?: string;
  preferences?: {
    theme?: string;
    notifications?: boolean;
    privacy_level?: 'open' | 'limited' | 'private';
  };
}

export interface EmotionEntry {
  id: string;
  child_name: string;
  emotion: string;
  emotion_level: number; // 1-10 scale
  notes?: string;
  timestamp: string;
  triggers?: string[];
  activities_before?: string[];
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
  created_at: string;
  updated_at: string;
  settings?: {
    privacy_mode?: boolean;
    ai_insights_enabled?: boolean;
    data_sharing_consent?: boolean;
  };
}

export interface HeatmapData {
  user_id: string;
  username: string;
  temperature_level: number;
  last_updated: string;
  trend?: 'increasing' | 'decreasing' | 'stable';
}

export interface RecommendationFeedback {
  recommendation_id: string;
  user_id: string;
  feedback_type: 'helpful' | 'not_helpful' | 'implemented' | 'ignored';
  rating: number; // 1-5 scale
  comments?: string;
  timestamp: string;
}

// API endpoint specific types
export interface UsersApiResponse extends ApiResponse<FamilyMember[]> {}
export interface TemperaturesApiResponse
  extends ApiResponse<TemperatureData[]> {}
export interface LearningInsightsApiResponse
  extends ApiResponse<LearningInsight[]> {}
export interface GamesApiResponse extends ApiResponse<Game[]> {}
export interface AuthApiResponse extends ApiResponse<AuthResponse> {}
export interface HeatmapApiResponse
  extends ApiResponse<{ heatmap: HeatmapData[] }> {}

// Form types
export interface LoginFormData {
  username: string;
  password: string;
}

export interface RegisterFormData {
  username: string;
  email: string;
  password: string;
  confirm_password?: string;
}

export interface EmotionFormData {
  childName: string;
  emotion: string;
  notes: string;
  emotion_level?: number;
}

// Error types
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
}

// Theme and UI types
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

export interface TemperatureLevel {
  name: string;
  color: string;
  emoji: string;
}

export interface TabInfo {
  icon: React.ReactElement;
  label: string;
  id: number;
}

// Zustand store types
export interface AppStoreState {
  user: User;
  currentTab: number;
  theme: string;
  isLoading: boolean;
  familyMembers: FamilyMember[];
  temperatureData: TemperatureData[];
  messages: any[];
}

export interface AppStoreActions {
  setUser: (user: User) => void;
  setCurrentTab: (tab: number) => void;
  setTheme: (theme: string) => void;
  setIsLoading: (loading: boolean) => void;
  setFamilyMembers: (members: FamilyMember[]) => void;
  setTemperatureData: (data: TemperatureData[]) => void;
  setMessages: (messages: any[]) => void;
  loginUser: (username: string) => void;
  logoutUser: () => void;
}

export interface AppStore extends AppStoreState, AppStoreActions {}

// Component prop types
export interface AppHeaderProps {
  user: User;
  selectedFamilyProfile?: FamilyProfile | null;
  onLogout: () => void;
}

export interface AuthComponentProps {
  onLogin: (user: User) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export interface MainContentProps {
  user?: User;
  familyProfile?: FamilyProfile;
}

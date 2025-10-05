import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  UsersApiResponse,
  TemperaturesApiResponse,
  LearningInsightsApiResponse,
  AuthApiResponse,
  HeatmapApiResponse,
  FamilyMember,
  TemperatureData,
  LearningInsight,
  LoginFormData,
  RegisterFormData,
  ApiResponse,
} from '../types/api';

// Hugging Face AI types
export interface EmotionAnalysis {
  primary_emotion: string;
  emotion_scores: Record<string, number>;
  sentiment_score: number;
  confidence: number;
  detected_issues: string[];
  recommendations: string[];
  timestamp: string;
}

export interface FamilyAdviceResponse {
  advice: string;
  question?: string;
  context_used: Record<string, any>;
  timestamp: string;
}

export interface CommunicationAnalysis {
  overall_sentiment: {
    average: number;
    trend: string;
    volatility: number;
  };
  quality_metrics: {
    responsiveness: number;
    empathy_level: number;
    conflict_resolution: number;
    emotional_support: number;
    clarity: number;
  };
  ai_insights: string[];
}

export interface AIInsight {
  insight_id: string;
  family_member: string;
  insight_type: string;
  title: string;
  description: string;
  confidence: number;
  urgency: string;
  suggested_actions: string[];
  data_sources: string[];
  timestamp: string;
}

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// API client with enhanced error handling
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for consistent error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Query keys with TypeScript
export const queryKeys = {
  temperatures: ['temperatures'] as const,
  users: ['users'] as const,
  learningInsights: ['learning', 'insights'] as const,
  familyMembers: ['family', 'members'] as const,
  heatmap: ['temperature', 'heatmap'] as const,
} as const;

// Temperature data hook with proper typing
export const useTemperatures = () => {
  return useQuery<TemperatureData[], Error>({
    queryKey: queryKeys.temperatures,
    queryFn: async (): Promise<TemperatureData[]> => {
      const response =
        await apiClient.get<TemperaturesApiResponse>('/temperatures');
      return response.data.data || [];
    },
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 5000, // Consider data stale after 5 seconds
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

// Users data hook with proper typing
export const useUsers = () => {
  return useQuery<FamilyMember[], Error>({
    queryKey: queryKeys.users,
    queryFn: async (): Promise<FamilyMember[]> => {
      const response = await apiClient.get<UsersApiResponse>('/users');
      return response.data.data || [];
    },
    staleTime: 60000, // Users don't change as frequently
    retry: 2,
  });
};

// Learning insights hook with proper typing
export const useLearningInsights = () => {
  return useQuery<LearningInsight[], Error>({
    queryKey: queryKeys.learningInsights,
    queryFn: async (): Promise<LearningInsight[]> => {
      const response =
        await apiClient.get<LearningInsightsApiResponse>('/learning/insights');
      return response.data.data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};

// Heatmap data hook
export const useHeatmap = () => {
  return useQuery({
    queryKey: queryKeys.heatmap,
    queryFn: async () => {
      const response = await apiClient.get<HeatmapApiResponse>(
        '/temperature/heatmap'
      );
      return response.data.data?.heatmap || [];
    },
    refetchInterval: 60000, // Refetch every minute
    staleTime: 30000,
  });
};

// Authentication mutations with proper typing
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation<AuthApiResponse['data'], Error, LoginFormData>({
    mutationFn: async (loginData: LoginFormData) => {
      const response = await apiClient.post<AuthApiResponse>(
        '/auth/login',
        loginData
      );
      return response.data.data;
    },
    onSuccess: () => {
      // Invalidate and refetch user-related queries after login
      queryClient.invalidateQueries({ queryKey: queryKeys.users });
      queryClient.invalidateQueries({ queryKey: queryKeys.familyMembers });
    },
  });
};

export const useRegister = () => {
  return useMutation<ApiResponse, Error, RegisterFormData>({
    mutationFn: async (registerData: RegisterFormData) => {
      const response = await apiClient.post<ApiResponse>(
        '/auth/register',
        registerData
      );
      return response.data;
    },
  });
};

// Emotion tracking mutation
export const useAddEmotion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (emotionData: {
      child_name: string;
      emotion: string;
      notes: string;
    }) => {
      const response = await apiClient.post('/kids/emotions', emotionData);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate emotions-related queries
      queryClient.invalidateQueries({ queryKey: ['emotions'] });
    },
  });
};

// Recommendation feedback mutation
export const useRecordFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (feedbackData: {
      recommendation_id: string;
      feedback_type: string;
      rating: number;
      comments?: string;
    }) => {
      const response = await apiClient.post(
        '/learning/record-feedback',
        feedbackData
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.learningInsights });
    },
  });
};

// Custom hook for API status checking
export const useApiStatus = () => {
  return useQuery({
    queryKey: ['api-status'],
    queryFn: async () => {
      const response = await apiClient.get('/');
      return response.data;
    },
    staleTime: 30000,
    retry: 1,
  });
};

// =============================================================================
// HUGGING FACE AI HOOKS
// =============================================================================

// Emotion Analysis Hook
export const useEmotionAnalysis = () => {
  return useMutation<
    EmotionAnalysis,
    Error,
    { text: string; family_id?: string }
  >({
    mutationFn: async ({ text, family_id }) => {
      const { data } = await axios.post<EmotionAnalysis>(
        '/api/ai/analyze-emotion',
        {
          text,
          family_id,
        }
      );
      return data;
    },
  });
};

// Family Advice Hook
export const useFamilyAdvice = () => {
  return useMutation<
    FamilyAdviceResponse,
    Error,
    { question?: string; context?: Record<string, any> }
  >({
    mutationFn: async ({ question, context }) => {
      const { data } = await axios.post<FamilyAdviceResponse>(
        '/api/ai/family-advice',
        {
          question,
          context,
        }
      );
      return data;
    },
  });
};

// Communication Analysis Hook
export const useCommunicationAnalysis = () => {
  return useMutation<
    CommunicationAnalysis,
    Error,
    { family_id: string; days?: number }
  >({
    mutationFn: async ({ family_id, days = 7 }) => {
      const { data } = await axios.post<CommunicationAnalysis>(
        '/api/ai/communication-analysis',
        {
          family_id,
          days,
        }
      );
      return data;
    },
  });
};

// AI Family Insights Hook - Updated to use positive communication trends
export const useAIInsights = (family_id?: string) => {
  return useQuery<
    {
      positive_communication_trends: Array<{
        type: string;
        title: string;
        description: string;
        insight: string;
        confidence: number;
      }>;
      total_insights: number;
      analysis_timestamp: string;
    },
    Error
  >({
    queryKey: ['ai-insights', 'positive-communication-trends'],
    queryFn: async () => {
      const { data } = await apiClient.get(
        '/ai/insights/positive-communication-trends'
      );
      return data;
    },
    enabled: true,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // 10 minutes
  });
};

// Top Engagement Activities Hook
export const useTopEngagementActivities = () => {
  return useQuery<
    {
      top_engagement_activities: Array<{
        activity: string;
        engagement_score: number;
        total_sessions: number;
        peak_time: string;
        description: string;
        insight: string;
      }>;
      family_insights: Array<{
        type: string;
        title: string;
        description: string;
        insight: string;
        confidence: number;
      }>;
      total_analyzed_activities: number;
      analysis_timestamp: string;
    },
    Error
  >({
    queryKey: ['ai-insights', 'top-engagement-activities'],
    queryFn: async () => {
      const { data } = await apiClient.get(
        '/ai/insights/top-engagement-activities'
      );
      return data;
    },
    enabled: true,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // 10 minutes
  });
};

// AI Service Status Hook
export const useAIStatus = () => {
  return useQuery<
    {
      status: string;
      capabilities: string[];
      models_loaded: Record<string, boolean>;
    },
    Error
  >({
    queryKey: ['ai-status'],
    queryFn: async () => {
      const { data } = await axios.get('/api/ai/status');
      return data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 5 * 60 * 1000, // 5 minutes
  });
};

// Enhanced Chatbot Hook
export const useEnhancedChatbot = () => {
  return useMutation<
    {
      response: string;
      emotion_analysis?: EmotionAnalysis;
      suggested_followups?: string[];
    },
    Error,
    {
      message: string;
      family_id?: string;
      context?: Record<string, any>;
    }
  >({
    mutationFn: async ({ message, family_id, context }) => {
      const { data } = await axios.post('/api/ai/enhanced-chatbot', {
        message,
        family_id,
        context,
      });
      return data;
    },
  });
};

// Real-time Emotion Analysis Hook (for typing indicators)
export const useRealtimeEmotionAnalysis = () => {
  return useMutation<
    { primary_emotion: string; confidence: number; sentiment_score: number },
    Error,
    { text: string }
  >({
    mutationFn: async ({ text }) => {
      const { data } = await axios.post('/api/ai/analyze-emotion', {
        text,
        quick_analysis: true,
      });
      return {
        primary_emotion: data.primary_emotion,
        confidence: data.confidence,
        sentiment_score: data.sentiment_score,
      };
    },
  });
};

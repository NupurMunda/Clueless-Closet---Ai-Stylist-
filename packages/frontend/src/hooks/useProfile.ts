import { useState, useEffect, useCallback } from 'react';
import { profileApi } from '../services/apiClient';
import type { UserProfile, UpdateProfileRequest, AnalyzeProfileRequest } from '@clueless-closet/shared';

export const useProfile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await profileApi.get();
      const data = response.data;

      setProfile({
        name: data.user.username,
        photo: data.user.photo,
        preferences: data.user.preferences || '',
        analysis: data.analysis,
      });
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch profile:', err);
      setError(err.response?.data?.error || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (data: UpdateProfileRequest): Promise<void> => {
    await profileApi.update(data);
    await fetchProfile();
  };

  const analyzeProfile = async (data: AnalyzeProfileRequest): Promise<string> => {
    const response = await profileApi.analyze(data);
    await fetchProfile();
    return response.data.jobId;
  };

  return {
    profile,
    loading,
    error,
    updateProfile,
    analyzeProfile,
    refresh: fetchProfile,
  };
};

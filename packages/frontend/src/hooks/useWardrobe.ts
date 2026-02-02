import { useState, useEffect, useCallback } from 'react';
import { wardrobeApi } from '../services/apiClient';
import type { ClothingItem, CreateWardrobeItemRequest, UpdateWardrobeItemRequest } from '@clueless-closet/shared';

export const useWardrobe = () => {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWardrobe = useCallback(async () => {
    try {
      setLoading(true);
      const response = await wardrobeApi.getAll();
      setItems(response.data.items);
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch wardrobe:', err);
      setError(err.response?.data?.error || 'Failed to load wardrobe');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWardrobe();
  }, [fetchWardrobe]);

  const addItem = async (data: CreateWardrobeItemRequest): Promise<{ item: ClothingItem; jobId: string | null }> => {
    const response = await wardrobeApi.create(data);
    await fetchWardrobe();
    return response.data;
  };

  const updateItem = async (id: string, data: UpdateWardrobeItemRequest): Promise<void> => {
    await wardrobeApi.update(id, data);
    await fetchWardrobe();
  };

  const deleteItem = async (id: string): Promise<void> => {
    await wardrobeApi.delete(id);
    await fetchWardrobe();
  };

  const regenerateTryOn = async (id: string): Promise<string> => {
    const response = await wardrobeApi.regenerateTryOn(id);
    return response.data.jobId;
  };

  return {
    items,
    loading,
    error,
    addItem,
    updateItem,
    deleteItem,
    regenerateTryOn,
    refresh: fetchWardrobe,
  };
};

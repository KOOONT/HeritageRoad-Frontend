import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery } from '@tanstack/react-query';

import { HeritageLocationsResponse } from '../../types';

const STORAGE_KEY = 'heritageLocations:v1';
const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

type StoredLocations = { etag: string | null; data: HeritageLocationsResponse };

const readStored = async (): Promise<StoredLocations | null> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredLocations) : null;
  } catch {
    return null;
  }
};

/**
 * 좌표가 있는 국보·보물·사적 전체 목록(약 2,300건).
 * 휴대폰에 저장해 두고, 서버 목록이 바뀌었을 때만(ETag) 새로 받는다.
 * 네트워크가 안 되면 저장해 둔 목록을 그대로 쓴다.
 */
const fetchLocations = async (): Promise<HeritageLocationsResponse> => {
  const stored = await readStored();
  try {
    const response = await fetch(`${apiBaseUrl}/api/v1/heritage/locations`, {
      headers: stored?.etag ? { 'If-None-Match': stored.etag } : undefined,
    });
    if (response.status === 304 && stored) {
      return stored.data;
    }
    if (!response.ok) {
      throw new Error(`locations ${response.status}`);
    }
    const data = (await response.json()) as HeritageLocationsResponse;
    const etag = response.headers.get('etag');
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ etag, data })).catch(() => {});
    return data;
  } catch (error) {
    if (stored) {
      return stored.data;
    }
    throw error;
  }
};

export const useHeritageLocations = () =>
  useQuery({
    queryKey: ['heritageLocations'],
    queryFn: fetchLocations,
    staleTime: 6 * 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 2,
  });

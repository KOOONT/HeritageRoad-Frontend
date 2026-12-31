import { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useDispatch } from 'react-redux';

import { STORAGE_KEYS } from '../../constants/storageKeys';
import { setMissionWeeks } from '../../redux/slices/missionsSlice';
import { setPalaceFound } from '../../redux/slices/palacesSlice';
import { setProfile } from '../../redux/slices/profileSlice';
import { setQuests } from '../../redux/slices/questsSlice';
import { setQuizDays } from '../../redux/slices/quizSlice';
import { setRoads } from '../../redux/slices/roadsSlice';
import { setSavedItems } from '../../redux/slices/savedSlice';
import { setVisits } from '../../redux/slices/visitsSlice';
import {
  Backup,
  mergeRecords,
  parseBackup,
  ParsedBackup,
  photosOf,
  Records,
  stringifyBackup,
} from '../../utils/backup';
import { readPhoto, writePhoto } from '../../utils/photos';
import { forgetRecords } from '../../utils/restore';
import { t } from '../../i18n';

const readRecords = async (): Promise<Records> => {
  const stored = Object.fromEntries(await AsyncStorage.multiGet(Object.values(STORAGE_KEYS)));
  const read = <T>(key: string, empty: T): T => {
    const raw = stored[key];
    return raw ? (JSON.parse(raw) as T) : empty;
  };
  return {
    profile: read(STORAGE_KEYS.profile, {}),
    visits: read(STORAGE_KEYS.visits, []),
    saved: read(STORAGE_KEYS.saved, []),
    roads: read(STORAGE_KEYS.roads, []),
    quests: { progress: {}, done: {}, ...read<Partial<Records['quests']>>(STORAGE_KEYS.quests, {}) },
    missions: read(STORAGE_KEYS.missions, {}),
    quiz: read(STORAGE_KEYS.quiz, {}),
    palaces: read(STORAGE_KEYS.palaces, {}),
  };
};

const fileName = (time: number) => {
  const date = new Date(time);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `heritage-road-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
};

/** 기록 백업. 파일은 기기 안에서 만들고, 어디에 둘지는 공유 창에서 사용자가 고른다. */
export const useBackup = () => {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);

  const whileBusy = async <T>(work: () => Promise<T>) => {
    setBusy(true);
    try {
      return await work();
    } finally {
      setBusy(false);
    }
  };

  /** 백업 파일을 만들어 공유 창을 연다. */
  const exportBackup = () =>
    whileBusy(async () => {
      const createdAt = Date.now();
      const records = await readRecords();
      const photos: Backup['photos'] = {};
      for (const name of photosOf(records)) {
        const content = await readPhoto(name);
        if (content) photos[name] = content;
      }
      const uri = `${FileSystem.cacheDirectory}${fileName(createdAt)}`;
      await FileSystem.writeAsStringAsync(uri, stringifyBackup({ createdAt, records, photos }));
      try {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/json',
          UTI: 'public.json',
          dialogTitle: t('백업 파일 만들기'),
        });
      } finally {
        await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {});
      }
    });

  /** 백업 파일을 고르게 하고 읽는다. 고르지 않으면 null */
  const openBackup = () =>
    whileBusy(async (): Promise<ParsedBackup | null> => {
      // Android는 파일 앱마다 JSON을 다르게 알려줘서 모든 파일에서 고르게 한다.
      const picked = await DocumentPicker.getDocumentAsync({ type: ['application/json', '*/*'] });
      const file = picked.canceled ? undefined : picked.assets[0];
      if (!file) return null;
      try {
        return parseBackup(await FileSystem.readAsStringAsync(file.uri));
      } catch {
        // 사진처럼 글이 아닌 파일
        return { result: 'invalid' };
      } finally {
        FileSystem.deleteAsync(file.uri, { idempotent: true }).catch(() => {});
      }
    });

  /** 백업을 지금 기록에 합친다. */
  const restoreBackup = ({ records, photos }: Backup) =>
    whileBusy(async () => {
      const merged = mergeRecords(await readRecords(), records);
      for (const name of photosOf(merged)) {
        if (photos[name]) await writePhoto(name, photos[name]);
      }
      await AsyncStorage.multiSet([
        [STORAGE_KEYS.profile, JSON.stringify(merged.profile)],
        [STORAGE_KEYS.visits, JSON.stringify(merged.visits)],
        [STORAGE_KEYS.saved, JSON.stringify(merged.saved)],
        [STORAGE_KEYS.roads, JSON.stringify(merged.roads)],
        [STORAGE_KEYS.quests, JSON.stringify(merged.quests)],
        [STORAGE_KEYS.missions, JSON.stringify(merged.missions)],
        [STORAGE_KEYS.quiz, JSON.stringify(merged.quiz)],
        [STORAGE_KEYS.palaces, JSON.stringify(merged.palaces)],
      ]);
      forgetRecords();
      dispatch(setProfile(merged.profile));
      dispatch(setVisits(merged.visits));
      dispatch(setSavedItems(merged.saved));
      dispatch(setRoads(merged.roads));
      dispatch(setQuests(merged.quests));
      dispatch(setMissionWeeks(merged.missions));
      dispatch(setQuizDays(merged.quiz));
      dispatch(setPalaceFound(merged.palaces));
    });

  return { busy, exportBackup, openBackup, restoreBackup };
};

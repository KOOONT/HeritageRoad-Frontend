import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useFocusEffect } from 'expo-router';
import * as Speech from 'expo-speech';

import { toEnglishSpeech, toSpeech } from '../../utils/narration';
import { Language, t } from '../../i18n';

const RATE_KEY = 'narrationRate:v1';
const KEEP_AWAKE_TAG = 'narration';

/** 읽는 속도. 1 = 휴대폰 기본 속도 */
export const NARRATION_RATES = [
  { value: 1, label: t('보통') },
  { value: 1.15, label: t('빠르게') },
  { value: 0.85, label: t('느리게') },
];

export type NarrationStatus = 'idle' | 'playing' | 'paused' | 'unsupported' | 'error';

/**
 * 소개 글을 문장 단위로 읽어 준다.
 * Android에는 일시정지가 없어서, 멈출 때 읽던 문장을 기억해 두고 이어 들을 때 그 문장 처음부터 읽는다.
 */
export const useNarration = (sentences: string[], language: Language = 'ko') => {
  const [status, setStatus] = useState<NarrationStatus>('idle');
  const [index, setIndex] = useState(0);
  const [rate, setRate] = useState(1);
  // 멈추거나 다시 시작하면 번호가 바뀐다. 그 전에 걸어 둔 문장에서 늦게 오는 이벤트를 무시한다.
  const session = useRef(0);
  const position = useRef(0);
  const playing = useRef(false);

  const speech = useMemo(() => sentences.map(language === 'en' ? toEnglishSpeech : toSpeech), [sentences, language]);

  useEffect(() => {
    AsyncStorage.getItem(RATE_KEY)
      .then((raw) => {
        const stored = Number(raw);
        if (NARRATION_RATES.some(({ value }) => value === stored)) setRate(stored);
      })
      .catch(() => {});
  }, []);

  const move = useCallback((next: number) => {
    position.current = next;
    setIndex(next);
  }, []);

  const halt = useCallback((next: NarrationStatus) => {
    session.current += 1;
    playing.current = false;
    setStatus(next);
    Speech.stop().catch(() => {});
    deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
  }, []);

  const start = useCallback(
    async (from: number, speed: number) => {
      session.current += 1;
      const current = session.current;
      const isCurrent = () => session.current === current;
      playing.current = true;
      setStatus('playing');
      move(from);

      await Speech.stop().catch(() => {});
      const voices = await Speech.getAvailableVoicesAsync().catch((): Speech.Voice[] => []);
      if (!isCurrent()) return;
      if (voices.length > 0 && !voices.some((voice) => voice.language.toLowerCase().startsWith(language))) {
        halt('unsupported');
        return;
      }
      // 듣는 동안 화면이 자동으로 꺼지면 소리도 끊긴다.
      activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});

      for (let i = from; i < speech.length; i += 1) {
        const isLast = i === speech.length - 1;
        Speech.speak(speech[i], {
          language: language === 'en' ? 'en-US' : 'ko-KR',
          rate: speed,
          onStart: () => {
            if (isCurrent()) move(i);
          },
          onDone: () => {
            if (isCurrent() && isLast) {
              halt('idle');
              move(0);
            }
          },
          onError: () => {
            if (isCurrent()) halt('error');
          },
        });
      }
    },
    [speech, language, move, halt],
  );

  const play = useCallback(() => start(position.current, rate), [start, rate]);
  const pause = useCallback(() => {
    if (playing.current) halt('paused');
  }, [halt]);
  const reset = useCallback(() => {
    halt('idle');
    move(0);
  }, [halt, move]);

  const changeRate = useCallback(() => {
    const at = NARRATION_RATES.findIndex(({ value }) => value === rate);
    const next = NARRATION_RATES[(at + 1) % NARRATION_RATES.length].value;
    setRate(next);
    AsyncStorage.setItem(RATE_KEY, String(next)).catch(() => {});
    if (playing.current) start(position.current, next);
  }, [rate, start]);

  // 다른 화면으로 가거나 앱을 나가면 멈춘다. 돌아와서 이어 들을 수 있다.
  useFocusEffect(useCallback(() => pause, [pause]));
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') pause();
    });
    return () => subscription.remove();
  }, [pause]);

  return { status, index, rate, play, pause, reset, changeRate };
};

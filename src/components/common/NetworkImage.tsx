import React, { ReactNode, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageResizeMode,
  ImageStyle,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { toImageProxyUrl } from '../../utils/imageUrl';

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 800;

type NetworkImageProps = {
  uri?: string | null;
  style: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  resizeMode?: ImageResizeMode;
  proxyWidth?: number;
  children?: ReactNode;
};

const NetworkImage = ({
  uri,
  style,
  imageStyle,
  resizeMode = 'cover',
  proxyWidth = 640,
  children,
}: NetworkImageProps) => {
  const imageUri = toImageProxyUrl(uri, proxyWidth);
  const [isLoading, setIsLoading] = useState(Boolean(imageUri));
  const [hasError, setHasError] = useState(false);
  // 원본 이미지 서버가 간헐적으로 실패하므로, 한 번 실패했다고 바로 대체 아이콘을 띄우지 않고 몇 번 다시 시도한다.
  const [attempt, setAttempt] = useState(0);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showImage = Boolean(imageUri) && !hasError;

  const clearRetryTimer = () => {
    if (retryTimer.current) {
      clearTimeout(retryTimer.current);
      retryTimer.current = null;
    }
  };

  useEffect(() => {
    clearRetryTimer();
    setIsLoading(Boolean(imageUri));
    setHasError(false);
    setAttempt(0);
    return clearRetryTimer;
  }, [imageUri]);

  const handleError = () => {
    if (attempt < MAX_RETRIES) {
      setIsLoading(true);
      clearRetryTimer();
      // key가 바뀌면 Image가 다시 마운트되어 같은 주소를 새로 요청한다.
      retryTimer.current = setTimeout(() => setAttempt((current) => current + 1), RETRY_DELAY_MS * (attempt + 1));
      return;
    }
    setHasError(true);
    setIsLoading(false);
  };

  return (
    <View style={[styles.container, style]}>
      {showImage ? (
        <Image
          key={attempt}
          style={[styles.image, imageStyle]}
          source={{ uri: imageUri as string }}
          resizeMode={resizeMode}
          onLoadStart={() => setIsLoading(true)}
          onLoad={() => setIsLoading(false)}
          onError={handleError}
        />
      ) : (
        <View style={styles.fallback}>
          <Icon name="image-outline" size={28} color="#8A8F98" />
        </View>
      )}
      {children}
      {showImage && isLoading && (
        <View style={styles.loading}>
          <ActivityIndicator color="#0AAAB8" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#ECEFF3',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECEFF3',
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});

export default NetworkImage;

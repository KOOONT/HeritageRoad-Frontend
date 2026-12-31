import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

/** 프로필과 방문 일기의 사진. 앱 안에만 두고 서버로 보내지 않는다. */
const PHOTO_DIR = `${FileSystem.documentDirectory}photos/`;
const PHOTO_NAME = /^[a-z0-9]{6,40}\.jpg$/;
/** 화면과 백업 파일에 알맞게 줄이는 크기(긴 쪽) */
const MAX_PHOTO_PX = 1280;
const PROFILE_PHOTO_PX = 512;

export type PhotoSource = 'library' | 'camera';
export type PickedPhoto = { result: 'picked'; uri: string } | { result: 'canceled' } | { result: 'denied' };

/** 기록에는 파일 이름만 남긴다. 앱을 업데이트하면 iOS가 앱 폴더의 주소를 바꾸기 때문이다. */
export const photoUri = (name: string) => `${PHOTO_DIR}${name}`;
export const isPhotoName = (name: unknown): name is string => typeof name === 'string' && PHOTO_NAME.test(name);

const ensurePhotoDir = () => FileSystem.makeDirectoryAsync(PHOTO_DIR, { intermediates: true });

const shrink = async ({ uri, width, height }: ImagePicker.ImagePickerAsset, maxPx: number) => {
  const resize = width >= height ? { width: Math.min(width, maxPx) } : { height: Math.min(height, maxPx) };
  const result = await ImageManipulator.manipulateAsync(uri, [{ resize }], {
    compress: 0.75,
    format: ImageManipulator.SaveFormat.JPEG,
  });
  return result.uri;
};

/** 사진 한 장을 고르거나 찍는다. 작게 줄인 임시 파일이라서 쓰려면 keepPhoto로 옮겨야 한다. */
export const pickPhoto = async (source: PhotoSource, { square = false } = {}): Promise<PickedPhoto> => {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 1,
    ...(square ? { allowsEditing: true, aspect: [1, 1] as [number, number] } : {}),
  };
  if (source === 'camera') {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) return { result: 'denied' };
  }
  // 앨범은 시스템 화면에서 고른 한 장만 받으므로 앨범 전체를 볼 권한을 묻지 않는다.
  const picked =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  const asset = picked.canceled ? undefined : picked.assets[0];
  if (!asset) return { result: 'canceled' };
  return { result: 'picked', uri: await shrink(asset, square ? PROFILE_PHOTO_PX : MAX_PHOTO_PX) };
};

/** 임시 사진을 앱 안에 보관하고 파일 이름을 돌려준다. */
export const keepPhoto = async (uri: string) => {
  await ensurePhotoDir();
  const name = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8).padEnd(6, '0')}.jpg`;
  await FileSystem.copyAsync({ from: uri, to: photoUri(name) });
  return name;
};

export const deletePhoto = (name?: string) => {
  if (isPhotoName(name)) FileSystem.deleteAsync(photoUri(name), { idempotent: true }).catch(() => {});
};

/** 백업 파일에 담을 사진 내용. 파일이 없으면 null */
export const readPhoto = (name: string) =>
  FileSystem.readAsStringAsync(photoUri(name), { encoding: FileSystem.EncodingType.Base64 }).catch(() => null);

/** 백업 파일의 사진을 앱 안에 넣는다. 이미 있으면 그대로 둔다. */
export const writePhoto = async (name: string, base64: string) => {
  await ensurePhotoDir();
  if ((await FileSystem.getInfoAsync(photoUri(name))).exists) return;
  await FileSystem.writeAsStringAsync(photoUri(name), base64, { encoding: FileSystem.EncodingType.Base64 });
};

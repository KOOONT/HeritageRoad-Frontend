import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { DEFAULT_PICTURE, PictureId, PROFILE_PICTURES } from '../../constants/profile';
import { Profile } from '../../types';
import { isPhotoName, photoUri } from '../../utils/photos';
import HeritagePicture from './HeritagePicture';

/** 프로필의 둥근 그림. 내 사진이 있으면 사진을, 없으면 고른 유산 그림을 보여준다. */
const Avatar = ({ profile, size }: { profile: Profile; size: number }) => {
  const { photo } = profile;
  const [broken, setBroken] = useState(false);
  const picture: PictureId = PROFILE_PICTURES.find(({ id }) => id === profile.picture)?.id ?? DEFAULT_PICTURE;

  useEffect(() => setBroken(false), [photo]);

  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      {isPhotoName(photo) && !broken ? (
        <Image source={{ uri: photoUri(photo) }} style={styles.photo} onError={() => setBroken(true)} />
      ) : (
        <HeritagePicture id={picture} size={size} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  circle: {
    overflow: 'hidden',
    backgroundColor: '#ECEFF3',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
});

export default Avatar;

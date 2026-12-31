import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useTheme } from '@rneui/themed';

import { STAMP_COLOR } from '../../constants/ui';
import { useVisits } from '../../hooks/visits/useVisits';
import { RoadStop } from '../../types';
import { LatLng } from '../../utils/geo';
import { stopKey } from '../../utils/road';
import { t, translate } from '../../i18n';
import { heritageName } from '../../i18n/heritage';

type Props = {
  stops: RoadStop[];
  height?: number;
  onPressStop?: (stop: RoadStop) => void;
  /** 코스 따라가기: 지금 가는 장소의 순서. 이 장소의 마커를 크게 보여준다. */
  currentIndex?: number;
  /** 코스 따라가기: 코스 전체 대신 이 좌표들이 보이게 맞춘다. 화면을 다시 맞출 때만 새 배열을 준다. */
  focus?: LatLng[];
  showsUser?: boolean;
};

const EDGE_PADDING = { top: 48, right: 48, bottom: 48, left: 48 };

/** 코스를 번호 마커와 선으로 보여주는 지도. 모든 장소가 화면에 들어오도록 맞춘다. */
const RoadMap = ({ stops, height = 260, onPressStop, currentIndex, focus, showsUser = false }: Props) => {
  const { theme } = useTheme();
  const { isVisited } = useVisits();
  const mapRef = useRef<MapView>(null);
  const coordinates = stops.map((stop) => ({ latitude: stop.lat, longitude: stop.lng }));

  const moveToFocus = (animated: boolean) => {
    if (!focus || focus.length === 0) return false;
    if (focus.length === 1) {
      mapRef.current?.animateToRegion({ ...focus[0], latitudeDelta: 0.01, longitudeDelta: 0.01 }, animated ? 400 : 0);
    } else {
      mapRef.current?.fitToCoordinates(focus, { edgePadding: EDGE_PADDING, animated });
    }
    return true;
  };

  useEffect(() => {
    moveToFocus(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  const fit = () => {
    if (moveToFocus(false)) return;
    if (coordinates.length > 1) {
      mapRef.current?.fitToCoordinates(coordinates, { edgePadding: EDGE_PADDING, animated: false });
    }
  };

  if (stops.length === 0) {
    return <View style={[styles.empty, { height, backgroundColor: theme.colors.grey4 }]} />;
  }

  return (
    <MapView
      // 장소나 순서가 바뀌면 다시 그려서 새 코스에 맞춘다.
      key={stops.map(stopKey).join(',')}
      ref={mapRef}
      style={{ height }}
      initialRegion={{ ...coordinates[0], latitudeDelta: 0.05, longitudeDelta: 0.05 }}
      onMapReady={fit}
      onLayout={fit}
      showsPointsOfInterest={false}
      showsUserLocation={showsUser}
      showsMyLocationButton={false}
      loadingEnabled
      loadingIndicatorColor={theme.colors.primary}
    >
      {coordinates.length > 1 && (
        <Polyline
          coordinates={coordinates}
          strokeColor={theme.colors.primary}
          strokeWidth={3}
          lineDashPattern={[6, 6]}
        />
      )}
      {stops.map((stop, index) => (
        <Marker
          key={stopKey(stop)}
          coordinate={coordinates[index]}
          title={`${index + 1}. ${heritageName(stop)}`}
          description={isVisited(stop) ? t('{kind} · 방문함', { kind: translate(stop.kind) }) : translate(stop.kind)}
          onCalloutPress={() => onPressStop?.(stop)}
          anchor={{ x: 0.5, y: 0.5 }}
          zIndex={index === currentIndex ? 1 : 0}
        >
          <View
            style={[
              styles.marker,
              index === currentIndex && styles.markerCurrent,
              { backgroundColor: isVisited(stop) ? STAMP_COLOR : theme.colors.primary },
            ]}
          >
            <Text allowFontScaling={false} style={styles.markerText}>{index + 1}</Text>
          </View>
        </Marker>
      ))}
    </MapView>
  );
};

const styles = StyleSheet.create({
  empty: {
    width: '100%',
  },
  marker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerCurrent: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
  },
  markerText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
});

export default RoadMap;

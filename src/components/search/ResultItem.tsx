import React from 'react'
import { View, Text, StyleSheet } from 'react-native';
import { HeritageItem } from '../../types';
import { useTheme } from '@rneui/themed';
import { useRouter } from 'expo-router';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { openHeritageDetail } from '../common/HeritageRow';
import NetworkImage from '../common/NetworkImage';
import { formatRegion } from '../../utils/region';
import { translate } from '../../i18n';
import { itemName } from '../../i18n/heritage';

const ResultItem = ({ item, showCode } : { item: HeritageItem, showCode: boolean }) => {
  const { theme } = useTheme();
  const router = useRouter();

  return (
    <TouchableOpacity 
      onPress={() =>
        openHeritageDetail(router, {
          kdcd: item.ccbaKdcd,
          asno: item.ccbaAsno,
          ctcd: item.ccbaCtcd,
          name: item.ccbaMnm1,
          kind: item.ccmaName,
          city: item.ccbaCtcdNm,
          district: item.ccsiName,
        })
      }
      activeOpacity={0.7}
    >
      <View style={styles.container}>
        <NetworkImage uri={item.imageUrl} style={styles.image} proxyWidth={180} />
        <View style={styles.textContainer}>
          <Text style={[styles.title, {color: theme.colors.black}]}>{itemName(item)}</Text>
          <Text style={[styles.subtitle, { color: theme.colors.grey0 }]}>
            {`${formatRegion(item.ccbaCtcdNm, item.ccsiName)}${showCode ? `, ${translate(item.ccmaName)}` : ''}`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', // 가로 정렬
    alignItems: 'center', // 세로 중앙 정렬
    marginBottom: 20,
    marginRight: 10
  },
  image: {
    width: 80,
    height: 80,
    marginRight: 10, // 이미지와 텍스트 사이 간격
  },
  textContainer: {
    flex: 1, // 텍스트 영역이 남은 공간을 차지하게 함
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 5,
  },
});
  
  export default ResultItem

const { withEntitlementsPlist } = require("expo/config-plugins");

const easProjectId = process.env.EXPO_PROJECT_ID ?? "49fc3654-e353-4499-887a-244cb11e11ff";
const updatesUrl = process.env.EXPO_UPDATES_URL ?? `https://u.expo.dev/${easProjectId}`;

/**
 * '오늘의 국보' 알림은 휴대폰 안에서만 예약하고 서버 푸시는 쓰지 않는다.
 * expo-notifications가 자동으로 넣는 푸시 권한(aps-environment)을 빼서, 쓰지 않는 기능을 앱에 선언하지 않는다.
 */
const withoutPushEntitlement = (config) =>
  withEntitlementsPlist(config, (modConfig) => {
    delete modConfig.modResults["aps-environment"];
    return modConfig;
  });

export default {
  expo: {
    name: "Heritage Road",
    slug: "heritage-road",
    description: "가까운 국보·보물·사적을 찾고 가고 싶은 곳을 저장할 수 있는 국가유산 여행 앱입니다.",
    sdkVersion: "51.0.0",
    version: "1.4.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    // 위치·사진 권한 안내를 휴대폰 언어에 맞춰 보여준다. 아래 한국어 안내를 바꾸면 이 파일들도 함께 바꾼다.
    locales: {
      ko: "./assets/locales/ko.json",
      en: "./assets/locales/en.json",
    },
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#03CBDD",
    },
    ...(updatesUrl
      ? {
          updates: {
            url: updatesUrl,
          },
          runtimeVersion: {
            policy: "appVersion",
          },
        }
      : {}),
    userInterfaceStyle: "automatic",
    ios: {
      userInterfaceStyle: "automatic",
      supportsTablet: false,
      bundleIdentifier: "com.kooont.heritageroad",
      // 나만의 국보로드 공유 링크(https://api.heritageload.store/road?...)를 앱에서 바로 연다.
      // 서버의 /.well-known/apple-app-site-association과 짝을 이룬다.
      associatedDomains: ["applinks:api.heritageload.store"],
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
        // 한국어가 아닌 휴대폰에서는 영어로 보여준다. (src/i18n)
        CFBundleDevelopmentRegion: "en",
        CFBundleLocalizations: ["ko", "en"],
        CFBundleAllowMixedLocalizations: true,
        // 방문 지도를 공유할 때 '이미지 저장'을 고르면 필요하다.
        NSPhotoLibraryAddUsageDescription: "방문 지도 이미지를 사진 앱에 저장하기 위해 사용합니다.",
      },
    },
    android: {
      userInterfaceStyle: "automatic",
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      package: "com.kooont.heritageroad",
      config: {
        googleMaps: {
          apiKey: process.env.GOOGLE_MAPS_API_KEY,
        },
      },
    },
    web: {
      favicon: "./assets/favicon.png",
      bundler: "metro",
    },
    plugins: [
      "expo-router",
      ["expo-av", {
        microphonePermission: false,
      }],
      // 앱을 쓰는 동안에만 위치를 사용한다. (백그라운드 위치 없음)
      ["expo-location", {
        locationWhenInUsePermission: "현재 위치에서 가까운 국가유산을 거리순으로 보여주고, 시간에 맞춘 코스를 만들고, 코스를 따라갈 때 남은 거리를 알려주고, 방문한 곳에 도장을 찍을 때 가까이 있는지 확인하기 위해 위치를 사용합니다. 위치는 기기 안에서만 쓰이고 서버로 전송되지 않습니다.",
        isIosBackgroundLocationEnabled: false,
        isAndroidBackgroundLocationEnabled: false,
      }],
      // 프로필과 방문 일기에 넣을 사진 한 장을 고르거나 찍는다. 동영상은 쓰지 않는다.
      ["expo-image-picker", {
        photosPermission: "프로필과 방문 일기에 넣을 사진을 고르기 위해 사용합니다. 고른 사진은 기기 안에만 저장되고 서버로 전송되지 않습니다.",
        cameraPermission: "프로필과 방문 일기에 넣을 사진을 찍기 위해 카메라를 사용합니다. 찍은 사진은 기기 안에만 저장되고 서버로 전송되지 않습니다.",
        microphonePermission: false,
      }],
      withoutPushEntitlement,
    ],
    platforms: [
      "ios",
      "android",
      "web",
    ],
    scheme: "heritage-road",
    extra: {
      router: {
        origin: false,
      },
      ...(easProjectId
        ? {
            eas: {
              projectId: easProjectId,
            },
          }
        : {}),
      API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
    },
  },
};

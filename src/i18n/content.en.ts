/**
 * 이야기·미션·시대·추천 코스 글과, 서버나 기록에서 온 한국어 낱말의 영어. 키는 한국어 글이다.
 * 인물과 유적 이름은 국가유산청 영문 표기와 국어의 로마자 표기법을 따른다.
 * 빠진 글이 있는지는 scripts/english/check.js로 확인한다.
 */
const content: Record<string, string> = {
  // 종목 (하나를 가리킬 때)
  국보: 'National Treasure',
  보물: 'Treasure',
  사적: 'Historic Site',
  명승: 'Scenic Site',
  천연기념물: 'Natural Monument',

  // 시도와 대표 지역
  서울: 'Seoul',
  경기: 'Gyeonggi',
  강원: 'Gangwon',
  충북: 'Chungbuk',
  충남: 'Chungnam',
  전북: 'Jeonbuk',
  전남광주: 'Jeonnam & Gwangju',
  경북: 'Gyeongbuk',
  경남: 'Gyeongnam',
  제주: 'Jeju',
  부산: 'Busan',
  대구: 'Daegu',
  인천: 'Incheon',
  대전: 'Daejeon',
  울산: 'Ulsan',
  세종: 'Sejong',
  수원: 'Suwon',
  강릉: 'Gangneung',
  공주: 'Gongju',
  부여: 'Buyeo',
  전주: 'Jeonju',
  광주: 'Gwangju',
  안동: 'Andong',
  경주: 'Gyeongju',

  // 추천 코스
  '신라 왕경 걷기': 'Walking the Silla Capital',
  '경북 경주': 'Gyeongju, Gyeongbuk',
  '대릉원에서 분황사까지, 천년 수도의 한가운데를 걸어요.':
    'Walk through the heart of a thousand-year capital, from Daereungwon to Bunhwangsa.',
  '서울 궁궐 한 바퀴': "A Round of Seoul's Palaces",
  '서울 종로·중구': 'Jongno and Jung-gu, Seoul',
  '조선의 다섯 궁궐과 종묘를 하루에 둘러봐요.': 'See the five palaces of Joseon and Jongmyo Shrine in one day.',
  '불국사와 석굴암': 'Bulguksa and Seokguram',
  '다보탑과 석가탑을 지나 토함산 석굴암까지 올라가요.':
    'From Dabotap and Seokgatap pagodas up to Seokguram Grotto on Mt. Tohamsan.',
  '백제 왕도 공주·부여': 'Baekje Capitals: Gongju and Buyeo',
  '충남 공주·부여': 'Gongju and Buyeo, Chungnam',
  '웅진과 사비, 두 백제 왕도의 유네스코 세계유산을 이어요.':
    'Connect the UNESCO World Heritage sites of Ungjin and Sabi, two capitals of Baekje.',
  '수원 화성 성곽길': 'Along Suwon Hwaseong Fortress',
  '경기 수원': 'Suwon, Gyeonggi',
  '팔달문에서 방화수류정까지 정조의 성곽을 따라 걸어요.':
    "Follow King Jeongjo's fortress wall from Paldalmun Gate to Banghwasuryujeong Pavilion.",
  '안동 선비의 길': "The Scholars' Road in Andong",
  '경북 안동': 'Andong, Gyeongbuk',
  '하회마을과 서원, 가장 오래된 목조건물 봉정사 극락전까지.':
    "Hahoe Village, Confucian academies, and Geungnakjeon Hall at Bongjeongsa, among Korea's oldest wooden buildings.",
  '강화, 섬의 역사': 'Ganghwa, an Island of History',
  '인천 강화': 'Ganghwa, Incheon',
  '고인돌부터 고려 궁궐터, 바다를 지킨 진과 보까지 돌아봐요.':
    'From dolmens to the Goryeo palace site and the forts that guarded the sea.',
  '서울 도심 속 국보·보물': 'Treasures in Downtown Seoul',
  '서울 중구·종로': 'Jung-gu and Jongno, Seoul',
  '숭례문에서 흥인지문까지, 빌딩 사이에 남은 한양을 찾아요.':
    'From Sungnyemun to Heunginjimun, find old Hanyang among the skyscrapers.',

  // 시대
  선사시대: 'Prehistoric Times',
  선사: 'Prehistory',
  '약 70만 년 전 ~ 기원 전후': 'c. 700,000 years ago – c. 1st century BCE',
  '돌과 청동, 철로 도구를 만들던 때예요. 집터와 고인돌, 조개무지가 남아 있어요.':
    'People made tools of stone, bronze and iron. House sites, dolmens and shell mounds remain.',
  '선사 전반': 'All Prehistory',
  구석기: 'Paleolithic',
  청동기: 'Bronze Age',
  철기: 'Iron Age',
  삼국시대: 'Three Kingdoms Period',
  삼국: 'Three Kingdoms',
  '기원전 1세기 ~ 676': '1st century BCE – 676',
  '고구려·백제·신라와 가야가 함께 있던 때예요. 성과 왕릉, 절터가 많이 남았어요.':
    'Goguryeo, Baekje, Silla and Gaya stood side by side. Many fortresses, royal tombs and temple sites remain.',
  신라: 'Silla',
  백제: 'Baekje',
  고구려: 'Goguryeo',
  가야: 'Gaya',
  '삼국 전반': 'All Three Kingdoms',
  통일신라: 'Unified Silla',
  '신라가 삼국을 하나로 모은 뒤의 시대예요. 불국사와 석굴암이 이때 지어졌어요.':
    'The age after Silla united the three kingdoms. Bulguksa and Seokguram were built at this time.',
  고려시대: 'Goryeo Dynasty',
  고려: 'Goryeo',
  '불교 문화가 꽃피고 청자와 목판 인쇄가 빛난 시대예요.':
    'Buddhist culture flourished, and celadon and woodblock printing shone.',
  조선시대: 'Joseon Dynasty',
  조선: 'Joseon',
  '한양을 도읍으로 500년 넘게 이어진 시대예요. 궁궐과 성곽, 서원이 많이 남았어요.':
    'A dynasty that lasted over 500 years with its capital at Hanyang. Many palaces, fortresses and academies remain.',
  근대: 'Modern Era',
  '대한제국과 일제강점기에 세워진 건물과 기념물이에요.':
    'Buildings and monuments from the Korean Empire and the Japanese colonial period.',
  대한제국: 'Korean Empire',
  일제강점기: 'Japanese Colonial Period',

  // 이번 주 미션
  돌탑: 'Stone Pagodas',
  '돌탑 3곳 비교하기': 'Compare 3 stone pagodas',
  '우리나라에는 나무나 벽돌보다 돌로 쌓은 탑이 많이 남아 있어요.':
    'Korea has many more pagodas made of stone than of wood or brick.',
  '지붕처럼 생긴 돌이 몇 겹인지 세어 보세요. 그 수가 탑의 층수예요.':
    'Count the stones shaped like roofs. That number is how many stories the pagoda has.',
  '산성과 읍성': 'Fortresses',
  '성곽 3곳 둘러보기': 'Explore 3 fortresses',
  '산성은 산에 쌓은 성이고, 읍성은 고을을 둘러싼 성이에요.':
    'A sanseong is a fortress built on a mountain, and an eupseong is a wall around a town.',
  '돌로 쌓았는지 흙으로 쌓았는지 비교해 보세요.': 'Compare whether they were built of stone or earth.',
  범종: 'Temple Bells',
  '옛 종 3개 만나기': 'Meet 3 old bells',
  '절에서 시간을 알리거나 사람을 모을 때 치던 종이에요.':
    'These bells were struck at temples to tell the time or call people together.',
  '종을 매다는 고리에 어떤 동물이 있는지 찾아보세요. 용이 많아요.':
    'See which animal is on the loop the bell hangs from. It is often a dragon.',
  '옛 무덤': 'Ancient Tombs',
  '왕릉과 고분 3곳 살펴보기': 'Look at 3 royal or ancient tombs',
  '왕의 무덤은 왕릉이라고 불러요. 누구의 무덤인지 모르는 옛 무덤은 고분이라고 해요.':
    "A king's tomb is called a wangneung. An old tomb whose owner is unknown is called a gobun.",
  '무덤이 하나인지, 여러 기가 모여 있는지 살펴보세요.': 'See whether there is a single mound or a group of them.',
  '절의 큰 법당': 'Main Temple Halls',
  '오래된 법당 3곳 비교하기': 'Compare 3 old temple halls',
  '대웅전에는 석가모니불을, 극락전에는 아미타불을 주로 모셔요.':
    'Daeungjeon halls usually enshrine Sakyamuni Buddha, and Geungnakjeon halls Amitabha Buddha.',
  '지붕 모양을 비교해 보세요. 책을 엎어 놓은 듯한 지붕이 맞배지붕이에요.':
    'Compare the roofs. One shaped like an open book placed face down is a gabled roof.',
  마애불: 'Rock-carved Buddhas',
  '바위에 새긴 부처 3곳 찾기': 'Find 3 Buddhas carved in rock',
  '절벽이나 큰 바위에 새긴 불상을 마애불이라고 해요.':
    'A Buddha carved into a cliff or a large rock is called a maaebul.',
  '서 있는지 앉아 있는지, 표정은 어떤지 비교해 보세요.':
    'Compare whether they stand or sit, and what expressions they have.',
  석등: 'Stone Lanterns',
  '돌로 만든 등 3개 찾기': 'Find 3 stone lanterns',
  '절 마당 같은 곳에 세워 불을 밝히던 돌 등이에요.':
    'These lanterns stood in places like temple courtyards to give light.',
  '불을 넣는 칸과, 그것을 받치는 기둥의 모양을 살펴보세요.':
    'Look at the chamber for the flame and the shape of the pillar that holds it up.',
  '향교와 서원': 'Old Schools',
  '옛 학교 3곳 둘러보기': 'Explore 3 old schools',
  '향교는 나라에서 세운 지방 학교이고, 서원은 선비들이 세운 학교예요.':
    'A hyanggyo was a local school run by the state, and a seowon was one founded by scholars.',
  '공부하던 곳인지, 옛 스승에게 제사를 지내던 곳인지 소개 글에서 찾아보세요.':
    'Find in the description whether each was a place to study or to honor teachers of the past.',
  절터: 'Temple Sites',
  '사라진 절의 터 3곳 찾기': 'Find 3 sites of lost temples',
  '절은 사라지고 터만 남은 곳이에요. 이름 끝의 ‘사지’는 절이 있던 터라는 뜻이에요.':
    'The temple is gone and only its site remains. "Saji" at the end of a Korean name means a former temple site.',
  '지금 무엇이 남아 있는지 소개 글에서 찾아보세요.': 'Find in the description what is left today.',
  '승탑과 탑비': 'Stupas and Steles',
  '스님을 기리는 돌 3개 찾기': 'Find 3 stones honoring monks',
  '승탑은 스님의 사리를 모신 탑이고, 탑비는 그 스님의 삶을 새긴 비석이에요.':
    "A stupa holds a monk's relics, and its stele tells the story of the monk's life.",
  '비석을 받친 거북 모양 돌이나, 탑에 새긴 무늬를 찾아보세요.':
    'Look for the stone turtle that carries the stele, or for patterns carved on the stupa.',
  당간지주: 'Flagpole Supports',
  '절의 깃대 자리 3곳 찾기': 'Find 3 temple flagpole sites',
  '당간은 절에서 깃발을 달던 긴 장대이고, 당간지주는 그 장대를 붙잡아 주던 돌기둥이에요.':
    'Temples hung flags on tall poles. These stone pillars held the poles upright.',
  '장대가 남아 있는지, 돌기둥만 남아 있는지 살펴보세요.':
    'See whether the pole is still there or only the stone pillars.',
  '오래된 나무': 'Old Trees',
  '오래된 나무 3그루 만나기': 'Meet 3 old trees',
  '오래 살았거나 특별한 이야기가 있는 나무는 천연기념물로 지정해 보호해요.':
    'Trees that are very old or have a special story are protected as Natural Monuments.',
  '몇 살쯤 됐는지, 전해 오는 이야기가 있는지 소개 글에서 찾아보세요.':
    'Find in the description how old the tree is and whether it has a legend.',
  '계곡과 폭포': 'Valleys and Waterfalls',
  '이름난 계곡과 폭포 3곳 보기': 'See 3 famous valleys and waterfalls',
  '경치가 뛰어난 곳은 명승으로 지정해 보호해요.': 'Places of outstanding beauty are protected as Scenic Sites.',
  '바위와 물길에 옛사람이 붙인 이름이 있는지 찾아보세요.':
    'See whether people of the past gave names to the rocks and streams.',
  '공룡 화석': 'Dinosaur Fossils',
  '공룡이 남긴 흔적 3곳 찾기': 'Find 3 traces of dinosaurs',
  '우리나라 남해안에는 공룡 발자국과 알 화석이 많이 남아 있어요.':
    "Many dinosaur footprints and fossil eggs remain along Korea's south coast.",
  '발자국인지 알인지, 어떤 공룡이 남긴 것인지 찾아보세요.':
    'Find out whether they are footprints or eggs, and which dinosaurs left them.',
  '옛 정원': 'Old Gardens',
  '옛 정원 3곳 둘러보기': 'Explore 3 old gardens',
  '자연을 그대로 살려 꾸민 옛 정원을 원림이라고 해요.': 'An old garden that keeps nature as it is, is called a wonnim.',
  '정자가 어디에 있고, 그 앞으로 무엇이 보이는지 사진에서 찾아보세요.':
    'Look in the photos for the pavilion and what can be seen from it.',
  동굴: 'Caves',
  '땅속 동굴 3곳 살펴보기': 'Look into 3 caves',
  '석회암이 물에 녹아 생긴 동굴도 있고, 용암이 흐르며 만든 동굴도 있어요.':
    'Some caves formed as water dissolved limestone, others as lava flowed.',
  '어떻게 생긴 동굴인지, 안에 어떤 모양이 있는지 찾아보세요.':
    'Find out how the cave formed and what shapes are inside.',
  '오래된 숲': 'Old Forests',
  '오래된 숲 3곳 둘러보기': 'Explore 3 old forests',
  '저절로 자란 숲도 있고, 바람이나 물을 막으려고 사람이 가꾼 숲도 있어요.':
    'Some forests grew by themselves. Others were planted to block wind or water.',
  '어떤 나무가 모여 있는지, 누가 왜 가꾸었는지 찾아보세요.':
    'Find out which trees grow there, and who cared for them and why.',

  // 이야기 속으로
  '선덕여왕의 길': 'The Path of Queen Seondeok',
  '신라의 첫 여왕': 'the first queen of Silla',
  '하늘을 읽고, 수수께끼를 풀고, 나라의 운명을 정해 보세요.':
    'Read the sky, solve riddles and decide the fate of the kingdom.',
  '하늘을 읽는 탑': 'The Tower That Reads the Sky',
  '당신은 이제 왕이에요': 'You Are Now the Ruler',
  '632년, 아버지 진평왕의 뒤를 이어 당신이 왕위에 올랐어요. 신라에서 여자가 왕이 된 건 처음이에요.':
    'It is 632, and you have succeeded your father, King Jinpyeong. No woman has ever ruled Silla before.',
  '하늘을 보면 농사지을 때를 알고, 나라에 닥칠 좋은 일과 나쁜 일도 점칠 수 있다고 믿던 시절이에요. 그래서 하늘을 살필 탑, 첨성대를 세웠어요.':
    'People believe the sky shows when to farm and foretells good and bad fortune for the kingdom. So you have built Cheomseongdae, a tower for watching the sky.',
  '문이 없는 탑, 어떻게 들어갈까요?': 'A tower with no door. How do you get in?',
  '별을 보러 온 신하가 탑 앞에서 난처해해요. 한 바퀴를 돌아도 땅에는 문이 없거든요.':
    'An official who has come to watch the stars stands puzzled. He has walked all the way around, but there is no door at ground level.',
  '땅 밑으로 굴을 판다': 'Dig a tunnel under it',
  '창에 사다리를 걸친다': 'Lean a ladder on the window',
  '꼭대기에서 밧줄을 내린다': 'Lower a rope from the top',
  '탑의 가운데쯤을 올려다보세요.': 'Look up at the middle of the tower.',
  '바깥에 사다리를 놓고 창으로 들어간 다음, 안에서 다시 사다리를 타고 꼭대기까지 올라간 것으로 보여요.':
    'It seems that people climbed a ladder to the window, went in, and used another ladder inside to reach the top.',
  '창 아래쪽은 막돌로 채워져 있고, 위쪽은 비어 있어요.':
    'Below the window the inside is filled with rough stones, and above it is empty.',
  '맨 위의 돌은 어떤 글자 모양일까요?': 'What character do the stones at the very top form?',
  '긴 돌들을 서로 엇갈리게 맞물려 놓았어요. 하늘에서 내려다본다고 상상해 보세요.':
    'Long stones are interlocked crosswise. Imagine looking down on them from the sky.',
  '열 십(十)': '十 (ten)',
  '우물 정(井)': '井 (well)',
  '날 일(日)': '日 (sun)',
  '돌 네 개가 두 개씩 나란히 놓여 있어요.': 'There are four stones, laid side by side in pairs.',
  '우물 정(井) 자 모양이에요.': 'They form 井, the character for "well."',
  '아래의 둥근 몸통은 돌을 27단으로 쌓았어요. 시간이 있다면 한 단씩 세어 보세요.':
    'The round body below is built of 27 layers of stone. If you have time, count them one by one.',
  '향기 없는 꽃': 'A Flower with No Scent',
  '절이 문을 여는 시간을 미리 확인해 주세요.': "Please check the temple's opening hours in advance.",
  '바다를 건너온 선물': 'A Gift from Across the Sea',
  '왕이 되고 2년 뒤, 당신은 이곳에 분황사를 열었어요.':
    'Two years after you took the throne, you opened Bunhwangsa Temple here.',
  '어느 날 당나라 황제가 모란꽃 그림을 보내왔어요. 붉은색, 자주색, 흰색 모란이었고 씨앗 석 되도 함께였어요. 그림을 보던 당신은 이상한 점을 알아차렸어요.':
    'One day the emperor of Tang China sent a painting of red, purple and white peonies, along with some seeds. As you looked at the painting, you noticed something strange.',
  '꽃 그림에 무엇이 빠져 있었을까요?': 'What was missing from the painting?',
  '모란은 활짝 피어 있었지만, 당신은 이 꽃에 향기가 없다는 걸 바로 알았어요.':
    'The peonies were in full bloom, but you knew at once that they had no scent.',
  나비: 'Butterflies',
  잎: 'Leaves',
  이슬: 'Dew',
  '향기로운 꽃에는 꼭 날아오는 것이 있어요.': 'Something always flies to a fragrant flower.',
  '나비가 없었어요. 『삼국유사』에서 여왕은 그림만 보고 이 꽃에는 틀림없이 향기가 없을 거라고 말해요.':
    'There were no butterflies. In the Samguk Yusa, the queen looks only at the painting and says that these flowers surely have no scent.',
  '이 선물을 어떻게 할까요?': 'What will you do with this gift?',
  '당신은 그림에 담긴 뜻도 읽었어요. 나비가 없는 꽃은 짝이 없는 당신을 놀리는 것이었어요.':
    'You also read the message in the painting. Flowers without butterflies were teasing you for having no husband.',
  '씨앗을 뜰에 심어 본다': 'Plant the seeds in the courtyard',
  '당신은 말없이 씨앗을 심게 했어요. 꽃이 피면 누구 말이 맞는지 알게 될 테니까요.':
    'Without a word, you have the seeds planted. When they bloom, everyone will know who was right.',
  '그림을 당나라로 돌려보낸다': 'Send the painting back to Tang',
  '속은 시원해요. 하지만 힘센 당나라와 사이가 나빠질 수도 있어요.':
    'It feels good. But it might sour relations with powerful Tang.',
  '그림을 벽에 걸어 둔다': 'Hang the painting on the wall',
  '그런 놀림쯤은 아무렇지 않다는 뜻이에요. 신하들이 당신의 표정을 살펴요.':
    'It shows that such teasing means nothing to you. Your officials study your face.',
  '이야기 속 여왕은 씨앗을 뜰에 심게 했어요. 꽃이 피고 질 때까지 지켜보니 정말 향기가 없었다고 전해요.':
    'The queen in the story had the seeds planted in the courtyard. From the time the flowers bloomed until they fell, there really was no scent, it is said.',
  '탑 모퉁이마다 누가 앉아 있을까요?': 'Who sits at each corner of the pagoda?',
  '네 모퉁이에서 탑을 지키는 동물을 찾아보세요.': 'Find the animals that guard the pagoda at its four corners.',
  호랑이: 'Tigers',
  거북: 'Turtles',
  사자: 'Lions',
  '우리나라에는 살지 않던 동물이에요.': 'These animals never lived in Korea.',
  '돌사자가 모퉁이마다 한 마리씩 앉아 있어요.': 'A stone lion sits at each corner.',
  '탑은 벽돌처럼 보이지만, 사실은 돌을 벽돌 모양으로 하나하나 다듬어 쌓았어요.':
    'The pagoda looks like brick, but it is really stone, with each piece cut into the shape of a brick.',
  '적국에서 온 장인': 'The Master from an Enemy Kingdom',
  '아홉 층 탑을 세우세요': 'Build a Nine-Story Pagoda',
  '고구려와 백제가 번갈아 국경을 쳐들어오던 때예요. 643년, 당나라에서 공부하고 돌아온 자장 스님이 당신을 찾아왔어요.':
    'Goguryeo and Baekje are taking turns raiding your borders. In 643 the monk Jajang, back from his studies in Tang China, comes to see you.',
  '황룡사에 9층 탑을 세우면 이웃 나라들이 항복하고 나라가 평안해질 거라고 했어요.':
    'He says that if you build a nine-story pagoda at Hwangnyongsa Temple, the neighboring kingdoms will surrender and the country will be at peace.',
  '누구에게 탑을 맡길까요?': 'Who will build the pagoda?',
  '신하들은 백제의 장인을 불러야 지을 수 있다고 해요. 하지만 백제는 지금 신라를 공격하는 나라예요.':
    'Your officials say only a master from Baekje can build it. But Baekje is attacking Silla right now.',
  '늦더라도 신라 장인에게 맡긴다': "Trust Silla's builders, even if it takes longer",
  '자존심은 지켰어요. 하지만 신하들은 탑을 끝까지 올릴 수 있을지 걱정해요.':
    'You kept your pride. But your officials worry whether the pagoda can ever be finished.',
  '보물을 보내 백제 장인을 부른다': 'Send treasures and invite a Baekje master',
  '적에게 고개를 숙이는 것처럼 보일 수도 있어요. 그래도 당신은 탑이 먼저라고 생각했어요.':
    'It may look like bowing to the enemy. Still, you decide that the pagoda comes first.',
  '탑 대신 성을 더 쌓는다': 'Build more fortresses instead',
  '당장은 든든해요. 하지만 불안해하는 백성의 마음을 모을 방법은 따로 찾아야 해요.':
    'It feels safe for now. But you will have to find another way to unite your anxious people.',
  '여왕은 보물과 비단을 보내 백제 장인 아비지를 불렀다고 전해요.':
    'The queen is said to have sent treasures and silk to invite Abiji, a master builder from Baekje.',
  '첫 기둥을 세우던 날, 아비지는 백제가 망하는 꿈을 꾸고 일손을 놓았대요. 하지만 마음을 돌려 탑을 완성했다고 해요.':
    'On the day the first pillar was raised, Abiji dreamed that Baekje fell, and he stopped working. But he changed his mind and finished the pagoda, the story says.',
  '여기 있던 탑은 얼마나 높았을까요?': 'How tall was the pagoda that stood here?',
  '줄지어 놓인 돌은 탑의 기둥을 받치던 주춧돌이에요. 그 위로 탑을 그려 보세요.':
    'The stones in rows are the foundation stones that held up its pillars. Picture the pagoda above them.',
  '약 20m': 'About 20 m',
  '약 40m': 'About 40 m',
  '약 80m': 'About 80 m',
  '아파트로 치면 25층이 넘어요.': 'That is taller than a 25-story apartment building.',
  '약 80m였다고 해요. 645년에 완성한 나무 탑이에요.':
    'It was about 80 m tall, it is said: a wooden pagoda completed in 645.',
  '탑은 1238년 몽골이 쳐들어왔을 때 불탔고, 지금은 주춧돌이 그 크기를 알려 줘요.':
    'The pagoda burned in the Mongol invasion of 1238, and today the foundation stones tell us its size.',
  '마지막 수수께끼': 'The Last Riddle',
  '앞 장소에서 2km 가까이 떨어져 있어요. 버스나 택시를 타도 좋아요. 숲길은 해가 지기 전에 걸어 주세요.':
    'It is nearly 2 km from the last stop, so you can also take a bus or taxi. Please walk the forest path before sunset.',
  '나를 도리천에 묻어 주세요': 'Bury Me in Doricheon',
  '어느 날 당신은 아픈 곳도 없는데 신하들을 불러, 세상을 떠날 날을 알려 줬어요. 그리고 도리천에 묻어 달라고 했어요.':
    'One day, though you were not ill, you called your officials and told them the day you would die. You asked to be buried in Doricheon.',
  '도리천은 불교에서 말하는 하늘이에요. 신하들은 그곳이 어디인지 몰라 어리둥절해요.':
    'Doricheon is a heaven in Buddhism. Your officials are puzzled, for no one knows where it is.',
  '신하들에게 알려 주세요. 도리천은 어디일까요?': 'Tell your officials. Where is Doricheon?',
  '동해 바닷속': 'Under the East Sea',
  '토함산 꼭대기': 'The top of Mt. Tohamsan',
  '낭산 남쪽': 'The south side of Nangsan',
  '선덕여왕릉이 있는 산이에요.': 'It is the hill where the Tomb of Queen Seondeok stands.',
  '여왕은 낭산 남쪽이라고 답했어요.': 'The queen answered that it was the south side of Nangsan.',
  '여왕이 떠나고 10여 년 뒤, 문무왕이 무덤 아래에 사천왕사를 지었어요. 불교에서는 사천왕이 사는 하늘 위에 도리천이 있다고 해요. 여왕의 말은 그렇게 맞아떨어졌다고 전해요.':
    'More than ten years after she died, King Munmu built Sacheonwangsa Temple below her tomb. In Buddhism, Doricheon lies above the heaven where the Four Heavenly Kings live. And so her words came true, it is said.',
  '무덤 아래쪽은 무엇으로 둘렀을까요?': 'What surrounds the base of the tomb?',
  '여왕의 무덤 아래쪽을 천천히 살펴보세요.': "Look slowly along the base of the queen's tomb.",
  '다듬지 않은 자연석': 'Uncut natural stones',
  '열두 동물을 새긴 돌': 'Stones carved with twelve animals',
  '구운 벽돌': 'Fired bricks',
  '화려하게 꾸민 곳이 없어요.': 'There is no rich decoration anywhere.',
  '자연석을 2~3단으로 쌓아 둘렀어요. 높이 6.8m의 소박하고 둥근 무덤이에요.':
    'Natural stones are stacked two or three layers high around it. It is a simple round mound, 6.8 m tall.',
  '당신은 어떤 여왕으로 남고 싶나요?': 'What kind of queen do you want to be remembered as?',
  '하늘을 살피고, 수수께끼를 풀고, 나라의 앞날을 정했어요. 기념 도장에 새길 이름을 골라 주세요.':
    'You watched the sky, solved riddles and decided the future of the kingdom. Choose the name for your story stamp.',
  '하늘을 읽은 여왕': 'The Queen Who Read the Sky',
  '지혜로 답한 여왕': 'The Queen Who Answered with Wisdom',
  '나라의 마음을 모은 여왕': 'The Queen Who United Her People',
  '국가유산청 국가유산 설명': 'Korea Heritage Service, heritage descriptions',
  '『삼국유사』 선덕왕 지기삼사, 황룡사 구층탑':
    'Samguk Yusa, "Three Things Queen Seondeok Foresaw," "The Nine-Story Pagoda of Hwangnyongsa"',
  '한국민족문화대백과사전 「선덕왕지기삼사 설화」, 「아비지」, 「황룡사구층목탑」':
    'Encyclopedia of Korean Culture, "Legend of the Three Things Queen Seondeok Foresaw," "Abiji," "Nine-Story Wooden Pagoda of Hwangnyongsa"',
  '정조의 새 도시': "Jeongjo's New City",
  '새 도시를 꿈꾼 왕': 'a king who dreams of a new city',
  '성을 쌓고, 활을 쏘고, 어머니의 잔치를 열며 화성을 완성해 보세요.':
    'Build a fortress, shoot arrows, hold a feast for your mother and complete Hwaseong.',
  '사방으로 통하는 문': 'The Gate Open to All Directions',
  '팔달문은 차가 도는 길 한가운데에 있어요. 길 건너 인도에서 바라봐 주세요.':
    'Paldalmun stands in the middle of a traffic circle. Please look at it from the sidewalk across the road.',
  '당신은 새 도시를 세우는 왕이에요': 'You Are a King Building a New City',
  '1789년, 당신은 억울하게 떠난 아버지 사도세자의 무덤을 수원으로 옮겼어요. 그곳에 있던 고을은 팔달산 아래로 이사했고요.':
    'In 1789 you moved the tomb of your father, Crown Prince Sado, who died unjustly, to Suwon. The town that had been there was resettled below Mt. Paldalsan.',
  '1794년, 이제 그 고을을 지킬 성을 쌓기 시작해요. 이름은 화성, 이곳은 남쪽 문인 팔달문이에요.':
    'Now, in 1794, you begin building a fortress to protect that town. Its name is Hwaseong, and this is its south gate, Paldalmun.',
  '어떤 성을 쌓을까요?': 'What kind of fortress will you build?',
  '공사를 맡은 신하들이 당신의 뜻을 물어요. 성은 적을 막는 곳이니 튼튼하기만 하면 된다는 말도 들려요.':
    'The officials in charge ask what you want. Some say a fortress is there to stop enemies, so it only needs to be strong.',
  '꾸밈없이 튼튼하게만 쌓는다': 'Plain and strong',
  '돈과 시간을 아낄 수 있어요. 하지만 새 도시의 첫인상은 조금 무뚝뚝해질 거예요.':
    'It would save money and time. But the new city would look a little stern at first sight.',
  '튼튼하면서 아름답게 쌓는다': 'Strong and beautiful',
  '신하들이 고개를 갸웃해요. 성이 아름다울 필요가 있을까요? 당신에게는 생각이 있었어요.':
    'Your officials tilt their heads. Does a fortress need to be beautiful? You have your reasons.',
  '무엇보다 빨리 쌓는다': 'As fast as possible',
  '백성들이 고생을 덜겠어요. 하지만 서두른 성이 오래 버틸 수 있을지 걱정돼요.':
    'It would spare the people some hardship. But will a rushed fortress last?',
  '1793년 12월, 정조는 신하들에게 겉모양을 아름답게 하는 것도 적을 막는 데 도움이 된다고 말했어요. 물론 튼튼하게 쌓는 일이 먼저라고 했고요.':
    'In December 1793, Jeongjo told his officials that a beautiful appearance also helps to hold off the enemy. Of course, he added, building it strong comes first.',
  '무거운 돌을 어떻게 들어 올릴까요?': 'How will you lift the heavy stones?',
  '성을 쌓으려면 큰 돌이 수없이 필요해요. 당신은 젊은 학자 정약용에게 방법을 찾게 했어요.':
    'A fortress needs countless large stones. You asked a young scholar, Jeong Yak-yong, to find a way.',
  '코끼리의 힘을 빌린다': 'Borrow the strength of elephants',
  '도르래를 단 기계를 만든다': 'Build a machine with pulleys',
  '강물에 띄워 올린다': 'Float them up the river',
  '줄을 당기면 바퀴가 돌면서 힘을 덜어 줘요.': 'When you pull the rope, the wheels turn and make the load lighter.',
  '정약용은 도르래로 돌을 들어 올리는 거중기를 만들었어요. 튼튼한 수레인 유형거도 함께 만들어 공사비를 줄였어요.':
    'Jeong Yak-yong designed the geojunggi, a crane that lifts stones with pulleys. He also designed a sturdy cart called the yuhyeonggeo, which lowered the cost of building.',
  '문 앞에 덧쌓은 담은 어떤 모양일까요?': 'What shape is the extra wall in front of the gate?',
  '적이 문으로 바로 달려들지 못하게 바깥쪽에 담을 한 겹 더 둘렀어요.':
    'Another wall was added on the outside so that enemies could not rush straight at the gate.',
  네모: 'A square',
  세모: 'A triangle',
  반원: 'A half circle',
  '항아리를 반으로 자른 모습을 떠올려 보세요.': 'Picture a jar cut in half.',
  '반원 모양이에요. 이렇게 문을 감싸는 담을 옹성이라고 해요. 지금의 옹성은 1975년에 본래 모습대로 되살린 거예요.':
    'It is a half circle. A wall that wraps around a gate like this is called an ongseong. The one you see now was restored to its original form in 1975.',
  '문 양쪽으로 이어지던 성벽은 도로를 내면서 헐려서, 지금은 문만 남아 있어요.':
    'The fortress walls on both sides of the gate were torn down to make roads, so only the gate remains.',
  '꽃을 찾고 버들을 따라': 'Seeking Flowers, Following Willows',
  '앞 장소에서 1km 조금 넘게 걸어요. 성벽 위는 바람이 세니 난간 쪽에 기대지 마세요.':
    'It is a walk of a little over 1 km from the last stop. It is windy on the wall, so please do not lean on the railing.',
  '완성된 성을 도는 날': 'A Tour of the Finished Fortress',
  '1797년 정월, 당신은 완성된 화성을 신하들과 함께 한 바퀴 돌았어요. 그러다 이 정자에 올라 활을 쏘았어요.':
    'In the first month of 1797, you toured the finished fortress with your officials. Along the way you climbed up to this pavilion and shot arrows.',
  '정자의 이름은 방화수류정이에요. 꽃을 찾고 버들을 따라간다는 뜻으로, 옛 시에서 따왔어요.':
    'The pavilion is called Banghwasuryujeong. The name, taken from an old poem, means "seeking flowers and following willows."',
  "이름 속 '꽃'에서 당신은 어디를 떠올렸을까요?": 'Which place did the "flowers" in the name bring to your mind?',
  '옛 시는 봄 풍경을 노래했어요. 하지만 당신에게는 마음에 담아 둔 곳이 따로 있었어요.':
    'The old poem sang of a spring scene. But you had another place in your heart.',
  '창덕궁의 뒤뜰': 'The rear garden of Changdeokgung',
  '아버지 무덤이 있는 산': "The hill with your father's tomb",
  '어릴 때 놀던 동산': 'The hill where you played as a child',
  '당신이 해마다 찾아가던 곳이에요.': 'It is a place you visited every year.',
  '아버지의 무덤이 있는 산의 이름이 꽃 화(花) 자를 쓰는 화산이에요. 정조는 꽃은 화산을, 버들은 고을을 새로 옮긴 유천을 가리킨다고 풀이했다고 해요.':
    'The hill where his father was buried is called Hwasan, written with the character for "flower" (花). Jeongjo is said to have explained that the flowers meant Hwasan and the willows meant Yucheon, where the town had been moved.',
  '성 바깥, 정자 아래에는 무엇이 있을까요?': 'What lies outside the wall, below the pavilion?',
  '정자가 선 언덕 아래를 내려다보세요.': 'Look down from the hill where the pavilion stands.',
  연못: 'A pond',
  '대나무 숲': 'A bamboo grove',
  '정자의 그림자가 거꾸로 비쳐요.': 'The pavilion is reflected in it upside down.',
  '용연이라는 연못이에요.': 'It is a pond called Yongyeon.',
  '쉬어 가는 정자처럼 보이지만, 사실은 주변을 살피고 군사를 지휘하던 곳이에요. 튼튼하면서 아름다운 성이라는 뜻이 여기에 잘 담겨 있어요.':
    'It looks like a pavilion for resting, but it was really a place for keeping watch and commanding troops. It shows well what was meant by a fortress both strong and beautiful.',
  '처음 보는 망루': 'A Watchtower Like No Other',
  '발걸음을 멈춘 곳': 'Where You Stopped',
  '성을 돌던 당신의 발걸음이 화서문 옆에서 멈췄어요. 1796년에 세운 3층 망루, 서북공심돈이에요.':
    'On your tour of the fortress, you stop beside Hwaseomun Gate. Here stands Seobukgongsimdon, a three-story watchtower built in 1796.',
  '우리나라 성에 처음 지은 모양이라, 당신은 신하들에게도 꼭 보여 주고 싶었어요.':
    'No Korean fortress had ever had one like it, so you really wanted to show it to your officials.',
  "'공심'은 무슨 뜻일까요?": 'What does "gongsim" mean?',
  '높이 솟았다': 'Rising high',
  '속이 비었다': 'Hollow inside',
  '마음을 모았다': 'Hearts united',
  '병사들이 어디에 숨어서 적을 살폈을지 생각해 보세요.': 'Think about where the soldiers hid to watch the enemy.',
  '빌 공(空), 마음 심(心). 속이 비었다는 뜻이에요.': 'It is written 空心, "empty" and "heart." It means hollow inside.',
  '병사들은 빈 속을 계단으로 오르내리며, 벽에 난 구멍으로 총과 활을 쏠 수 있었어요.':
    'Soldiers went up and down stairs in the hollow inside and could fire guns and arrows through holes in the walls.',
  '신하들에게 뭐라고 말할까요?': 'What will you say to your officials?',
  '다들 구경하고 싶은 눈치지만, 왕 앞이라 머뭇거리고 있어요.':
    'They all seem eager to look around, but they hesitate in front of the king.',
  '"비밀이니 아무에게도 말하지 마시오"': '"It is a secret. Tell no one."',
  '신하들이 얼른 입을 다물어요. 하지만 이렇게 큰 망루를 숨기기는 어려울 것 같아요.':
    'Your officials quickly close their mouths. But a tower this big will be hard to hide.',
  '"마음껏 구경하시오"': '"Look around as much as you like."',
  '신하들의 얼굴이 환해져요. 당신도 자랑스러운 마음을 감추지 못해요.':
    "Your officials' faces light up. You cannot hide your pride either.",
  '"아직 멀었소. 더 높이 쌓으시오"': '"Not good enough. Build it higher."',
  '공사를 맡았던 신하의 얼굴이 하얘져요. 이제 막 끝난 공사인걸요.':
    'The official in charge turns pale. The work has only just been finished.',
  '『정조실록』에는 1797년 1월, 정조가 공심돈 앞에서 신하들에게 마음껏 구경하라고 말한 일이 적혀 있어요.':
    'The Annals of King Jeongjo record that in the first month of 1797, in front of the watchtower, Jeongjo told his officials to look around as much as they liked.',
  '아래쪽은 돌, 그럼 위쪽은 무엇으로 쌓았을까요?': 'The lower part is stone. What is the upper part made of?',
  '망루의 아래와 위를 견주어 보세요. 색과 크기가 달라요.':
    'Compare the bottom and top of the watchtower. The colors and sizes are different.',
  벽돌: 'Bricks',
  통나무: 'Logs',
  기와: 'Roof tiles',
  '돌보다 작고, 크기가 모두 비슷해요.': 'They are smaller than the stones and all about the same size.',
  '흙을 구워 만든 벽돌이에요. 아래는 네모난 돌로 단단히 받치고, 그 위를 벽돌로 쌓아 올렸어요.':
    'They are bricks made of fired clay. Square stones form a solid base, and the bricks were laid on top.',
  '이런 망루는 지금 남아 있는 우리나라 성 가운데 수원 화성에서만 볼 수 있어요.':
    'Among the fortresses that remain in Korea, only Suwon Hwaseong has a watchtower like this.',
  '못다 이룬 꿈': 'A Dream Left Unfinished',
  '안으로 들어가려면 입장권이 필요해요. 문을 여는 시간을 미리 확인해 주세요. 정문 앞에서도 이야기를 열 수 있어요.':
    'You need a ticket to go inside. Please check the opening hours in advance. You can also open the story in front of the main gate.',
  '어머니의 회갑 잔치': 'A Sixtieth Birthday Feast for Your Mother',
  '당신은 아버지 무덤을 찾을 때마다 이 행궁에 머물렀어요. 1795년에는 어머니 혜경궁 홍씨를 모시고 와서 회갑 잔치를 열었어요.':
    "You stayed at this temporary palace whenever you visited your father's tomb. In 1795 you brought your mother, Lady Hyegyeong, here and held a feast for her sixtieth birthday.",
  '잔치를 연 봉수당은 어머니가 오래 사시기를 바라며 붙인 이름이에요.':
    'The hall where the feast was held was named Bongsudang, wishing her a long life.',
  '이 기쁜 날, 백성들에게는 무엇을 할까요?': 'What will you do for the people on this happy day?',
  '행궁 정문인 신풍루 앞에 고을 사람들이 모여 있어요. 끼니를 거른 사람도 보여요.':
    'Townspeople have gathered in front of Sinpungnu, the main gate of the palace. Some look as if they have not eaten.',
  '잔치가 끝날 때까지 물러나 있게 한다': 'Keep them away until the feast is over',
  '잔치는 조용해졌어요. 하지만 어머니가 문밖을 자꾸 바라보세요.':
    'The feast grew quiet. But your mother keeps looking out toward the gate.',
  '춤과 음악을 구경하게 한다': 'Let them watch the dancing and music',
  '사람들이 즐거워해요. 그래도 배고픈 아이의 울음소리가 마음에 걸려요.':
    'The people enjoy themselves. Still, the crying of a hungry child weighs on your mind.',
  '쌀과 죽을 나눠 준다': 'Share rice and porridge',
  '긴 줄이 늘어섰어요. 빈 그릇을 들고 온 사람들이 웃으며 돌아가요.':
    'A long line has formed. People who came with empty bowls go home smiling.',
  '정조는 신풍루에서 고을 사람들에게 쌀을 나눠 주고, 굶주린 사람들에게는 죽을 먹였어요. 노인들을 위한 잔치도 따로 열었어요.':
    'At Sinpungnu, Jeongjo gave rice to the townspeople and porridge to the hungry. He also held a separate feast for the elderly.',
  '쌀을 나눠 준 문, 신풍루는 몇 층일까요?': 'How many stories does Sinpungnu, the gate where rice was shared, have?',
  '행궁의 정문을 올려다보세요.': 'Look up at the main gate of the palace.',
  '1층': 'One',
  '2층': 'Two',
  '3층': 'Three',
  '문 위에 난간을 두른 마루가 있어요.': 'Above the gate there is a wooden floor with a railing.',
  '2층이에요.': 'It has two stories.',
  '행궁은 1900년대에 병원으로 쓰이면서 낙남헌을 빼고 거의 헐렸어요. 지금 모습은 1996년부터 다시 지어 2003년에 문을 연 거예요.':
    'In the 1900s the palace was used as a hospital, and nearly everything except Naknamheon Hall was torn down. What you see now was rebuilt from 1996 and opened in 2003.',
  '행궁의 노래당은 어떤 집일까요?': 'What kind of house is Noraedang?',
  '당신은 신하들에게 이 집을 지은 까닭을 종종 이야기했어요.': 'You often told your officials why you built this house.',
  '노래를 부르는 집': 'A house for singing songs',
  '노을이 잘 보이는 집': 'A house with a good view of the sunset',
  '늙음이 찾아오는 집': 'A house where old age arrives',
  '이름의 첫 글자는 늙을 노(老) 자예요.': 'The first character of its name is 老, "old."',
  '정조는 1804년에 왕위를 아들에게 물려주고, 이곳에서 노년을 보내려 했다고 해요.':
    'Jeongjo is said to have planned to pass the throne to his son in 1804 and spend his old age here.',
  '하지만 그 꿈은 이루지 못했어요. 정조는 1800년에 세상을 떠났고, 이듬해 행궁 옆에 그의 초상화를 모신 화령전이 세워졌어요.':
    'But that dream never came true. Jeongjo died in 1800, and the next year Hwaryeongjeon, a shrine for his portrait, was built beside the palace.',
  '당신은 어떤 왕으로 남고 싶나요?': 'What kind of king do you want to be remembered as?',
  '성을 쌓고, 사람들과 기쁨을 나누고, 아버지 가까이에 새 도시를 세웠어요. 기념 도장에 새길 이름을 골라 주세요.':
    'You built a fortress, shared joy with the people and founded a new city near your father. Choose the name for your story stamp.',
  '아름다운 성을 쌓은 왕': 'The King Who Built a Beautiful Fortress',
  '기쁨을 나눈 왕': 'The King Who Shared His Joy',
  '아버지를 잊지 않은 왕': 'The King Who Never Forgot His Father',
  '『정조실록』 1793년 12월 8일, 1797년 1월 29일':
    'Annals of King Jeongjo, 8th day of the 12th month, 1793, and 29th day of the 1st month, 1797 (lunar)',
  '한국학중앙연구원 「방화수류정」, 「신풍루」, 「봉수당」, 「노래당」':
    'The Academy of Korean Studies, "Banghwasuryujeong," "Sinpungnu," "Bongsudang," "Noraedang"',
  '한국민족문화대백과사전 「화성행궁」, 「수원 서북공심돈」':
    'Encyclopedia of Korean Culture, "Hwaseong Temporary Palace," "Seobukgongsimdon in Suwon"',

  // 이야기 속으로: 이순신의 바다
  '이순신의 바다': 'The Sea of Yi Sun-sin',
  '바다를 지킨 장수': 'the commander who guarded the sea',
  '거북선을 띄우고, 출전을 결정하고, 함께 싸운 사람들의 마음을 만나 보세요.':
    'Launch the turtle ship, decide whether to sail, and meet the hearts of those who fought beside you.',
  여수: 'Yeosu',
  '거북선을 준비하던 곳': 'Where the Turtle Ship Was Readied',
  '바닷가라서 물가의 돌이 미끄러울 수 있어요. 둑 가장자리에서는 조심해 주세요.':
    'This is the seaside, so the stones by the water can be slippery. Please take care at the edge of the seawall.',
  '당신은 바다를 맡은 장수예요': 'You Command the Sea',
  '1591년, 당신은 전라좌수사가 되어 여수로 왔어요. 전라도 동쪽 바다를 지키는 수군의 대장이에요.':
    'It is 1591, and you have come to Yeosu as Left Naval Commander of Jeolla. You lead the navy that guards the eastern waters of Jeolla Province.',
  '곧 일본이 쳐들어올지도 몰라요. 이곳 선소는 싸울 배를 만들고 고치는 곳이에요.':
    'Japan may invade soon. This shipyard, called Seonso, is where warships are built and repaired.',
  '전쟁이 나기 전, 무엇을 할까요?': 'What will you do before war comes?',
  '바다는 아직 잔잔해요. 괜히 겁을 준다며 못마땅해하는 사람도 있어요.':
    'The sea is still calm. Some people grumble that you are scaring everyone for nothing.',
  '소문이 확실해질 때까지 기다린다': 'Wait until the rumors are certain',
  '병사들은 한숨 돌렸어요. 하지만 당신은 밤마다 바다 쪽을 바라보게 돼요.':
    'Your soldiers get some rest. But every night you find yourself looking out to sea.',
  '무기와 배, 성을 하나씩 살핀다': 'Inspect the weapons, ships and walls one by one',
  '깨진 갑옷과 무너진 도랑이 자꾸 나와요. 지금 찾아서 다행이에요.':
    'You keep finding broken armor and collapsed ditches. It is a good thing you found them now.',
  '백성들을 멀리 피하게 한다': 'Send the people far away',
  '사람들은 안전해졌어요. 그런데 배를 만들고 식량을 모을 손이 부족해졌어요.':
    'The people are safe. But now there are too few hands to build ships and gather food.',
  '1592년 봄의 『난중일기』에는 활과 갑옷을 점검하고, 성 둘레의 도랑을 고치고, 적의 배를 막으려고 바다에 쇠사슬을 건너 매던 날들이 적혀 있어요.':
    'In the spring of 1592, his War Diary (Nanjung Ilgi) records days spent checking bows and armor, repairing the ditch around the fortress and stretching iron chains across the water to block enemy ships.',
  '전쟁 바로 전날, 거북선에서 무엇을 했을까요?': 'What did you do on the turtle ship the day before the war?',
  '1592년 음력 4월 12일, 맑은 날이었어요. 당신은 아침을 먹고 거북선에 올랐어요.':
    'The 12th day of the fourth lunar month, 1592, was a clear day. After breakfast you boarded the turtle ship.',
  '대포를 쏘아 봤다': 'Fired its cannons',
  '낚시 대회를 열었다': 'Held a fishing contest',
  '배에 색을 칠했다': 'Painted the ship',
  '그날 바다에는 큰 소리가 울려 퍼졌어요.': 'A great noise rang out over the sea that day.',
  '이순신은 거북선에서 지자포와 현자포라는 대포를 쏘아 봤어요. 이튿날인 4월 13일, 일본군의 배가 부산 앞바다에 나타났어요.':
    "Yi Sun-sin test-fired the turtle ship's cannons, called jija and hyeonja. The very next day, the 13th, Japanese ships appeared off Busan.",
  '거북선은 모두 세 곳에서 만들었는데, 이곳 선소도 그중 하나로 알려져 있어요.':
    'Turtle ships were built at three shipyards, and this one is known as one of them.',
  '돌사람 벅수는 무슨 말을 하고 있을까요?': 'What is the stone figure saying?',
  '선소로 들어가는 길에는 벅수라고 부르는 돌사람이 서 있어요.':
    'On the way into the shipyard stands a stone figure called a beoksu.',
  '"어서 오세요"': '"Welcome!"',
  '"여기부터는 들어오지 마세요"': '"Do not go any farther"',
  '"배를 고쳐 드려요"': '"Ships repaired here"',
  '이곳은 군사 비밀이 많은 곳이었어요.': 'This place was full of military secrets.',
  '벅수는 보통 사람이 드나들지 못하게 알리는 표시였어요. 지금으로 치면 출입 금지 표지판이에요.':
    'The beoksu told ordinary people to keep out. Today it would be a "No Entry" sign.',
  '배를 넣어 두던 굴강은 어떤 모양일까요?': 'What shape is the dock where ships were kept?',
  '바닷가에서 돌로 쌓은 둑을 찾아보세요. 둑이 바닷물을 감싸고 있어요.':
    'Look for the stone seawall on the shore. It wraps around the seawater.',
  '네모난 모양': 'Square',
  '세모난 모양': 'Triangular',
  '둥근 모양': 'Round',
  '두 팔로 무언가를 껴안는 모습을 떠올려 보세요.': 'Imagine two arms hugging something.',
  '둥글게 감싼 모양이에요. 굴강은 배를 만들고 고치던 작은 항구예요.':
    'It curves around in a circle. This small harbor, called a gulgang, is where ships were built and repaired.',
  '먼바다에서 보면 이곳은 육지처럼 보였어요. 앞에 있는 섬들도 가려 줘서, 배를 숨기기에 좋았어요.':
    'From the open sea this spot looked like dry land. The islands in front hid it too, so it was a good place to conceal ships.',
  '바다로 나갈까, 지킬까': 'To Sail or to Stay',
  '앞 장소에서 7km쯤 떨어져 있어요. 버스나 택시를 타 주세요. 문을 여는 시간도 미리 확인해 주세요.':
    'It is about 7 km from the last stop, so please take a bus or taxi. Check the opening hours in advance too.',
  '모두 모인 날': 'The Day Everyone Gathered',
  '1592년 음력 5월 1일, 당신의 수군이 여수 앞바다에 모두 모였어요. 당신은 진해루라는 누각에 앉아 장수들을 불렀어요.':
    'On the first day of the fifth lunar month, 1592, your whole fleet has gathered off Yeosu. You sit in a pavilion called Jinhaeru and summon your officers.',
  '진해루는 뒤에 불타서 사라졌어요. 지금 그 자리에는 진남관이 서 있어요.':
    'Jinhaeru later burned down. Jinnamgwan Hall now stands on its site.',
  '경상도 바다로 나갈까요?': 'Will you sail to the waters of Gyeongsang?',
  '경상도에서 도와 달라는 소식이 왔어요. 많은 장수가 우리 바다를 지키기에도 벅차다고 말해요.':
    'Gyeongsang Province is asking for help. Many of your officers say it is hard enough to defend your own waters.',
  '그런데 정운과 송희립은 눈물을 흘리며 나가서 싸우자고 해요.':
    'But Jeong Un and Song Hui-rip, in tears, urge you to go out and fight.',
  '우리 바다만 단단히 지킨다': 'Hold your own waters firmly',
  '많은 장수가 고개를 끄덕여요. 하지만 경상도가 무너지면 다음은 이곳이에요.':
    'Many officers nod. But if Gyeongsang falls, this place is next.',
  '함께 나가서 싸운다': 'Sail out and fight together',
  '정운이 눈물을 닦고 벌떡 일어나요. 이제 낯선 바다로 가야 해요.':
    'Jeong Un wipes his tears and jumps to his feet. Now you must enter unfamiliar waters.',
  '다른 수군이 올 때까지 기다린다': 'Wait for another fleet to arrive',
  '배가 많아지면 든든하겠어요. 그런데 적은 벌써 서울 가까이 갔다고 해요.':
    'More ships would be reassuring. But the enemy, they say, is already close to Seoul.',
  '정운과 송희립은 적을 치는 데 우리 도와 남의 도가 따로 없다고 했어요. 『선조수정실록』에는 이순신이 이 말을 듣고 크게 기뻐했다고 적혀 있어요.':
    'Jeong Un and Song Hui-rip said that in fighting the enemy there is no "our province" and "their province." The Revised Annals of King Seonjo say Yi Sun-sin was overjoyed to hear it.',
  '이순신은 5월 4일 바다로 나갔고, 사흘 뒤 거제 옥포에서 첫 승리를 거뒀어요.':
    'Yi set sail on the 4th day of the fifth lunar month, and three days later won his first victory at Okpo, Geoje.',
  "'진남'은 무슨 뜻일까요?": 'What does "Jinnam" mean?',
  '전쟁이 끝난 이듬해인 1599년, 불탄 진해루 자리에 새 건물을 짓고 진남관이라는 이름을 붙였어요.':
    'In 1599, the year after the war ended, a new hall was built where Jinhaeru had burned down. It was named Jinnamgwan.',
  '남쪽 바다가 잘 보인다': 'A fine view of the southern sea',
  '남쪽의 적을 눌러 나라를 지킨다': 'Subduing enemies from the south to protect the country',
  '남쪽에서 온 손님을 맞는다': 'Welcoming guests from the south',
  '긴 전쟁을 막 끝낸 사람들의 바람이 담겨 있어요.': 'It holds the wish of people who had just come through a long war.',
  '남쪽의 적을 눌러 나라를 평안하게 한다는 뜻이에요.':
    'It means subduing enemies from the south and bringing peace to the country.',
  '진남관은 왕을 상징하는 나무패를 모시고, 나라 일로 온 손님이 묵던 객사예요. 지금 건물은 불이 난 뒤 1718년에 다시 세운 거예요.':
    'Jinnamgwan was a guesthouse for official visitors, and it also held a wooden tablet that stood for the king. The present building was rebuilt in 1718 after a fire.',
  '진남관의 앞쪽은 모두 몇 칸일까요?': 'How many bays wide is the front of Jinnamgwan?',
  '기둥과 기둥 사이를 한 칸이라고 해요. 끝에서 끝까지 천천히 세어 보세요.':
    'The space between two pillars is called a bay. Count slowly from one end to the other.',
  '7칸': '7 bays',
  '11칸': '11 bays',
  '15칸': '15 bays',
  '생각보다 훨씬 길어요.': 'It is much longer than you might think.',
  '15칸이에요. 지금 남아 있는 조선시대 지방 관청 건물 가운데 가장 커요.':
    'There are 15. It is the largest surviving local government building of the Joseon Dynasty.',
  '눈물을 새긴 비석': 'A Stone Carved with Tears',
  '진남관에서 300m쯤 떨어진 언덕 위에 있어요. 골목이 가파르니 천천히 올라가세요.':
    'It is on a hill about 300 m from Jinnamgwan. The lanes are steep, so take your time.',
  '당신이 떠난 뒤': 'After You Were Gone',
  '1598년 음력 11월, 당신은 노량 바다에서 물러가는 적을 쫓다가 총탄에 맞아 세상을 떠났어요. 긴 전쟁도 그렇게 끝났어요.':
    'In the eleventh lunar month of 1598, you were shot and killed at Noryang while chasing the retreating enemy. And so the long war ended.',
  '1603년, 이곳 좌수영의 수군들이 당신을 그리워하며 작은 비석을 세웠어요.':
    'In 1603 the sailors of this naval base, missing you, put up a small stone.',
  "수군들이 붙인 이름, '타루'는 무슨 뜻일까요?": 'The sailors named it "Taru." What does it mean?',
  '비석에는 큰 글자로 타루비라고 새겨져 있어요.': 'The large characters on the stone read Tarubi, "the Taru stele."',
  '높은 누각에 오르다': 'Climbing a high pavilion',
  '파도를 가르다': 'Cutting through the waves',
  '눈물을 흘리다': 'Shedding tears',
  '비석을 바라보는 사람들의 얼굴을 떠올려 보세요.': 'Picture the faces of the people looking at the stone.',
  '눈물을 흘린다는 뜻이에요. 옛날 중국 양양 사람들이 양호라는 관리를 그리워해, 그의 비석만 보면 눈물을 흘렸다는 이야기에서 따왔어요.':
    'It means shedding tears. It comes from an old story from China: the people of Xiangyang missed an official named Yang Hu so much that they wept whenever they saw his stele.',
  '비석은 높이가 1m도 되지 않아요. 하지만 함께 싸운 사람들이 직접 세운 비석이에요.':
    'The stone is less than 1 m tall. But it was put up by the very people who fought beside him.',
  '옆의 큰 비석은 어떤 동물이 받치고 있을까요?': 'What animal carries the large stele next to it?',
  '타루비 옆에는 당신의 승리를 새긴 수군대첩비가 있어요. 비석의 아래쪽을 살펴보세요.':
    'Beside the Tarubi stands a monument to your naval victories. Look at its base.',
  돌거북: 'A stone turtle',
  돌사자: 'A stone lion',
  돌코끼리: 'A stone elephant',
  '당신이 전쟁 전날 올랐던 배를 떠올려 보세요.': 'Think of the ship you boarded the day before the war.',
  '거북 모양 받침돌이에요. 비석을 거북 위에 세우는 건 오래된 방식이지만, 여기서는 거북선이 떠올라요.':
    'The base is a turtle. Setting steles on turtles is an old custom, but here it brings the turtle ship to mind.',
  '1615년에 세운 이 비석은 높이가 3m쯤이에요. 우리나라 대첩비 가운데 가장 커요.':
    'Raised in 1615, this stele is about 3 m tall. It is the largest victory monument in Korea.',
  '사라졌던 두 비석은 어디에서 나왔을까요?': 'Where were the two missing steles found?',
  '일제강점기인 1942년, 두 비석은 서울로 옮겨진 뒤 행방을 알 수 없게 됐어요.':
    'In 1942, under Japanese colonial rule, both steles were taken to Seoul, and no one knew what had become of them.',
  '여수 앞바다 속': 'Under the sea off Yeosu',
  '경복궁 땅속': 'Under the ground at Gyeongbokgung Palace',
  '일본의 박물관': 'In a museum in Japan',
  '서울 한가운데, 옛 왕들이 살던 곳이에요.': 'It is in the heart of Seoul, where kings once lived.',
  '광복 뒤에 사람들이 수소문해서 경복궁 근정전 앞뜰의 땅속에서 찾아냈어요. 그리고 이곳에 다시 세웠어요.':
    'After liberation, people asked around and found them buried in the front courtyard of Geunjeongjeon Hall at Gyeongbokgung. Then they were set up here again.',
  '당신을 기억하는 집': 'The House That Remembers You',
  '앞 장소에서 2km쯤 떨어져 있어요. 버스나 택시를 타도 좋아요. 사당에서는 조용히 둘러봐 주세요.':
    'It is about 2 km from the last stop, so you can also take a bus or taxi. Please keep quiet at the shrine.',
  '처음 세운 사당': 'The First Shrine',
  '1601년, 왕의 명을 받아 이곳에 당신을 기리는 사당을 세웠어요. 이순신을 모신 첫 사당으로 알려져 있어요.':
    'In 1601, by order of the king, a shrine was built here in your memory. It is known as the first shrine to Yi Sun-sin.',
  '사당 앞에 서니, 가장 힘들었던 1597년이 떠올라요.': 'Standing before it, you remember 1597, the hardest year of all.',
  '당신이 옥에 갇혔을 때, 이억기는 무엇을 했을까요?': 'What did Yi Eok-gi do when you were in jail?',
  '1597년, 당신은 벼슬을 빼앗기고 옥에 갇혔어요. 이억기는 여러 바다에서 당신과 함께 싸운 장수예요.':
    'In 1597 you were stripped of your post and jailed. Yi Eok-gi is a commander who fought beside you in many battles at sea.',
  '벼슬을 버리고 숨었다': 'Gave up his post and hid',
  '당신에게 죄가 없다고 나섰다': 'Spoke up and said you were innocent',
  '당신의 자리를 달라고 했다': 'Asked to be given your post',
  '이억기는 지금 이 사당에 당신과 함께 모셔져 있어요.': 'Yi Eok-gi is honored with you in this shrine today.',
  '이억기는 이항복, 김명원과 함께 이순신에게 죄가 없다고 말했어요.':
    'Together with Yi Hang-bok and Kim Myeong-won, Yi Eok-gi said that Yi Sun-sin was innocent.',
  '하지만 그해 칠천량 바다에서 싸우다 목숨을 잃었어요. 충민사는 이순신과 이억기, 그리고 안홍국을 함께 모신 곳이에요.':
    'But he died in battle at Chilcheollyang that same year. Chungminsa honors Yi Sun-sin, Yi Eok-gi and An Hong-guk together.',
  '남은 배는 열두 척, 어떻게 할까요?': 'Twelve ships are left. What will you do?',
  '당신이 다시 수군을 맡았을 때, 칠천량에서 크게 진 수군에는 배가 열두 척밖에 없었어요. 바다를 포기하고 육지에서 싸우라는 말도 들려와요.':
    'When you take command again, the navy, crushed at Chilcheollyang, has only twelve ships. You are even told to give up the sea and fight on land.',
  '육지로 올라가 싸운다': 'Go ashore and fight on land',
  '육지에서도 싸울 수는 있어요. 하지만 바닷길이 텅 비어 버려요.':
    'You can fight on land too. But the sea route would be left wide open.',
  '배를 더 만들 때까지 숨는다': 'Hide until more ships are built',
  '배를 만들 시간이 필요해요. 그런데 적의 배는 벌써 서쪽으로 오고 있어요.':
    'Building ships takes time. But the enemy fleet is already heading west.',
  '열두 척으로 바다를 지킨다': 'Defend the sea with twelve ships',
  '모두가 말을 잃었어요. 당신은 조용히 왕에게 보낼 글을 써요.':
    'Everyone falls silent. Quietly, you write a letter to the king.',
  '이순신은 왕에게 아직 배가 열두 척 있으니 죽을힘을 다해 싸우면 해낼 수 있다는 글을 올렸다고 해요.':
    'Yi is said to have written to the king that he still had twelve ships, and that if they fought with all their strength, it could be done.',
  '그해 음력 9월, 이순신은 한 척을 보탠 열세 척으로 명량에서 훨씬 많은 적의 배를 물리쳤어요.':
    'In the ninth lunar month of that year, with one more ship to make thirteen, he defeated a far larger enemy fleet at Myeongnyang.',
  '사당 앞 붉은 문에는 무엇이 없을까요?': 'What is missing from the red gate before the shrine?',
  '사당으로 올라가는 길에 붉은 칠을 한 홍살문이 서 있어요.':
    'On the path up to the shrine stands a red-painted gate called a hongsalmun.',
  기둥: 'Pillars',
  지붕: 'A roof',
  '뾰족한 살': 'Pointed spikes',
  '문 사이로 하늘이 바로 보여요.': 'You can see the sky right through it.',
  '지붕도 문짝도 없어요. 홍살문은 여기부터 신성한 곳이라고 알리는 문이라서, 사당이나 왕릉 앞에 세워요.':
    'It has no roof and no doors. A hongsalmun marks the start of sacred ground, so it stands before shrines and royal tombs.',
  '충민사는 두 번 헐렸지만 그때마다 다시 세웠어요. 1873년에는 주민들이 힘을 모았고, 지금 모습은 1970년대에 다시 지은 거예요.':
    'Chungminsa was torn down twice, and each time it was rebuilt. In 1873 the local people did it together, and what you see today was rebuilt in the 1970s.',
  '당신은 어떤 장수로 남고 싶나요?': 'What kind of commander would you like to be remembered as?',
  '전쟁을 준비하고, 남의 바다까지 달려가고, 열두 척으로도 물러서지 않았어요. 기념 도장에 새길 이름을 골라 주세요.':
    'You prepared for war, sailed to the aid of other waters, and did not retreat even with twelve ships. Choose the name to carve on your stamp.',
  '거북선을 띄운 장수': 'The One Who Launched the Turtle Ship',
  '함께 싸우러 나간 장수': 'The One Who Sailed Out to Help',
  '바다를 포기하지 않은 장수': 'The One Who Never Gave Up the Sea',
  '『난중일기』 1592년 2월 8일~5월 4일':
    'War Diary (Nanjung Ilgi), 8th day of the 2nd month to 4th day of the 5th month, 1592 (lunar)',
  '『선조수정실록』 1592년 5월 1일': 'Revised Annals of King Seonjo, 1st day of the 5th month, 1592 (lunar)',
  '우리역사넷 『신편 한국사』(전라좌수군의 출전)':
    'National Institute of Korean History, "New History of Korea" (the Jeolla Left Navy sets sail)',
  '주간경향 2013년 8월 6일(열두 척의 장계)': 'Weekly Kyunghyang, August 6, 2013 (the letter about twelve ships)',
  '한국민족문화대백과사전 「여수 선소 유적」, 「여수 타루비」, 「여수 통제이공 수군대첩비」, 「여수 충민사」':
    'Encyclopedia of Korean Culture, "Seonso Shipyard Site in Yeosu," "Tarubi Stele in Yeosu," "Naval Victory Monument in Yeosu," "Chungminsa Shrine in Yeosu"',

  // 숨은 이야기
  '자기 무덤 자리를 예언한 여왕': 'The Queen Who Foretold Her Own Grave',
  선덕여왕: 'Queen Seondeok',
  '"나를 도리천에 묻어 주세요." 신하들은 그곳이 어디인지 몰랐어요. 도리천은 하늘에 있는 곳이었거든요.':
    '"Bury me in Doricheon." Her officials did not know where that was. Doricheon is a heaven in the sky.',
  '딸이 왕이 되다': 'A Daughter Takes the Throne',
  '632년, 아들이 없던 진평왕의 뒤를 이어 딸이 왕위에 올랐어요. 신라의 첫 여왕, 선덕여왕이에요.':
    'In 632, King Jinpyeong, who had no son, was succeeded by his daughter. She was Queen Seondeok, the first queen of Silla.',
  '2년 뒤 분황사가 문을 열었고, 이 탑도 그때 함께 쌓은 것으로 추정해요. 지금 남아 있는 신라 석탑 가운데 가장 오래된 탑이에요.':
    'Two years later Bunhwangsa Temple opened, and this pagoda is thought to have been built with it. It is the oldest Silla stone pagoda still standing.',
  '벽돌처럼 보이지만 사실은 돌이에요. 돌을 벽돌 모양으로 하나하나 다듬어 쌓았어요.':
    'It looks like brick, but it is really stone. Each piece was cut into the shape of a brick.',
  '나비가 없는 꽃 그림': 'A Flower Painting with No Butterflies',
  '당나라 황제가 모란꽃 그림과 씨앗을 보내왔어요. 여왕은 그림만 보고 "이 꽃은 향기가 없겠구나" 했대요. 씨앗을 심어 꽃이 피었더니, 정말 향기가 없었어요.':
    'The emperor of Tang China sent a painting of peonies and some seeds. The queen looked at the painting and said, "These flowers will have no scent." When the seeds were planted and bloomed, there really was no scent.',
  '어떻게 알았느냐고 묻자 여왕이 답했어요. 꽃을 그리면서 나비를 그리지 않았다고요. 짝이 없는 자신을 놀린 것이라는 말도 덧붙였다고 『삼국유사』는 전해요.':
    'Asked how she knew, she said that there were no butterflies in the painting. She added that it was teasing her for having no husband, according to the Samguk Yusa (Memorabilia of the Three Kingdoms).',
  '탑 네 모퉁이에는 돌사자가 한 마리씩 앉아 있어요.': 'A stone lion sits at each of the four corners of the pagoda.',
  '별을 올려다보던 창': 'A Window for Watching the Stars',
  '첨성대도 여왕이 다스리던 때 세운 것으로 추정해요. 하늘을 보며 농사지을 때를 가늠하고, 나라에 좋은 일과 나쁜 일을 점쳤어요.':
    'Cheomseongdae is also thought to have been built in her reign. People watched the sky to judge the farming seasons and to foresee good and bad fortune for the kingdom.',
  '들어가는 문은 따로 없어요. 바깥에 사다리를 놓고 창으로 들어간 다음, 안에서 다시 사다리를 타고 꼭대기까지 올라간 것으로 보여요.':
    'There is no door. It seems that people climbed a ladder to the window, went in, and then used another ladder inside to reach the top.',
  '겉은 매끈하지만 안쪽은 돌 뒷부분이 삐죽삐죽 나와 있어요.':
    'The outside is smooth, but inside, the backs of the stones stick out unevenly.',
  '적국의 장인이 세운 탑': "A Pagoda Built by an Enemy's Master",
  '이웃 나라들의 침입을 막고 싶었던 여왕은 9층 목탑을 세우기로 하고, 백제의 장인 아비지를 불렀어요.':
    'Hoping to stop invasions by neighboring kingdoms, the queen decided to build a nine-story wooden pagoda and invited Abiji, a master builder from Baekje.',
  '첫 기둥을 세우던 날, 아비지는 꿈에서 백제가 망하는 모습을 보고 일손을 놓았대요. 그러자 땅이 흔들리더니 한 노승과 장사가 나타나 기둥을 세우고 사라졌고, 아비지는 마음을 돌려 탑을 완성했다고 해요.':
    'On the day the first pillar was raised, Abiji dreamed that Baekje fell, and he stopped working. Then the ground shook, and an old monk and a strong man appeared, raised a pillar and vanished. Abiji changed his mind and finished the pagoda, the story says.',
  '탑은 1238년 몽골이 쳐들어왔을 때 불탔어요. 지금은 들판에 남은 주춧돌로 크기를 짐작할 수 있어요.':
    'The pagoda burned in the Mongol invasion of 1238. Today the foundation stones left in the field hint at its size.',
  '하늘 아래 묻힌 여왕': 'The Queen Buried Beneath Heaven',
  '신하들이 도리천이 어디냐고 묻자, 여왕은 경주의 낭산이라고 알려 줬어요.':
    'When her officials asked where Doricheon was, the queen told them it was Nangsan, a hill in Gyeongju.',
  '여왕이 세상을 떠난 뒤 문무왕이 이 산 아래에 사천왕사를 지었어요. 불교에서 사천왕이 사는 하늘 바로 위가 도리천이에요. 사람들은 그제야 여왕이 한 말의 뜻을 알게 됐다고 전해요.':
    'After she died, King Munmu built Sacheonwangsa Temple at the foot of this hill. In Buddhism, Doricheon lies just above the heaven of the Four Heavenly Kings, for whom the temple was named. Only then, it is said, did people understand her words.',
  '무덤까지 소나무 숲길이 이어져요. 화려한 장식 없이 자연석만 두른 소박한 무덤이에요.':
    'A path through pine woods leads to the tomb. It is a simple mound ringed only with natural stones, with no rich decoration.',
  '여왕의 말이 맞았음을 보여 준 문무왕, 그는 바다에 묻혔어요':
    'King Munmu, who proved the queen right, was laid to rest in the sea',
  '선화공주도 진평왕의 딸로 전해요. 선덕여왕과 자매인 셈이에요':
    "Princess Seonhwa is also said to be a daughter of King Jinpyeong, which would make her Queen Seondeok's sister",
  '『삼국유사』 선덕왕 지기삼사': 'Samguk Yusa, "Three Things Queen Seondeok Foresaw"',
  '한국민족문화대백과사전 「선덕왕지기삼사 설화」, 「아비지」':
    'Encyclopedia of Korean Culture, "Legend of the Three Things Queen Seondeok Foresaw," "Abiji"',
  '죽어서 용이 된 왕': 'The King Who Became a Dragon',
  '문무왕과 신문왕': 'King Munmu and King Sinmun',
  '삼국을 통일한 왕은 크고 높은 무덤을 원하지 않았어요. 차가운 동해 바다에 묻어 달라고 했어요.':
    'The king who united the three kingdoms did not want a grand tomb. He asked to be buried in the cold East Sea.',
  '전쟁이 끝나 갈 무렵': 'As the Wars Drew to a Close',
  '문무왕은 고구려를 무너뜨리고 당나라의 침략까지 막아 낸 왕이에요.':
    'King Munmu defeated Goguryeo and also held off an invasion by Tang China.',
  '674년, 왕은 궁궐에 큰 연못을 팠어요. 연못 가운데 섬 세 개를 만들고, 둘레에 열두 봉우리를 쌓아 꽃과 나무를 심고 귀한 새와 짐승을 길렀다고 해요.':
    'In 674 the king had a large pond dug at the palace. Three islands were made in it and twelve peaks raised around it. Flowers and trees were planted, and rare birds and animals were kept there, it is said.',
  '바다에 묻어 주세요': 'Bury Me in the Sea',
  '그런 왕에게도 걱정이 남아 있었어요. 동해로 자꾸 쳐들어오는 왜구였어요.':
    'Yet one worry remained: the raiders from Japan who kept coming across the East Sea.',
  '왕은 자신을 화장해 동해에 묻으면, 용이 되어 나라를 지키겠다는 유언을 남겼다고 해요.':
    'The king left word that if he was cremated and buried in the East Sea, he would become a dragon and protect the kingdom, it is said.',
  '바닷가에서 200m쯤 떨어진 바위섬이에요. 바위 사이 물길 한가운데 넓적한 돌이 놓여 있어요.':
    'It is a rocky islet about 200 m from the shore. A broad flat stone lies in the middle of the channel between the rocks.',
  '아버지를 위한 물길': 'A Waterway for His Father',
  '문무왕이 짓기 시작한 절은 아들 신문왕이 682년에 완성했어요. 이름은 은혜에 감사한다는 뜻의 감은사예요.':
    "His son King Sinmun finished the temple King Munmu had begun, in 682. He named it Gameunsa, meaning gratitude for his father's grace.",
  '아들은 법당 바닥 아래를 비워 두고 동해 쪽으로 물길을 냈어요. 용이 된 아버지가 드나들 수 있도록요.':
    'The son left a space beneath the floor of the main hall and opened a channel toward the East Sea, so that his father, now a dragon, could come and go.',
  '법당 터 아래 빈 공간은 발굴로 확인된 진짜 시설이에요. 가까이 가면 돌 사이로 들여다보여요.':
    'The space beneath the hall site is real and was confirmed by excavation. Up close, you can look in between the stones.',
  '근심을 재우는 피리': 'The Flute That Calms All Worries',
  '어느 날 바다에 작은 산이 떠내려왔어요. 산 위의 대나무는 낮에는 둘로 갈라지고 밤에는 하나로 합쳐졌어요.':
    'One day a small mountain came floating on the sea. The bamboo on it split in two by day and joined into one at night.',
  '용이 된 문무왕과 하늘의 신이 된 김유신이 보낸 선물이었어요. 그 대나무로 만든 피리를 불면 나라의 온갖 근심이 가라앉았다고 해요. 이 피리가 만파식적이에요.':
    'It was a gift from King Munmu, now a dragon, and Kim Yu-sin, now a heavenly spirit. When the flute made from that bamboo was played, all the troubles of the kingdom settled, it is said. This flute is Manpasikjeok.',
  '천 년 넘게 탑이 품은 것': 'What the Pagoda Held for Over a Thousand Years',
  '전설만 남은 것은 아니에요. 1960년 서쪽 탑을 해체해 수리할 때, 3층 몸돌에서 금동으로 만든 사리기와 사리외함이 나왔어요.':
    'Legend is not all that remains. When the west pagoda was taken apart for repair in 1960, a gilt-bronze reliquary and its outer case were found in the body stone of the third story.',
  '682년부터 1960년까지, 아버지를 위해 세운 탑은 그것을 조용히 품고 있었어요.':
    'From 682 to 1960, the pagoda built for a father quietly kept them safe.',
  '감은사지에서 문무대왕릉까지는 차로 금방이에요. 아들의 절에서 아버지의 바다로 이어서 가 보세요.':
    "The Underwater Tomb of King Munmu is a short drive from the Gameunsa Temple site. Go on from the son's temple to the father's sea.",
  '문무왕이 낭산에 절을 짓자 선덕여왕의 예언이 풀렸어요':
    "When King Munmu built a temple at Nangsan, Queen Seondeok's prophecy was understood",
  '『삼국유사』 만파식적': 'Samguk Yusa, "Manpasikjeok"',
  '한국민족문화대백과사전 「만파식적 설화」': 'Encyclopedia of Korean Culture, "Legend of Manpasikjeok"',
  '선화공주는 정말 백제 왕비였을까': 'Was Princess Seonhwa Really a Queen of Baekje?',
  '서동과 선화공주': 'Seodong and Princess Seonhwa',
  '1,400년 동안 전해 온 사랑 이야기가 있어요. 그런데 2009년, 탑 속에서 나온 금판에는 다른 이름이 적혀 있었어요.':
    'It is a love story told for 1,400 years. But in 2009, a gold plate found inside a pagoda bore a different name.',
  '노래로 얻은 신부': 'A Bride Won with a Song',
  '백제에 마를 캐어 팔던 서동이라는 젊은이가 있었어요. 신라 진평왕의 셋째 딸 선화공주가 아름답다는 말을 듣고 신라로 갔어요.':
    'In Baekje lived a young man called Seodong who dug and sold yams. He heard that Princess Seonhwa, third daughter of King Jinpyeong of Silla, was beautiful, and went to Silla.',
  '서동은 아이들에게 마를 나눠 주며 노래를 부르게 했어요. 공주가 밤마다 몰래 서동을 만난다는 노래였죠. 소문 때문에 쫓겨난 공주는 서동과 맺어졌고, 서동은 훗날 백제 무왕이 됐다고 해요.':
    'Seodong gave children yams and had them sing a song saying that the princess secretly met Seodong every night. The rumor drove her from the palace, and she married Seodong, who later became King Mu of Baekje, it is said.',
  '연못을 메워 지은 절': 'A Temple on a Filled-in Pond',
  '왕과 왕비가 산 아래 연못을 지날 때, 물속에서 미륵 세 분이 나타났어요. 왕비가 이곳에 큰 절을 세워 달라고 부탁하자, 왕은 연못을 메우고 미륵사를 지었다고 『삼국유사』는 전해요.':
    'As the king and queen passed a pond at the foot of a mountain, three Maitreya Buddhas rose from the water. The queen asked for a great temple here, so the king filled in the pond and built Mireuksa, says the Samguk Yusa.',
  '탑과 법당이 하나씩 있는 보통 백제 절과 달리, 미륵사에는 탑도 법당도 세 개씩 있었어요.':
    'Most Baekje temples had one pagoda and one main hall. Mireuksa had three of each.',
  '무너진 탑 속의 금판': 'A Gold Plate in the Ruined Pagoda',
  '미륵사지 석탑은 이렇게 반쯤 무너진 채 겨우 서 있었어요. 1910년에 찍은 사진이에요.':
    'The stone pagoda at Mireuksa barely stood, half in ruins, as in this photo from 1910.',
  '2009년 1월, 수리를 위해 탑을 해체하던 사람들이 1층 기둥돌에서 사리를 모신 공간을 발견했어요. 함께 나온 금판에는 639년에 절을 세우고 사리를 모신 왕비가 적혀 있었어요. 선화공주가 아니라, 백제 귀족 사택적덕의 딸이었어요.':
    'In January 2009, people taking the pagoda apart for repair found a relic chamber in the central pillar of the first story. A gold plate found with it named the queen who founded the temple and enshrined the relics in 639. She was not Princess Seonhwa but a daughter of Sataek Jeokdeok, a Baekje noble.',
  '그럼 선화공주는요?': 'What About Princess Seonhwa?',
  '지어낸 이야기라고 보는 학자도 있고, 무왕이 오래 왕위에 있었으니 다른 왕비가 있었을 수 있다고 보는 학자도 있어요. 아직 정답은 없어요.':
    'Some scholars think the story was made up. Others think King Mu, who reigned for a long time, may have had other queens. There is no answer yet.',
  '탑은 긴 수리를 마치고 2019년에 다시 사람들을 맞았어요. 없어진 부분은 억지로 채우지 않고 6층까지만 남겨 두었어요.':
    'After long repairs, the pagoda welcomed visitors again in 2019. The missing parts were not forced back; it was left at six stories.',
  '1층 안쪽으로 열십자 모양 통로가 나 있어요. 다른 석탑에서는 볼 수 없는 모습이에요.':
    'A cross-shaped passage runs through the first story. No other stone pagoda looks like this.',
  '나란히 누운 두 무덤': 'Two Tombs Side by Side',
  '미륵사에서 멀지 않은 곳에 큰 무덤과 작은 무덤이 나란히 있어요. 사람들은 오래전부터 무왕과 선화공주의 무덤일 거라고 짐작했어요.':
    'Not far from Mireuksa, a large tomb and a small tomb lie side by side. People long guessed that they belonged to King Mu and Princess Seonhwa.',
  '2018년, 큰 무덤에서 나온 뼈를 조사했더니 나이 든 남성의 것이었고 무왕일 가능성이 크다는 결과가 나왔어요. 작은 무덤의 주인이 누구인지는 아직 아무도 몰라요.':
    'In 2018, a study of bones from the large tomb showed that they were those of an older man, most likely King Mu. Who lies in the small tomb, nobody knows yet.',
  '선화공주의 언니로 전하는 신라의 첫 여왕을 만나 보세요':
    "Meet the first queen of Silla, said to be Princess Seonhwa's older sister",
  '『삼국유사』 무왕': 'Samguk Yusa, "King Mu"',
  '경향신문 2018년 7월 18일(쌍릉 인골 조사), 2021년 11월 26일(무왕의 왕비)':
    "Kyunghyang Shinmun, July 18, 2018 (study of bones from the twin tombs), November 26, 2021 (King Mu's queen)",
  '서울신문 2009년 1월 21일(사리봉영기)': 'Seoul Shinmun, January 21, 2009 (record of the relic enshrinement)',
  '영월로 간 남편, 64년을 그리워한 아내': 'A Husband Sent to Yeongwol, a Wife Who Missed Him for 64 Years',
  '단종과 정순왕후': 'King Danjong and Queen Jeongsun',
  '열일곱 살 남편은 영월에서 세상을 떠났어요. 열여덟 살 아내는 그 뒤로 64년을 더 살았어요.':
    'The husband died in Yeongwol at seventeen. His eighteen-year-old wife lived for 64 more years.',
  '열두 살의 왕': 'A King at Twelve',
  '단종은 열두 살에 왕이 됐어요. 할아버지 세종도, 아버지 문종도 이미 세상을 떠난 뒤였어요.':
    'Danjong became king at twelve. His grandfather King Sejong and his father King Munjong had both already died.',
  '3년 뒤인 1455년, 단종은 숙부인 수양대군에게 왕위를 넘겨야 했어요. 옥새를 건넨 곳이 경복궁 경회루였다고 전해요.':
    'Three years later, in 1455, he had to give up the throne to his uncle, Prince Suyang. He is said to have handed over the royal seal at Gyeonghoeru Pavilion in Gyeongbokgung Palace.',
  '지금의 경회루는 1867년에 다시 지은 건물이에요.': 'The Gyeonghoeru you see today was rebuilt in 1867.',
  '산으로 둘러싸인 유배지': 'Exiled Among the Mountains',
  '왕위를 되찾아 주려던 신하들의 계획이 들통나자, 단종은 1457년 영월로 유배됐어요. 홍수가 나자 강가의 청령포에서 영월 관아의 관풍헌으로 옮겼어요.':
    'When a plot by officials to restore him was discovered, Danjong was exiled to Yeongwol in 1457. After a flood he was moved from Cheongnyeongpo by the river to Gwanpungheon, part of the Yeongwol government office.',
  '단종은 누각에 자주 올라 슬픈 마음을 시로 남겼다고 해요. 그리고 그해 10월, 열일곱 살로 세상을 떠났어요.':
    'He often climbed the pavilion and put his sorrow into poems, it is said. That October he died, at the age of seventeen.',
  '아무도 나서지 않을 때': 'When No One Else Would',
  '뒤탈이 두려워 누구도 단종의 시신을 거두지 못했어요. 그때 영월의 관리 엄흥도가 나서서 장사를 지냈어요.':
    "Afraid of the consequences, no one dared to take care of Danjong's body. Then Eom Heung-do, a local official of Yeongwol, stepped forward and held a funeral.",
  '그가 단종을 묻은 자리가 지금의 장릉이에요.': 'The place where he buried Danjong is Jangneung Royal Tomb today.',
  '장릉에는 엄흥도의 충절을 기리는 정려각이 있어요. 왕릉에서 보기 드문 건물이에요.':
    "At Jangneung there is a memorial pavilion honoring Eom Heung-do's loyalty, a rare sight at a royal tomb.",
  '동쪽 하늘을 바라본 사람': 'She Who Gazed at the Eastern Sky',
  '왕비였던 정순왕후는 동대문 밖에서 홀로 살았어요. 뒷산 봉우리에 올라 영월 쪽을 바라보며 남편을 그리워했다고 해요.':
    'Jeongsun, once a queen, lived alone outside Dongdaemun Gate. She climbed a hill behind her home, looked toward Yeongwol and longed for her husband, it is said.',
  '왕이 여러 번 바뀌는 동안 64년이 흘렀어요. 왕후는 여든두 살에 눈을 감았고, 단종의 누나 경혜공주의 시댁 묘역에 묻혔어요.':
    "Sixty-four years passed as kings came and went. She died at eighty-two and was buried in the family graveyard of the husband of Princess Gyeonghye, Danjong's sister.",
  '능의 이름은 사릉이에요. 생각할 사(思)를 써요.':
    'Her tomb is called Sareung. The "sa" means "to think of" or "to long for."',
  '241년 만에 다시 부부로': 'Husband and Wife Again After 241 Years',
  '단종이 세상을 떠나고 241년이 지난 1698년, 두 사람은 왕과 왕비의 자리를 되찾았어요. 무덤은 영월과 남양주로 멀리 떨어져 있지만, 종묘 영녕전에는 두 사람의 신주가 함께 있어요.':
    'In 1698, 241 years after Danjong died, the two regained their titles as king and queen. Their tombs are far apart, in Yeongwol and Namyangju, but their spirit tablets stand together in Yeongnyeongjeon Hall at Jongmyo Shrine.',
  '2026년 봄에는 사릉에 핀 들꽃을 장릉 곁으로 옮겨 심었어요. 아내의 꽃이 남편에게 간 거예요.':
    "In the spring of 2026, wildflowers from Sareung were planted beside Jangneung. The wife's flowers had gone to her husband.",
  '서울에서 시작해 남양주를 지나 영월까지 가는 먼 길이에요. 이틀로 나눠 다녀오는 것을 추천해요.':
    'It is a long way from Seoul through Namyangju to Yeongwol. We recommend taking two days.',
  '장릉에 단종의 충신들을 위한 제단을 만든 왕이 정조예요':
    "The king who built an altar at Jangneung for Danjong's loyal subjects was Jeongjo",
  '단종이 떠난 1457년, 세조는 해인사 장경판전을 크게 다시 지었어요':
    'In 1457, the year Danjong died, King Sejo greatly rebuilt Janggyeongpanjeon at Haeinsa',
  '한국학중앙연구원 「영월 청령포」': 'The Academy of Korean Studies, "Cheongnyeongpo, Yeongwol"',
  '서울시 내 손안에 서울 「정순왕후의 발자취를 따라서」':
    'Seoul Metropolitan Government, Seoul in My Hands, "In the Footsteps of Queen Jeongsun"',
  '뉴시스 2026년 4월 2일(사릉 들꽃)': 'Newsis, April 2, 2026 (wildflowers of Sareung)',
  '아버지를 잃은 아이가 왕이 되어 한 일': 'What a Boy Who Lost His Father Did as King',
  '정조와 사도세자': 'King Jeongjo and Crown Prince Sado',
  '열한 살 아이는 할아버지의 명으로 아버지를 잃었어요. 왕이 된 아이는 평생 그 빈자리를 채우려 했어요.':
    'At eleven, a boy lost his father by order of his own grandfather. When he became king, he spent his life trying to fill that empty place.',
  '창경궁의 여름': 'Summer at Changgyeonggung',
  '1762년 여름, 영조는 아들 사도세자를 창경궁 문정전 앞 뒤주에 가뒀어요. 세자는 여드레 만에 세상을 떠났어요.':
    'In the summer of 1762, King Yeongjo locked his son, Crown Prince Sado, in a rice chest in front of Munjeongjeon Hall at Changgyeonggung Palace. The prince died eight days later.',
  '세자의 아들은 그때 열한 살이었어요. 훗날의 정조예요.':
    "The prince's son was eleven years old. He would become King Jeongjo.",
  '문정전은 명정전 바로 옆에 있어요. 다른 궁궐의 중심 건물은 남쪽을 보는데, 창경궁 명정전은 동쪽을 봐요.':
    'Munjeongjeon is right next to Myeongjeongjeon. The main halls of other palaces face south, but Myeongjeongjeon at Changgyeonggung faces east.',
  '"나는 사도세자의 아들이다"': '"I Am the Son of Crown Prince Sado"',
  '1776년 왕이 된 정조는 즉위하던 날 신하들에게 이렇게 말했다고 해요.':
    'When Jeongjo became king in 1776, he is said to have spoken these words to his officials on the day he took the throne.',
  '1789년에는 양주에 있던 아버지의 무덤을 수원의 좋은 자리로 옮겼어요. 봉분에 두른 돌에는 모란과 연꽃을 새겼어요. 지금의 융릉이에요.':
    "In 1789 he moved his father's tomb from Yangju to a good site in Suwon. Peonies and lotus flowers were carved on the stones around the mound. This is Yungneung today.",
  '융릉 봉분 아래 병풍석에서 모란과 연꽃무늬를 찾아보세요.':
    'Look for peony and lotus patterns on the stones around the base of the mound at Yungneung.',
  '아버지를 위한 절': 'A Temple for His Father',
  '정조는 아버지 무덤 가까이에 용주사를 세웠어요. 아버지의 명복을 비는 절이에요.':
    "Jeongjo built Yongjusa Temple near his father's tomb, to pray for his father's soul.",
  '1790년에 시작한 공사는 일곱 달 만에 끝났고, 당대 최고의 승려 장인들이 대웅보전을 지었어요.':
    'Work began in 1790 and ended in just seven months. The finest monk-artisans of the day built Daeungbojeon Hall.',
  '아버지 가까이에 만든 새 도시': 'A New City Near His Father',
  '아버지 무덤을 옮기면서 그곳에 있던 고을은 팔달산 아래로 이사했어요. 정조는 그 고을을 둘러싸는 성을 쌓았어요. 수원 화성이에요.':
    'When the tomb was moved, the town that had been there was resettled below Mt. Paldalsan. Jeongjo built a fortress around it: Suwon Hwaseong.',
  '정약용이 만든 거중기로 무거운 돌을 쉽게 들어 올렸고, 1794년에 시작한 공사는 1796년에 끝났어요.':
    'Heavy stones were lifted easily with a crane designed by Jeong Yak-yong. Work began in 1794 and ended in 1796.',
  '어머니와 떠난 8일': 'Eight Days with His Mother',
  '1795년, 정조는 어머니 혜경궁 홍씨를 모시고 화성으로 갔어요. 아버지 무덤에 함께 들르고, 어머니의 회갑 잔치를 열었어요.':
    "In 1795 Jeongjo took his mother, Lady Hyegyeong, to Hwaseong. They visited his father's tomb together and held a feast for her sixtieth birthday.",
  '아버지 사도세자도 어머니와 같은 해에 태어났어요. 살아 있었다면 함께 회갑을 맞았을 해였어요.':
    'His father, Crown Prince Sado, was born in the same year as his mother. Had he lived, they would have turned sixty together.',
  '병풍 여덟 폭 중 한 폭이에요. 굽이굽이 이어진 행렬 속 사람들의 모습이 저마다 달라요.':
    'This is one of eight panels of a folding screen. Every person in the winding procession looks different.',
  '아버지 곁으로': "Back to His Father's Side",
  '1800년에 세상을 떠난 정조는 아버지 무덤 가까이에 묻혔어요. 건릉이에요.':
    'Jeongjo died in 1800 and was buried near his father. His tomb is Geolleung.',
  '열한 살에 헤어진 아버지와 아들은 지금 같은 숲에 잠들어 있어요.':
    'Father and son, parted when the boy was eleven, now rest in the same forest.',
  '융릉과 건릉은 숲길로 이어져 있어요. 천천히 걸어서 두 곳을 다 볼 수 있어요.':
    'A forest path connects Yungneung and Geolleung. You can see both on an easy walk.',
  '화성행행도 병풍은 미술관에 있어서 전시할 때만 볼 수 있어요.':
    'The folding screen of the royal procession to Hwaseong is kept in a museum and can be seen only when it is on display.',
  '정조는 이순신의 글을 모아 책으로 펴내고 비문도 직접 지었어요':
    "Jeongjo had Yi Sun-sin's writings published and wrote his memorial inscription himself",
  '정조가 충신들의 제단을 만들어 위로한 왕, 단종의 이야기예요':
    'The story of Danjong, the king whom Jeongjo comforted with an altar for his loyal subjects',
  '서울시 내 손안에 서울 「사도세자, 출생부터 죽음까지」':
    'Seoul Metropolitan Government, Seoul in My Hands, "Crown Prince Sado, from Birth to Death"',
  '서울신문 2007년 4월 18일(용주사)': 'Seoul Shinmun, April 18, 2007 (Yongjusa Temple)',
  '한국학중앙연구원 「원행을묘정리의궤」, 「혜경궁 홍씨 회갑연」':
    'The Academy of Korean Studies, "Wonhaeng Eulmyo Jeongni Uigwe," "The Sixtieth Birthday Feast of Lady Hyegyeong"',
  '일기에 남은 이순신의 눈물': "The Tears in Yi Sun-sin's Diary",
  이순신: 'Yi Sun-sin',
  '우리가 아는 이순신은 흔들리지 않는 장군이에요. 그런데 그가 직접 쓴 일기에는 우는 날이 있어요.':
    'The Yi Sun-sin we know is a commander who never wavers. But in the diary he wrote himself, there are days when he weeps.',
  '전쟁 중에 쓴 일기': 'A Diary Kept in Wartime',
  '이순신은 임진왜란이 일어난 1592년부터 1598년까지 일기를 썼어요. 손으로 직접 쓴 일곱 권이 지금도 남아 있어요.':
    'Yi Sun-sin kept a diary from 1592, when the Japanese invasions of Korea began, until 1598. Seven volumes in his own hand still remain.',
  '『난중일기』라는 이름은 이순신이 붙인 것이 아니에요. 200년쯤 뒤 정조 때 그의 글을 모아 책으로 펴내면서 붙인 이름이에요.':
    'The title Nanjung Ilgi (War Diary) was not his. It was given about 200 years later, when his writings were collected and published under King Jeongjo.',
  '승리의 바다, 그리고 추락': 'A Sea of Victory, Then a Fall',
  '1592년 한산도 앞바다에서 크게 이긴 이순신은 이듬해 이 섬에 본부를 두고 바다를 지켰어요.':
    'After a great victory off Hansando Island in 1592, Yi set up his headquarters on the island the next year and guarded the sea.',
  '하지만 1597년 벼슬을 빼앗기고 옥에 갇혔어요. 풀려난 뒤에는 아무 벼슬 없이 전쟁터로 가야 했어요. 그해 한산도의 군영도 모두 불탔어요.':
    'But in 1597 he was stripped of his post and jailed. When released, he had to go to the front with no rank at all. That year the naval base on Hansando burned down too.',
  '어머니를 기다리던 날': 'The Day He Waited for His Mother',
  '전쟁터로 가던 이순신은 고향 아산에 들렀어요. 아들이 풀려났다는 소식에 여수에 있던 어머니도 배를 타고 올라오고 있었어요.':
    'On his way to the front, Yi stopped at Asan, his hometown. Hearing that her son was free, his mother was on her way by boat from Yeosu.',
  '음력 4월 13일, 마중을 나간 이순신에게 온 것은 어머니가 배에서 돌아가셨다는 소식이었어요. 그는 뛰쳐나가 뒹굴며 울었고, 하늘의 해마저 캄캄했다고 일기에 적었어요.':
    'On the 13th day of the fourth lunar month he went to meet her, only to hear that she had died on the boat. He ran out and wept, rolling on the ground, and wrote in his diary that even the sun in the sky had gone dark.',
  '현충사 안에는 이순신이 살던 옛집이 남아 있어요.':
    'The old house where Yi Sun-sin lived still stands at Hyeonchungsa Shrine.',
  '겉봉에 적힌 두 글자': 'Two Characters on an Envelope',
  '그해 가을, 이순신은 명량에서 기적 같은 승리를 거뒀어요. 그리고 한 달도 지나지 않은 음력 10월 14일, 집에서 편지가 왔어요. 겉봉에 "통곡"이라고 적혀 있었어요.':
    'That autumn Yi won a miraculous victory at Myeongnyang. Less than a month later, on the 14th day of the tenth lunar month, a letter came from home. On the envelope was written "tonggok": wailing.',
  '아산 집을 지키던 셋째 아들 면이 왜군과 싸우다 죽었다는 편지였어요. 이순신은 자식이 먼저 가고 자신이 살아 있는 것을 원망하며 목 놓아 울었어요.':
    'It said that his third son Myeon, who had been guarding the house in Asan, had died fighting Japanese troops. Yi wept aloud, resenting that his child had gone first and he was still alive.',
  '사진은 현충사 안에 있는 아들 면의 무덤이에요.': 'The photo shows the grave of his son Myeon at Hyeonchungsa.',
  '마지막 바다': 'The Last Sea',
  '1598년 음력 11월, 이순신은 물러가는 왜군을 쫓아 노량 앞바다에서 싸우다 총탄에 맞았어요.':
    'In the eleventh lunar month of 1598, chasing the retreating Japanese fleet, Yi was shot in battle off Noryang.',
  '그의 죽음을 숨긴 채 조카 완이 대신 싸움을 이끌었고, 전쟁은 그렇게 끝났어요. 사람들은 이 바다를 이순신이 떨어진 바다, 이락파라고 불러요.':
    'His death was kept secret while his nephew Wan led the fight in his place, and so the war ended. People call this sea Irakpa, the waves where Yi Sun-sin fell.',
  '잠시 머문 솔숲': 'A Brief Rest in the Pine Grove',
  '이순신의 몸은 바로 고향으로 가지 못했어요. 본부가 있던 완도 묘당도의 이 솔숲에 잠시 모셨다가, 아산으로 옮겼다고 전해요.':
    'His body could not go straight home. It is said to have rested for a while in this pine grove on Myodangdo in Wando, where his headquarters was, before being taken to Asan.',
  '왕이 직접 쓴 비문': 'An Epitaph Written by a King',
  '이순신은 1614년 지금의 자리로 옮겨 묻혔어요.': 'Yi Sun-sin was moved to his present grave in 1614.',
  '무덤 앞에는 1794년에 세운 비석이 있어요. 비문을 지은 사람은 정조예요. 왕이 신하를 위해 직접 글을 지은 거예요.':
    'In front of the grave stands a stele raised in 1794. The person who wrote its text was Jeongjo: a king wrote it himself for his subject.',
  '아산의 세 곳은 하루에 볼 수 있지만, 통영과 남해, 완도는 서로 멀어요. 여러 번에 나눠 가 보세요.':
    'You can see the three places in Asan in a day, but Tongyeong, Namhae and Wando are far apart. Visit them on separate trips.',
  '이순신을 다시 세상에 알린 왕, 정조의 이야기예요':
    'The story of Jeongjo, the king who made Yi Sun-sin known to the world again',
  '또 다른 전쟁에서 나라의 보물을 지킨 사람이 있어요':
    "There are people who protected the nation's treasures in another war",
  '서울시 내 손안에 서울 「난중일기로 살펴본 인간 이순신」':
    'Seoul Metropolitan Government, Seoul in My Hands, "Yi Sun-sin the Man, Seen Through His War Diary"',
  '『난중일기』 정유년 4월 13일, 10월 14일':
    'Nanjung Ilgi, 1597, 13th day of the 4th month and 14th day of the 10th month (lunar)',
  '한국학중앙연구원 「완도 묘당도 이충무공 유적」':
    'The Academy of Korean Studies, "Historic Site of Yi Sun-sin on Myodangdo, Wando"',
  '두 번의 전쟁을 넘긴 팔만대장경': 'The Tripitaka Koreana, Survivor of Two Wars',
  '대장경을 지킨 사람들': 'Those Who Protected the Tripitaka',
  '나무로 만든 판 8만여 장이 800년 가까이 남아 있어요. 그사이 큰 전쟁이 몇 번이나 지나갔는데도요.':
    'More than 80,000 wooden blocks have lasted for nearly 800 years, even though great wars passed by more than once.',
  '불탄 자리에서 다시': 'From the Ashes',
  '고려에는 원래 다른 대장경이 있었어요. 1232년 몽골이 쳐들어왔을 때 모두 불타 버렸죠.':
    'Goryeo had an earlier Tripitaka. It was completely burned in the Mongol invasion of 1232.',
  '사람들은 전쟁이 끝나기도 전에 다시 새기기 시작했어요. 부처의 힘으로 나라를 지키고 싶다는 마음으로 1237년부터 12년 동안 8만 장이 넘는 나무판을 새겼어요.':
    'People began carving again before the war was even over. Hoping to protect the country with the power of the Buddha, they carved more than 80,000 woodblocks over 12 years from 1237.',
  '판 한 장의 무게는 3~4kg이에요.': 'Each block weighs 3 to 4 kg.',
  '숨 쉬는 집': 'A House That Breathes',
  '나무판의 가장 큰 적은 습기예요. 그래서 판을 보관하는 장경판전은 바람이 잘 통하도록 앞쪽과 뒤쪽 창의 크기를 다르게 만들었어요.':
    'Damp is the greatest enemy of woodblocks. So Janggyeongpanjeon, where they are kept, was built with windows of different sizes at the front and back to let air flow well.',
  '장식은 거의 없어요. 오직 대장경을 지키기 위해 지은 집이에요.':
    'There is almost no decoration. The building exists only to protect the Tripitaka.',
  '앞쪽 벽은 아래 창이 크고, 뒤쪽 벽은 위 창이 커요. 두 벽을 비교해 보세요.':
    'On the front wall the lower windows are larger, and on the back wall the upper ones are. Compare the two.',
  '임진왜란을 비켜 간 산속': 'Deep in the Mountains, Spared by War',
  '1592년 임진왜란으로 많은 궁궐과 절이 불탔어요. 하지만 가야산 깊은 곳에 있던 장경판전은 피해를 입지 않았어요.':
    'Many palaces and temples burned in the Japanese invasion of 1592. But Janggyeongpanjeon, deep in Mt. Gayasan, was not harmed.',
  '지금 해인사에 남은 건물 가운데 가장 오래된 것이 바로 이 집이에요.':
    'It is the oldest building standing at Haeinsa today.',
  '떨어지지 않은 폭탄': 'The Bombs That Never Fell',
  '1951년 6·25전쟁 중, 가야산에 숨은 인민군을 공격하려고 해인사를 폭격하라는 명령이 내려왔어요. 공군 김영환 대령은 문화유산을 없앨 수 없다며 그 명령을 따르지 않았어요.':
    'In 1951, during the Korean War, an order came to bomb Haeinsa in order to attack North Korean troops hiding in Mt. Gayasan. Air Force Colonel Kim Young-hwan did not follow it, saying that cultural heritage must not be destroyed.',
  '2010년 정부는 세상을 떠난 그에게 금관문화훈장을 줬어요. 당시 작전참모였던 장지량도 자신이 폭격을 막았다고 회고해서, 그날의 자세한 사정은 자료마다 조금씩 달라요.':
    'In 2010 the government awarded him the Geumgwan Order of Cultural Merit after his death. Jang Ji-ryang, an operations officer at the time, also recalled that he had stopped the bombing, so the details of that day differ a little from source to source.',
  '대장경판을 지키기 위해 장경판전 안은 자유롭게 들어갈 수 없어요. 가기 전에 해인사에 관람 방법을 확인해 주세요.':
    'To protect the woodblocks, visitors cannot freely enter Janggyeongpanjeon. Please check with Haeinsa about visiting before you go.',
  '나라를 빼앗긴 시절에 큰돈을 들여 보물을 지킨 사람도 있어요':
    'Others spent fortunes to protect treasures while the country was under colonial rule',
  '1457년, 장경판전을 다시 지은 세조가 쫓아낸 조카의 이야기예요':
    'The story of the nephew driven out by Sejo, the king who rebuilt Janggyeongpanjeon in 1457',
  '한국민족문화대백과사전 「김영환」': 'Encyclopedia of Korean Culture, "Kim Young-hwan"',
  '경향신문 2008년 6월 5일(장지량 회고)': 'Kyunghyang Shinmun, June 5, 2008 (recollections of Jang Ji-ryang)',
  '대한민국 정책브리핑(김영환 장군 금관문화훈장)':
    'Korea Policy Briefing (Geumgwan Order of Cultural Merit for General Kim Young-hwan)',
  '집 열 채 값으로 산 책 한 권': 'A Book Bought for the Price of Ten Houses',
  '전형필과 손재형': 'Jeon Hyeong-pil and Son Jae-hyeong',
  '나라를 빼앗긴 시절, 우리 보물이 하나둘 팔려 나갔어요. 그때 보물을 지키려고 나선 사람들이 있어요.':
    'While the country was under colonial rule, its treasures were being sold off one by one. Some people stepped forward to protect them.',
  '2만 원짜리 도자기': 'A 20,000-Won Vase',
  '1935년, 일본인 골동품상이 고려청자 하나를 내놨어요. 값은 2만 원. 당시 기와집 스무 채쯤을 살 수 있는 큰돈이었다고 해요.':
    'In 1935 a Japanese antique dealer offered a Goryeo celadon vase for 20,000 won, enough at the time to buy about twenty tile-roofed houses, it is said.',
  '간송 전형필은 그 값을 치렀어요. 그렇게 하늘로 날아오르는 학들이 우리 곁에 남았어요.':
    'Jeon Hyeong-pil, known by his pen name Kansong, paid the price. And so the cranes soaring into the sky stayed with us.',
  '동그라미 안의 학은 위로, 바깥의 학은 아래로 날고 있어요.':
    'The cranes inside the circles fly up, and those outside fly down.',
  '안동에서 온 소식': 'News from Andong',
  '1940년, 한글을 만든 원리를 풀어 쓴 『훈민정음』 해례본이 안동에 나타났다는 소식이 들려왔어요.':
    'In 1940 word came that the Hunminjeongeum Haerye, the book explaining how Hangeul was made, had turned up in Andong.',
  '전형필은 책값으로 집 열 채 값인 1만 원을 치렀어요. 중간에서 애쓴 사람에게는 수고비로 1천 원을 따로 줬다고 해요.':
    'Jeon paid 10,000 won for the book, the price of ten houses. He is said to have given another 1,000 won to the person who had arranged it.',
  '해방까지 지킨 비밀': 'A Secret Kept Until Liberation',
  '일제가 우리말과 글을 억누르던 때였어요. 전형필은 이 책을 가지고 있다는 사실을 숨겼고, 1945년 해방이 된 뒤에야 세상에 알렸어요.':
    'It was a time when Japan suppressed the Korean language and script. Jeon hid the fact that he had the book and told the world only after liberation in 1945.',
  '이 책 덕분에 우리는 한글이 어떤 원리로 만들어졌는지 또렷하게 알 수 있게 됐어요.':
    'Thanks to this book, we know clearly on what principles Hangeul was made.',
  '책 속에서 지금도 쓰는 한글 글자를 찾아보세요.': 'Look in the book for Hangeul letters still in use today.',
  '추운 겨울을 그린 그림': 'A Painting of the Cold of Winter',
  '1844년, 제주도에서 귀양살이를 하던 김정희는 제자 이상적에게 그림 한 장을 그려 줬어요. 모두가 멀어질 때도 귀한 책을 구해 보내 준 제자였어요.':
    'In 1844 Kim Jeong-hui, living in exile on Jeju Island, painted a picture for his student Yi Sang-jeok, who kept sending him rare books when everyone else had drifted away.',
  '추운 겨울이 되어서야 소나무와 잣나무가 푸르다는 것을 안다는 뜻을 담았어요. 세한도예요.':
    'It carries the thought that only in the cold of winter do we see that pines and nut pines stay green. The painting is Sehando.',
  '매일 찾아온 손님': 'The Visitor Who Came Every Day',
  '세한도는 일본인 학자 후지쓰카의 손에 들어가 도쿄로 건너갔어요. 1944년, 서예가 손재형은 전쟁 중인 도쿄로 가서 날마다 그를 찾아가 그림을 넘겨 달라고 부탁했어요. 마침내 후지쓰카는 돈을 받지 않고 그림을 내줬다고 해요.':
    'Sehando passed to a Japanese scholar named Fujitsuka and went to Tokyo. In 1944 the calligrapher Son Jae-hyeong went to wartime Tokyo and called on him every day, asking him to hand it over. In the end Fujitsuka gave it up without taking any money, it is said.',
  '몇 달 뒤인 1945년 3월, 후지쓰카의 서재는 폭격으로 불탔어요. 살아남은 세한도는 2020년 손창근 선생이 나라에 기증해, 이제 우리 모두의 것이 됐어요.':
    "A few months later, in March 1945, Fujitsuka's library burned in an air raid. Sehando survived, and in 2020 Son Chang-keun donated it to the nation. Now it belongs to everyone.",
  '세 작품 모두 박물관과 미술관에 있어서 전시할 때만 볼 수 있어요. 가기 전에 전시 일정을 확인해 주세요.':
    'All three works are kept in museums and can be seen only when they are on display. Please check the exhibition schedule before you go.',
  '전쟁 속에서 8만 장의 나무판을 지킨 이야기예요': 'The story of protecting 80,000 woodblocks in the middle of war',
  '한글을 만든 세종의 손자, 단종의 이야기예요': 'The story of Danjong, grandson of Sejong, who created Hangeul',
  '국가유산청 「문화재의 뒤안길」 세한도': 'Korea Heritage Service, "Behind the Scenes of Cultural Heritage": Sehando',
  '서울시 내 손안에 서울 「훈민정음 해례본은 집 열 채 값?」':
    'Seoul Metropolitan Government, Seoul in My Hands, "Was the Hunminjeongeum Haerye Worth Ten Houses?"',
  '경향신문 2014년 3월 28일(간송의 수집품)': "Kyunghyang Shinmun, March 28, 2014 (Kansong's collection)",

  // 궁궐 산책
  경복궁: 'Gyeongbokgung Palace',
  '조선의 첫 궁궐에서 돌짐승과 용을 찾아봐요.': 'Look for stone beasts and hidden dragons.',
  '1395년에 지은 조선의 첫 궁궐이에요. 임진왜란 때 불탄 뒤 270여 년 동안 비어 있다가 고종 때 다시 지었어요.':
    'Built in 1395, this was the first palace of Joseon. It burned down during the Japanese invasion of 1592 and lay empty for some 270 years until King Gojong had it rebuilt.',
  '화요일에 쉬어요.': 'Closed on Tuesdays.',
  광화문: 'Gwanghwamun Gate',
  '경복궁의 정문이에요. 문이 세 개 나 있는데, 가운데로는 임금만 다녔어요.':
    'This is the main gate of Gyeongbokgung. It has three openings, and only the king used the middle one.',
  '임진왜란 때 불타고, 일제강점기에는 다른 곳으로 옮겨지고, 한국전쟁 때 또 부서졌어요. 지금 문은 2010년에 제자리에 다시 세웠어요.':
    'It burned in the 1592 invasion, was moved elsewhere under Japanese rule, and was destroyed again in the Korean War. The gate you see was rebuilt on its original spot in 2010.',
  '문 앞의 넓은 돌단은 월대예요. 전찻길을 놓으면서 사라졌다가 2023년에 100년 만에 돌아왔어요.':
    'The wide stone platform in front is the woldae. It was lost when tram tracks were laid and came back in 2023, a century later.',
  '문 앞에서 궁궐을 지키는 돌짐승 해치 두 마리를 찾아보세요. 옳고 그름을 가려낸다는 상상의 동물이에요.':
    'Find the two haechi, stone beasts guarding the palace in front of the gate. This imaginary animal was said to tell right from wrong.',
  '사진은 월대를 되살리기 전 모습이에요. 지금은 월대 앞쪽으로 자리를 옮겨 앉아 있어요.':
    'This photo was taken before the platform was restored. The haechi now sit farther forward, at the front of the platform.',
  영제교: 'Yeongjegyo Bridge',
  '흥례문을 지나면 돌다리가 나와요.': 'Walk through Heungnyemun Gate and you will come to a stone bridge.',
  '다리 밑을 흐르는 물을 금천이라고 해요. 함부로 건너지 말라는 뜻이에요.':
    'The stream under the bridge is called Geumcheon, the "forbidden stream." It was not to be crossed lightly.',
  '여기서부터는 임금의 공간이니, 다리를 건너며 말과 행동을 조심하라는 뜻이었어요.':
    "The king's space began here, so crossing the bridge was a reminder to watch your words and actions.",
  '물가에는 나쁜 기운을 막는 돌짐승 네 마리가 엎드려 물길을 노려보고 있어요.':
    'Four stone beasts lie on the banks, glaring at the water to keep evil away.',
  '네 마리 가운데 혀를 쏙 내민 장난꾸러기가 하나 있어요. 어느 녀석일까요?':
    'One of the four is a joker with its tongue sticking out. Which one is it?',
  '다리 양쪽 물가에 이렇게 엎드려 있어요. 입을 잘 살펴보세요.':
    'They crouch on the banks on both sides of the bridge, like this one. Look closely at their mouths.',
  '근정전 앞마당': 'Geunjeongjeon Courtyard',
  '근정문으로 들어가면 넓은 돌마당이에요.': 'Go through Geunjeongmun Gate into a wide stone courtyard.',
  '나라의 큰 행사가 열리던 마당이에요. 임금의 즉위식도, 다른 나라 사신을 맞는 일도 여기서 했어요.':
    'Great state events were held in this courtyard. Kings were crowned and foreign envoys were received here.',
  '줄지어 선 작은 비석은 품계석이에요. 신하들은 자기 벼슬이 적힌 돌 옆에 섰고, 벼슬이 높을수록 임금과 가까웠어요.':
    'The small stones standing in rows are rank stones. Officials stood beside the stone marked with their rank, and the higher the rank, the closer they stood to the king.',
  '바닥 돌은 일부러 울퉁불퉁하게 깔았다고 해요. 햇빛에 눈이 덜 부시고, 가죽신을 신어도 덜 미끄러워요.':
    'The paving is said to be rough on purpose. It softens the glare of the sun and is less slippery in leather shoes.',
  '바닥에 박힌 쇠고리를 찾아보세요. 햇빛을 가리는 큰 천막의 줄을 묶던 고리예요.':
    'Find an iron ring set into the ground. Ropes for a huge sunshade were tied to it.',
  '근정전에 가까운 쪽 바닥을 살펴보세요.': 'Look at the paving close to the throne hall.',
  근정전: 'Geunjeongjeon Hall',
  '계단을 올라 건물 앞까지 가 보세요.': 'Climb the steps and go right up to the hall.',
  '경복궁에서 가장 중요한 건물이에요. 이름은 부지런히 다스린다는 뜻이에요.':
    'This is the most important building in Gyeongbokgung. Its name means "to govern diligently."',
  '밖에서 보면 2층인데, 안을 들여다보면 천장까지 하나로 트여 있어요.':
    'It looks like two stories from outside, but inside it is one open space all the way up to the ceiling.',
  '임금의 의자 뒤에는 해와 달, 다섯 봉우리를 그린 병풍이 있어요. 임금이 있는 자리를 나타내는 그림이에요.':
    'Behind the throne is a screen painted with the sun, the moon, and five peaks. The picture marks the place of the king.',
  '천장 한가운데에 금빛 용 두 마리가 숨어 있어요. 발톱이 몇 개인지 세어 보세요.':
    'Two golden dragons hide in the middle of the ceiling. Count their claws.',
  '발톱이 일곱 개예요. 문 앞에서 몸을 조금 숙이고 올려다보면 보여요.':
    'They have seven claws on each foot. Bend down a little at the door and look up to see them.',
  경회루: 'Gyeonghoeru Pavilion',
  '근정전 서쪽으로 나가면 큰 연못이 보여요.': 'Leave Geunjeongjeon on the west side and you will see a large pond.',
  '연못 위에 지은 누각이에요. 나라에 경사가 있거나 사신이 왔을 때 잔치를 열었어요.':
    'This pavilion stands on a pond. Banquets were held here to celebrate happy events and welcome envoys.',
  '임진왜란 때 불탄 것을 고종 때 다시 지었어요.': 'It burned in the 1592 invasion and was rebuilt under King Gojong.',
  '1997년에 연못의 물을 뺐더니 청동으로 만든 용이 나왔어요. 불이 나지 않기를 바라며 넣은 용이에요.':
    'When the pond was drained in 1997, a bronze dragon was found. It had been placed there in the hope of preventing fire.',
  '지붕 모서리에 작은 인형들이 한 줄로 앉아 있어요. 몇 개인지 세어 보세요.':
    'Small figures sit in a line on the corners of the roof. How many are there?',
  '한 줄에 열한 개예요. 잡상이라고 하는데, 건물을 지키는 흙 인형이에요.':
    'There are eleven in a line. They are clay figures called japsang, and they protect the building.',
  '아미산 굴뚝': 'Chimneys of Amisan Garden',
  '다시 안쪽으로 들어와 교태전 뒤로 돌아가 보세요.': 'Come back inside and walk around behind Gyotaejeon.',
  '왕비가 살던 교태전의 뒤뜰이에요. 계단처럼 단을 쌓고 꽃과 나무를 심었어요.':
    'This is the back garden of Gyotaejeon, where the queen lived. Flowers and trees were planted on stepped terraces.',
  '경회루 연못을 팔 때 나온 흙으로 만들었다고 전해요.':
    'It is said to have been made with earth dug out for the pond at Gyeonghoeru.',
  '붉은 벽돌 기둥 네 개는 굴뚝이에요. 왕비의 방을 데운 연기가 땅 밑을 지나 여기로 나왔어요.':
    "The four red brick towers are chimneys. Smoke from heating the queen's rooms traveled underground and came out here.",
  '굴뚝에 새긴 동물을 세 가지 찾아보세요.': 'Find three animals on the chimneys.',
  '학, 박쥐, 사슴, 해태가 있어요. 오래 살고 복을 받으라는 바람과 나쁜 기운을 막는 뜻을 담았어요.':
    'There are cranes, bats, deer, and haetae. They stand for long life and good fortune, and keep evil away.',
  '자경전 십장생 굴뚝': 'Ten Longevity Symbols Chimney at Jagyeongjeon',
  '동쪽으로 가면 자경전이에요. 건물 뒤뜰로 가 보세요.': 'Walk east to Jagyeongjeon and go to its back yard.',
  '자경전은 고종이 왕이 되도록 도운 신정왕후를 위해 지은 집이에요.':
    'Jagyeongjeon was built for Queen Sinjeong, who helped Gojong become king.',
  '뒷담의 넓은 그림판이 사실은 굴뚝이에요. 담장의 일부처럼 보이게 꾸몄어요.':
    'The wide picture on the back wall is really a chimney, made to look like part of the wall.',
  '해, 산, 물, 소나무, 거북, 사슴, 학처럼 오래 산다고 여긴 것을 새겨서 오래 사시기를 바랐어요.':
    'It shows things believed to live long, such as the sun, mountains, water, pine trees, turtles, deer, and cranes, as a wish for her long life.',
  '그림 속에 포도송이도 있어요. 어디에 있을까요?': 'There are grapes in the picture too. Where are they?',
  '십장생 둘레를 천천히 살펴보세요. 연꽃과 오리도 함께 있어요.':
    'Look slowly around the ten symbols of long life. There are lotus flowers and ducks as well.',
  향원정: 'Hyangwonjeong Pavilion',
  '북쪽으로 계속 걸으면 연못이 또 나와요.': 'Keep walking north to find another pond.',
  '연못 한가운데 있는 육각형 정자예요. 고종과 명성황후가 즐겨 찾던 곳이에요.':
    'This hexagonal pavilion stands in the middle of a pond. King Gojong and Empress Myeongseong loved to come here.',
  '1887년, 이 연못의 물을 써서 우리나라에서 처음으로 전등을 켰어요. 사람들은 물불, 도깨비불이라고 불렀대요.':
    'In 1887, Korea\'s first electric lights were lit using water from this pond. People called them "water fire" and "goblin fire."',
  '하얀 나무다리는 2021년에 제자리로 돌아왔어요. 한국전쟁 때 부서진 뒤로 반대쪽에 놓여 있었거든요.':
    'The white wooden bridge returned to its original place in 2021. After it was destroyed in the Korean War, it had been rebuilt on the opposite side.',
  '다리를 건너면 어느 집으로 이어질까요?': 'Which house does the bridge lead to?',
  '북쪽의 건청궁이에요. 고종과 명성황후가 살던 집이에요.':
    'It leads north to Geoncheonggung, where King Gojong and Empress Myeongseong lived.',
  건청궁: 'Geoncheonggung Residence',
  '향원정 바로 뒤편이에요.': 'It is right behind Hyangwonjeong.',
  '고종과 명성황후가 살던 집이에요. 궁궐 안에 있지만 양반집처럼 지었어요.':
    "King Gojong and Empress Myeongseong lived here. It is inside the palace but built like a nobleman's house.",
  '1895년, 명성황후가 이곳에서 일본인들에게 목숨을 잃었어요.':
    'In 1895, Empress Myeongseong was killed here by Japanese assailants.',
  '그 뒤 헐렸다가 2007년에 다시 지었어요.': 'The house was later torn down and was rebuilt in 2007.',
  '지금까지 본 건물과 다른 점이 있어요. 기둥과 처마의 색을 비교해 보세요.':
    'Something is different from the buildings you have seen so far. Compare the color of the pillars and eaves.',
  '알록달록한 단청을 칠하지 않아서 나무색 그대로예요.':
    'There is no bright dancheong paint, so you see the natural color of the wood.',
  창덕궁: 'Changdeokgung Palace',
  '산자락을 따라 걷다가 비밀스러운 후원까지 가요.': 'Follow the hillside all the way to the secret garden.',
  '1405년에 지은 궁궐이에요. 산자락의 모양에 맞춰 건물을 놓았어요. 임금들이 오래 머문 궁궐이고, 유네스코 세계유산이에요.':
    'Built in 1405, this palace was laid out to fit the shape of the hills. Kings lived here for a long time, and it is a UNESCO World Heritage Site.',
  '월요일에 쉬어요. 후원은 시간을 정해 따로 예매해야 들어갈 수 있어요.':
    'Closed on Mondays. The rear garden needs a separate ticket for a set time.',
  돈화문: 'Donhwamun Gate',
  '창덕궁의 정문이에요. 임진왜란 때 불탄 것을 광해군 때 다시 지었어요.':
    'This is the main gate of Changdeokgung. It burned in the 1592 invasion and was rebuilt under King Gwanghaegun.',
  '궁궐 정문은 보통 세 칸인데 돈화문은 다섯 칸이에요. 대신 양쪽 끝 칸은 막아 두었어요.':
    'Palace main gates usually have three bays, but Donhwamun has five. The two end bays were kept walled up.',
  '임금이 드나들거나 큰 행사가 있을 때 쓰던 문이에요. 신하들은 옆의 작은 문으로 다녔어요.':
    'It was used when the king came and went and for great events. Officials used smaller gates to the side.',
  '문 안마당에서 가지가 이리저리 뻗은 큰 나무를 찾아보세요.':
    'Inside the gate, find a large tree with branches twisting every which way.',
  '회화나무예요. 선비의 나무라고 해서 궁궐에 심었어요. 천연기념물로 지정돼 있어요.':
    "It is a pagoda tree, known as the scholar's tree, which is why it was planted at palaces. It is a protected Natural Monument.",
  금천교: 'Geumcheongyo Bridge',
  '돈화문을 지나 오른쪽으로 꺾으면 돌다리가 있어요.': 'Go through Donhwamun and turn right to find a stone bridge.',
  '1411년에 놓은 다리예요. 서울에 남은 옛 돌다리 가운데 가장 오래됐다고 해요.':
    'This bridge was built in 1411. It is said to be the oldest stone bridge left in Seoul.',
  '창덕궁은 정문에서 임금의 건물까지 길이 곧지 않아요. 여기서 오른쪽으로 꺾고, 인정문 앞에서 다시 왼쪽으로 꺾어요. 땅의 모양을 그대로 살렸기 때문이에요.':
    "At Changdeokgung, the way from the main gate to the king's hall is not straight. You turn right here and left again in front of Injeongmun Gate, because the palace follows the shape of the land.",
  '다리 아래 남쪽과 북쪽에 서로 다른 동물이 앉아 있어요. 무엇일까요?':
    'Different animals sit under the south and north sides of the bridge. What are they?',
  '남쪽에는 해치를 닮은 돌짐승이, 북쪽에는 거북이 있어요. 나쁜 기운을 막는 동물들이에요.':
    'A stone beast like a haechi is on the south side, and a turtle is on the north. Both keep evil away.',
  인정전: 'Injeongjeon Hall',
  '진선문을 지나 왼쪽 인정문으로 들어가세요.': 'Go through Jinseonmun Gate, then through Injeongmun Gate on the left.',
  '창덕궁에서 가장 중요한 건물이에요. 즉위식과 새해 인사, 사신을 맞는 일이 여기서 열렸어요.':
    'This is the most important building in Changdeokgung. Coronations, New Year greetings, and receptions for envoys were held here.',
  '안을 들여다보면 전등이 보여요. 마지막 황제 순종이 창덕궁에서 지내면서 서양식으로 바꾼 흔적이에요.':
    'Look inside and you will see electric lights. They date from when Sunjong, the last emperor, lived here and had the hall changed in a Western style.',
  '지붕 꼭대기에 똑같은 꽃무늬가 있어요. 몇 개일까요?':
    'There is a row of matching flowers on the top of the roof. How many are there?',
  '다섯 개예요. 대한제국 황실의 무늬인 오얏꽃, 곧 자두꽃이에요.':
    'There are five. They are plum blossoms, the emblem of the imperial family of the Korean Empire.',
  선정전: 'Seonjeongjeon Hall',
  '인정전 동쪽으로 나오면 바로 옆이에요.': 'Come out on the east side of Injeongjeon. It is right next door.',
  '임금이 신하들과 나랏일을 의논하던 곳이에요.': 'The king discussed state affairs with his officials here.',
  '이 지붕의 기와는 아주 비싼 재료였어요. 광해군은 이 기와 때문에 사치스럽다는 말을 들었어요.':
    'The tiles on this roof were very expensive. King Gwanghaegun was criticized for extravagance because of tiles like these.',
  '지붕이 다른 건물과 달라요. 무엇이 다를까요?': 'This roof is different from the others. How?',
  '푸른 기와를 얹었어요. 창덕궁에 하나뿐인 청기와 건물이에요.':
    'It has blue-glazed tiles. It is the only building with them in Changdeokgung.',
  대조전: 'Daejojeon Hall',
  '희정당 뒤편으로 가면 나와요.': 'Go around behind Huijeongdang.',
  '임금과 왕비가 잠을 자던 집이에요.': 'The king and queen slept here.',
  '1917년에 불이 나서 모두 탔고, 그 뒤에 다시 지었어요. 이때 서양식으로 꾸며서 전등과 유리문이 있어요.':
    'It burned down completely in 1917 and was rebuilt afterward. It was furnished in a Western style, so it has electric lights and glass doors.',
  '지붕을 다른 건물과 비교해 보세요. 무엇이 없을까요?': 'Compare the roof with the other buildings. What is missing?',
  '지붕 맨 위의 하얀 용마루가 없어요. 임금이 곧 용이라서, 용이 자는 집에 또 다른 용을 얹지 않았다는 이야기가 전해요.':
    'The white ridge along the top is missing. One story says that the king himself was a dragon, so no other dragon was placed over the house where he slept.',
  성정각: 'Seongjeonggak Hall',
  '희정당 동쪽으로 나오면 있어요.': 'Come out on the east side of Huijeongdang.',
  '세자가 공부하던 곳이에요. 하루에 세 번 수업을 듣고 시험도 봤어요.':
    'The crown prince studied here. He had lessons three times a day and took tests too.',
  '일제강점기에는 약을 짓는 내의원으로 쓰였어요. 안마당의 돌절구가 그때의 흔적이에요.':
    'Under Japanese rule it was used as the royal clinic, where medicine was prepared. The stone mortars in the yard are left from that time.',
  '높은 누각에 이름판이 두 개 걸려 있어요. 기쁜 비라는 뜻의 이름을 찾아보세요.':
    'Two name boards hang on the tall pavilion. Find the one that means "joyful rain."',
  '희우루(喜雨樓)예요. 오랜 가뭄이 이어지다가 정조가 이곳에 온 날 비가 쏟아져서 붙은 이름이라고 해요.':
    'It is Huiuru (喜雨樓). It is said to have been named when rain poured down after a long drought on the day King Jeongjo came here.',
  낙선재: 'Nakseonjae Residence',
  '동쪽 끝으로 계속 걸어가세요.': 'Keep walking to the eastern end.',
  '헌종이 지은 집이에요. 책과 그림을 좋아한 임금이 편하게 지내던 곳이에요.':
    'King Heonjong built this house. He loved books and paintings and came here to relax.',
  '단청을 칠하지 않아 수수하지만, 창살과 담장의 무늬가 아름다워요.':
    'It is plain, with no dancheong paint, but its window lattices and wall patterns are beautiful.',
  '대한제국의 마지막 황후와 덕혜옹주가 이 일대에서 마지막 날들을 보냈어요.':
    'The last empress of the Korean Empire and Princess Deokhye spent their final days in this area.',
  '담장에서 육각형이 이어진 무늬를 찾아보세요.': 'Find a pattern of linked hexagons on the wall.',
  '거북 등껍질을 닮은 무늬예요. 오래 살기를 바라는 뜻이에요.':
    "It looks like a turtle's shell and stands for a wish for long life.",
  '후원 부용지': 'Rear Garden: Buyongji Pond',
  '여기부터는 후원이에요. 예매한 시간에 맞춰 들어가요.':
    'The rear garden starts here. Enter at the time on your ticket.',
  '네모난 연못 안에 둥근 섬이 있어요. 땅은 네모나고 하늘은 둥글다는 옛 생각을 담았어요.':
    'A round island sits in a square pond. It reflects the old idea that the earth is square and the sky is round.',
  '정조는 신하들과 여기서 배를 띄우고 시를 지었어요. 시간 안에 시를 못 지으면 섬으로 귀양을 보냈대요.':
    'King Jeongjo went boating and wrote poems with his officials here. Those who could not finish a poem in time were "exiled" to the island.',
  '연못에 두 다리를 담근 듯 서 있는 정자가 부용정이에요.':
    'The pavilion that seems to dip two legs in the pond is Buyongjeong.',
  '연못을 두른 돌에 물고기 한 마리가 새겨져 있어요.': 'A fish is carved on one of the stones around the pond.',
  '부용정 쪽의 돌을 살펴보세요.': 'Look at the stones near Buyongjeong Pavilion.',
  '후원 존덕정': 'Rear Garden: Jondeokjeong Pavilion',
  '애련지를 지나 숲길을 따라 더 들어가세요.': 'Pass Aeryeonji Pond and follow the forest path farther in.',
  '물가에 서 있는 육각형 정자예요.': 'This hexagonal pavilion stands by the water.',
  '정조는 자신을 만 개의 개울을 비추는 달에 빗댄 글을 써서 여기 걸었어요. 달빛처럼 백성을 고루 살피겠다는 다짐이에요.':
    'King Jeongjo hung a text here comparing himself to the moon shining on ten thousand streams. It was a promise to care for all his people equally, like moonlight.',
  '지붕이 몇 겹인지 세어 보세요.': 'Count the layers of the roof.',
  '두 겹이에요. 바깥 지붕은 가는 기둥을 세 개씩 모아서 받쳤어요.':
    'There are two. The outer roof rests on slim pillars in groups of three.',
  '후원 옥류천': 'Rear Garden: Ongnyucheon Stream',
  '길이 끝나는 가장 깊은 곳이에요.': 'This is the deepest part, where the path ends.',
  '후원의 가장 깊은 곳이에요. 정자 이름 소요정은 마음 가는 대로 걷는다는 뜻이에요.':
    'This is the deepest part of the rear garden. The name of the pavilion, Soyojeong, means "to stroll as you please."',
  '정조와 신하들은 흐르는 물에 술잔을 띄우고, 잔이 돌아오는 동안 시를 지었어요.':
    'King Jeongjo and his officials floated wine cups on the stream and wrote poems before the cups came around.',
  '큰 바위에 새긴 글씨를 찾아보세요.': 'Find the writing carved on the large rock.',
  '아래의 큰 글씨 ‘玉流川(옥류천)’은 인조가, 그 위의 시는 숙종이 썼어요.':
    'King Injo wrote the large characters at the bottom, 玉流川 (Ongnyucheon), and King Sukjong wrote the poem above them.',
  창경궁: 'Changgyeonggung Palace',
  '왕실 가족이 살던 집과 연못, 유리 온실을 만나요.': 'See royal homes, a pond, and a glass greenhouse.',
  '1484년에 성종이 왕실의 웃어른들을 모시려고 지은 궁궐이에요. 일제강점기에는 동물원이 되었다가 1980년대에 궁궐의 모습을 되찾았어요.':
    'King Seongjong built this palace in 1484 for the elder women of the royal family. It was turned into a zoo under Japanese rule and became a palace again in the 1980s.',
  '월요일에 쉬어요.': 'Closed on Mondays.',
  홍화문: 'Honghwamun Gate',
  '창경궁의 정문이에요. 경복궁과 창덕궁의 정문은 남쪽을 보는데, 이 문은 동쪽을 봐요.':
    'This is the main gate of Changgyeonggung. The main gates of Gyeongbokgung and Changdeokgung face south, but this one faces east.',
  '1750년에 영조는 세금을 줄이는 법을 만들기 전에 이 문 앞에서 백성의 생각을 물었어요.':
    'In 1750, King Yeongjo asked the people for their opinions in front of this gate before making a law to cut taxes.',
  '1795년에 정조는 어머니의 환갑을 맞아 여기서 가난한 백성에게 쌀을 나눠 줬어요.':
    "In 1795, King Jeongjo handed out rice to the poor here to mark his mother's 60th birthday.",
  '문을 지나 똑바로 앞을 보세요. 임금의 건물까지 문이 몇 개 남았을까요?':
    "Go through the gate and look straight ahead. How many more gates are there before the king's hall?",
  '명정문 하나예요. 경복궁은 문을 세 번 지나는데, 창경궁은 두 번만 지나요.':
    'Just one, Myeongjeongmun. At Gyeongbokgung you pass three gates, but here only two.',
  옥천교: 'Okcheongyo Bridge',
  '홍화문을 들어서면 바로 앞이에요.': 'It is right in front of you after Honghwamun.',
  '창경궁을 처음 지을 때 놓은 돌다리예요.': 'This stone bridge was laid when Changgyeonggung was first built.',
  '임금이 있는 곳에 가기 전에 몸과 마음을 깨끗이 하라는 뜻을 담았어요.':
    'It was a reminder to cleanse body and mind before approaching the king.',
  '다리 아래에 도깨비 얼굴이 있어요.': 'There is a goblin face under the bridge.',
  '다리 옆으로 비켜서서 아치 두 개가 만나는 곳을 보세요. 나쁜 기운이 물길을 타고 들어오지 못하게 막는 얼굴이에요.':
    'Step to the side of the bridge and look where the two arches meet. The face stops evil from coming in along the water.',
  명정전: 'Myeongjeongjeon Hall',
  '다리를 건너 명정문으로 들어가세요.': 'Cross the bridge and go through Myeongjeongmun Gate.',
  '임진왜란 때 불탄 것을 광해군 때 다시 지었어요. 지금 남은 궁궐의 중심 건물 가운데 가장 오래됐어요.':
    'It burned in the 1592 invasion and was rebuilt under King Gwanghaegun. It is the oldest surviving main hall of any Joseon palace.',
  '노인들을 모시고 잔치를 열거나, 과거 시험을 치르기도 했어요.':
    'Banquets for the elderly and state examinations were held here too.',
  '계단 한가운데 비스듬한 돌에 새가 새겨져 있어요.':
    'Birds are carved on the sloping stone in the middle of the steps.',
  '봉황이에요. 태평한 시대에 나타난다는 상상의 새예요. 임금의 가마가 이 돌 위로 지나갔어요.':
    "They are phoenixes, imaginary birds said to appear in times of peace. The king's palanquin passed over this stone.",
  문정전: 'Munjeongjeon Hall',
  '명정전 바로 옆이에요.': 'It is right next to Myeongjeongjeon.',
  '1762년 여름, 영조는 이 앞에서 아들 사도세자를 뒤주에 가두었어요. 훗날 영조는 지나쳤던 일을 뉘우쳤다고 해요.':
    'In the summer of 1762, King Yeongjo shut his son, Crown Prince Sado, in a rice chest in front of this hall. He is said to have regretted it in later years.',
  '일제강점기에 헐렸다가 1986년에 다시 지었어요.': 'It was torn down under Japanese rule and rebuilt in 1986.',
  '명정전과 문정전은 바라보는 방향이 달라요. 문정전은 어느 쪽을 볼까요?':
    'Myeongjeongjeon and Munjeongjeon face different ways. Which way does Munjeongjeon face?',
  '남쪽이에요. 명정전은 동쪽을 봐요.': 'It faces south. Myeongjeongjeon faces east.',
  통명전: 'Tongmyeongjeon Hall',
  '빈양문을 지나 안쪽 끝까지 가세요.': 'Go through Binyangmun Gate to the far end.',
  '왕비가 지내던 집이에요. 생활하던 건물 가운데 가장 으뜸이에요.':
    'The queen lived here. It is the highest-ranking of the living quarters.',
  '장희빈이 인현왕후를 저주하려고 이 둘레에 흉한 물건을 묻게 했다는 이야기가 전해요.':
    'It is said that Jang Hui-bin had ugly objects buried around here to put a curse on Queen Inhyeon.',
  '옆에는 돌난간을 두른 네모난 연못이 있어요.': 'Beside it is a square pond with a stone railing.',
  '건물 뒤편에서 뚜껑을 덮은 우물을 찾아보세요.': 'Find a covered well behind the building.',
  '‘열천’이라고 새긴 우물이에요. 찬 샘이라는 뜻이에요.': 'It is marked "Yeolcheon," which means "cold spring."',
  '영춘헌과 집복헌': 'Yeongchunheon and Jipbokheon',
  '양화당을 지나 동쪽으로 가면 나와요.': 'Pass Yanghwadang and walk east.',
  '영춘헌은 정조가 지내던 소박한 집이에요. 비가 새도 크게 마음 쓰지 않았다고 전해요.':
    'Yeongchunheon was the simple house where King Jeongjo lived. It is said that he did not much mind when the roof leaked.',
  '1800년 여름, 정조는 이곳에서 세상을 떠났어요.': 'King Jeongjo died here in the summer of 1800.',
  '옆에 붙은 집복헌도 찾아보세요. 누가 태어난 곳일까요?': 'Find Jipbokheon, which is joined to it. Who was born there?',
  '사도세자와 순조예요. 정조의 아버지와 아들이 같은 집에서 태어났어요.':
    "Crown Prince Sado and King Sunjo. Jeongjo's father and son were born in the same house.",
  춘당지: 'Chundangji Pond',
  '북쪽으로 숲길을 따라가면 연못이 나와요.': 'Follow the forest path north to the pond.',
  '앞쪽의 큰 연못은 원래 논이었어요. 임금이 직접 쟁기를 잡고 풍년을 빌던 곳이에요.':
    'The large pond in front was once rice fields. The king held a plow here himself and prayed for a good harvest.',
  '일본이 이 논을 파서 연못으로 바꾸고, 창경궁에 동물원과 식물원을 만들었어요.':
    'The Japanese dug up the fields to make a pond, and built a zoo and a botanical garden in Changgyeonggung.',
  '연못이 두 개예요. 조선 시대부터 있던 춘당지는 어느 쪽일까요?':
    'There are two ponds. Which one is the Chundangji of Joseon times?',
  '뒤쪽의 작은 연못이에요.': 'The small one at the back.',
  대온실: 'Grand Greenhouse',
  '춘당지 북쪽 끝에 유리 건물이 보여요.': 'You will see a glass building at the north end of Chundangji.',
  '1909년에 지은 우리나라 첫 서양식 온실이에요.': "Built in 1909, this was Korea's first Western-style greenhouse.",
  '일본은 순종을 위로한다며 동물원과 함께 지었지만, 임금의 궁궐은 구경거리가 되고 말았어요.':
    "The Japanese built it along with a zoo, saying it was to comfort Emperor Sunjong, but it turned the king's palace into a place for sightseeing.",
  '지금은 우리나라에서 저절로 자라는 식물을 볼 수 있어요.': 'Today it shows plants that grow wild in Korea.',
  '지붕 꼭대기에서 꽃무늬를 찾아보세요.': 'Find the flower pattern on the top of the roof.',
  '황실의 무늬인 오얏꽃이에요. 창덕궁 인정전 지붕에도 같은 꽃이 있어요.':
    'It is the plum blossom, the imperial emblem. The same flower is on the roof of Injeongjeon in Changdeokgung.',
  덕수궁: 'Deoksugung Palace',
  '한옥과 서양식 건물이 나란히 선 황제의 궁궐이에요.': 'Korean and Western buildings stand side by side.',
  '원래 이름은 경운궁이에요. 고종이 대한제국의 황제로 지낸 궁궐이라서 한옥과 서양식 건물이 함께 있어요.':
    'Its original name was Gyeongungung. Gojong lived here as emperor of the Korean Empire, so Korean and Western buildings stand together.',
  '월요일에 쉬어요. 석조전 안은 예약해야 볼 수 있는 날이 많아요.':
    'Closed on Mondays. On many days you need a reservation to go inside Seokjojeon.',
  대한문: 'Daehanmun Gate',
  '덕수궁의 정문이에요. 원래 이름은 대안문이었는데 1906년에 대한문으로 바꿨어요.':
    'This is the main gate of Deoksugung. It was first called Daeanmun and was renamed Daehanmun in 1906.',
  '처음에는 지금보다 33미터쯤 앞에 있었어요. 길을 넓히면서 뒤로 밀려났어요.':
    'It once stood about 33 meters farther forward. It was moved back when the road was widened.',
  '문 앞에서 이를 드러낸 돌짐승을 찾아보세요.': 'Find a stone animal baring its teeth in front of the gate.',
  '서수라고 해요. 나쁜 기운을 쫓는 상서로운 동물이에요. 사진은 예전 모습이라 놓인 자리가 조금 다를 수 있어요.':
    'It is a seosu, a lucky animal that drives away evil. The photo is an old one, so it may now sit in a slightly different place.',
  광명문: 'Gwangmyeongmun Gate',
  '금천교를 건너 오른쪽 앞에 보이는 문이에요.': 'Cross Geumcheongyo Bridge and look ahead to the right.',
  '고종이 지내던 함녕전으로 들어가는 문이에요. 1919년 고종의 장례 때 관이 이 문으로 나갔어요.':
    'This gate leads to Hamnyeongjeon, where Gojong lived. His coffin left through it at his funeral in 1919.',
  '일제강점기에 엉뚱한 곳으로 옮겨져서, 종과 물시계를 보관하는 곳으로 쓰였어요. 2018년에야 제자리로 돌아왔어요.':
    'Under Japanese rule it was moved to the wrong place and used to house a bell and a water clock. It returned to its original spot only in 2018.',
  '문 사이로 똑바로 보이는 건물은 무엇일까요?': 'Which building do you see straight through the gate?',
  '함녕전이에요. 이제 문을 지나 들어가 보세요.': 'It is Hamnyeongjeon. Now go through the gate.',
  함녕전: 'Hamnyeongjeon Hall',
  '광명문을 지나면 바로 앞이에요.': 'It is straight ahead after Gwangmyeongmun.',
  '고종이 잠을 자고 지내던 집이에요.': 'Gojong lived and slept here.',
  '1904년, 이 집에서 시작된 불이 덕수궁을 거의 다 태웠다고 해요.':
    'In 1904, a fire that started here is said to have burned down most of Deoksugung.',
  '고종은 1919년 1월 여기서 세상을 떠났어요. 그 슬픔은 3·1 운동이 온 나라로 퍼지는 계기가 되었어요.':
    'Gojong died here in January 1919. The grief helped spread the March First Independence Movement across the country.',
  '건물 아래쪽에서 방을 데우던 아궁이를 찾아보세요.': 'Find the firebox used to heat the rooms, low on the building.',
  '나무 창살로 막아 둔 곳이에요.': 'It is the part closed off with a wooden lattice.',
  정관헌: 'Jeonggwanheon Pavilion',
  '함녕전 뒤쪽 언덕에 있어요.': 'It is on the hill behind Hamnyeongjeon.',
  '고종이 쉬면서 손님을 맞던 곳이에요. 커피를 마시고 음악을 들었다고 전해요.':
    'Gojong rested and received guests here. It is said that he drank coffee and listened to music.',
  '서양식 건물인데 장식은 우리 무늬예요. 이름은 조용히 바라보는 집이라는 뜻이에요.':
    'The building is Western in style, but its decorations are Korean. Its name means "a house for quiet contemplation."',
  '초록색 기둥 위쪽에서 박쥐를 찾아보세요.': 'Find the bats near the top of the green pillars.',
  '박쥐는 복을 뜻해요. 난간에는 소나무와 사슴도 있어요.':
    'Bats stand for good fortune. There are pine trees and deer on the railing too.',
  석어당: 'Seogeodang Hall',
  '언덕을 내려와 서쪽으로 가세요.': 'Come down the hill and walk west.',
  '옛날 임금이 머문 집이라는 뜻이에요. 임진왜란 때 피란에서 돌아온 선조가 여기서 지냈어요.':
    'Its name means "the house where a king once stayed." King Seonjo lived here when he returned from fleeing the 1592 invasion.',
  '광해군 때는 인목대비가 갇혀 지낸 곳이기도 해요. 지금 건물은 1904년에 불탄 뒤 다시 지은 거예요.':
    'Queen Dowager Inmok was confined here under King Gwanghaegun. The present building was rebuilt after the fire of 1904.',
  '덕수궁의 다른 한옥과 다른 점 두 가지를 찾아보세요.':
    'Find two things that make it different from the other Korean-style buildings in Deoksugung.',
  '단청을 칠하지 않았고, 2층이에요.': 'It has no dancheong paint, and it has two stories.',
  중화전: 'Junghwajeon Hall',
  '석어당 바로 앞쪽의 큰 건물이에요.': 'It is the large building just in front of Seogeodang.',
  '덕수궁에서 가장 중요한 건물이에요. 황제가 신하와 외국 사신을 만났어요.':
    'This is the most important building in Deoksugung. The emperor met his officials and foreign envoys here.',
  '처음에는 2층 지붕이었는데, 1904년에 불탄 뒤 지금처럼 1층으로 다시 지었어요.':
    'It first had a two-story roof but was rebuilt with a single one after the fire of 1904.',
  '천장에는 발톱이 다섯 개인 황금 용 두 마리가 있어요. 황제를 나타내는 용이에요.':
    'On the ceiling are two golden dragons with five claws. They stand for the emperor.',
  '문과 창의 색을 다른 궁궐과 비교해 보세요.': 'Compare the color of the doors and windows with other palaces.',
  '황금색이에요. 대한제국이 황제의 나라라는 뜻을 담았어요.':
    'They are golden yellow, showing that the Korean Empire was a nation with an emperor.',
  석조전: 'Seokjojeon Hall',
  '중화전 서쪽에 돌로 지은 건물이 보여요.': 'West of Junghwajeon you will see a stone building.',
  '나무 대신 돌로 지은 서양식 궁궐이에요.': 'This is a Western-style palace building made of stone instead of wood.',
  '1900년에 짓기 시작해 1910년에 다 지었어요. 그해 나라를 빼앗겨서, 대한제국은 이 집을 거의 쓰지 못했어요.':
    'Work began in 1900 and ended in 1910. Korea lost its independence that year, so the Korean Empire hardly used it.',
  '광복 뒤에는 미국과 소련이 한반도의 앞날을 의논한 회의가 여기서 열렸어요.':
    'After liberation, the United States and the Soviet Union met here to discuss the future of Korea.',
  '정면의 세모 지붕 안에 새긴 무늬를 찾아보세요.': 'Find the emblem inside the triangle above the front.',
  '대한제국 황실의 꽃, 오얏꽃이에요.': 'It is the plum blossom, the flower of the imperial family.',
  중명전: 'Jungmyeongjeon Hall',
  '덕수궁을 나와 돌담길을 따라 정동 쪽으로 걸어가세요.':
    'Leave Deoksugung and follow the stone wall road toward Jeong-dong.',
  '황실 도서관으로 쓰던 벽돌집이에요. 1904년 덕수궁에 큰불이 난 뒤 고종이 여기서 지냈어요.':
    'This brick building was used as the imperial library. Gojong lived here after the great fire of 1904.',
  '1905년, 일본은 대한제국의 외교권을 빼앗는 을사늑약을 이곳에서 억지로 맺게 했어요.':
    "In 1905, Japan forced the Eulsa Treaty here, taking away Korea's right to conduct its own diplomacy.",
  '고종은 이 조약의 부당함을 알리려고 네덜란드 헤이그에 특사를 보냈어요.':
    'Gojong sent envoys to The Hague in the Netherlands to tell the world that the treaty was unjust.',
  '건물 앞면에 똑같은 모양이 줄지어 있어요. 어떤 모양일까요?':
    'The same shape repeats along the front of the building. What shape is it?',
  '둥근 아치예요. 아치 안쪽으로 베란다가 있는 서양식 건물이에요.':
    'Round arches. It is a Western-style building with a veranda behind the arches.',
  종묘: 'Jongmyo Shrine',
  '왕과 왕비를 모신 고요한 사당을 걸어요.': 'Walk through the quiet shrine of kings and queens.',
  '조선의 왕과 왕비에게 제사를 지내는 사당이에요. 제사와 음악이 지금까지 이어지고, 유네스코 세계유산이에요.':
    'This shrine honors the kings and queens of Joseon. Its rites and music continue to this day, and it is a UNESCO World Heritage Site.',
  '화요일에 쉬어요. 평일에는 정해진 시간에 해설사와 함께 들어가는 날이 많아요.':
    'Closed on Tuesdays. On many weekdays you enter at set times with a guide.',
  외대문: 'Oedaemun Gate',
  '종묘의 정문이에요. 화려한 궁궐 문과 달리 수수해요.':
    'This is the main gate of Jongmyo. It is plain, unlike the colorful palace gates.',
  '가운데 칸은 평소에 닫아 두었다가 제사 때 열어서 조상의 혼을 맞았어요.':
    'The middle bay was usually kept closed and was opened for rites to welcome the spirits of the ancestors.',
  '문 위쪽을 보세요. 무엇이 줄지어 꽂혀 있을까요?': 'Look above the doors. What stands there in a row?',
  '화살처럼 뾰족한 붉은 나무 살이에요. 홍살이라고 하는데, 나쁜 기운을 막아요.':
    'Red wooden spikes, pointed like arrows. They are called hongsal and keep evil away.',
  '세 갈래 돌길': 'Three-Lane Stone Path',
  '문을 들어서면 바로 시작돼요.': 'It begins as soon as you enter the gate.',
  '가운데는 조상의 혼이 다니는 길이에요. 신로라고 해요.':
    'The middle lane is for the spirits of the ancestors. It is called the spirit path.',
  '동쪽은 임금이, 서쪽은 세자가 걷던 길이에요. 신하들은 길 옆으로 걸었어요.':
    'The king walked on the east lane and the crown prince on the west. Officials walked beside the path.',
  '가운데 길은 밟지 않고 옆으로 걸어 주세요.': 'Please walk beside the middle lane, not on it.',
  '세 길 가운데 어느 길이 조금 더 높을까요?': 'Which of the three lanes is a little higher?',
  '가운데 길이에요. 이 길은 정전과 영녕전의 문까지 이어져요.':
    'The middle one. It leads to the gates of Jeongjeon and Yeongnyeongjeon.',
  '공민왕 신당': 'Shrine of King Gongmin',
  '오른쪽 망묘루 옆에 있는 작은 집이에요.': 'It is the small building next to Mangmyoru on the right.',
  '조선 왕실의 사당에 고려의 공민왕을 모셨어요.':
    'King Gongmin of Goryeo is honored here, in the shrine of the Joseon royal family.',
  '종묘를 지을 때 함께 세웠다고 전하지만, 왜 모셨는지는 기록이 없어서 분명하지 않아요.':
    'It is said to have been built along with Jongmyo, but there is no record that clearly explains why he is honored here.',
  '안에는 공민왕과 아내 노국대장공주가 나란히 앉은 그림이 있어요.':
    'Inside is a painting of King Gongmin and his wife, Princess Noguk, sitting side by side.',
  '문이 열려 있으면 안쪽 벽에서 말 그림을 찾아보세요.':
    'If the door is open, look for paintings of horses on the inner walls.',
  '공민왕이 그렸다고 전하는 그림이에요.': 'They are said to have been painted by King Gongmin.',
  재궁: 'Jaegung',
  '돌길을 따라가면 담장을 두른 집이 나와요.': 'Follow the stone path to a group of walled buildings.',
  '임금과 세자가 제사 전날 와서 몸과 마음을 가다듬던 곳이에요.':
    'The king and crown prince came here the day before a rite to prepare body and mind.',
  '제사 이레 전부터는 음악을 듣지 않고 문병도 가지 않았어요. 사흘 전부터는 제사 일만 했어요.':
    'From seven days before, they did not listen to music or visit the sick. From three days before, they attended only to the rite.',
  '물을 담아 두는 큰 그릇을 찾아보세요.': 'Find a large vessel for holding water.',
  '드므예요. 불귀신이 물에 비친 제 얼굴을 보고 놀라 달아난다는 이야기가 있어요.':
    'It is a deumeu. The story goes that the fire spirit sees its own face in the water and runs away in fright.',
  전사청: 'Jeonsacheong',
  '정전 쪽으로 더 걸어가세요.': 'Walk on toward Jeongjeon.',
  '제사 음식을 만들던 부엌이에요. 마당을 네모나게 둘러싸고 있어요.':
    'Food for the rites was made in this kitchen. Its buildings surround a square yard.',
  '가까이에 제사에 쓸 물을 긷던 우물도 있어요. 물을 깨끗하게 지키려고 우물에도 담장을 둘렀어요.':
    'Nearby is the well that supplied water for the rites. It has its own wall to keep the water clean.',
  '마당에서 음식을 찧던 돌절구를 찾아보세요.': 'Find the stone mortars used to pound food in the yard.',
  '모두 네 개예요. 음식을 익히던 아궁이도 남아 있어요.':
    'There are four. The fireboxes used for cooking are still here too.',
  정전: 'Jeongjeon Hall',
  '전사청 옆 동문으로 들어가세요.': 'Go in through the east gate beside Jeonsacheong.',
  '왕과 왕비 마흔아홉 분의 신주를 모신 곳이에요. 똑같은 방이 열아홉 개 이어져요.':
    'The spirit tablets of 49 kings and queens are kept here, in a row of 19 identical rooms.',
  '모실 분이 늘 때마다 옆으로 이어 지어서, 우리나라 옛 나무 건물 가운데 가장 길어요.':
    "It was extended sideways as more were added, making it the longest of Korea's old wooden buildings.",
  '5년 동안 고친 뒤 2025년 4월에 다시 문을 열었어요.': 'It reopened in April 2025 after five years of repairs.',
  '지붕을 끝까지 따라가 보세요. 양쪽 끝에서 어떻게 달라질까요?':
    'Follow the roof all the way along. How does it change at the ends?',
  '가운데가 가장 높고, 양쪽 끝은 한 단 낮아져요.': 'It is highest in the middle and drops one step at each end.',
  영녕전: 'Yeongnyeongjeon Hall',
  '정전 서쪽으로 나와 걸어가세요.': 'Leave Jeongjeon on the west side and walk on.',
  '정전에 자리가 모자라서 1421년에 따로 지은 사당이에요.':
    'This separate shrine was built in 1421 because Jeongjeon had run out of room.',
  '가운데 네 방에는 태조의 윗대 네 분을 모셨어요. 조선을 세우기 전의 조상들이에요.':
    'The middle four rooms are for four generations of ancestors of King Taejo, from before Joseon was founded.',
  '정종과 단종처럼 정전에 계속 모시지 못한 왕들도 여기 있어요.':
    'Kings who could not remain in Jeongjeon, such as Jeongjong and Danjong, are here too.',
  '정전과 지붕을 비교해 보세요. 어디가 가장 높을까요?': 'Compare the roof with that of Jeongjeon. Where is it highest?',
  '가운데 네 방이에요. 태조의 윗대 네 분을 모신 곳이라 더 높게 꾸몄어요.':
    "Above the middle four rooms. They are for Taejo's ancestors, so they were built higher.",

  // 닮은꼴 국보
  '쉬는 날 아침, 더 끌리는 계획은?': "It's the morning of a day off. Which plan sounds better?",
  '친구들과 떠들썩한 나들이': 'A lively outing with friends',
  '나 혼자 느긋한 산책': 'A slow walk on my own',
  '오래된 탑 앞에 섰어요. 먼저 드는 생각은?': "You're standing in front of an old pagoda. What do you wonder first?",
  '이 높은 탑을 어떻게 쌓았을까?': 'How did they build something this tall?',
  '누가 어떤 마음으로 쌓았을까?': 'Who built it, and what were they hoping for?',
  '여행 가방을 쌀 때 나는?': 'How do you pack for a trip?',
  '며칠 전부터 목록을 적어 챙겨요': 'With a list, days ahead',
  '전날 밤에 생각나는 대로 넣어요': 'The night before, whatever comes to mind',
  '박물관에서 나는?': 'What are you like at a museum?',
  '혼자 내 속도로 조용히 봐요': 'I look around quietly at my own pace',
  '같이 보며 이야기를 나눠요': 'I like to look and talk with others',
  '친구가 속상한 일을 털어놓았어요': 'A friend tells you about something upsetting',
  '많이 속상했겠다며 마음부터 알아줘요': 'I tell them I understand how they feel',
  '어떻게 풀면 좋을지 같이 찾아봐요': 'I help them look for a way to fix it',
  '가려던 식당이 문을 닫았어요': 'The restaurant you were heading to is closed',
  '발길 닿는 대로 새 골목을 걸어 봐요': "I wander down a new street and see what's there",
  '미리 찾아 둔 다른 식당으로 가요': 'I go to the backup I already looked up',
  '신라로 하루 여행을 떠난다면?': 'You get one day in ancient Silla. Where do you go?',
  '북적이는 시장에서 사람들과 어울려요': 'A busy market, to mingle with people',
  '조용한 언덕에서 밤하늘을 봐요': 'A quiet hill, to watch the night sky',
  '선물을 고를 때 더 마음이 가는 것은?': 'Which gift would you rather give?',
  '오래 두고 쓸 수 있는 꼭 필요한 것': 'Something useful that will last',
  '함께한 추억이 떠오르는 것': 'Something that brings back a shared memory',
  '도자기를 빚는다면?': "You're making a pot out of clay",
  '본보기를 보며 정성껏 똑같이 빚어요': 'I carefully follow a model',
  '세상에 하나뿐인 모양을 만들어요': 'I make a shape no one has seen before',
  첨성대: 'Cheomseongdae',
  '조용히 살피는 관찰자': 'The Quiet Observer',
  차분함: 'Calm',
  꼼꼼함: 'Careful',
  궁금증: 'Curious',
  '서두르지 않고 오래 지켜보는 사람이에요. 남들이 지나친 작은 변화도 먼저 알아채요.':
    "You take your time and watch closely. You're the first to notice small changes that others miss.",
  '말수는 적어도 한마디가 정확해서, 중요한 일이 생기면 다들 당신에게 물어봐요.':
    'You may not say much, but what you say is spot on, so people come to you when it matters.',
  '첨성대는 돌을 27단으로 차곡차곡 쌓아 하늘을 살피던 곳이에요. 한 단씩 쌓아 올려 별을 보는 모습이 당신과 닮았어요.':
    'Cheomseongdae was used to observe the sky, and its body is made of 27 neat layers of stone. Like you, it reached for the stars one step at a time.',
  '청자 매병': 'Celadon Vase',
  '틀을 넘는 상상가': 'The Free Imaginer',
  상상력: 'Imaginative',
  호기심: 'Inquisitive',
  '나만의 멋': 'One of a Kind',
  '혼자 있을 때 머릿속이 가장 바쁜 사람이에요. 엉뚱한 질문에서 새로운 생각을 길어 올려요.':
    "Your mind is busiest when you're alone. Odd little questions lead you to new ideas.",
  '정해진 답보다 다른 길이 궁금해서, 좋아하는 일에는 시간 가는 줄 모르고 빠져들어요.':
    "You'd rather explore another way than take the set answer, and you lose track of time doing what you love.",
  '이 청자에는 동그라미 안에서 날아오르는 학과 밖에서 내려오는 학이 함께 있어요. 틀 안에만 머물지 않는 학들이 당신과 닮았어요.':
    "On this vase, cranes fly up inside the circles while others glide down outside them. Like you, they don't stay inside the frame.",
  성덕대왕신종: 'Bell of King Seongdeok',
  '울림이 깊은 사람': 'The Deep Resonance',
  진심: 'Sincere',
  배려: 'Thoughtful',
  한결같음: 'Steady',
  '크게 드러내지 않아도 마음이 깊은 사람이에요. 천천히 건넨 말이 오래 남아요.':
    "You feel deeply even when you don't show it. The words you choose slowly stay with people.",
  '한번 마음먹은 일은 끝까지 지켜서, 가까운 사람일수록 당신을 믿어요.':
    'Once you decide on something, you see it through, so those closest to you trust you the most.',
  '이 종은 경덕왕이 아버지를 기리며 만들기 시작해, 아들 혜공왕이 771년에 완성했어요. 대를 이어 마음을 지킨 종이 당신과 닮았어요.':
    'King Gyeongdeok began this bell in honor of his father, and his son King Hyegong completed it in 771. Like you, it stands for a promise kept.',
  달항아리: 'Moon Jar',
  '있는 그대로 넉넉한 사람': 'The Easygoing Heart',
  편안함: 'Comforting',
  너그러움: 'Generous',
  느긋함: 'Relaxed',
  '곁에 있으면 마음이 편해지는 사람이에요. 조금 모자라도 괜찮다고 말해 줄 줄 알아요.':
    'People feel at ease around you. You know how to tell someone that good enough is fine.',
  '꾸미지 않아도 멋이 나고, 마음이 가는 대로 하루를 보낼 때 가장 당신다워요.':
    "You have style without trying, and you're most yourself on a day that goes wherever it likes.",
  '달항아리는 위와 아래를 따로 빚어 붙여서 완전히 둥글지 않아요. 조금 비뚤어서 더 아름다운 모습이 당신과 닮았어요.':
    'A moon jar is made by joining two separate halves, so it is never perfectly round. Like you, it is lovelier for being a little uneven.',
  숭례문: 'Sungnyemun Gate',
  '모두가 기대는 든든한 문': 'The Trusted Gate',
  책임감: 'Responsible',
  듬직함: 'Dependable',
  끈기: 'Persistent',
  '앞에 서면 다들 마음을 놓는 사람이에요. 할 일을 정리하고 사람들을 이끄는 데 익숙해요.':
    "Everyone relaxes when you step up. You're used to sorting out what needs doing and leading the way.",
  '어려운 일이 있어도 차근차근 다시 일으켜 세우는 힘이 있어요.':
    'Even when things go wrong, you have the strength to rebuild, step by step.',
  '숭례문은 한양도성의 정문이에요. 2008년 불에 크게 다쳤지만 5년 넘게 고쳐 2013년에 다시 문을 열었어요. 다시 일어선 문이 당신과 닮았어요.':
    "Sungnyemun was the main gate of Seoul's old city wall. It was badly burned in 2008 and reopened in 2013 after more than five years of work. Like you, it got back up.",
  훈민정음: 'Hunminjeongeum',
  '세상을 바꾸는 발명가': 'The World-Changing Inventor',
  아이디어: 'Full of Ideas',
  도전: 'Daring',
  나눔: 'Sharing',
  '불편한 것을 보면 더 좋은 방법을 떠올리는 사람이에요. 새로운 일을 시작할 때 눈이 반짝여요.':
    "When something doesn't work well, you think of a better way. Your eyes light up when you start something new.",
  '좋은 생각을 혼자 갖지 않고 쉽게 풀어서 모두와 나눠요.':
    "You don't keep good ideas to yourself. You make them simple and share them with everyone.",
  '이 책은 세종이 새로 만든 글자를 어떻게 만들고 쓰는지 풀어 준 해설서예요. 새것을 만들고 친절하게 알려 주는 모습이 당신과 닮았어요.':
    'This book explains how the new Korean letters created by King Sejong were made and used. Like you, it brought something new and took care to explain it.',
  팔만대장경: 'Tripitaka Koreana',
  '마음을 모으는 사람': 'The One Who Brings People Together',
  정성: 'Devoted',
  협동: 'Cooperative',
  꾸준함: 'Consistent',
  '여럿이 함께할 때 더 큰 힘을 내는 사람이에요. 뒤처지는 사람이 없는지 먼저 살펴요.':
    "You're at your best as part of a team, and you're the first to check that no one is left behind.",
  '작은 일도 정성껏 쌓아서, 어느새 누구도 못 할 큰일을 해내요.':
    'You put care into every small task until, together, they add up to something remarkable.',
  '팔만대장경은 나라가 어려울 때 많은 사람이 마음을 모아 새긴 8만여 장의 나무판이에요. 한 글자씩 쌓은 정성이 당신과 닮았어요.':
    'In a time of national crisis, many people joined together to carve these more than 80,000 woodblocks. Like you, they put care into every single letter.',
  다보탑: 'Dabotap Pagoda',
  '어디서나 빛나는 개성파': 'The Shining Original',
  '밝은 기운': 'Bright',
  표현력: 'Expressive',
  개성: 'Original',
  '나타나면 분위기가 환해지는 사람이에요. 기쁜 일도 슬픈 일도 온 마음으로 함께해요.':
    'The mood lifts when you walk in. You share both happy and sad moments with your whole heart.',
  '남과 똑같은 것은 재미없어서, 무엇을 해도 당신만의 색이 묻어나요.':
    'Being the same as everyone else bores you, so whatever you do has your own color.',
  '다보탑은 네모와 팔각형, 동그라미가 한 탑에 어우러져서 몇 층인지 세기도 어려워요. 다른 탑과 닮지 않은 모습이 당신과 닮았어요.':
    "Dabotap combines squares, octagons and circles in one pagoda, so it's hard even to count its stories. Like you, it isn't like any other.",
  '정반대라서 더 재미있는 사이': 'Total opposites, twice the fun',
  '서로를 채워 주는 사이': "You fill in each other's gaps",
  '말이 잘 통하는 사이': 'You get each other',
  '거울을 보는 것 같은 사이': 'Like looking in a mirror',
  '둘 다 여럿이 어울릴 때 힘이 나요. 같이 나서면 금세 떠들썩해져요.':
    'You both get energy from being with people. Wherever you go together, it gets lively fast.',
  '둘 다 조용한 시간을 좋아해요. 말없이 나란히 걸어도 편해요.':
    'You both like quiet time. You can walk side by side without a word and feel at ease.',
  '한 사람은 함께일 때, 한 사람은 혼자일 때 힘이 나요. 같이 놀고 따로 쉬면 딱 좋아요.':
    'One of you recharges with people, the other alone. Have fun together, then rest apart.',
  '둘 다 마음을 먼저 봐요. 옛이야기를 듣다가 같이 뭉클해질 거예요.':
    'You both notice feelings first. An old story could move you both.',
  '둘 다 까닭이 궁금해요. 안내판 앞에서 한참 서 있을 거예요.':
    'You both want to know why. Expect to spend a long time reading the signs.',
  '한 사람은 까닭을, 한 사람은 마음을 먼저 봐요. 같은 곳에서도 서로 다른 것을 찾아내요.':
    "One of you looks for reasons, the other for feelings. You'll find different things in the same place.",
  '둘 다 끌리는 대로 움직여요. 길을 잃어도 재미있는 여행이 돼요.':
    'You both follow your mood. Even getting lost turns into a good trip.',
  '둘 다 미리 챙겨요. 여행 계획에 빈틈이 없을 거예요.': 'You both prepare ahead. Your travel plans will have no gaps.',
  '한 사람은 계획을, 한 사람은 뜻밖의 재미를 맡아요. 둘이 가면 든든하고 즐거워요.':
    "One of you brings the plan, the other the surprises. Together, you're in good hands and having fun.",
};

export default content;

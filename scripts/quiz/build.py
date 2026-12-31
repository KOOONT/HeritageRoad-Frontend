"""국보 퀴즈에 쓰는 자료(src/data/quiz.json)를 새로 만든다.

국가유산청 API에서 국보의 종류·시대·대표 사진을 읽는다. 책과 문서처럼 사진으로 구분하기 어려운 것은 뺀다.
새로 지정된 국보를 넣고 싶을 때만 실행한다: python3 scripts/quiz/build.py
"""
from __future__ import annotations

import html
import json
import re
import subprocess
import sys
import time
from pathlib import Path

OUT = Path(__file__).parents[2] / "src" / "data" / "quiz.json"
API = "https://www.khs.go.kr/cha"
IMAGES = re.compile(r"^https?://(?:www\.)?khs\.go\.kr/unisearch/images/")
KINDS = {"종교신앙", "생활공예", "불교조각", "불교공예", "일반회화", "과학기술", "정치국방", "일반조각", "주거생활",
         "교통통신", "기타종교공예"}
# 대표 사진에 일부만 보이거나 너무 멀리서 찍혀 문제로 내기 어려운 국보
SKIP = {
    "0000020000000",  # 서울 원각사지 십층석탑
    "0000090000000",  # 부여 정림사지 오층석탑
    "0000550000000",  # 보은 법주사 팔상전
    "0000570000000",  # 화순 쌍봉사 철감선사탑
    "0000670000000",  # 구례 화엄사 각황전
    "0002360000000",  # 경주 장항리 서 오층석탑
    "0002480000000",  # 조선방역지도
    "0002580000000",  # 백자 청화죽문 각병
    "0002820000000",  # 영주 흑석사 목조아미타여래좌상 및 복장유물
    "0002900000000",  # 양산 통도사 대웅전 및 금강계단
    "0003230000000",  # 논산 관촉사 석조미륵보살입상
    "0003250000000",  # 기사계첩
    "0003310000000",  # 창덕궁 이문원 측우대
    "0003340000000",  # 기사계첩 및 함
    "0003400000000",  # 익산 미륵사지 서탑 출토 사리장엄구
    "0003420000000",  # 부안 내소사 동종
}


def fetch(path: str) -> str:
    # 요청이 몰리면 한동안 연결을 받지 않으므로 한 번에 하나씩, 쉬어 가며 읽는다. 모두 읽는 데 5분쯤 걸린다.
    for attempt in range(5):
        body = subprocess.run(["curl", "-s", "-m", "30", f"{API}/{path}"], capture_output=True).stdout.decode("utf-8", "ignore")
        time.sleep(0.5 + attempt * 5)
        if "<item>" in body:
            return body
    sys.exit(f"응답이 없어요: {path}")


def tag(xml: str, name: str) -> str:
    found = re.search(rf"<{name}>(.*?)</{name}>", xml, re.S)
    return html.unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", found.group(1))).strip() if found else ""


def era_of(text: str) -> str:
    """시대가 하나로 분명할 때만 src/constants/eras.ts의 id를 돌려준다."""
    if re.search("통일신라", text):
        return "" if re.search("삼국시대|고려", text) else "unified-silla"
    names = [name for name in ("백제", "고구려", "가야", "삼국", "신라", "고려", "조선") if name in text]
    if "고려" in names and "고구려" not in text and len(names) == 1:
        return "goryeo"
    if names == ["조선"]:
        return "joseon"
    if names and all(name in ("백제", "고구려", "가야", "삼국") for name in names):
        return "three-kingdoms"
    # '신라'만 적힌 것은 통일신라일 수 있어서, 6세기까지이거나 통일 전 왕의 이름이 있을 때만 쓴다.
    if names == ["신라"] and re.search(r"[456]세기|법흥왕|진흥왕|선덕여왕", text):
        return "three-kingdoms"
    return ""


def read(item: str) -> dict | None:
    asno, ctcd = tag(item, "ccbaAsno"), tag(item, "ccbaCtcd")
    detail = fetch(f"SearchKindOpenapiDt.do?ccbaKdcd=11&ccbaAsno={asno}&ccbaCtcd={ctcd}")
    name, image = re.sub(r"\s+", " ", tag(item, "ccbaMnm1")), tag(detail, "imageUrl")
    kind = tag(detail, "bcodeName")
    if asno in SKIP or kind not in KINDS or not IMAGES.match(image):
        return None
    district = tag(item, "ccsiName")
    era = era_of(tag(detail, "ccceName"))
    # 이름에 시대가 드러나면 시대 문제로 내지 않는다.
    if re.search("신라|백제|고구려|가야|고려|조선|왕|세종|무령", name):
        era = ""
    building = tag(detail, "gcodeName") == "유적건조물"
    return {
        "asno": asno,
        "ctcd": ctcd,
        "name": name,
        "city": tag(item, "ccbaCtcdNm"),
        "district": district,
        "group": tag(detail, "scodeName") or kind,
        "image": IMAGES.sub("", image),
        **({"era": era} if era else {}),
        # 박물관으로 옮긴 탑처럼 이름과 지금 있는 곳이 다르면 지역 문제로 내지 않는다.
        **({"place": True} if building and (district[:2] == name[:2] or tag(item, "ccbaCtcdNm") == name.split()[0]) else {}),
    }


def main() -> None:
    items = []
    for page in range(1, 6):
        items += re.findall(r"<item>.*?</item>", fetch(f"SearchKindOpenapiList.do?ccbaKdcd=11&ccbaCncl=N&pageUnit=100&pageIndex={page}"), re.S)
        if len(items) % 100:
            break
    rows = [row for row in map(read, items) if row]
    rows.sort(key=lambda row: row["asno"])
    OUT.write_text("[\n" + ",\n".join(json.dumps(row, ensure_ascii=False) for row in rows) + "\n]\n", "utf-8")
    print(f"국보 {len(items)}건 중 {len(rows)}건, 시대 {sum('era' in r for r in rows)}건, 지역 {sum('place' in r for r in rows)}건")


if __name__ == "__main__":
    main()

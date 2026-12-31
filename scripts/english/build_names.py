"""국가유산 영어 이름과 지역 표(src/data/english.json)를 새로 만든다.

국가유산청 목록 API를 한국어와 영어로 한 번씩 읽고, 영어 이름이 아직 없는 곳은 extra-names.txt로 채운다.
새로 지정된 국가유산을 넣고 싶을 때만 실행한다: python3 scripts/english/build_names.py
"""
import json
import re
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE.parent.parent / "src" / "data" / "english.json"
LIST_URL = "https://www.khs.go.kr/cha/SearchKindOpenapiList.do?ccbaCncl=N&pageUnit=1000"
KINDS = ["11", "12", "13", "15", "16"]

CITIES = {
    "서울": "Seoul", "경기": "Gyeonggi", "강원": "Gangwon", "충북": "Chungbuk", "충남": "Chungnam",
    "전북": "Jeonbuk", "전남광주": "Jeonnam", "경북": "Gyeongbuk", "경남": "Gyeongnam", "제주": "Jeju",
    "부산": "Busan", "대구": "Daegu", "인천": "Incheon", "대전": "Daejeon", "울산": "Ulsan", "세종": "Sejong",
}


def fetch(kind: str, page: int, lang: str) -> str:
    # 요청이 몰리면 빈 응답을 주므로 한 번에 하나씩, 쉬어 가며 읽는다.
    url = f"{LIST_URL}&ccbaKdcd={kind}&pageIndex={page}{'&lang=en' if lang == 'en' else ''}"
    for attempt in range(5):
        body = subprocess.run(["curl", "-s", "-m", "60", url], capture_output=True).stdout.decode("utf-8", "ignore")
        time.sleep(0.5 * (attempt + 1))
        if "<item>" in body:
            return body
    sys.exit(f"응답이 없어요: {url}")


def read(lang: str) -> dict:
    rows = {}
    for kind in KINDS:
        page, total = 1, 1
        while (page - 1) * 1000 < total:
            body = fetch(kind, page, lang)
            total = int(re.search(r"<totalCnt>(\d+)", body).group(1))
            for item in re.findall(r"<item>(.*?)</item>", body, re.S):
                def tag(name):
                    found = re.search(rf"<{name}>\s*(?:<!\[CDATA\[(.*?)\]\]>)?(.*?)</{name}>", item, re.S)
                    return ((found.group(1) or found.group(2)) if found else "").strip()
                key = f"{tag('ccbaKdcd')}-{tag('ccbaAsno')}"
                rows[key] = {"ctcd": tag("ccbaCtcd"), "name": tag("ccbaMnm1"), "city": tag("ccbaCtcdNm"),
                             "district": tag("ccsiName")}
            page += 1
    return rows


def clean(name: str) -> str:
    name = re.sub(r"[가-힣]+", "", name).replace("’", "'").replace("‘", "'")
    name = re.sub(r"[“”]", '"', name)
    name = re.sub(r"\s+", " ", name).strip(" ,")
    return name[:1].upper() + name[1:]


def district_name(city: str, english: str) -> str:
    """시와 군은 단위를 빼고, 구는 붙여 쓴다. 'Gyeongju-si' → 'Gyeongju'"""
    if not re.search(r"-(si|gun|gu)$", english):
        return ""
    return re.sub(r"-(si|gun)$", "", english)


def main():
    ko, en = read("ko"), read("en")
    extra = {}
    for line in (HERE / "extra-names.txt").read_text(encoding="utf-8").splitlines():
        if line.strip():
            key, name = line.split("|", 1)
            extra["-".join(key.split("-")[:2])] = name.strip()

    regions, index, names, missing = [], {}, {}, []
    for key, row in sorted(ko.items()):
        english = en.get(key, {})
        name = clean(english.get("name", "")) or extra.get(key, "")
        if not name:
            missing.append(f"{key}|{row['name']}")
        region = (row["city"], row["district"])
        if region not in index:
            index[region] = len(regions)
            regions.append([*region, district_name(row["city"], english.get("district", ""))])
        names[key] = [row["ctcd"], index[region], name or row["name"]]

    if missing:
        print("영어 이름이 없는 곳(extra-names.txt에 적어 주세요):", *missing, sep="\n  ")
    OUT.parent.mkdir(exist_ok=True)
    data = {"cities": CITIES, "regions": regions, "names": names}
    lines = ["{", f'"cities":{json.dumps(CITIES, ensure_ascii=False)},', '"regions":[']
    lines.append(",\n".join(json.dumps(r, ensure_ascii=False) for r in regions))
    lines.append('],\n"names":{')
    lines.append(",\n".join(f"{json.dumps(k)}:{json.dumps(v, ensure_ascii=False)}" for k, v in names.items()))
    lines.append("}\n}\n")
    text = "\n".join(lines)
    assert json.loads(text) == data
    OUT.write_text(text, encoding="utf-8")
    print(len(names), "names,", len(regions), "regions,", OUT.stat().st_size // 1024, "KB")
    print([r for r in regions if not r[2]])


main()

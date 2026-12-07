# -*- coding: utf-8 -*-
"""build_* 脚本共用的辅助函数与常量。"""
import json, os, re, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_WA = os.path.join(ROOT, "data", "raw", "waratlas")
RAW_CDB = os.path.join(ROOT, "data", "raw", "cdb90")
SEED = os.path.join(ROOT, "data", "seed")
OUT = os.path.join(ROOT, "data", "dataset")

WA_CORE_WARS = {
    "wwii", "eastern_front", "second_sino_japanese_war", "continuation_war",
    "winter_war", "greco_italian_war", "soviet_japanese_war",
    "soviet_japanese_border_conflicts", "lapland_war", "world_war_ii_in_albania",
    "seven_enemy_offensives", "franco_thai_war",
}
WA_PRELUDE_WARS = {"spanish_civil_war", "second_italo_ethiopian_war", "actions_in_inner_mongolia"}
WA_ALL = WA_CORE_WARS | WA_PRELUDE_WARS

def strip_accents(s):
    s = unicodedata.normalize("NFD", s)
    return "".join(c for c in s if unicodedata.category(c) != "Mn")

COUNTRY_KEYWORDS = [
    ("united kingdom", "GBR"), ("great britain", "GBR"), ("grande-bretagne", "GBR"),
    ("royaume-uni", "GBR"), ("britannique", "GBR"), ("british", "GBR"), ("britain", "GBR"), ("uk", "GBR"),
    ("united states", "USA"), ("etats-unis", "USA"), ("american", "USA"), ("america", "USA"),
    ("u.s.", "USA"), ("usa", "USA"),
    ("union sovietique", "SUN"), ("soviet union", "SUN"), ("sovietique", "SUN"),
    ("ussr", "SUN"), ("urss", "SUN"), ("soviet", "SUN"), ("russia", "SUN"), ("russian", "SUN"),
    ("allemagne", "DEU"), ("germany", "DEU"), ("german", "DEU"), ("nazi", "DEU"),
    ("third reich", "DEU"), ("wehrmacht", "DEU"),
    ("empire of japan", "JPN"), ("empire du japon", "JPN"), ("japonais", "JPN"),
    ("japan", "JPN"), ("japanese", "JPN"), ("japon", "JPN"),
    ("france", "FRA"), ("francais", "FRA"), ("francaise", "FRA"), ("french", "FRA"),
    ("italie", "ITA"), ("italy", "ITA"), ("italian", "ITA"),
    ("finland", "FIN"), ("finnish", "FIN"), ("finlande", "FIN"),
    ("poland", "POL"), ("polish", "POL"), ("pologne", "POL"),
    ("hungary", "HUN"), ("hungarian", "HUN"), ("hongrie", "HUN"),
    ("romania", "ROU"), ("romanian", "ROU"), ("rumania", "ROU"), ("roumanie", "ROU"),
    ("bulgaria", "BGR"), ("bulgarian", "BGR"), ("bulgarie", "BGR"),
    ("canada", "CAN"), ("canadian", "CAN"),
    ("australia", "AUS"), ("australian", "AUS"), ("australie", "AUS"),
    ("new zealand", "NZL"), ("nouvelle-zelande", "NZL"),
    ("india", "IND"), ("indian", "IND"), ("inde", "IND"),
    ("netherlands", "NLD"), ("dutch", "NLD"), ("holland", "NLD"), ("pays-bas", "NLD"),
    ("belgium", "BEL"), ("belgian", "BEL"), ("belgique", "BEL"),
    ("norway", "NOR"), ("norwegian", "NOR"), ("norvege", "NOR"),
    ("denmark", "DNK"), ("danish", "DNK"), ("danemark", "DNK"),
    ("greece", "GRC"), ("greek", "GRC"), ("grece", "GRC"),
    ("yugoslavia", "YUG"), ("yugoslav", "YUG"), ("serbia", "YUG"), ("yougoslavie", "YUG"),
    ("china", "CHN"), ("chinese", "CHN"), ("chine", "CHN"), ("chinois", "CHN"),
    ("thailand", "THA"), ("thai", "THA"), ("siam", "THA"), ("siamese", "THA"),
    ("ethiopia", "ETH"), ("ethiopian", "ETH"), ("abyssinia", "ETH"), ("ethiopie", "ETH"),
    ("spain", "ESP"), ("spanish", "ESP"), ("espagne", "ESP"),
    ("portugal", "PRT"), ("portuguese", "PRT"),
    ("sweden", "SWE"), ("swedish", "SWE"), ("suede", "SWE"),
    ("switzerland", "CHE"), ("swiss", "CHE"), ("suisse", "CHE"),
    ("turkey", "TUR"), ("turkish", "TUR"), ("turquie", "TUR"),
    ("brazil", "BRA"), ("brazilian", "BRA"), ("bresil", "BRA"),
    ("mexico", "MEX"), ("mexican", "MEX"), ("mexique", "MEX"),
    ("philippines", "PHL"), ("filipino", "PHL"), ("philippine", "PHL"),
    ("south africa", "ZAF"), ("afrique du sud", "ZAF"),
    ("egypt", "EGY"), ("egyptian", "EGY"), ("egypte", "EGY"),
    ("albania", "ALB"), ("albanian", "ALB"), ("albanie", "ALB"),
    ("croatia", "HRV"), ("croatian", "HRV"), ("croatie", "HRV"),
    ("slovakia", "SVK"), ("slovak", "SVK"), ("slovaquie", "SVK"),
    ("czechoslovakia", "CSK"), ("czech", "CSK"), ("tchecoslovaquie", "CSK"),
    ("austria", "AUT"), ("austrian", "AUT"), ("autriche", "AUT"),
    ("manchukuo", "MCH"), ("manchuria", "MCH"), ("manchurian", "MCH"), ("mandchoukouo", "MCH"),
    ("korea", "KOR"), ("korean", "KOR"), ("coree", "KOR"),
    ("mongolia", "MNG"), ("mongolian", "MNG"), ("mongolie", "MNG"),
    ("iraq", "IRQ"), ("iran", "IRN"), ("persia", "IRN"),
    ("vietnam", "VNM"), ("indochina", "VNM"), ("indochine", "VNM"),
    ("burma", "MMR"), ("myanmar", "MMR"), ("birmanie", "MMR"),
    ("luxembourg", "LUX"),
]

FACTION_OF = {
    "DEU": "axis", "ITA": "axis", "JPN": "axis", "HUN": "axis", "ROU": "axis",
    "BGR": "axis", "FIN": "axis", "THA": "axis", "SVK": "axis", "HRV": "axis", "MCH": "axis",
    "USA": "allies", "GBR": "allies", "FRA": "allies", "CHN": "allies", "POL": "allies",
    "CAN": "allies", "AUS": "allies", "NZL": "allies", "IND": "allies", "NLD": "allies",
    "BEL": "allies", "NOR": "allies", "DNK": "allies", "GRC": "allies", "YUG": "allies",
    "BRA": "allies", "MEX": "allies", "ETH": "allies", "PHL": "allies", "ZAF": "allies",
    "CSK": "allies", "EGY": "allies", "ALB": "allies", "MMR": "allies", "LUX": "allies",
    "SUN": "comintern", "MNG": "comintern",
    "SWE": "neutral", "CHE": "neutral", "ESP": "neutral", "PRT": "neutral", "TUR": "neutral",
    "IRQ": "neutral", "IRN": "neutral", "AUT": "neutral", "KOR": "neutral", "VNM": "neutral",
}
NAME_OF = {
    "DEU": "Germany", "ITA": "Italy", "JPN": "Japan", "HUN": "Hungary", "ROU": "Romania",
    "BGR": "Bulgaria", "FIN": "Finland", "THA": "Thailand", "SVK": "Slovakia", "HRV": "Croatia",
    "MCH": "Manchukuo", "USA": "United States", "GBR": "United Kingdom", "FRA": "France",
    "CHN": "China", "POL": "Poland", "CAN": "Canada", "AUS": "Australia", "NZL": "New Zealand",
    "IND": "British India", "NLD": "Netherlands", "BEL": "Belgium", "NOR": "Norway",
    "DNK": "Denmark", "GRC": "Greece", "YUG": "Yugoslavia", "BRA": "Brazil", "MEX": "Mexico",
    "ETH": "Ethiopia", "PHL": "Philippines", "ZAF": "South Africa", "CSK": "Czechoslovakia",
    "EGY": "Egypt", "ALB": "Albania", "MMR": "Burma", "SUN": "Soviet Union", "MNG": "Mongolia",
    "SWE": "Sweden", "CHE": "Switzerland", "ESP": "Spain", "PRT": "Portugal", "TUR": "Turkey",
    "IRQ": "Iraq", "IRN": "Iran", "AUT": "Austria", "KOR": "Korea", "VNM": "Vietnam", "LUX": "Luxembourg",
}

def resolve_country(side_name):
    if not side_name:
        return None
    s = strip_accents(side_name.strip().lower())
    for kw, code in COUNTRY_KEYWORDS:
        if kw in s:
            return code
    return None

def country_obj(code):
    return {"code": code, "name": NAME_OF.get(code, code), "faction": FACTION_OF.get(code, "unknown")}

def to_float(v):
    try:
        return float(v) if v not in ("", None) else None
    except (ValueError, TypeError):
        return None

def to_int(v):
    try:
        return int(float(v)) if v not in ("", None) else None
    except (ValueError, TypeError):
        return None

def load_json(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)

# -*- coding: utf-8 -*-
"""
build_dataset.py — 合并 CDB90 + War Atlas + 人工种子数据，生成 ORBIT 前端数据。
输出到 data/dataset/ 下的 battles.json / timeline.json / countries.json / leaders.json /
theaters.json / operations.json / intel_events.json / army_groups.json / weapons.json / manifest.json

用法: python scripts/build_dataset.py
"""
import csv, json, os, re, unicodedata
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_WA = os.path.join(ROOT, "data", "raw", "waratlas")
RAW_CDB = os.path.join(ROOT, "data", "raw", "cdb90")
SEED = os.path.join(ROOT, "data", "seed")
OUT = os.path.join(ROOT, "data", "dataset")
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- 二战范围
WA_CORE_WARS = {
    "wwii", "eastern_front", "second_sino_japanese_war", "continuation_war",
    "winter_war", "greco_italian_war", "soviet_japanese_war",
    "soviet_japanese_border_conflicts", "lapland_war", "world_war_ii_in_albania",
    "seven_enemy_offensives", "franco_thai_war",
}
WA_PRELUDE_WARS = {"spanish_civil_war", "second_italo_ethiopian_war", "actions_in_inner_mongolia"}
WA_ALL = WA_CORE_WARS | WA_PRELUDE_WARS

# War Atlas 中 date_iso 缺失的著名战役，人工补精确开始日期
EXACT_DATES = {
    "bulge_b": "1944-12-16", "guadalcanal_b": "1942-08-07", "iwo_jima_b": "1945-02-19",
    "midway_b": "1942-06-04", "normandy_b": "1944-06-06", "pearl_b": "1941-12-07",
}

# War Atlas result 为空的二战战役，人工标注胜负（slug -> outcome）
WA_OUTCOME_OVERRIDES = {
    # ---- 前史：中日 / 苏日边境 / 埃塞俄比亚 / 西班牙 ----
    "japanese_invasion_of_manchuria_b": "japanese_victory",
    "defense_of_the_great_wall_b": "japanese_victory",
    "battle_of_khalkhyn_temple_b": "draw", "orahodoga_incident_b": "draw",
    "battle_of_amba_aradam_b": "axis_victory", "battle_of_genale_doria_b": "axis_victory",
    "battle_of_maychew_b": "axis_victory", "battle_of_shire_b": "axis_victory",
    "battle_of_the_ogaden_b": "axis_victory", "first_battle_of_tembien_b": "axis_victory",
    "second_battle_of_tembien_b": "axis_victory", "suiyuan_campaign_b": "allied_victory",
    "battle_of_badajoz_b": "axis_victory", "battle_of_irun_1936_b": "axis_victory",
    "battle_of_lopera_b": "axis_victory", "battle_of_majorca_b": "axis_victory",
    "battle_of_merida_b": "axis_victory", "battle_of_talavera_de_la_reina_b": "axis_victory",
    "campaign_of_gipuzkoa_b": "axis_victory", "siege_of_gijon_b": "axis_victory",
    "siege_of_madrid_b": "allied_victory", "siege_of_the_alcazar_b": "axis_victory",
    # ---- 1937 中日 ----
    "battle_of_beiping_tianjin_b": "japanese_victory", "battle_of_nanking_b": "japanese_victory",
    "battle_of_pingxingguan_b": "allied_victory", "battle_of_shanghai_b": "japanese_victory",
    "battle_of_taiyuan_b": "japanese_victory", "battle_of_xinkou_b": "japanese_victory",
    "marco_polo_bridge_incident_b": "japanese_victory", "kanchazu_island_incident_b": "draw",
    "asturias_offensive_b": "axis_victory", "battle_of_belchite_b": "allied_victory",
    "battle_of_bilbao_b": "axis_victory", "battle_of_brunete_b": "draw",
    "battle_of_cape_cherchell_b": "draw", "battle_of_el_mazucu_b": "axis_victory",
    "battle_of_guadalajara_b": "allied_victory", "battle_of_jarama_b": "draw",
    "battle_of_malaga_b": "axis_victory", "battle_of_santander_b": "axis_victory",
    "battle_of_teruel_b": "axis_victory", "north_campaign_b": "axis_victory",
    # ---- 1938 中日 ----
    "battle_of_taierzhuang_b": "allied_victory", "battle_of_wanjialing_b": "allied_victory",
    "battle_of_wuhan_b": "japanese_victory", "battle_of_xuzhou_b": "japanese_victory",
    "battle_of_lake_khasan_b": "soviet_victory", "aragon_offensive_b": "axis_victory",
    "battle_of_the_ebro_b": "axis_victory", "catalonia_offensive_b": "axis_victory",
    # ---- 1939 中日 / 苏日 / 冬季战争 / 波兰 ----
    "baltic_sea_campaigns_b": "axis_victory", "battle_of_changsha_b": "allied_victory",
    "battle_of_nanchang_b": "japanese_victory", "battles_of_khalkhin_gol_b": "soviet_victory",
    "battle_of_bielsa_pocket_b": "axis_victory",
    "battle_of_kollaa_b": "axis_victory", "battle_of_petsamo_b": "soviet_victory",
    "battle_of_salla_b": "axis_victory", "battle_of_suomussalmi_b": "axis_victory",
    "battle_of_taipale_b": "axis_victory", "battle_of_tolvajarvi_b": "axis_victory",
    "1939_invasion_of_poland_b": "axis_victory", "battle_of_brzesc_litewski_b": "axis_victory",
    "battle_of_hel_b": "axis_victory", "battle_of_lwow_1939_b": "axis_victory",
    "battle_of_mawa_b": "axis_victory", "battle_of_the_atlantic_b": "allied_victory",
    "siege_of_warsaw_b": "axis_victory", "soviet_invasion_of_poland_b": "soviet_victory",
    # ---- 1940 希意 / 中日 / 挪威 / 法国 / 低地 ----
    "battle_of_elaia_kalamas_b": "allied_victory", "battle_of_himara_b": "allied_victory",
    "battle_of_korytsa_b": "allied_victory", "battle_of_morava_ivan_b": "allied_victory",
    "battle_of_pindus_b": "allied_victory",
    "1939_1940_winter_offensive_b": "draw", "battle_of_zaoyang_yichang_b": "japanese_victory",
    "hundred_regiments_offensive_b": "allied_victory",
    "japanese_invasion_of_french_indochina_b": "japanese_victory",
    "battle_of_raate_road_b": "axis_victory",
    "action_off_calabria_b": "draw", "altmark_incident_b": "allied_victory",
    "battle_for_the_hague_b": "allied_victory", "battle_of_abbeville_b": "axis_victory",
    "battle_of_arras_1940_b": "axis_victory", "battle_of_britain_b": "allied_victory",
    "battle_of_cape_spartivento_b": "draw", "battle_of_dakar_b": "axis_victory",
    "battle_of_drbak_sound_b": "allied_victory", "battle_of_dunkirk_b": "axis_victory",
    "battle_of_gembloux_b": "draw", "battle_of_hannut_b": "draw",
    "battle_of_sedan_1940_b": "axis_victory", "battle_of_stonne_b": "axis_victory",
    "battle_of_taranto_b": "allied_victory", "battle_of_the_strait_of_otranto_1940_b": "draw",
    "battle_of_the_afsluitdijk_b": "allied_victory",
    "british_occupation_of_the_faroe_islands_b": "allied_victory",
    "german_invasion_of_belgium_b": "axis_victory", "german_invasion_of_denmark_b": "axis_victory",
    "german_invasion_of_the_netherlands_b": "axis_victory", "german_occupation_of_norway_b": "axis_victory",
    "german_occupation_of_the_channel_islands_b": "axis_victory",
    "norwegian_campaign_b": "axis_victory", "norwegian_heavy_water_sabotage_b": "allied_victory",
    "siege_of_calais_b": "axis_victory", "siege_of_malta_1940_b": "allied_victory",
    "soviet_occupation_of_bessarabia_and_northern_bukovina_b": "soviet_victory",
    "world_war_ii_in_the_balkans_b": "axis_victory",
    # ---- 1941 继续战争 / 东线 / 巴尔干 / 北非 / 太平洋 ----
    "battle_of_bengtskar_b": "axis_victory", "battle_of_hanko_b": "axis_victory",
    "battle_of_porlampi_b": "axis_victory", "finnish_invasion_of_east_karelia_b": "axis_victory",
    "finnish_reconquest_of_the_karelian_isthmus_b": "axis_victory", "raid_on_kirkenes_and_petsamo_b": "draw",
    "baltic_operation_b": "axis_victory", "battle_of_bryansk_b": "axis_victory",
    "battle_of_lepel_b": "axis_victory", "battle_of_moscow_b": "soviet_victory",
    "battle_of_raseiniai_b": "axis_victory", "battle_of_the_sea_of_azov_b": "axis_victory",
    "capture_of_gorlovka_b": "axis_victory", "crimean_campaign_b": "axis_victory",
    "defense_of_borisov_b": "axis_victory", "defense_of_brest_fortress_b": "axis_victory",
    "first_battle_of_kharkov_b": "axis_victory", "frontier_battles_of_operation_barbarossa_b": "axis_victory",
    "kerch_feodosia_landing_operation_b": "draw", "operation_barbarossa_b": "axis_victory",
    "operation_munchen_b": "axis_victory", "operation_silver_fox_b": "draw",
    "siege_of_leningrad_b": "soviet_victory", "siege_of_odesa_1941_b": "axis_victory",
    "siege_of_sevastopol_1941_b": "axis_victory", "vyazemsky_operation_b": "axis_victory",
    "battle_of_ko_chang_b": "allied_victory",
    "battle_of_changsha_1941_b": "allied_victory", "battle_of_shanggao_b": "allied_victory",
    "battle_of_south_henan_b": "allied_victory",
    "allied_occupation_of_iceland_b": "allied_victory", "arctic_convoys_of_world_war_ii_b": "allied_victory",
    "axis_occupation_of_greece_b": "axis_victory", "battle_of_bardia_b": "allied_victory",
    "battle_of_biaystok_minsk_b": "axis_victory", "battle_of_brody_b": "axis_victory",
    "battle_of_greece_b": "axis_victory", "battle_of_keren_b": "allied_victory",
    "battle_of_rostov_b": "soviet_victory", "battle_of_the_caribbean_b": "allied_victory",
    "battle_of_uman_b": "axis_victory", "bombing_of_belgrade_in_1941_b": "axis_victory",
    "invasion_of_yugoslavia_b": "axis_victory",
    "operation_claymore_b": "allied_victory", "operation_archery_b": "allied_victory",
    "operation_gauntlet_b": "allied_victory", "operation_anklet_b": "allied_victory",
    "tikhvin_offensive_b": "soviet_victory",
    # ---- 1942 ----
    "battle_of_someri_b": "axis_victory", "battle_of_suursaari_b": "axis_victory",
    "barvenkovo_lozovaya_offensive_b": "draw", "battle_of_kalach_b": "axis_victory",
    "battle_of_stalingrad_b": "soviet_victory", "battle_of_the_kerch_peninsula_b": "axis_victory",
    "battles_of_rzhev_b": "draw", "defense_of_the_adzhimushkay_quarry_b": "axis_victory",
    "kholm_pocket_b": "axis_victory", "operation_edelweiss_b": "draw",
    "operation_wirbelwind_b": "draw", "second_battle_of_kharkov_b": "axis_victory",
    "battle_of_changsha_1942_b": "allied_victory", "zhejiang_jiangxi_campaign_b": "japanese_victory",
    "attack_on_sydney_harbour_b": "allied_victory", "battle_for_australia_b": "allied_victory",
    "battle_for_velikiye_luki_b": "soviet_victory", "battle_of_ambon_b": "japanese_victory",
    "battle_of_cape_esperance_b": "allied_victory", "battle_of_christmas_island_b": "japanese_victory",
    "battle_of_dutch_harbor_b": "draw", "battle_of_el_agheila_b": "axis_victory",
    "battle_of_madagascar_b": "allied_victory", "battle_of_makassar_strait_b": "japanese_victory",
    "battle_of_savo_island_b": "japanese_victory", "battle_of_singapore_b": "japanese_victory",
    "battle_of_sunda_strait_b": "japanese_victory", "battle_of_tarakan_b": "japanese_victory",
    "battle_of_the_barents_sea_b": "allied_victory", "battle_of_the_eastern_solomons_b": "draw",
    "battle_of_timor_b": "japanese_victory", "battle_of_tulagi_and_gavutu_tanambogo_b": "allied_victory",
    "battle_of_voronezh_b": "axis_victory", "operation_anthropoid_b": "allied_victory",
    "operation_biting_b": "allied_victory", "operation_postmaster_b": "allied_victory",
    "operation_torch_b": "allied_victory", "second_battle_of_the_java_sea_b": "japanese_victory",
    # ---- 1943 ----
    "battle_of_belgorod_b": "soviet_victory", "battle_of_kiev_b": "soviet_victory",
    "battle_of_kursk_b": "soviet_victory", "battle_of_lenino_b": "axis_victory",
    "battle_of_nevel_b": "soviet_victory", "battle_of_the_caucasus_b": "soviet_victory",
    "battle_of_the_dnieper_b": "soviet_victory", "dnieper_carpathian_offensive_b": "soviet_victory",
    "donbass_strategic_offensive_august_1943_b": "soviet_victory", "donbass_strategic_offensive_b": "soviet_victory",
    "kursk_arc_b": "soviet_victory", "operation_kutuzov_b": "soviet_victory",
    "operation_rail_war_b": "soviet_victory", "ostrogozhsk_rossosh_offensive_b": "soviet_victory",
    "third_battle_of_kharkov_b": "axis_victory", "voronezh_kastornoye_offensive_b": "soviet_victory",
    "zhitomir_berdichev_offensive_b": "soviet_victory",
    "battle_of_changde_b": "allied_victory", "battle_of_west_hubei_b": "allied_victory",
    "battle_of_the_sutjeska_b": "draw", "battle_of_gjorm_b": "allied_victory",
    "allied_invasion_of_italy_b": "allied_victory", "allied_invasion_of_sicily_b": "allied_victory",
    "battle_of_attu_b": "allied_victory", "battle_of_cape_gloucester_b": "allied_victory",
    "battle_of_cape_st_george_b": "allied_victory", "battle_of_empress_augusta_bay_b": "allied_victory",
    "battle_of_prokhorovka_b": "soviet_victory", "battle_of_smolensk_1943_b": "soviet_victory",
    "battle_of_tarawa_b": "allied_victory", "battle_of_the_north_cape_b": "allied_victory",
    "battle_of_vella_gulf_b": "allied_victory", "belgorod_kharkov_offensive_operation_b": "soviet_victory",
    "italian_campaign_b": "allied_victory", "kerch_eltigen_operation_b": "draw",
    "malaya_zemlya_b": "soviet_victory", "new_georgia_campaign_b": "allied_victory",
    "operation_avalanche_b": "allied_victory", "operation_chastise_b": "allied_victory",
    "operation_cottage_b": "allied_victory", "operation_cottbus_b": "axis_victory",
    "operation_source_b": "allied_victory", "operation_zitronella_b": "axis_victory",
    "schweinfurt_regensburg_mission_b": "draw",
    # ---- 1944 ----
    "battle_of_ilomantsi_b": "axis_victory", "battle_of_nietjarvi_b": "axis_victory",
    "battle_of_tali_ihantala_b": "axis_victory", "battle_of_tienhaara_b": "axis_victory",
    "vyborg_petrozavodsk_offensive_b": "soviet_victory",
    "baltic_offensive_b": "soviet_victory", "battle_of_debrecen_b": "soviet_victory",
    "battle_of_memel_b": "soviet_victory", "battle_of_romania_b": "soviet_victory",
    "battle_of_studzianki_b": "soviet_victory", "battle_of_the_dukla_pass_b": "soviet_victory",
    "belgrade_offensive_b": "soviet_victory", "budapest_offensive_b": "soviet_victory",
    "crimean_offensive_b": "soviet_victory", "first_jassy_kishinev_offensive_b": "axis_victory",
    "jassy_kishinev_offensive_b": "soviet_victory", "leningrad_novgorod_offensive_b": "soviet_victory",
    "lvov_sandomierz_offensive_b": "soviet_victory", "moonsund_landing_operation_b": "soviet_victory",
    "narva_offensive_b": "soviet_victory", "olshanskiy_amphibious_landing_b": "soviet_victory",
    "operation_bagration_b": "soviet_victory", "petsamo_kirkenes_offensive_b": "soviet_victory",
    "tartu_offensive_b": "soviet_victory",
    "battle_of_rovaniemi_b": "allied_victory", "battle_of_tornio_1944_b": "allied_victory",
    "operation_tanne_ost_b": "allied_victory", "roytta_landing_b": "allied_victory",
    "operation_ichi_go_b": "japanese_victory",
    "battle_of_aachen_b": "allied_victory", "battle_of_ancona_b": "allied_victory",
    "battle_of_eniwetok_b": "allied_victory", "battle_of_guam_b": "allied_victory",
    "battle_of_hurtgen_forest_b": "axis_victory", "battle_of_kohima_b": "allied_victory",
    "battle_of_leyte_gulf_b": "allied_victory", "battle_of_the_scheldt_b": "allied_victory",
    "battle_of_verrieres_ridge_b": "axis_victory", "battle_of_villers_bocage_b": "axis_victory",
    "courland_pocket_b": "soviet_victory", "dekemvriana_b": "allied_victory",
    "operation_cobra_b": "allied_victory", "operation_greif_b": "allied_victory",
    "operation_hailstone_b": "allied_victory", "operation_luttich_b": "allied_victory",
    "operation_paravane_b": "allied_victory", "operation_tungsten_b": "allied_victory",
    "raid_on_drvar_b": "allied_victory", "siege_of_budapest_b": "soviet_victory",
    # ---- 1945 ----
    "battle_of_bautzen_1945_b": "axis_victory", "battle_of_berlin_b": "soviet_victory",
    "battle_of_the_oder_neisse_b": "soviet_victory", "battle_of_the_seelow_heights_b": "soviet_victory",
    "bratislava_brno_offensive_b": "soviet_victory", "east_pomeranian_offensive_b": "soviet_victory",
    "heiligenbeil_pocket_b": "soviet_victory", "moravia_ostrava_offensive_b": "soviet_victory",
    "operation_solstice_b": "soviet_victory", "siege_of_breslau_b": "soviet_victory",
    "vienna_offensive_b": "soviet_victory", "vistula_oder_offensive_b": "soviet_victory",
    "battle_of_west_hunan_b": "allied_victory",
    "kuril_islands_landing_operation_b": "soviet_victory", "soviet_invasion_of_manchuria_b": "soviet_victory",
    "soviet_invasion_of_south_sakhalin_b": "soviet_victory",
    "battle_of_castle_itter_b": "allied_victory", "battle_of_corregidor_b": "allied_victory",
    "battle_of_halbe_b": "soviet_victory", "battle_of_konigsberg_b": "soviet_victory",
    "battle_of_manila_1945_b": "allied_victory", "battle_of_odzak_b": "allied_victory",
    "battle_of_okinawa_b": "allied_victory", "battle_of_sagami_bay_b": "allied_victory",
    "battle_of_slivice_b": "allied_victory", "colmar_pocket_b": "allied_victory",
    "east_prussian_offensive_b": "soviet_victory", "final_operations_in_slovenia_b": "allied_victory",
    "lower_silesian_offensive_b": "soviet_victory", "operation_bodenplatte_b": "allied_victory",
    "operation_cowboy_b": "allied_victory", "operation_spring_awakening_b": "soviet_victory",
    "operation_teardrop_b": "allied_victory", "operation_tiderace_b": "allied_victory",
    "operation_veritable_b": "allied_victory", "prague_offensive_b": "soviet_victory",
    "raid_at_cabanatuan_b": "allied_victory", "upper_silesian_offensive_b": "soviet_victory",
}

WAR_ZH = {
    "wwii": "第二次世界大战", "eastern_front": "苏德战争（东线）",
    "second_sino_japanese_war": "中国抗日战争", "continuation_war": "继续战争",
    "winter_war": "冬季战争", "greco_italian_war": "希意战争",
    "soviet_japanese_war": "苏日战争（八月风暴）", "soviet_japanese_border_conflicts": "苏日边境冲突",
    "lapland_war": "拉普兰战争", "world_war_ii_in_albania": "阿尔巴尼亚战役",
    "seven_enemy_offensives": "南斯拉夫反游击战（七次围剿）", "franco_thai_war": "法泰战争",
    "spanish_civil_war": "西班牙内战", "second_italo_ethiopian_war": "第二次意埃战争",
    "actions_in_inner_mongolia": "绥远抗战（内蒙古）",
}

# ---------------------------------------------------------------- 国家映射
def strip_accents(s):
    s = unicodedata.normalize("NFD", s)
    return "".join(c for c in s if unicodedata.category(c) != "Mn")

# 关键词按优先级（长在前避免误匹配）；已去重音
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
    """把交战方名称映射为标准国家 code，无法识别返回 None。"""
    if not side_name:
        return None
    s = strip_accents(side_name.strip().lower())
    for kw, code in COUNTRY_KEYWORDS:
        if kw in s:
            return code
    return None

def country_obj(code):
    return {"code": code, "name": NAME_OF.get(code, code), "faction": FACTION_OF.get(code, "unknown")}

# ---------------------------------------------------------------- 战区判定
def theater_for(war_slug, lat, lng, title=""):
    t = (title or "").lower()
    if war_slug in ("second_sino_japanese_war", "actions_in_inner_mongolia", "seven_enemy_offensives", "franco_thai_war"):
        return "china"
    if war_slug == "spanish_civil_war":
        return "mediterranean"
    if war_slug == "second_italo_ethiopian_war":
        return "mediterranean"
    if war_slug in ("winter_war", "continuation_war", "lapland_war", "soviet_japanese_war", "soviet_japanese_border_conflicts"):
        return "eastern_front"
    if war_slug in ("greco_italian_war", "world_war_ii_in_albania"):
        return "mediterranean"
    if war_slug == "eastern_front":
        return "eastern_front"
    if "atlantic" in t:
        return "atlantic"
    if "battle of britain" in t:
        return "europe"
    if lat is not None and lng is not None:
        if lng < -60 or lng > 100:
            return "pacific"
        if lng > 18 and lat > 42:
            return "eastern_front"
        if 3 <= lng <= 22 and 33 <= lat <= 47:
            return "mediterranean"
        return "western_front"
    return "europe"

# ---------------------------------------------------------------- 读 seed
def load_json(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)

countries = load_json(os.path.join(SEED, "countries.json"))
leaders = load_json(os.path.join(SEED, "leaders.json"))
theaters = load_json(os.path.join(SEED, "theaters.json"))
operations = load_json(os.path.join(SEED, "operations.json"))
intel_events = load_json(os.path.join(SEED, "intel_events.json"))
army_groups = load_json(os.path.join(SEED, "army_groups.json"))
weapons = load_json(os.path.join(SEED, "weapons.json"))
units = load_json(os.path.join(SEED, "units.json"))
china_battles = load_json(os.path.join(SEED, "battles_china.json"))
airsea_battles = load_json(os.path.join(SEED, "battles_airsea.json"))
frontlines = load_json(os.path.join(SEED, "frontlines_dense.json"))
battle_processes = load_json(os.path.join(SEED, "battle_processes.json"))
intel_flow = load_json(os.path.join(SEED, "intel_flow.json"))
country_by_code = {c["code"]: c for c in countries}

# people.json / sources.json 由 build_people.py / build_sources.py 生成；存在则加载并原样透传
people = None
sources = None
people_path = os.path.join(OUT, "people.json")
sources_path = os.path.join(OUT, "sources.json")
if os.path.exists(people_path):
    people = load_json(people_path)
if os.path.exists(sources_path):
    sources = load_json(sources_path)

# ---------------------------------------------------------------- War Atlas
def read_wa():
    def rows(name):
        with open(os.path.join(RAW_WA, name), encoding="utf-8", newline="") as f:
            return list(csv.DictReader(f))
    battles = rows("battles.csv")
    forces = rows("battle_forces.csv")
    casualties = rows("battle_casualties.csv")
    force_map = defaultdict(list)
    for r in forces:
        force_map[r["battle_slug"]].append(r)
    cas_map = defaultdict(list)
    for r in casualties:
        cas_map[r["battle_slug"]].append(r)
    return battles, force_map, cas_map

wa_battles, wa_forces, wa_cas = read_wa()
print(f"[WA] loaded {len(wa_battles)} battles")
# 原始 battles.json：内嵌 commanders[] / source_slugs[]
with open(os.path.join(RAW_WA, "battles.json"), encoding="utf-8") as f:
    wa_meta = {b["slug"]: b for b in json.load(f)}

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

def parse_wa_belligerents(battle_slug):
    """合并兵力/损失，按国家 code 归并，无法识别者按原始名保留。"""
    merged = {}
    def entry_for(side_name):
        code = resolve_country(side_name)
        key = code if code else ("__" + strip_accents(side_name.strip().lower()))
        if key not in merged:
            cob = country_obj(code) if code else None
            merged[key] = {
                "country": cob,
                "countries": [cob] if cob else [],
                "side": None, "rawSide": side_name.strip(),
                "strengthLow": None, "strengthHigh": None, "strengthConfidence": None,
                "casualtiesLow": None, "casualtiesHigh": None, "casualtiesConfidence": None,
                "units": None, "commanders": None, "weapons": None,
            }
        return merged[key]
    for r in wa_forces.get(battle_slug, []):
        e = entry_for(r.get("side") or "unknown")
        e["strengthLow"] = to_int(r.get("strength_low"))
        e["strengthHigh"] = to_int(r.get("strength_high"))
        e["strengthConfidence"] = r.get("confidence")
    for r in wa_cas.get(battle_slug, []):
        e = entry_for(r.get("side") or "unknown")
        e["casualtiesLow"] = to_int(r.get("casualties_low"))
        e["casualtiesHigh"] = to_int(r.get("casualties_high"))
        e["casualtiesConfidence"] = r.get("confidence")
    return list(merged.values())

def normalize_name(s):
    s = strip_accents((s or "").lower())
    s = re.sub(r"\b(battle|battles|siege|sieges|operation|campaign|of|the|at|for|on|in|first|second|third|fourth|naval|land|air)\b", " ", s)
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def map_wa_result(result_raw):
    r = (result_raw or "").strip().lower()
    if not r:
        return None
    if "japan" in r or "japanese" in r:
        return "japanese_victory"
    if "axis" in r or "german" in r:
        return "axis_victory"
    if "soviet" in r or "ussr" in r:
        return "soviet_victory"
    if "allied" in r or "allies" in r or "american" in r or "u.s." in r or "lodgment" in r:
        return "allied_victory"
    if "draw" in r or "stalemate" in r:
        return "draw"
    if "indecisive" in r:
        return "indecisive"
    return None

def build_wa_record(b, cdb_outcome_by_name):
    slug = b["slug"]
    lat = to_float(b.get("lat"))
    lng = to_float(b.get("lng"))
    war_slug = b.get("war_slug") or ""
    belligerents = parse_wa_belligerents(slug)
    factions = sorted({c["country"]["faction"] for c in belligerents if c["country"]})
    date_iso = b.get("date_iso") or None
    if not date_iso and slug in EXACT_DATES:
        date_iso = EXACT_DATES[slug]
    if not date_iso and b.get("year") not in ("", None):
        date_iso = f"{b['year']}-01-01"
    title = b.get("title") or b.get("slug")
    meta = wa_meta.get(slug, {})
    # 结果：优先原始 result，其次人工标注，再 CDB90 同名交叉引用
    outcome = map_wa_result(b.get("result"))
    result_source = "waratlas" if outcome else None
    if outcome is None and slug in WA_OUTCOME_OVERRIDES:
        outcome = WA_OUTCOME_OVERRIDES[slug]
        result_source = "curated"
    if outcome is None:
        key = normalize_name(title)
        if key and key in cdb_outcome_by_name:
            outcome = cdb_outcome_by_name[key]
            result_source = "cdb90_crossref"
    return {
        "id": f"wa-{slug}",
        "source": "waratlas",
        "title": title,
        "nameZh": None,
        "aliases": [],
        "war": {"slug": war_slug, "name": WAR_ZH.get(war_slug, war_slug)},
        "campaign": b.get("campaign_slug") or None,
        "theater": theater_for(war_slug, lat, lng, title),
        "dateStart": date_iso, "dateEnd": None, "dateDisplay": b.get("date_display"),
        "year": to_int(b.get("year")),
        "location": b.get("location"),
        "coords": {"lat": lat, "lng": lng, "precision": b.get("coord_precision")},
        "belligerents": belligerents,
        "factions": factions,
        "commanders": [
            {"slug": c.get("slug"), "name": c.get("name"), "side": c.get("side"), "rank": c.get("rank")}
            for c in meta.get("commanders", [])
        ],
        "result": {"outcome": outcome, "summary": b.get("result"), "source": result_source},
        "intensity": to_int(b.get("intensity")),
        "significance": None, "narrative": None,
        "sources": [], "sourceRefs": meta.get("source_slugs", []), "tactical": None,
        "links": {"wikidata": b.get("wikidata_qid"), "wikipedia": b.get("wikipedia_url"), "url": b.get("url")},
    }

# ---------------------------------------------------------------- CDB90
def read_cdb():
    def rows(name):
        with open(os.path.join(RAW_CDB, name), encoding="utf-8", newline="") as f:
            return list(csv.DictReader(f))
    return rows("battles.csv"), rows("sides.csv"), rows("narratives.csv")

cdb_battles, cdb_sides, cdb_narratives = read_cdb()
print(f"[CDB] loaded {len(cdb_battles)} battles")

narr_by_isq = {r["isqno"]: r for r in cdb_narratives}
CDB_THEATER = {"Italy": "mediterranean", "Western Front": "western_front",
               "Eastern Front": "eastern_front", "Pacific": "pacific", "North Africa": "mediterranean"}

def build_cdb_record(b):
    isq = b["isqno"]
    sides = [s for s in cdb_sides if s["isqno"] == isq]
    belligerents = []
    attacker_factions = set()
    for s in sides:
        is_attacker = (s.get("is_attacker") or "").strip().lower() in ("1", "true", "t", "yes")
        side = "attacker" if is_attacker else "defender"
        actors = (s.get("actors") or "").strip()
        cntry = []
        for part in re.split(r"[;,]", actors):
            part = part.strip()
            if not part:
                continue
            code = resolve_country(part)
            if code and not any(c["code"] == code for c in cntry):
                cntry.append(country_obj(code))
                if is_attacker:
                    attacker_factions.add(FACTION_OF.get(code, "unknown"))
        outcome_map = {"1": "victory", "0": "draw", "-1": "defeat"}
        belligerents.append({
            "country": cntry[0] if len(cntry) == 1 else (cntry if cntry else None),
            "countries": cntry,
            "side": side,
            "rawSide": actors,
            "strengthLow": to_int(s.get("str")), "strengthHigh": to_int(s.get("str")),
            "strengthConfidence": None,
            "casualtiesLow": to_int(s.get("cas")), "casualtiesHigh": to_int(s.get("cas")),
            "casualtiesConfidence": None,
            "units": (s.get("nam") or "").strip() or None,
            "commanders": (s.get("co") or "").strip() or None,
            "sideOutcome": outcome_map.get((s.get("outcome") or "").strip()),
            "weapons": {
                "tanks": to_int(s.get("tank")), "artillery": to_int(s.get("arty")),
                "aircraft": to_int(s.get("fly")), "tankLosses": to_int(s.get("ctank")),
                "artilleryLosses": to_int(s.get("carty")),
            },
        })
    att_str = to_int(b.get("attacker_str")); def_str = to_int(b.get("defender_str"))
    att_cas = to_int(b.get("attacker_cas")); def_cas = to_int(b.get("defender_cas"))
    narr = narr_by_isq.get(isq)
    theater = CDB_THEATER.get(b.get("war4_theater") or "", "europe")
    lat = to_float(b.get("latitude")); lng = to_float(b.get("longitude"))
    # 结果：wina 表示进攻方胜负，按进攻方阵营定 outcome
    wina = (b.get("wina") or "").strip()
    outcome = None
    if wina:
        try:
            w = int(float(wina))
            if w > 0:
                if attacker_factions & {"axis"}:
                    outcome = "axis_victory"
                elif attacker_factions & {"comintern"}:
                    outcome = "soviet_victory"
                else:
                    outcome = "allied_victory"
            elif w < 0:
                if attacker_factions & {"axis"}:
                    outcome = "allied_victory"
                elif attacker_factions & {"comintern"}:
                    outcome = "axis_victory"
                else:
                    outcome = "axis_victory"
            else:
                outcome = "draw"
        except ValueError:
            pass
    dtmin = b.get("datetime_min") or None
    dtmax = b.get("datetime_max") or None
    factions = sorted({c["faction"] for bel in belligerents for c in bel.get("countries", [])})
    title = b.get("name") or b.get("locn") or isq
    return {
        "id": f"cdb-{isq}",
        "source": "cdb90",
        "title": title,
        "nameZh": None,
        "aliases": [],
        "war": {"slug": "wwii", "name": "第二次世界大战"},
        "campaign": b.get("campgn") or None,
        "theater": theater,
        "dateStart": dtmin, "dateEnd": dtmax, "dateDisplay": None,
        "year": to_int((dtmin or "")[:4]) if dtmin else None,
        "location": b.get("locn"),
        "coords": {"lat": lat, "lng": lng, "precision": b.get("coordinate_precision")},
        "belligerents": belligerents,
        "factions": factions,
        "attackerStr": att_str, "defenderStr": def_str,
        "attackerCas": att_cas, "defenderCas": def_cas,
        "result": {"outcome": outcome, "summary": b.get("wina")},
        "intensity": None,
        "significance": (narr.get("significance") or "").strip() or None if narr else None,
        "narrative": (narr.get("narrative") or "").strip() or None if narr else None,
        "sources": [s.strip() for s in (narr.get("sources") or "").split(";") if s.strip()] if narr else [],
        "tactical": {
            "surprise": b.get("surpa"), "air": b.get("aeroa"), "advantage": b.get("cea"),
            "initiative": b.get("intela"), "duration_days": to_int(b.get("duration_days")),
            "front_width_attacker": b.get("front_width_attacker"),
            "front_width_defender": b.get("front_width_defender"),
        },
        "links": {"wikidata": b.get("wikidata_id"), "wikipedia": b.get("wikipedia_title")},
    }

# ---------------------------------------------------------------- 汇总
cdb_records = [build_cdb_record(b) for b in cdb_battles
               if (b.get("war4") or "") == "World War II of 1939-1945"]
cdb_outcome_by_name = {}
for r in cdb_records:
    if r["result"]["outcome"]:
        key = normalize_name(r["title"])
        if key:
            cdb_outcome_by_name[key] = r["result"]["outcome"]

battles_out = []
for b in wa_battles:
    if b.get("war_slug") in WA_ALL:
        battles_out.append(build_wa_record(b, cdb_outcome_by_name))
battles_out.extend(cdb_records)
battles_out.extend(china_battles)
battles_out.extend(airsea_battles)

print(f"[OUT] total battles: {len(battles_out)}  (WA: {sum(1 for x in battles_out if x['source']=='waratlas')}, CDB90: {sum(1 for x in battles_out if x['source']=='cdb90')}, curated: {sum(1 for x in battles_out if x['source']=='curated')})")

# ---------------------------------------------------------------- 时间轴
timeline = []
def add_tl(typ, id_, title, name_zh, date, theater, coords, country_codes, factions, outcome, desc):
    if not date:
        return
    timeline.append({
        "type": typ, "id": id_, "title": title, "nameZh": name_zh, "date": date,
        "theater": theater, "coords": coords, "countries": country_codes,
        "factions": factions, "outcome": outcome, "description": (desc or "")[:500],
    })

for b in battles_out:
    b_countries = sorted({bel["country"]["code"] for bel in b["belligerents"] if bel.get("country")})
    add_tl("battle", b["id"], b["title"], b.get("nameZh"), b["dateStart"], b["theater"], b["coords"],
           b_countries, b["factions"], b["result"]["outcome"], b["result"]["summary"])

for op in operations:
    factions = sorted({country_by_code[c]["faction"] for c in op["countries"] if c in country_by_code})
    add_tl("operation", op["slug"], op["name"], op["nameZh"], op["dateStart"], op["theater"],
           None, op["countries"], factions, op["outcome"], op["description"])

for ie in intel_events:
    factions = sorted({FACTION_OF[c] for c in ie["countries"] if c in FACTION_OF})
    add_tl("intel", ie["slug"], ie["name"], ie["nameZh"], ie["date"], None, None,
           ie["countries"], factions, None, ie["description"])

for ag in army_groups:
    factions = [FACTION_OF.get(ag["country"], "unknown")]
    first = ag["path"][0] if ag["path"] else {}
    coords = {"lat": first.get("lat"), "lng": first.get("lng")}
    add_tl("army_group", ag["slug"], ag["name"], ag["nameZh"], ag["period"]["start"], None,
           coords, [ag["country"]], factions, None, ag["description"])

for un in units:
    factions = [FACTION_OF.get(un["country"], "unknown")]
    first = un["path"][0] if un["path"] else {}
    coords = {"lat": first.get("lat"), "lng": first.get("lng")}
    add_tl("unit", un["slug"], un["name"], un["nameZh"], un["period"]["start"], None,
           coords, [un["country"]], factions, None, un["description"])

timeline.sort(key=lambda x: x["date"] or "")
print(f"[OUT] timeline events: {len(timeline)}")

# ---------------------------------------------------------------- 写出
def dump(name, obj):
    p = os.path.join(OUT, name)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
    print(f"  wrote {name} ({len(obj)} items)")

dump("countries.json", countries)
dump("leaders.json", leaders)
dump("theaters.json", theaters)
dump("operations.json", operations)
dump("intel_events.json", intel_events)
dump("army_groups.json", army_groups)
dump("units.json", units)
dump("weapons.json", weapons)
dump("frontlines.json", frontlines)
dump("battle_processes.json", battle_processes)
dump("intel_flow.json", intel_flow)
dump("battles.json", battles_out)
dump("timeline.json", timeline)
if people is not None:
    dump("people.json", people)
if sources is not None:
    dump("sources.json", sources)

theater_count = defaultdict(int)
source_count = defaultdict(int)
outcome_count = defaultdict(int)
for b in battles_out:
    theater_count[b["theater"]] += 1
    source_count[b["source"]] += 1
    outcome_count[b["result"]["outcome"]] += 1

manifest = {
    "version": "1.0",
    "generated_by": "scripts/build_dataset.py",
    "sources": {
        "waratlas": {"url": "https://thewaratlas.co/data", "license": "CC BY 4.0"},
        "cdb90": {"url": "https://doi.org/10.5281/zenodo.23928303", "license": "CC0 / Public Domain"},
        "curated": {"note": "手工整理中日战场战役 + 军/师级单位轨迹"},
        "seed": {"note": "手工整理 + web_search 校验"},
    },
    "counts": {
        "battles": len(battles_out),
        "battles_by_source": dict(source_count),
        "battles_by_theater": dict(theater_count),
        "battles_by_outcome": dict(outcome_count),
        "countries": len(countries), "leaders": len(leaders), "theaters": len(theaters),
        "operations": len(operations), "intel_events": len(intel_events),
        "army_groups": len(army_groups), "units": len(units), "weapons": len(weapons),
        "frontlines": len(frontlines), "battle_processes": len(battle_processes),
        "intel_flow": len(intel_flow), "timeline": len(timeline),
        "people": len(people) if people else 0, "sources": len(sources) if sources else 0,
    },
}
dump("manifest.json", manifest)
print("DONE")

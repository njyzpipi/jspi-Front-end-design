import { readFileSync } from 'node:fs';
import { reports } from '../src/data/reports.js';
import { eventTitlesEn, eventTitlesZh } from '../src/data/eventTitlesZh.js';

const read = name => JSON.parse(readFileSync(new URL('../data/dataset/' + name + '.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''));
const readStrategic = () => JSON.parse(readFileSync(new URL('../assets/world/historical/strategic-sites.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''));
const by = (rows, key) => new Map(rows.map(row => [row[key], row]));
const unique = values => [...new Set(values.filter(Boolean))];
const day = value => /^\d{4}-\d{2}-\d{2}(?:$|T)/.test(value ?? '') && Number.isFinite(Date.parse(value)) ? value.slice(0, 10) : null;
// Curated links join explicitly matched historical records by stable ID.
const aliases = new Map(Object.entries({
  'china-012': 'wa-battle_of_wuhan_b',
  'china-001': 'wa-marco_polo_bridge_incident_b',
  'WWII-1937-01': 'wa-marco_polo_bridge_incident_b',
  'WWII-1939-03': 'wa-1939_invasion_of_poland_b',
  'WWII-1939-05': 'wa-soviet_invasion_of_poland_b',
  'WWII-1940-03': 'wa-battle_of_dunkirk_b',
  'WWII-1940-05': 'wa-battle_of_britain_b',
  'WWII-1941-01': 'wa-battle_of_singapore_b',
  'WWII-1941-03': 'wa-siege_of_leningrad_b',
  'WWII-1941-04': 'wa-pearl_b',
  'WWII-1942-02': 'wa-midway_b',
  'WWII-1942-03': 'wa-guadalcanal_b',
  'WWII-1942-04': 'wa-battle_of_stalingrad_b',
  'WWII-1942-05': 'cdb-387',
  'WWII-1943-03': 'wa-battle_of_kursk_b',
  'WWII-1943-04': 'wa-allied_invasion_of_sicily_b',
  'WWII-1944-01': 'wa-normandy_b',
  'WWII-1944-02': 'wa-operation_bagration_b',
  'WWII-1944-05': 'wa-bulge_b',
  'WWII-1945-03': 'wa-battle_of_berlin_b'
}));
const canonical = id => aliases.get(id) ?? id;
// 精选事件与战役条目并非一一对应：有的精选条目只有行动层记录，
// 有的需要挂到同名战役上才能显示兵力与伤亡。这里显式建立事件 → 档案的关联。
const featuredBattleLinks = {
  'WWII-1940-01': 'wa-norwegian_campaign_b',
  'WWII-1940-02': 'fall_gelb',
  'WWII-1940-04': 'fall_gelb',
  'WWII-1941-02': 'wa-operation_barbarossa_b',
  'WWII-1941-05': 'malaya_philippines_1941',
  'WWII-1943-01': 'wa-battle_of_stalingrad_b'
};
// 原始战役库没有单列的法国战役条目；行动表里有“黄色方案”，
// 这里补一份与行动同 ID 的战役档案，供精选事件和行动页共用。
const curatedBattles = {
  fall_gelb: {
    id: 'fall_gelb',
    source: 'curated',
    title: 'Battle of France (Fall Gelb)',
    nameZh: '法国战役（黄色方案）',
    dateStart: '1940-05-10',
    dateEnd: '1940-06-25',
    location: '法国北部与低地国家',
    belligerents: [
      {
        country: { code: 'DEU', name: 'Germany', faction: 'axis' },
        rawSide: 'Germany',
        strengthLow: 3350000, strengthHigh: 3650000, strengthConfidence: 'estimate',
        casualtiesLow: 156547, casualtiesHigh: 162587, casualtiesConfidence: 'estimate'
      },
      {
        country: { code: 'FRA', name: 'France', faction: 'allies' },
        rawSide: 'Allies',
        strengthLow: 3300000, strengthHigh: 3450000, strengthConfidence: 'estimate',
        casualtiesLow: 2084000, casualtiesHigh: 2084000, casualtiesConfidence: 'estimate'
      }
    ],
    result: {
      outcome: 'axis_victory',
      summary: '德军经阿登森林突破默兹河，切断北部盟军退路，六周内迫使法国停战。',
      source: 'curated'
    },
    narrative: '1940 年 5 月 10 日，德军同时进攻荷兰、比利时与卢森堡，主力从阿登方向突破，随后沿索姆河向海峡推进。敦刻尔克撤退后，德军于 6 月发动“红色方案”，法国于 6 月 22 日签署停战协定。',
    sources: ['Battle of France · Wikipedia'],
    links: { wikipedia: 'https://en.m.wikipedia.org/wiki/Battle_of_France' }
  },
  malaya_philippines_1941: {
    id: 'malaya_philippines_1941',
    source: 'curated',
    title: 'Malaya and Philippines campaign',
    nameZh: '马来亚与菲律宾战役',
    dateStart: '1941-12-08',
    dateEnd: '1942-05-08',
    location: '马来亚、新加坡与菲律宾群岛',
    belligerents: [
      {
        country: { code: 'JPN', name: 'Japan', faction: 'axis' },
        rawSide: 'Japan',
        strengthLow: 190000, strengthHigh: 200000, strengthConfidence: 'estimate',
        casualtiesLow: 16000, casualtiesHigh: 37000, casualtiesConfidence: 'estimate'
      },
      {
        country: { code: 'USA', name: 'United States', faction: 'allies' },
        rawSide: 'Allies',
        strengthLow: 281000, strengthHigh: 296000, strengthConfidence: 'estimate',
        casualtiesLow: 276000, casualtiesHigh: 286000, casualtiesConfidence: 'estimate'
      }
    ],
    result: {
      outcome: 'japanese_victory',
      summary: '日军以优势海空力量同步进攻马来亚与菲律宾，盟军节节败退，新加坡与巴丹半岛相继投降。',
      source: 'curated'
    },
    narrative: '1941 年 12 月 8 日，日军第 25 军在第 14 军配合下进攻马来亚，并对菲律宾发动空袭与登陆。马来亚战役于 1942 年 2 月以新加坡投降告终；菲律宾的美菲联军退守巴丹与科雷希多，至 5 月投降。',
    sources: ['Malayan campaign · Wikipedia', 'Philippines campaign (1941–1942) · Wikipedia'],
    links: {
      wikipedia: 'https://hugo.lv/lv/TranslateProxy/https/en.m.wikipedia.org/w/index.php?title=Malayan_campaign&oldid=1280571181'
    }
  }
};
// 部分整理条目使用中文战役名，先按稳定 ID 对齐，无法确定归属的保持未关联。
const battleNameAliases = new Map(Object.entries({
  '布列斯特要塞': 'wa-defense_of_brest_fortress_b',
  '比亚韦斯托克-明斯克会战': 'wa-battle_of_biaystok_minsk_b',
  '维斯瓦河-奥得河攻势': 'wa-vistula_oder_offensive_b',
  '东普鲁士战役': 'wa-east_prussian_offensive_b',
  '巴迪亚战役': 'wa-battle_of_bardia_b',
  '萨勒诺登陆': 'wa-operation_avalanche_b',
  '雪崩行动': 'wa-operation_avalanche_b',
  '安齐奥登陆': 'cdb-444',
  '鹅卵石行动': 'cdb-444'
}));
// 原始数据里有少量条目把年份写进了兵力字段（如 1941），或缺少伤亡区间。
// 这里只覆盖能由公开战史相互印证的规模估计，并统一标记为 estimate。
const battleStatOverrides = {
  'wa-battle_of_moscow_b': {
    axis: { strength: [1900000, 1900000], casualties: [250000, 400000] },
    comintern: { strength: [1250000, 1250000], casualties: [650000, 1280000] }
  },
  'wa-operation_barbarossa_b': {
    axis: { strength: [3800000, 3800000], casualties: [800000, 1000000] },
    comintern: { strength: [2900000, 2900000], casualties: [4000000, 4500000] }
  },
  'wa-pearl_b': {
    axis: { casualties: [64, 64] }
  },
  'wa-marco_polo_bridge_incident_b': {
    cite: { title: 'Marco Polo Bridge incident · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Marco_Polo_Bridge_incident' },
    axis: { strength: [5600, 5600], casualties: [10, 660] },
    addSides: [{
      country: { code: 'CHN', name: 'China', faction: 'allies' }, rawSide: 'Republic of China',
      strengthLow: 1000, strengthHigh: 1000, strengthConfidence: 'estimate',
      casualtiesLow: 96, casualtiesHigh: 180, casualtiesConfidence: 'estimate'
    }]
  },
  'wa-battle_of_south_henan_b': {
    cite: { title: 'Battle of South Henan · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Battle_of_South_Henan&oldid=1366281852' },
    axis: { strength: [50000, 60000], casualties: [102, 9000] },
    allies: { strength: [95000, 144000], casualties: [17546, 17546] }
  },
  'china-022': {
    cite: { title: 'Battle of South Henan · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Battle_of_South_Henan&oldid=1366281852' },
    axis: { strength: [50000, 60000], casualties: [102, 9000] },
    allies: { strength: [95000, 144000], casualties: [17546, 17546] }
  },
  'china-037': {
    cite: { title: 'Battle of West Henan–North Hubei · Wikipedia', url: 'https://en.wikipedia.org/wiki/Battle_of_West_Henan-North_Hubei' },
    axis: { strength: [70000, 72000], casualties: [13000, 16000] },
    allies: { strength: [140000, 150000], casualties: [41981, 41981] }
  },
  'china-039': {
    cite: { title: 'Battle of West Hunan · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Battle_of_West_Hunan&oldid=968476530' },
    axis: { strength: [80000, 80000], casualties: [11000, 36358] },
    allies: { strength: [110000, 110000], casualties: [20660, 21040] }
  },
  'wa-battle_of_west_hunan_b': {
    cite: { title: 'Battle of West Hunan · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Battle_of_West_Hunan&oldid=968476530' },
    axis: { casualties: [11000, 36358] }
  },
  'wa-battle_of_taranto_b': {
    cite: { title: 'Battle of Taranto · Wikipedia', url: 'https://en.m.wikipedia.org/w/index.php?title=Battle_of_Taranto&oldformat=true' },
    addSides: [
      {
        country: { code: 'GBR', name: 'United Kingdom', faction: 'allies' }, rawSide: 'United Kingdom',
        casualtiesLow: 2, casualtiesHigh: 4, casualtiesConfidence: 'estimate'
      },
      {
        country: { code: 'ITA', name: 'Italy', faction: 'axis' }, rawSide: 'Italy',
        casualtiesLow: 59, casualtiesHigh: 659, casualtiesConfidence: 'estimate'
      }
    ]
  },
  'wa-courland_pocket_b': {
    cite: { title: 'Courland Pocket · Wikipedia', url: 'https://en.m.wikipedia.org/w/index.php?title=Courland_Pocket&oldid=956998965' },
    axis: { strength: [250000, 400000], casualties: [117871, 306983] },
    comintern: { strength: [500000, 500000], casualties: [160948, 160948] }
  },
  'wa-crimean_campaign_b': {
    cite: { title: 'Siege of Sevastopol (1941–42) · Wikipedia', url: 'https://eresources.nlb.gov.sg/webarchives/wayback/20130921205312/http://en.wikipedia.org/wiki/Siege_of_Sevastopol_(1941%E2%80%9342)' },
    axis: { strength: [203800, 350000] },
    comintern: { strength: [250000, 300000] }
  },
  'wa-battle_of_belgorod_b': {
    cite: { title: 'Belgorod–Kharkov offensive operation · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?diff=1248146233&title=Belgorod%e2%80%93Kharkov_offensive_operation' },
    addSides: [
      {
        country: { code: 'SUN', name: 'Soviet Union', faction: 'comintern' }, rawSide: 'Soviet Union',
        strengthLow: 500000, strengthHigh: 500000, strengthConfidence: 'estimate',
        casualtiesLow: 50000, casualtiesHigh: 80000, casualtiesConfidence: 'estimate'
      },
      {
        country: { code: 'DEU', name: 'Germany', faction: 'axis' }, rawSide: 'Germany',
        strengthLow: 60000, strengthHigh: 60000, strengthConfidence: 'estimate',
        casualtiesLow: 20000, casualtiesHigh: 25000, casualtiesConfidence: 'estimate'
      }
    ]
  },
  // 海战按舰艇数计兵力，strengthUnit 让档案页显示“艘”，不再把舰艇数当成人。
  'pac-002': {
    cite: { title: 'Battle of the Java Sea · Wikipedia', url: 'https://en.m.wikipedia.org/w/index.php?title=Battle_of_the_Java_Sea&oldid=1011198565' },
    strengthUnit: '艘',
    allies: { strength: [14, 14], casualties: [2300, 2300] },
    axis: { strength: [18, 18], casualties: [36, 36] }
  },
  'pac-004': {
    cite: { title: 'Battle of the Coral Sea · Wikipedia', url: 'https://en.m.wikipedia.org/w/index.php?title=Battle_of_the_Coral_Sea&oldformat=true' },
    strengthUnit: '艘',
    allies: { strength: [24, 24], casualties: [543, 715] },
    axis: { strength: [27, 27], casualties: [966, 1074] }
  },
  'pac-005': {
    cite: { title: 'Battle of Savo Island · NHHC', url: 'https://www.history.navy.mil/content/dam/nhhc/about-us/leadership/hgram_pdfs/H-Gram_073.pdf' },
    strengthUnit: '艘',
    allies: { strength: [16, 16], casualties: [1077, 1277] },
    axis: { strength: [8, 8], casualties: [58, 129] }
  },
  'pac-006': {
    cite: { title: 'Battle of the Santa Cruz Islands · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Battle_of_the_Santa_Cruz_Islands' },
    strengthUnit: '艘',
    allies: { strength: [23, 23], casualties: [266, 266] },
    axis: { strength: [42, 42], casualties: [400, 500] }
  },
  'pac-007': {
    cite: { title: 'Battle of Tassafaronga · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Battle_of_Tassafaronga&oldid=1380914317' },
    strengthUnit: '艘',
    allies: { strength: [11, 11], casualties: [395, 417] },
    axis: { strength: [8, 8], casualties: [197, 349] }
  },
  'pac-010': {
    cite: { title: 'Battle of the Komandorski Islands · Wikipedia', url: 'https://en.wikipedia.org/wiki/Battle_of_the_Komandorski_Islands' },
    strengthUnit: '艘',
    allies: { strength: [6, 6], casualties: [7, 7] },
    axis: { strength: [8, 8], casualties: [14, 14] }
  },
  'pac-011': {
    cite: { title: 'Battle of Kula Gulf · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Battle_of_Kula_Gulf&oldid=1370446397' },
    strengthUnit: '艘',
    allies: { strength: [7, 7], casualties: [168, 168] },
    axis: { strength: [10, 10], casualties: [324, 324] }
  },
  'pac-012': {
    cite: { title: 'Battle of Kolombangara · Wikipedia', url: 'https://en.wikipedia.org/wiki/Battle_of_Kolombangara' },
    strengthUnit: '艘',
    allies: { strength: [13, 13], casualties: [89, 89] },
    axis: { strength: [9, 10], casualties: [482, 482] }
  },
  'pac-013': {
    cite: { title: 'Battle of Vella Lavella (naval) · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Battle_of_Vella_Lavella_(naval)' },
    strengthUnit: '艘',
    allies: { strength: [6, 6], casualties: [67, 67] },
    axis: { strength: [9, 9], casualties: [138, 138] }
  },
  'pac-014': {
    cite: { title: 'Battle of the Philippine Sea · Wikipedia', url: 'https://en.m.wikipedia.org/w/index.php?title=Battle_of_the_Philippine_Sea&oldformat=true' },
    strengthUnit: '艘',
    allies: { strength: [101, 101], casualties: [109, 109] },
    axis: { strength: [54, 54], casualties: [2987, 2987] }
  },
  'pac-015': {
    cite: { title: 'Batalla del mar de Sibuyan · Wikipedia', url: 'https://es.wikipedia.org/wiki/Batalla_del_mar_de_Sibuyan?oldformat=true' },
    strengthUnit: '艘',
    allies: { strength: [69, 69], casualties: [767, 767] },
    axis: { strength: [27, 27], casualties: [1023, 1023] }
  },
  'pac-016': {
    cite: { title: 'Battle of Leyte Gulf · NHHC', url: 'https://www.history.navy.mil/content/dam/nhhc/research/publications/publication-508-pdf/battle_leyte_gulf_508.pdf' },
    strengthUnit: '艘',
    allies: { strength: [40, 40], casualties: [39, 50] },
    axis: { strength: [14, 14], casualties: [4000, 5000] }
  },
  'pac-017': {
    cite: { title: 'Battle off Samar · Wikipedia', url: 'https://en.m.wikipedia.org/w/index.php?dir=prev&title=Battle_off_Samar' },
    strengthUnit: '艘',
    allies: { strength: [13, 13], casualties: [1161, 1583] },
    axis: { strength: [21, 21], casualties: [2700, 2700] }
  },
  'pac-018': {
    cite: { title: '恩加尼奥角海战 · 维基百科', url: 'https://zh.wikipedia.org/wiki?curid=3376742' },
    strengthUnit: '艘',
    allies: { strength: [56, 64] },
    axis: { strength: [18, 18] }
  },
  'pac-019': {
    cite: { title: 'Operation Hailstone · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Operation_Hailstone&oldid=1237098297' },
    allies: { casualties: [35, 40] },
    axis: { casualties: [4500, 4500] }
  },
  'pac-020': {
    cite: { title: 'Operation Ten-Go · TheFreeDictionary', url: 'https://wwwencyclopedia.thefreedictionary.com/Operation+Ten-Go' },
    strengthUnit: '艘',
    allies: { strength: [55, 55], casualties: [97, 122] },
    axis: { strength: [10, 10], casualties: [3700, 4250] }
  },
  // 大西洋护航战按“商船与护航舰艇总数”计，潜艇方按参战 U 艇数计。
  'atl-006': {
    cite: { title: 'Convoy HX 84 · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Convoy_HX_84&diff=1008111733&oldid=991420153' },
    strengthUnit: '艘',
    allies: { strength: [39, 39], casualties: [440, 440] },
    axis: { strength: [1, 1] }
  },
  'atl-007': {
    cite: { title: 'Convoy SC 7 · Wikipedia', url: 'https://EN.m.wikipedia.org/wiki/Convoy_SC_7' },
    strengthUnit: '艘',
    allies: { strength: [41, 41], casualties: [141, 142] },
    axis: { strength: [7, 7], casualties: [0, 0] }
  },
  'atl-008': {
    cite: { title: 'The Drumbeat Mystery · USNI', url: 'https://www.usni.org/magazines/naval-history-magazine/2022/february/drumbeat-mystery' },
    allies: { casualties: [5000, 6815] },
    axis: { casualties: [302, 302] }
  },
  'atl-009': {
    cite: { title: 'Convoy PQ 17 · Wikipedia (archived)', url: 'https://eresources.nlb.gov.sg/webarchives/wayback/20110401141417/http://en.wikipedia.org/wiki/Convoy_PQ-17' },
    strengthUnit: '艘',
    allies: { strength: [36, 36], casualties: [153, 153] }
  },
  'atl-010': {
    cite: { title: 'Operation Fuller (Channel Dash) · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Operation_Fuller' },
    strengthUnit: '艘',
    allies: { strength: [41, 41], casualties: [230, 250] },
    axis: { strength: [49, 49], casualties: [36, 36] }
  },
  'atl-011': {
    cite: { title: 'Battle of the Saint Lawrence · Wikipedia', url: 'https://EN.m.wikipedia.org/wiki/Battle_of_the_Saint_Lawrence' },
    strengthUnit: '艘',
    allies: { strength: [27, 27], casualties: [340, 340] }
  },
  // 1940 年西线与东线的几个主要交战：兵力数字来自公开战史，口径仍按区间处理。
  'wa-battle_of_gembloux_b': {
    cite: { title: 'Battle of Gembloux (1940) · Wikipedia', url: 'https://en.m.wikipedia.org/w/index.php?title=Battle_of_Gembloux_(1940)' },
    strengthUnit: '辆',
    allies: { strength: [400, 400] },
    axis: { strength: [600, 750] }
  },
  'wa-battle_of_mawa_b': {
    cite: { title: 'Battle of Mława · Wikipedia', url: 'https://EN.m.wikipedia.org/wiki/Battle_of_Mlawa' },
    axis: { strength: [44000, 44000] },
    allies: { strength: [16100, 21000] }
  },
  'wa-battle_of_stonne_b': {
    cite: { title: 'Bataille de Stonne · Wikipédia', url: 'https://fr.m.wikipedia.org/wiki/STONNE_1940' },
    allies: { strength: [42500, 42500] },
    'Reich allemand': { strength: [90000, 90000] }
  },
  'wa-battle_of_prokhorovka_b': {
    cite: { title: 'Сражение под Прохоровкой · Российское историческое общество', url: 'https://www.historyrussia.org/sobytiya/12-iyulya-1943-goda-sostoyalos-srazhenie-pod-prokhorovkoy.html' },
    strengthUnit: '辆',
    comintern: { strength: [672, 792], casualties: [5500, 5500] },
    addSides: [{
      country: { code: 'DEU', name: 'Germany', faction: 'axis' }, rawSide: 'Germany',
      strengthLow: 186, strengthHigh: 400, strengthConfidence: 'estimate',
      casualtiesLow: 850, casualtiesHigh: 10000, casualtiesConfidence: 'estimate'
    }]
  },
  'wa-battle_of_bryansk_b': {
    cite: { title: 'Вяземско-Брянская операция', url: 'https://history.ru/encyclopedia/vyazemsko-bryanskaya-operaciya' },
    axis: { strength: [100000, 120000] },
    comintern: { strength: [244000, 244000] }
  },
  'wa-kerch_feodosia_landing_operation_b': {
    cite: { title: 'Керченско-Феодосийская операция · Большая российская энциклопедия', url: 'https://old.bigenc.ru/military_science/text/2061885' },
    'СССР': { strength: [62000, 62000] },
    addSides: [{
      country: { code: 'DEU', name: 'Germany', faction: 'axis' }, rawSide: 'Germany',
      strengthLow: 25000, strengthHigh: 25000, strengthConfidence: 'estimate'
    }]
  },
  // 中国战场：多数条目已有兵力，缺的是双方伤亡；数字并列中日双方口径。
  'china-003': {
    cite: { title: '南口战役 · CGTN', url: 'https://news.cgtn.com/news/3155444e7a597a6333566d54/index.html' },
    allies: { casualties: [33000, 33000] },
    axis: { casualties: [15000, 15000] }
  },
  'china-008': {
    cite: { title: 'Battle of Nanking · Wikipedia (archived)', url: 'https://eresources.nlb.gov.sg/webarchives/wayback/20130921064229/https:/en.wikipedia.org/wiki/Battle_of_Nanjing' },
    allies: { casualties: [30000, 50000] },
    axis: { casualties: [6000, 6000] }
  },
  'china-011': {
    cite: { title: 'Battle of Lanfeng · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Battle_of_Lanfeng&oldid=1271088670&useparsoid=0' },
    allies: { casualties: [30000, 40000] },
    axis: { casualties: [1995, 5000] }
  },
  'china-013': {
    cite: { title: 'Battle of Wanjialing · Wikipedia', url: 'https://en.m.wikipedia.org/w/index.php?title=Battle_of_Wanjialing&oldformat=true' },
    allies: { casualties: [15000, 15000] },
    axis: { casualties: [10000, 30000] }
  },
  'china-014': {
    cite: { title: 'Canton Operation · Wikipedia', url: 'https://en.wikipedia.org/?curid=6695529' },
    allies: { strength: [80000, 80000], casualties: [11242, 11242] },
    axis: { casualties: [1930, 1930] }
  },
  'china-015': {
    cite: { title: 'Battle of Nanchang · Wikipedia', url: 'https://en.wikipedia.org/wiki/Battle_of_Nanchang' },
    allies: { casualties: [51328, 51328] },
    axis: { casualties: [2200, 24000] }
  },
  'china-018': {
    cite: { title: 'Battle of South Guangxi · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Battle_of_South_Guangxi&printable=yes' },
    allies: { casualties: [23816, 24158] },
    axis: { casualties: [8100, 23349] }
  },
  'china-020': {
    cite: { title: 'Battle of Zaoyang–Yichang · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Battle_of_Zaoyang%E2%80%93Yichang' },
    allies: { casualties: [63127, 100000] },
    axis: { casualties: [1403, 11000] }
  },
  'china-028': {
    cite: { title: 'Battle of West Hubei · Wikipedia', url: 'https://EN.m.wikipedia.org/wiki/Battle_of_Western_Hupeh' },
    allies: { casualties: [14723, 49115] },
    axis: { casualties: [771, 25000] }
  },
  'china-033': {
    cite: { title: 'Battle of Guilin–Liuzhou · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Battle_of_Guilin%E2%80%93Liuzhou&oldid=1268931195' },
    allies: { casualties: [25000, 38324] },
    axis: { casualties: [5665, 13900] }
  },
  'china-040': {
    cite: { title: '悲壮的长城抗战 · 人民网', url: 'https://dangshi.people.com.cn/BIG5/n/2015/0525/c85037-27052591.html' },
    allies: { casualties: [40744, 40744] },
    axis: { casualties: [2400, 5000] }
  },
  'china-002': {
    cite: { title: 'Battle of Beiping–Tianjin · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Battle_of_Tianjin' },
    allies: { casualties: [5000, 15000] },
    axis: { strength: [75000, 75000], casualties: [400, 1241] }
  },
  // 同一场战斗的重复条目：原始行把兵力与伤亡写反或写成了军官数，这里统一回正。
  'wa-battle_of_beiping_tianjin_b': {
    cite: { title: 'Battle of Beiping–Tianjin · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Battle_of_Tianjin' },
    allies: { strength: [180000, 180000], casualties: [5000, 15000] },
    axis: { strength: [75000, 75000], casualties: [400, 1241] }
  },
  'wa-battle_of_zaoyang_yichang_b': {
    cite: { title: 'Battle of Zaoyang–Yichang · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Battle_of_Zaoyang%E2%80%93Yichang' },
    allies: { strength: [380000, 400000], casualties: [63127, 100000] },
    axis: { strength: [80000, 200000], casualties: [1403, 11000] }
  },
  'wa-battle_of_arras_1940_b': {
    cite: { title: 'Battle of Arras (1940) · Wikipedia', url: 'https://en.m.wikipedia.org/w/index.php?title=Battle_of_Arras_(1940)&oldformat=true' },
    allies: { strength: [2000, 15000], casualties: [500, 500] },
    axis: { strength: [5000, 10000], casualties: [350, 750] },
    'Reich allemand': { strength: [5000, 10000], casualties: [350, 750] }
  },
  'wa-battle_of_brody_b': {
    cite: { title: 'Battle of Brody (1941) · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Battle_of_Brody_(1941)&oldid=1142496958' },
    strengthUnit: '辆',
    comintern: { strength: [3500, 3500], casualties: [35000, 35000] },
    'Reich allemand': { strength: [750, 1000], casualties: [3817, 10000] }
  },
  'wa-first_battle_of_kharkov_b': {
    cite: { title: 'First Battle of Kharkov · Wikipedia', url: 'https://en.m.wikipedia.org/api/rest_v1/page/mobile-html/Battle_of_Kharkov_(1941)' },
    comintern: { strength: [147100, 147100], casualties: [96509, 96509] },
    axis: { casualties: [1000, 1000] }
  },
  'wa-operation_cobra_b': {
    cite: { title: 'Operation Cobra · Wikipedia', url: 'https://en.wikipedia.org/w/index.php?title=Operation_Cobra&oldid=1374280235' },
    strengthUnit: '辆',
    allies: { strength: [2451, 2451], casualties: [18450, 18450] },
    axis: { strength: [190, 190], casualties: [2500, 12000] }
  },
  'wa-operation_torch_b': {
    cite: { title: 'Operation Torch · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Operation_TORCH' },
    allies: { strength: [107000, 107000], casualties: [526, 1150] },
    axis: { strength: [125000, 125000], casualties: [1346, 2000] }
  },
  'atl-004': {
    cite: { title: 'Battle of the Denmark Strait · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Battle_of_the_Denmark_Strait' },
    strengthUnit: '艘',
    allies: { strength: [2, 2], casualties: [1415, 1415] },
    axis: { strength: [2, 2] }
  },
  'atl-005': {
    cite: { title: 'Last battle of Bismarck · Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Last_battle_of_Bismarck' },
    strengthUnit: '艘',
    allies: { strength: [13, 13], casualties: [49, 49] },
    axis: { strength: [1, 1], casualties: [2200, 2200] }
  },
  'wa-battle_of_leyte_gulf_b': {
    cite: { title: 'Battle of Leyte Gulf · Wikipedia (archived)', url: 'https://web.archive.org.au/awa/20150201003739mp_/http://en.wikipedia.org/wiki/Battle_of_Leyte_Gulf' },
    strengthUnit: '艘',
    allies: { strength: [211, 211], casualties: [3000, 3000] },
    axis: { strength: [68, 68], casualties: [12000, 12000] }
  },
  'wa-siege_of_malta_1940_b': {
    cite: { title: 'Siege of Malta (World War II) · Wikipedia', url: 'https://en.m.wikipedia.org/w/index.php?title=Siege_of_Malta_(World_War_II)&curid=205434' },
    strengthUnit: '架',
    allies: { strength: [716, 716], casualties: [2301, 2301] },
    axis: { strength: [2000, 2000] }
  },
  'wa-narva_offensive_b': {
    cite: { title: 'Battle of Narva (1944) · Wikipedia', url: 'https://hugo.lv/lv/TranslateProxy/https/en.m.wikipedia.org/wiki/Battle_of_Narva_(1944)' },
    comintern: { strength: [200000, 205000], casualties: [480000, 500000] },
    axis: { strength: [123541, 123541], casualties: [68000, 68000] }
  },
  'wa-budapest_offensive_b': {
    cite: { title: 'Schlacht um Budapest · LeMO', url: 'https://www.dhm.de/lemo/index.php?id=11349' },
    axis: { strength: [250000, 250000], casualties: [135000, 135000] }
  }
};
// 同一场战斗在数据集里重复登记时，缺数据的一行继承已核对的另一行。
const battleStatCopies = {
  'china-001': 'wa-marco_polo_bridge_incident_b',
  'wa-battle_of_savo_island_b': 'pac-005',
  'wa-operation_hailstone_b': 'pac-019'
};
const regionAliases = { 'western-europe': 'western_front', 'eastern-europe': 'eastern_front', 'asia-pacific': 'pacific', africa: 'mediterranean' };
const actorAliases = {
  Allies: '盟军', Axis: '轴心国', Germany: '德国', 'United States': '美国',
  'United Kingdom': '英国', 'Soviet Union': '苏联', Japan: '日本', Italy: '意大利',
  France: '法国', China: '中国', Poland: '波兰', Canada: '加拿大'
};
const tags = { battle: '战役', operation: '行动', intel: '情报', featured: '精选事件' };

export function buildOrbitData() {
  // 原始战役库之外补充少量完整的策展条目（例如法国战役），
  // 精选事件可以像普通战役一样读取同一份兵力与伤亡数据。
  const battles = by([...read('battles'), ...Object.values(curatedBattles)], 'id');
  // 覆盖值按阵营写入双方条目，后续档案、轨迹与覆盖度都读取同一份结果。
  for (const [id, override] of Object.entries(battleStatOverrides)) {
    const battle = battles.get(id);
    if (!battle) continue;
    const { cite, addSides = [], strengthUnit, ...byFaction } = override;
    const sides = (battle.belligerents ?? []).map(side => {
      // 少数原始条目没有国家阵营字段（如“Reich allemand”“СССР”），按原始阵营名回退匹配。
      const stats = byFaction[side.country?.faction] ?? byFaction[side.rawSide];
      if (!stats) return side;
      return {
        ...side,
        ...(stats.strength ? {
          strengthLow: stats.strength[0], strengthHigh: stats.strength[1], strengthConfidence: 'estimate'
        } : {}),
        ...(stats.casualties ? {
          casualtiesLow: stats.casualties[0], casualtiesHigh: stats.casualties[1], casualtiesConfidence: 'estimate'
        } : {})
      };
    });
    battles.set(id, { ...battle, ...(strengthUnit ? { strengthUnit } : {}), belligerents: [...sides, ...addSides] });
  }
  // 同一场战斗在原始数据集里可能同时存在英文条目与中/日文条目（或行动条目）。
  // 这些重复行没有独立史料，直接继承已核对的同一场战斗数据，避免出现“同战两名、一有一无”。
  for (const [id, donorId] of Object.entries(battleStatCopies)) {
    const battle = battles.get(id);
    const donor = battles.get(donorId);
    if (!battle || !donor) continue;
    const donorByFaction = new Map((donor.belligerents ?? []).map(side => [side.country?.faction, side]));
    const sides = (battle.belligerents ?? []).map(side => {
      const source = donorByFaction.get(side.country?.faction);
      if (!source) return side;
      return {
        ...side,
        ...(!Number.isFinite(side.strengthLow) && Number.isFinite(source.strengthLow)
          ? { strengthLow: source.strengthLow, strengthHigh: source.strengthHigh, strengthConfidence: 'estimate' } : {}),
        ...(!Number.isFinite(side.casualtiesLow) && Number.isFinite(source.casualtiesLow)
          ? { casualtiesLow: source.casualtiesLow, casualtiesHigh: source.casualtiesHigh, casualtiesConfidence: 'estimate' } : {})
      };
    });
    battles.set(id, { ...battle, ...(donor.strengthUnit ? { strengthUnit: donor.strengthUnit } : {}), belligerents: sides });
  }
  const processes = by(read('battle_processes'), 'battle_id');
  const operations = by(read('operations'), 'slug');
  const intel = by(read('intel_events'), 'slug');
  const countries = by(read('countries'), 'code');
  const theaters = by(read('theaters'), 'slug');
  const sourceRows = read('sources');
  const sources = by(sourceRows, 'slug');
  const people = by([...read('people'), ...read('leaders')], 'slug');
  const weapons = by(read('weapons'), 'slug');
  const timeline = by(read('timeline'), 'id');
  const battleProcesses = by(read('battle_processes'), 'battle_id');
  const battleNames = [];
  const normalizeBattleName = value => String(value ?? '').toLowerCase()
    .normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '_').replace(/^_|_$/g, '');
  for (const battle of battles.values()) {
    battleNames.push({ id: battle.id, names: [battle.id, battle.title, battle.nameZh, ...(battle.aliases ?? [])] });
  }
  for (const process of battleProcesses.values()) {
    battleNames.push({ id: process.battle_id, names: [process.name, process.nameZh] });
  }
  // sources.json 用原始战役 slug（如 midway_b）反向引用战役；建立到稳定 ID 的索引。
  const battleIdBySourceName = new Map();
  for (const battle of battles.values()) {
    battleIdBySourceName.set(battle.id, battle.id);
    battleIdBySourceName.set(battle.id.replace(/^wa-/, ''), battle.id);
    for (const alias of battle.aliases ?? []) battleIdBySourceName.set(alias, battle.id);
  }
  for (const [id, target] of aliases) if (battles.has(target)) battleIdBySourceName.set(id, target);
  const sourcesByBattle = new Map();
  for (const source of sourceRows) {
    for (const rawId of source.battles ?? []) {
      const battleId = battleIdBySourceName.get(rawId) ?? (battles.has(rawId) ? rawId : null);
      if (!battleId) continue;
      sourcesByBattle.set(battleId, [...(sourcesByBattle.get(battleId) ?? []), source]);
    }
  }
  for (const [name, id] of battleNameAliases) {
    if (!battles.has(id)) throw new Error('Unresolved battle name alias ' + name + ' → ' + id);
  }
  const featured = new Map(reports.map(report => [canonical(report.id), report]));
  const flow = read('intel_flow').map(row => ({
    ...row,
    relatedBattles: row.relatedBattles.map(canonical),
    theaters: unique([...row.relatedBattles, ...row.relatedIntel].map(id => timeline.get(id)?.theater))
  }));
  const files = new Map();
  // 构建期为每个事件计算资料完整度，前端档案与 coverage.json 共用同一套口径。
  const coverage = new Map();
  const events = [];

  function sourcesForBattles(ids) {
    const found = new Map();
    const add = (key, value) => {
      if (key && value?.title && !found.has(key)) found.set(key, value);
    };
    for (const id of ids) {
      const battle = battles.get(canonical(id));
      if (!battle) continue;
      // 正向引用：战役条目直接声明的 sourceRefs。
      for (const ref of battle.sourceRefs ?? []) {
        const source = sources.get(ref);
        if (source) add(ref, { title: source.title, url: source.url, sourceType: source.sourceType });
      }
      // 反向引用：sources.json 中 battles 数组指向该战役的史料。
      for (const source of sourcesByBattle.get(battle.id) ?? []) {
        add(source.slug, { title: source.title, url: source.url, sourceType: source.sourceType });
      }
      // 条目内嵌的引用文本与外部链接。
      for (const citation of battle.sources ?? []) {
        if (typeof citation === 'string' && citation.trim()) add('citation:' + citation, { title: citation });
      }
      const title = battle.title ?? battle.nameZh ?? battle.id;
      if (battle.links?.wikipedia) add('wikipedia:' + battle.id, { title: title + ' · Wikipedia', url: battle.links.wikipedia });
      if (battle.links?.url) add('atlas:' + battle.id, { title: title + ' · The War Atlas', url: battle.links.url });
    }
    // 同一本书可能同时被正向和反向引用，按标题去重。
    return [...new Map([...found.values()].map(source => [source.title, source])).values()];
  }

  function resolveBattleNames(names) {
    return unique(names.flatMap(rawName => {
      const alias = battleNameAliases.get(String(rawName).replaceAll('*', '').trim());
      if (alias) return battles.has(alias) ? [alias] : [];
      const name = normalizeBattleName(String(rawName).replaceAll('*', ''));
      if (!name) return [];
      const exact = battleNames.filter(item => item.names.some(candidate => normalizeBattleName(candidate) === name));
      if (exact.length) return exact.map(item => item.id);
      const partial = battleNames.filter(item => item.names.some(candidate => {
        const normalized = normalizeBattleName(candidate);
        return normalized.length >= 4 && (normalized.includes(name) || name.includes(normalized));
      }));
      return unique(partial.map(item => item.id));
    }));
  }

  function add(row, value, kind, dossier, alternatives = [], options = {}) {
    const report = featured.get(row.id);
    const process = dossier.process;
    const period = process?.source === 'curated' ? process.period : null;
    // 精选事件借用战役档案时，事件日期仍以事件本身为准，
    // 避免“斯大林格勒德军投降”被扩成整场战役的起止区间。
    const time = options.time ?? day(period?.start) ?? day(row.date) ?? day(alternatives[0]?.dateStart) ?? day(value.dateStart);
    const end = options.end ?? day(period?.end) ?? day(alternatives[0]?.dateEnd) ?? day(value.dateEnd) ?? time;
    // 优先使用精选条目或数据集自带的中文名，其次查策展译名表；
    // 都没有时保留英文原名，避免规则音译造成错误译名。
    const title = report?.title ?? process?.nameZh ?? row.nameZh ?? eventTitlesZh[row.title] ?? row.title;
    // 中文主标题 + 英文原题副标题；没有中文译名时副标题帮助用户定位原始条目。
    const titleEn = [row.title, value.title, process?.name, ...alternatives.map(item => item.title)]
      .find(candidate => typeof candidate === 'string' && /[A-Za-z]/.test(candidate) && candidate !== title)
      ?? eventTitlesEn[row.id] ?? null;
    const regionId = row.theater ?? regionAliases[report?.regionId] ?? 'unclassified';
    const regionLabel = theaters.get(regionId)?.nameZh ?? report?.regionLabel ?? '未分类战区';
    const sides = value.belligerents ?? [];
    const actors = unique([...(report?.actors ?? []),
      ...(row.countries ?? []).map(code => countries.get(code)?.nameZh ?? code),
      ...sides.map(side => actorAliases[side.rawSide] ?? side.rawSide)])
      // “德国”与“德国（纳粹德国/第三帝国）”之类同义项只保留信息更全的一条。
      .filter((name, index, list) => !list.some((other, otherIndex) =>
        otherIndex !== index && other !== name && other.startsWith(name) && name.length <= 4));
    const factions = unique([...(row.factions ?? []), ...(row.countries ?? []).map(code => countries.get(code)?.faction),
      ...sides.map(side => ({ Allies: 'allies', Axis: 'axis' })[side.rawSide])]);
    const search = unique([title, titleEn, row.title, row.nameZh, process?.name, report?.city, report?.place, value.location,
      ...(value.aliases ?? []), ...alternatives.flatMap(item => [item.title, item.nameZh, ...(item.aliases ?? [])])]).join(' ').toLowerCase();
    const { lng, lat, precision } = row.coords ?? {};
    const coords = Number.isFinite(lng) && Math.abs(lng) <= 180 && Number.isFinite(lat) && Math.abs(lat) <= 90 ? [lng, lat] : report?.coords ?? null;
    if (!time) throw new Error('Missing date for ' + row.id);
    events.push({ id: row.id, kind, title, titleEn, time, end: end >= time ? end : time, timestamp: time + 'T12:00:00Z',
      type: report?.type ?? (kind === 'intel' ? 'political' : 'military'), tag: tags[kind], regionId, regionLabel,
      factions, actors, coords, precision, place: report?.place ?? value.location ?? regionLabel, city: report?.city ?? title, search, featured: Boolean(report),
      geoStatus: row.geoStatus ?? value.geoStatus ?? null, theaterEstimated: Boolean(row.theaterEstimated ?? value.theaterEstimated) });
    const citations = [value, ...alternatives].flatMap(item => [
      ...(item.sources ?? []).filter(source => typeof source === 'string').map(title => ({ title })),
      ...(item.sourceRefs ?? []).map(slug => sources.get(slug)).filter(Boolean).map(({ title, url }) => ({ title, url })),
      ...[item.links?.url].filter(Boolean).map(url => ({ title: item.title + ' · The War Atlas', url })),
      ...[item.links?.wikipedia].filter(Boolean).map(url => ({ title: item.title + ' · Wikipedia', url }))
    ]);
    if (report?.source) citations.unshift({ title: report.source, url: report.sourceUrl });
    const statSource = battleStatOverrides[value.id]?.cite;
    if (statSource) citations.push(statSource);
    const commanderEntries = [value, ...alternatives].flatMap(item => [
      ...(item.commanders ?? []), ...(item.belligerents ?? []).flatMap(side => Array.isArray(side.commanders) ? side.commanders : [])
    ]);
    const commanderMeta = new Map(commanderEntries.map(person => {
      const slug = typeof person === 'string' ? person : person.slug ?? person.name;
      return [slug, person];
    }));
    const commanders = unique([...commanderMeta.keys()]);
    const citationItems = [...by(citations, 'title').values()];
    const weaponItems = Object.entries(process?.weapons_comparison ?? {}).flatMap(([side, items]) => items.map(item => ({ ...item, side, equipment: weapons.get(item.weapon) })));
    const intelligenceItems = flow.filter(item => item.relatedBattles.includes(row.id) || item.relatedIntel.includes(row.id));
    const score = Math.min(100, 12
      + (process ? 12 : 0)
      + Math.min(20, alternatives.length * 8)
      + Math.min(20, citationItems.length * 4)
      + Math.min(12, commanders.length * 4)
      + Math.min(12, weaponItems.length * 3)
      + Math.min(8, intelligenceItems.length * 4)
      + (report ? 4 : 0));
    const coverageEntry = {
      id: row.id, title, time, kind, score,
      process: Boolean(process), phases: alternatives.length, citations: citationItems.length,
      commanders: commanders.length, weapons: weaponItems.length, intelligence: intelligenceItems.length
    };
    coverage.set(row.id, coverageEntry);
    files.set('dossiers/' + encodeURIComponent(row.id) + '.json', {
      ...dossier, featured: report, alternatives, citations: citationItems, coverage: coverageEntry,
      people: commanders.map(slug => {
        const person = people.get(slug);
        const meta = commanderMeta.get(slug) ?? {};
        const details = { slug, side: meta.side ?? null, rank: meta.rank ?? '' };
        return person ? { ...details, name: person.nameZh ?? person.name, url: person.url ?? (person.wikidataQid ? 'https://www.wikidata.org/wiki/' + person.wikidataQid : null) } : { ...details, name: slug };
      }),
      weapons: weaponItems,
      intelligence: intelligenceItems
    });
  }

  const alternateBattles = new Map();
  for (const [id, target] of aliases) {
    if (!battles.has(target)) throw new Error('Unresolved alias ' + id + ' → ' + target);
    if (battles.has(id)) alternateBattles.set(target, [...(alternateBattles.get(target) ?? []), battles.get(id)]);
  }
  for (const battle of battles.values()) {
    if (canonical(battle.id) !== battle.id) continue;
    // 只用于精选事件档案的策展条目没有独立时间线节点，不单独成事件。
    if (!timeline.has(battle.id)) continue;
    // 行动层已经有一条同名事件时，战役档案并入行动条目，避免重复 ID。
    if (timeline.get(battle.id)?.type === 'operation') continue;
    const alternatives = alternateBattles.get(battle.id) ?? [];
    add(timeline.get(battle.id), battle, 'battle', { battle, process: processes.get(battle.id) }, alternatives);
  }
  for (const row of timeline.values()) {
    if (row.type === 'operation') {
      const operation = operations.get(row.id);
      add(row, operation, 'operation', { operation, battle: battles.get(row.id) });
    }
    if (row.type === 'intel') add(row, intel.get(row.id), 'intel', { intel: intel.get(row.id) });
  }
  for (const report of reports) {
    if (canonical(report.id) !== report.id) continue;
    const linkedId = featuredBattleLinks[report.id];
    if (!linkedId) {
      add({ id: report.id, title: report.title, date: report.time }, {}, 'featured', {});
      continue;
    }
    const linkedBattle = battles.get(canonical(linkedId)) ?? battles.get(linkedId);
    const linkedOperation = operations.get(linkedId);
    const linkedRow = timeline.get(linkedId) ?? {};
    // 事件保留自己的 ID 和标题，档案数据借用关联战役/行动；
    // 日期与战区优先取事件本身，避免精选条目被战役起始日覆盖。
    add({ ...linkedRow, id: report.id, title: report.title, date: report.time, theater: report.regionId },
      linkedBattle ?? {}, 'featured',
      { battle: linkedBattle, operation: linkedOperation, process: processes.get(canonical(linkedId)) },
      [], { time: report.time, end: report.time });
  }
  files.set('intelligence.json', { flow, intel: [...intel.values()] });
  // 档案区间从 1937 年开始：1931–1936 年的局部冲突与战前情报不进入索引，
  // 也不生成对应的档案文件，避免前端列表和覆盖率出现区间外的条目。
  const archiveStart = '1937-01-01';
  const removedEvents = events.filter(event => event.time < archiveStart);
  if (removedEvents.length) {
    for (const event of removedEvents) {
      coverage.delete(event.id);
      files.delete('dossiers/' + encodeURIComponent(event.id) + '.json');
    }
    events.splice(0, events.length, ...events.filter(event => event.time >= archiveStart));
  }
  // 把事件按战争维度重新切分：同一事件可以同时属于后勤、海战和平民维度，
  // 方便分析视图从“战场之外”观察战争，而不是只按战区统计。
  const dimensionRules = [
    { id: 'logistics', label: '后勤与补给', color: '#d9a45b',
      description: '运输、护航、租借、燃料与军工生产',
      keywords: ['补给', '后勤', '护航', '运输', '租借', '兵工', '军需', '燃料', '石油', '铁路', '港口', '物资',
        'convoy', 'supply', 'transport', 'shipping', 'lend-lease', 'oil', 'fuel', 'railway', 'railroad', 'arsenal', 'logistics', 'port'] },
    { id: 'naval', label: '海战与登陆', color: '#62b7d6',
      description: '舰队决战、潜艇战、两栖登陆与海峡控制',
      keywords: ['海战', '舰队', '航母', '航空母舰', '潜艇', '登陆', '海军', '海峡', '舰艇', '鱼雷', '两栖',
        'naval', 'navy', 'fleet', 'carrier', 'submarine', 'amphibious', 'landing', 'convoy', 'strait', 'gulf', 'torpedo', 'sinking', 'harbour', 'harbor'] },
    { id: 'homeFront', label: '政治与后方', color: '#b39bd6',
      description: '战时政治、外交、动员与后方社会',
      types: ['political'],
      keywords: ['动员', '配给', '战时经济', '罢工', '宣传', '广播', '后方', '工业', '征兵', '兵工厂', '生产', '会议', '协定', '条约',
        'mobilization', 'ration', 'propaganda', 'home front', 'industry', 'industrial', 'production', 'economy', 'conference', 'agreement', 'treaty'] },
    { id: 'civilian', label: '平民代价', color: '#cf7f6e',
      description: '难民、饥荒、空袭、占领与战争罪行',
      types: ['humanitarian'],
      keywords: ['平民', '难民', '屠杀', '饥荒', '集中营', '大轰炸', '空袭', '伤亡', '流亡', '战争罪', '犹太区',
        'bombing', 'air raid', 'massacre', 'holocaust', 'ghetto', 'refugee', 'famine', 'civilian', 'concentration camp'] }
  ];
  const dimensions = dimensionRules.map(rule => {
    const matched = events.filter(event => {
      if (rule.types?.includes(event.type)) return true;
      // 标题往往只有战役名；把整理过的阶段描述一并纳入检索，
      // 才能识别“工厂、补给、难民”这类出现在经过叙述里的维度线索。
      const process = processes.get(event.id) ?? processes.get(canonical(event.id));
      const narrative = (process?.phases ?? []).flatMap(phase =>
        [phase.name, phase.nameZh, phase.description, phase.outcome]).filter(Boolean).join(' ');
      const text = (event.search + ' ' + event.title + ' ' + narrative).toLowerCase();
      return rule.keywords.some(keyword => {
        // 英文关键词按整词匹配，避免 operation 里的 “ration”、support 里的 “port” 误命中。
        if (/^[\x00-\x7F]+$/.test(keyword)) {
          return new RegExp('\\b' + keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(text);
        }
        return text.includes(keyword);
      });
    });
    return {
      id: rule.id, label: rule.label, color: rule.color, description: rule.description,
      count: matched.length,
      events: matched.map(event => ({ id: event.id, title: event.title, time: event.time, regionId: event.regionId, regionLabel: event.regionLabel }))
    };
  });
  files.set('dimensions.json', { note: '按事件标题与检索词自动归类的观察维度，一条事件可以属于多个维度。', dimensions });
  const coverageEntries = [...coverage.values()];
  files.set('coverage.json', {
    events: coverageEntries.length,
    averageScore: Math.round(coverageEntries.reduce((sum, entry) => sum + entry.score, 0) / Math.max(1, coverageEntries.length)),
    complete: coverageEntries.filter(entry => entry.score >= 75).length,
    entries: coverageEntries
  });
  const unmatchedKeyBattles = new Set();
  files.set('frontlines.json', read('frontlines').map(front => ({
    ...front,
    segments: front.segments.map(segment => {
      const names = segment.keyBattles ?? [];
      const battleIds = resolveBattleNames(names);
      // 保留原始名称，构建时暴露无法自动关联的整理条目。
      if (names.length && !battleIds.length) names.forEach(name => unmatchedKeyBattles.add(name));
      return {
        ...segment,
        battleIds,
        sources: sourcesForBattles(battleIds),
        evidence: segment.source === 'interpolated'
          ? '由相邻历史锚点逐月插值，仅供战线趋势浏览'
          : '项目整理的历史战线节点，关联战役史料列于详情'
      };
    })
  })));
  if (unmatchedKeyBattles.size) {
    console.warn('[orbit-data] 未关联到战役条目的战线名称：' + [...unmatchedKeyBattles].join('、'));
  }
  const armyGroupRows = read('army_groups');
  const unitRows = read('units');
  const groupsBySlug = by(armyGroupRows, 'slug');
  const unitTypeLabels = {
    army_group: '集团军群', front: '方面军', army: '集团军', panzer_group: '装甲集团军',
    tank_army: '坦克集团军', corps: '军', panzer_corps: '装甲军', division: '师',
    panzer_div: '装甲师', motorized_div: '摩托化师', infantry_div: '步兵师',
    airborne_div: '空降师', marine_div: '陆战师', naval: '舰队',
    air_fleet: '航空队', air_command: '航空司令部', air_force: '航空队',
    tactical_air_force: '战术航空队', air_army: '空军集团军'
  };
  // 部队档案只放可核对的兵力节点；战役伤亡按该部队所属阵营归并到具体战役，
  // 明确标注包含同阵营其他部队，避免把战役总数误读成单位自身减员。
  files.set('tracks.json', [...armyGroupRows, ...unitRows].map(unit => {
    const battleIds = resolveBattleNames(unit.battles ?? []);
    return {
      slug: unit.slug,
      name: unit.nameZh ?? unit.name,
      country: unit.country ?? null,
      faction: unit.faction,
      period: unit.period,
      path: unit.path,
      type: unit.type ?? null,
      typeLabel: unitTypeLabels[unit.type] ?? unit.type ?? null,
      parent: unit.parent ?? null,
      parentName: groupsBySlug.get(unit.parent)?.nameZh ?? null,
      description: unit.description ?? '',
      commanders: (unit.commanders ?? []).map(slug => people.get(slug)).filter(Boolean).map(person => ({
        slug: person.slug,
        name: person.name,
        nameZh: person.nameZh ?? person.name,
        role: person.role,
        country: person.country,
        faction: person.faction,
        birthYear: person.birthYear,
        deathYear: person.deathYear,
        tenure: person.tenure,
        portraitRef: person.portraitRef ?? null,
        portraitUrl: person.portraitUrl ?? null,
        bio: person.bio ?? '',
        sourceUrl: person.sourceUrl ?? person.url ?? null
      })),
      strength: unit.strength ?? null,
      strengthTimeline: unit.strengthTimeline ?? null,
      battleRefs: battleIds.map(id => {
        const row = timeline.get(id);
        const battle = battles.get(canonical(id)) ?? battles.get(id);
        const sides = (battle?.belligerents ?? []).filter(side => side.country?.faction === unit.faction);
        const low = sides.reduce((sum, side) => sum + (Number.isFinite(side.casualtiesLow) ? side.casualtiesLow : 0), 0);
        const high = sides.reduce((sum, side) => sum + (Number.isFinite(side.casualtiesHigh) ? side.casualtiesHigh : 0), 0);
        return {
          id,
          title: eventTitlesZh[row?.title] ?? row?.nameZh ?? battle?.title ?? id,
          date: battle?.dateStart ?? row?.dateStart ?? row?.date ?? null,
          casualties: low || high ? { low, high: Math.max(low, high) } : null
        };
      }),
      sources: sourcesForBattles(battleIds),
      theaters: unique([unit.theater, ...battleIds.map(id => timeline.get(id)?.theater)])
    };
  }));
  files.set('weapons.json', read('weapons'));
  files.set('leaders.json', read('leaders'));
  // 战略设施与行动箭头独立成层，只在打开“城市·设施”时请求，避免拖慢首屏。
  files.set('strategic.json', readStrategic());
  events.sort((left, right) => left.time.localeCompare(right.time) || left.id.localeCompare(right.id));
  const index = { events, theaters: [...theaters.values()].map(({ slug, nameZh }) => ({ value: slug, label: nameZh })),
    // 档案从 CShapes 快照的第一帧 1937-01 开始，即使 1 月还没有事件也保留空帧。
    firstMonth: '1937-01', lastMonth: events.reduce((max, event) => event.end > max ? event.end : max, '').slice(0, 7) };
  return { index, files };
}

export function orbitDataPlugin() {
  const { index, files } = buildOrbitData();
  const id = '\0virtual:orbit-index';
  return {
    name: 'orbit-data',
    resolveId(request) { return request === 'virtual:orbit-index' ? id : null; },
    load(request) { return request === id ? 'export default ' + JSON.stringify(index) : null; },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const prefix = '/orbit-data/';
        if (!request.url?.startsWith(prefix)) return next();
        const key = request.url.slice(prefix.length).split('?')[0];
        if (!files.has(key)) {
          response.statusCode = 404;
          return response.end();
        }
        response.setHeader('Content-Type', 'application/json; charset=utf-8');
        response.end(JSON.stringify(files.get(key)));
      });
    },
    generateBundle() {
      for (const [fileName, data] of files) {
        this.emitFile({ type: 'asset', fileName: 'orbit-data/' + fileName, source: JSON.stringify(data) });
      }
    }
  };
}

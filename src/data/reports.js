const sourceLinks = {
  britannica: 'https://www.britannica.com/event/World-War-II',
  europe: 'https://www.britannica.com/event/World-War-II/War-in-Europe-1939-41',
  holocaust: 'https://encyclopedia.ushmm.org/content/en/article/the-holocaust-and-world-war-ii-key-dates',
  china: 'https://www.britannica.com/event/Marco-Polo-Bridge-Incident',
  anschluss: 'https://www.britannica.com/event/Anschluss',
  munich: 'https://www.britannica.com/event/Munich-Agreement',
  kristallnacht: 'https://encyclopedia.ushmm.org/content/en/article/kristallnacht',
  poland: 'https://www.britannica.com/event/Invasion-of-Poland',
  dunkirk: 'https://www.iwm.org.uk/history/the-dunkirk-evacuation',
  britain: 'https://www.iwm.org.uk/history/the-battle-of-britain',
  barbarossa: 'https://encyclopedia.ushmm.org/content/en/article/german-invasion-of-the-soviet-union-june-1941',
  pearlHarbor: 'https://www.nationalww2museum.org/war/articles/attack-pearl-harbor',
  wannsee: 'https://encyclopedia.ushmm.org/content/en/article/wannsee-conference-and-the-final-solution',
  midway: 'https://www.history.navy.mil/browse-by-topic/wars-conflicts-and-operations/world-war-ii/1942/battle-of-midway.html',
  stalingrad: 'https://www.britannica.com/event/Battle-of-Stalingrad',
  kursk: 'https://www.britannica.com/event/Battle-of-Kursk',
  normandy: 'https://www.nationalww2museum.org/war/articles/d-day-and-normandy-campaign',
  auschwitz: 'https://encyclopedia.ushmm.org/content/en/article/auschwitz',
  hiroshima: 'https://www.britannica.com/event/atomic-bombings-of-Hiroshima-and-Nagasaki',
  surrender: 'https://www.history.navy.mil/browse-by-topic/wars-conflicts-and-operations/world-war-ii/1945/japanese-surrender.html'
};

const rawReports = [
  {
    id: 'WWII-1937-01', title: '七七事变（卢沟桥事变）', place: '亚洲战场 · 北平卢沟桥', type: 'military', city: '北平', coords: [116.23, 39.84],
    description: '1937年7月7日夜间，日军在北平西南卢沟桥附近演习后要求进入宛平城搜查一名失踪士兵，遭中国守军拒绝后双方发生交火。谈判曾使冲突短暂停歇，但日军随后增兵，战事扩展至华北并迅速升级。',
    impact: '此后战火遍及中国多地，平民伤亡、难民迁徙和城市破坏不断加剧。中国战场成为亚洲太平洋战争的重要组成部分。', source: '大英百科全书《卢沟桥事变》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.china,
    actors: ['中华民国', '日本帝国'], timestamp: '1937-07-07T12:00:00Z', regionId: 'asia-pacific'
  },
  {
    id: 'WWII-1938-01', title: '德奥合并', place: '中欧 · 维也纳', type: 'political', city: '维也纳', coords: [16.3738, 48.2082],
    description: '1938年3月，德国军队进入奥地利，纳粹政权在压力和支持并存的政治环境下宣布两国合并。奥地利失去独立国家地位，成为德国的一部分。',
    impact: '德国的战略纵深和人口资源随之扩大，欧洲战后秩序与一战后条约体系受到进一步冲击。', source: '大英百科全书《德奥合并》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.anschluss,
    actors: ['德国', '奥地利'], timestamp: '1938-03-12T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1938-02', title: '慕尼黑协定签署', place: '中欧 · 慕尼黑', type: 'political', city: '慕尼黑', coords: [11.582, 48.1351],
    description: '1938年9月30日，德国、英国、法国和意大利签署慕尼黑协定，要求捷克斯洛伐克将苏台德地区割让给德国。捷克斯洛伐克没有参与谈判，协定以让步换取避免立即战争。',
    impact: '德国于10月占领苏台德地区，捷克斯洛伐克的防御体系遭到削弱。次年3月德国进一步占领波希米亚和摩拉维亚。', source: '大英百科全书《慕尼黑协定》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.munich,
    actors: ['德国', '英国', '法国', '意大利', '捷克斯洛伐克'], timestamp: '1938-09-30T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1938-03', title: '水晶之夜暴力袭击', place: '中欧 · 柏林', type: 'humanitarian', city: '柏林', coords: [13.405, 52.52],
    description: '1938年11月9日至10日，纳粹党组织的暴力行动席卷德国、奥地利及苏台德地区。犹太会堂和商店遭纵火、破坏，数千名犹太男子被捕并送往集中营。',
    impact: '这场由国家推动的迫害标志着反犹政策显著升级，为随后系统性驱逐和大屠杀铺路。', source: '美国大屠杀纪念馆《水晶之夜》', sourceKind: '美国大屠杀纪念馆', sourceUrl: sourceLinks.kristallnacht,
    actors: ['纳粹德国', '犹太社群'], timestamp: '1938-11-09T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1939-01', title: '德国占领布拉格', place: '中欧 · 布拉格', type: 'political', city: '布拉格', coords: [14.4378, 50.0755],
    description: '1939年3月15日，德国军队进入布拉格。波希米亚和摩拉维亚被改设为德国保护国，斯洛伐克则成为受德国控制的名义独立国家。',
    impact: '德国吞并了慕尼黑协定未割让的捷克地区，显示其扩张目标已超出以民族自决为名的领土诉求。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.europe,
    actors: ['德国', '捷克斯洛伐克'], timestamp: '1939-03-15T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1939-02', title: '德苏互不侵犯条约签署', place: '东欧 · 莫斯科', type: 'political', city: '莫斯科', coords: [37.6173, 55.7558],
    description: '1939年8月23日，德国与苏联签署互不侵犯条约。秘密议定书划分东欧势力范围，并将波兰及波罗的海地区的归属纳入安排。',
    impact: '条约降低了德国发动波兰战役时面临的两线作战风险。两国在1941年德国进攻苏联后转为交战方。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.europe,
    actors: ['德国', '苏联'], timestamp: '1939-08-23T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1939-03', title: '德国入侵波兰，欧洲战事爆发', place: '东欧 · 韦斯特普拉特', type: 'military', city: '韦斯特普拉特', coords: [18.408, 54.407],
    description: '1939年9月1日，德国军队从多个方向进攻波兰，韦斯特普拉特守军抵抗至9月7日。德国空军轰炸道路、铁路和城市，波兰军队在装备与兵力差距下不断后撤。',
    impact: '英国和法国于9月3日对德宣战，欧洲战争由此全面展开。战役结束后，德国与苏联分区占领波兰。', source: '大英百科全书《入侵波兰》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.poland,
    actors: ['波兰', '德国'], timestamp: '1939-09-01T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1939-04', title: '英国与法国对德国宣战', place: '西欧 · 伦敦与巴黎', type: 'political', city: '伦敦', coords: [-0.1276, 51.5072],
    description: '德国入侵波兰后，英国和法国要求德军撤出。最后期限届满后，两国于1939年9月3日对德国宣战，但西线陆地战事一度较少。',
    impact: '英法与德国进入正式战争状态，欧洲冲突扩大为跨国战争。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.europe,
    actors: ['英国', '法国', '德国'], timestamp: '1939-09-03T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1939-05', title: '苏联进攻波兰东部', place: '东欧 · 布列斯特', type: 'military', city: '布列斯特', coords: [23.656, 52.097],
    description: '1939年9月17日，苏联红军从东部越过波兰边界。波兰政府当时仍在抵抗德国入侵，随后撤往罗马尼亚，波兰领土按德苏安排被分割占领。',
    impact: '波兰国家机构被摧毁，居民分别处于德国和苏联占领统治之下，强制迁徙与政治镇压随之发生。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.europe,
    actors: ['波兰', '苏联', '德国'], timestamp: '1939-09-17T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1940-01', title: '德国进攻丹麦与挪威', place: '北欧 · 奥斯陆', type: 'military', city: '奥斯陆', coords: [10.7522, 59.9139],
    description: '1940年4月9日，德国同时进攻丹麦和挪威，以控制北海通道并保障瑞典铁矿石运输。丹麦迅速投降，挪威战事持续至6月。',
    impact: '德国获得挪威沿岸基地，英国和法国曾派兵支援挪威但未能阻止其被占领。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.europe,
    actors: ['德国', '丹麦', '挪威', '英国', '法国'], timestamp: '1940-04-09T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1940-02', title: '德军发动西线攻势', place: '西欧 · 阿登地区', type: 'military', city: '阿登', coords: [5.5, 50],
    description: '1940年5月10日，德国进攻荷兰、比利时、卢森堡和法国。德军主力穿越阿登，突破盟军防线并向英吉利海峡推进，切断北部盟军部队。',
    impact: '荷兰和比利时相继投降，法国于6月战败。数百万平民逃离战区，西欧政治版图迅速改变。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.europe,
    actors: ['德国', '法国', '英国', '比利时', '荷兰'], timestamp: '1940-05-10T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1940-03', title: '敦刻尔克撤退行动', place: '西欧 · 敦刻尔克', type: 'humanitarian', city: '敦刻尔克', coords: [2.377, 51.034],
    description: '1940年5月26日至6月4日，代号“发电机行动”的海陆撤退从敦刻尔克展开。英国海军、商船和大量民用船只协助撤运被德军包围的英国、法国及比利时部队。',
    impact: '约34万名盟军人员撤到英国，保留了英国陆军的重要力量；撤退者留下大部分重装备。', source: '帝国战争博物馆《敦刻尔克撤退》', sourceKind: '帝国战争博物馆', sourceUrl: sourceLinks.dunkirk,
    actors: ['英国', '法国', '比利时', '德国'], timestamp: '1940-05-26T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1940-04', title: '法国签署停战协定', place: '西欧 ·贡比涅', type: 'political', city: '贡比涅', coords: [2.826, 49.417],
    description: '1940年6月22日，法国与德国签署停战协定。法国北部和西部由德国占领，南部建立以维希为中心的法国政府，名义独立但受到德国控制。',
    impact: '法国战役结束，英国成为西欧主要对德作战力量。法国殖民地和海外部队的归属也引发后续冲突。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.europe,
    actors: ['法国', '德国'], timestamp: '1940-06-22T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1940-05', title: '不列颠空战开始', place: '西欧 · 英吉利海峡', type: 'military', city: '伦敦', coords: [-0.1276, 51.5072],
    description: '1940年7月至10月，德国空军持续攻击英国空军基地、港口和城市，试图取得制空权并迫使英国退出战争。英国皇家空军依靠雷达预警和地面指挥体系组织防御。',
    impact: '德国未能取得制空权，原定登陆英国的计划被推迟。伦敦等城市遭受持续轰炸，平民伤亡严重。', source: '帝国战争博物馆《不列颠空战》', sourceKind: '帝国战争博物馆', sourceUrl: sourceLinks.britain,
    actors: ['英国', '德国'], timestamp: '1940-07-10T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1940-06', title: '三国同盟条约签署', place: '中欧 · 柏林', type: 'political', city: '柏林', coords: [13.405, 52.52],
    description: '1940年9月27日，德国、意大利和日本在柏林签署三国同盟条约，承诺在欧洲和亚洲建立各自的新秩序，并相互支持。',
    impact: '条约正式巩固轴心国合作，也使美国更明确地将欧洲和亚洲冲突视为相互关联的威胁。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.britannica,
    actors: ['德国', '意大利', '日本帝国'], timestamp: '1940-09-27T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1941-01', title: '新加坡陷落', place: '东南亚 · 新加坡', type: 'military', city: '新加坡', coords: [103.8198, 1.3521],
    description: '1941年12月8日，日本军队从马来半岛北部发起进攻，并沿半岛快速南下。1942年2月15日，英联邦守军在新加坡投降，约8万名军人被俘。',
    impact: '新加坡失守重创英国在亚洲的威望，日军控制马来亚及重要海上通道，当地平民和战俘遭受严酷占领统治。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.britannica,
    actors: ['日本帝国', '英国', '澳大利亚', '印度'], timestamp: '1942-02-15T12:00:00Z', regionId: 'asia-pacific'
  },
  {
    id: 'WWII-1941-02', title: '德国发动巴巴罗萨行动', place: '东欧 · 布列斯特', type: 'military', city: '布列斯特', coords: [23.656, 52.097],
    description: '1941年6月22日，德国及其欧洲盟国沿数千公里战线入侵苏联。布列斯特要塞在开战初期遭到围攻，德军迅速推进并俘获大量苏军。',
    impact: '战争进入规模空前的东线阶段。纳粹占领区随后发生大规模屠杀、饥饿政策和强制劳动，苏联承担极其沉重的人员损失。', source: '美国大屠杀纪念馆《德国入侵苏联》', sourceKind: '美国大屠杀纪念馆', sourceUrl: sourceLinks.barbarossa,
    actors: ['苏联', '德国', '罗马尼亚', '芬兰'], timestamp: '1941-06-22T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1941-03', title: '列宁格勒围城开始', place: '东欧 · 列宁格勒', type: 'humanitarian', city: '列宁格勒', coords: [30.3351, 59.9343],
    description: '1941年9月8日，德军切断列宁格勒与陆路交通的主要联系，城市进入长达近900天的围困。食品和燃料供应急剧减少，冬季运输依靠结冰的拉多加湖。',
    impact: '饥饿、寒冷和炮击造成大量平民死亡。苏军于1943年打通狭窄补给走廊，并在1944年解除围困。', source: '大英百科全书《列宁格勒围城战》', sourceKind: '大英百科全书', sourceUrl: 'https://www.britannica.com/event/Siege-of-Leningrad',
    actors: ['苏联', '德国', '芬兰'], timestamp: '1941-09-08T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1941-04', title: '珍珠港遭袭', place: '太平洋 · 珍珠港', type: 'military', city: '珍珠港', coords: [-157.95, 21.36],
    description: '1941年12月7日上午，日本海军航空兵分批袭击夏威夷珍珠港的美国海军基地，击沉或重创多艘战舰并摧毁大量飞机。袭击发生时，美日仍未正式宣战。',
    impact: '美国国会次日对日宣战，德国和意大利随后对美宣战。美国全面投入欧洲和太平洋战场。', source: '美国国家二战博物馆《珍珠港袭击》', sourceKind: '美国国家二战博物馆', sourceUrl: sourceLinks.pearlHarbor,
    actors: ['美国', '日本帝国'], timestamp: '1941-12-07T12:00:00Z', regionId: 'asia-pacific'
  },
  {
    id: 'WWII-1941-05', title: '日本进攻马来亚与菲律宾', place: '东南亚 · 哥打巴鲁', type: 'military', city: '哥打巴鲁', coords: [102.2386, 6.1254],
    description: '1941年12月8日，日本军队登陆马来亚东北部并袭击菲律宾等地。太平洋日期线使部分地区的袭击时间早于珍珠港当地时间。',
    impact: '日本迅速夺取多个西方殖民地和军事据点，战事扩展至整个东南亚与西太平洋。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.britannica,
    actors: ['日本帝国', '英国', '美国', '菲律宾'], timestamp: '1941-12-08T12:00:00Z', regionId: 'asia-pacific'
  },
  {
    id: 'WWII-1942-01', title: '万湖会议讨论“最终解决方案”', place: '中欧 · 柏林万湖', type: 'humanitarian', city: '柏林', coords: [13.164, 52.43],
    description: '1942年1月20日，纳粹党卫队和多个政府部门代表在柏林万湖开会，协调驱逐和杀害欧洲犹太人的行政安排。大规模屠杀在会议前已经开始。',
    impact: '会议纪要记录了国家机关参与种族灭绝的协调过程。大屠杀最终造成约600万犹太人被杀害。', source: '美国大屠杀纪念馆《万湖会议》', sourceKind: '美国大屠杀纪念馆', sourceUrl: sourceLinks.wannsee,
    actors: ['纳粹德国', '欧洲犹太人'], timestamp: '1942-01-20T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1942-02', title: '中途岛海战', place: '太平洋 · 中途岛', type: 'military', city: '中途岛', coords: [-177.35, 28.21],
    description: '1942年6月4日至7日，美日海军在中途岛附近交战。美军根据破译情报设伏，日本四艘航空母舰被击沉，舰载航空力量遭受重大损失。',
    impact: '日本海军进攻能力受到削弱，太平洋战场的战略主动权开始转向盟军。', source: '美国海军历史与遗产司令部《中途岛海战》', sourceKind: '美国海军历史与遗产司令部', sourceUrl: sourceLinks.midway,
    actors: ['美国', '日本帝国'], timestamp: '1942-06-04T12:00:00Z', regionId: 'asia-pacific'
  },
  {
    id: 'WWII-1942-03', title: '瓜达尔卡纳尔岛战役开始', place: '太平洋 · 瓜达尔卡纳尔岛', type: 'military', city: '瓜达尔卡纳尔岛', coords: [160.2, -9.6],
    description: '1942年8月7日，美军在所罗门群岛瓜达尔卡纳尔岛登陆，争夺日军正在修建的机场。此后陆、海、空战持续数月，双方反复争夺岛上机场与补给线。',
    impact: '日本未能夺回该岛，1943年初撤出残余部队。盟军开始在太平洋实施逐岛推进。', source: '美国国家二战博物馆《瓜达尔卡纳尔岛战役》', sourceKind: '美国国家二战博物馆', sourceUrl: sourceLinks.britannica,
    actors: ['美国', '日本帝国', '澳大利亚'], timestamp: '1942-08-07T12:00:00Z', regionId: 'asia-pacific'
  },
  {
    id: 'WWII-1942-04', title: '斯大林格勒战役开始', place: '东欧 · 斯大林格勒', type: 'military', city: '斯大林格勒', coords: [44.5133, 48.708],
    description: '1942年8月，德军向伏尔加河沿岸的斯大林格勒推进。苏军在城市废墟中逐街防守，德军补给线则因前线拉长而日益脆弱。11月苏军发动反攻并包围轴心国第六集团军。',
    impact: '德军于1943年2月投降，东线攻势转入长期后退阶段。战役双方军民伤亡极其惨重。', source: '大英百科全书《斯大林格勒战役》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.stalingrad,
    actors: ['苏联', '德国', '罗马尼亚'], timestamp: '1942-08-23T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1942-05', title: '第二次阿拉曼战役', place: '北非 · 阿拉曼', type: 'military', city: '阿拉曼', coords: [28.88, 30.84],
    description: '1942年10月23日至11月11日，英国第八集团军在埃及阿拉曼附近进攻德意联军。盟军通过炮火、雷区突破和持续补给迫使轴心国向西撤退。',
    impact: '轴心国未能夺取苏伊士运河和中东油田。盟军随后在摩洛哥与阿尔及利亚登陆，对北非轴心军形成夹击。', source: '帝国战争博物馆《阿拉曼战役》', sourceKind: '帝国战争博物馆', sourceUrl: sourceLinks.britannica,
    actors: ['英国', '德国', '意大利', '新西兰', '印度'], timestamp: '1942-10-23T12:00:00Z', regionId: 'africa'
  },
  {
    id: 'WWII-1943-01', title: '斯大林格勒德军投降', place: '东欧 · 斯大林格勒', type: 'military', city: '斯大林格勒', coords: [44.5133, 48.708],
    description: '1943年1月下旬，被围德军残部被压缩在斯大林格勒市区。2月2日，德国第六集团军最后一批部队投降，德国东线攻势遭遇决定性失败。',
    impact: '苏军夺回城市并开始向西反攻。数万名战俘在饥饿、疾病和严寒中生还者极少。', source: '大英百科全书《斯大林格勒战役》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.stalingrad,
    actors: ['苏联', '德国', '罗马尼亚'], timestamp: '1943-02-02T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1943-02', title: '华沙犹太区起义', place: '东欧 · 华沙', type: 'humanitarian', city: '华沙', coords: [21.0122, 52.2297],
    description: '1943年4月19日，纳粹德军进入华沙犹太区准备最终清空时，犹太地下组织发动武装抵抗。抵抗者装备有限，仍在建筑和地下通道中坚持数周。',
    impact: '德军焚毁犹太区并将幸存者驱逐或杀害。起义成为被迫害社群抵抗纳粹灭绝政策的重要象征。', source: '美国大屠杀纪念馆《华沙犹太区起义》', sourceKind: '美国大屠杀纪念馆', sourceUrl: sourceLinks.holocaust,
    actors: ['犹太地下组织', '纳粹德国'], timestamp: '1943-04-19T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1943-03', title: '库尔斯克会战', place: '东欧 · 库尔斯克', type: 'military', city: '库尔斯克', coords: [36.187, 51.7373],
    description: '1943年7月5日，德军对库尔斯克突出部发动进攻。苏军预先构筑多层防线并集中兵力反击，双方投入大量坦克、火炮和飞机。',
    impact: '德军未能突破苏军防线，此后在东线长期处于战略防御。苏军逐步收复乌克兰和白俄罗斯领土。', source: '大英百科全书《库尔斯克战役》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.kursk,
    actors: ['苏联', '德国'], timestamp: '1943-07-05T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1943-04', title: '盟军登陆西西里岛', place: '南欧 · 西西里岛', type: 'military', city: '西西里岛', coords: [14.0, 37.5],
    description: '1943年7月10日，英美盟军发动“哈士奇行动”，登陆意大利西西里岛。盟军夺取制空权并向岛内推进，意大利法西斯政府随后垮台。',
    impact: '墨索里尼被罢免，意大利新政府于9月与盟军停战。德军占领意大利北部并继续抵抗，意大利战场长期胶着。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.britannica,
    actors: ['美国', '英国', '意大利', '德国'], timestamp: '1943-07-10T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1943-05', title: '意大利宣布与盟军停战', place: '南欧 · 卡西比莱', type: 'political', city: '卡西比莱', coords: [15.2, 36.95],
    description: '意大利政府于1943年9月3日秘密签署停战协定，9月8日公开宣布停战。德军迅速解除意大利军队武装并占领北部地区，国王和政府官员逃往盟军控制区。',
    impact: '意大利战场分裂为盟军推进、德军占领区和意大利国内抵抗力量并存的局面，内战与占领暴力持续至1945年。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.britannica,
    actors: ['意大利', '德国', '美国', '英国'], timestamp: '1943-09-08T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1943-06', title: '德黑兰会议', place: '西亚 · 德黑兰', type: 'political', city: '德黑兰', coords: [51.389, 35.6892],
    description: '1943年11月28日至12月1日，罗斯福、丘吉尔和斯大林在德黑兰举行首次三国首脑会议。会议协调西欧登陆与苏军攻势，并讨论战后欧洲安排。',
    impact: '三国确认在1944年开辟法国第二战场。对波兰边界和战后秩序的分歧仍未解决。', source: '美国国务院历史办公室《德黑兰会议》', sourceKind: '美国国务院历史办公室', sourceUrl: 'https://history.state.gov/milestones/1937-1945/tehran-conf',
    actors: ['美国', '英国', '苏联'], timestamp: '1943-11-28T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1944-01', title: '诺曼底登陆', place: '西欧 · 诺曼底海岸', type: 'military', city: '诺曼底', coords: [-0.56, 49.34],
    description: '1944年6月6日，盟军在法国诺曼底五处海滩实施大规模两栖登陆，空降部队同时控制桥梁与道路。恶劣海况和德军抵抗使登陆伤亡沉重。',
    impact: '盟军建立西欧桥头堡，随后突破诺曼底防线并向巴黎和德国推进。法国占领统治开始瓦解。', source: '美国国家二战博物馆《诺曼底战役》', sourceKind: '美国国家二战博物馆', sourceUrl: sourceLinks.normandy,
    actors: ['美国', '英国', '加拿大', '法国', '德国'], timestamp: '1944-06-06T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1944-02', title: '巴格拉季昂行动开始', place: '东欧 · 明斯克', type: 'military', city: '明斯克', coords: [27.5618, 53.9006],
    description: '1944年6月22日，苏军在白俄罗斯发动巴格拉季昂行动。多支方面军突破德军防线，切断交通枢纽并包围大批德军部队。',
    impact: '明斯克于7月解放，德国中央集团军群遭到毁灭性打击。苏军推进至波兰边境和波罗的海沿岸。', source: '大英百科全书《第二次世界大战》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.europe,
    actors: ['苏联', '德国', '波兰抵抗力量'], timestamp: '1944-06-22T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1944-03', title: '华沙起义爆发', place: '东欧 · 华沙', type: 'humanitarian', city: '华沙', coords: [21.0122, 52.2297],
    description: '1944年8月1日，波兰家乡军发动华沙起义，试图在苏军抵达前从德国占领者手中夺取首都控制权。德军以重炮和逐街清剿镇压起义。',
    impact: '起义持续63天后失败，数万名平民死亡，城市大部分被毁。苏军在维斯瓦河对岸停留期间未能提供有效支援。', source: '大英百科全书《华沙起义》', sourceKind: '大英百科全书', sourceUrl: 'https://www.britannica.com/event/Warsaw-Uprising',
    actors: ['波兰家乡军', '德国', '苏联'], timestamp: '1944-08-01T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1944-04', title: '巴黎解放', place: '西欧 · 巴黎', type: 'political', city: '巴黎', coords: [2.3522, 48.8566],
    description: '1944年8月19日至25日，巴黎抵抗力量起义，法国第二装甲师和美军随后进入城市。德军司令冯·肖尔蒂茨最终下令停火并交出城市。',
    impact: '巴黎恢复法国政府控制，戴高乐领导的临时政府返回首都。德军在西欧的防线继续向德国边境退却。', source: '大英百科全书《巴黎解放》', sourceKind: '大英百科全书', sourceUrl: 'https://www.britannica.com/event/Liberation-of-Paris',
    actors: ['法国抵抗力量', '法国', '美国', '德国'], timestamp: '1944-08-25T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1944-05', title: '阿登攻势（突出部战役）', place: '西欧 · 阿登森林', type: 'military', city: '阿登', coords: [5.7, 50.2],
    description: '1944年12月16日，德军在比利时和卢森堡阿登地区发动最后一次大规模西线反攻，试图分割盟军并夺取安特卫普。恶劣天气一度限制盟军空中支援。',
    impact: '盟军稳住防线并在1945年1月恢复进攻。德军损失大量人员、燃料和装甲装备，已无力组织同等规模反攻。', source: '大英百科全书《突出部战役》', sourceKind: '大英百科全书', sourceUrl: 'https://www.britannica.com/event/Battle-of-the-Bulge',
    actors: ['美国', '英国', '德国', '比利时'], timestamp: '1944-12-16T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1945-01', title: '雅尔塔会议', place: '东欧 · 雅尔塔', type: 'political', city: '雅尔塔', coords: [34.161, 44.495],
    description: '1945年2月4日至11日，罗斯福、丘吉尔和斯大林在克里米亚雅尔塔会谈。三方讨论德国投降后的占领安排、联合国成立及苏联对日参战。',
    impact: '会议确认德国分区占领，并就波兰临时政府和东欧政治安排作出承诺。对承诺的解释和执行后来成为冷战争议。', source: '美国国务院历史办公室《雅尔塔会议》', sourceKind: '美国国务院历史办公室', sourceUrl: 'https://history.state.gov/milestones/1937-1945/yalta-conf',
    actors: ['美国', '英国', '苏联'], timestamp: '1945-02-04T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1945-02', title: '奥斯维辛集中营解放', place: '中欧 · 奥斯维辛', type: 'humanitarian', city: '奥斯维辛', coords: [19.203, 50.035],
    description: '1945年1月27日，苏军进入奥斯维辛集中营，发现约7000名仍被拘禁的幸存者。德军撤退前强迫数万名囚犯进行死亡行军。',
    impact: '奥斯维辛是纳粹大屠杀和集中营体系的核心遗址之一。营地档案与幸存者证言成为揭示罪行的重要证据。', source: '美国大屠杀纪念馆《奥斯维辛》', sourceKind: '美国大屠杀纪念馆', sourceUrl: sourceLinks.auschwitz,
    actors: ['苏联', '纳粹德国', '集中营囚犯'], timestamp: '1945-01-27T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1945-03', title: '柏林战役开始', place: '东欧 · 柏林', type: 'military', city: '柏林', coords: [13.405, 52.52],
    description: '1945年4月16日，苏军从奥得河和尼斯河方向向柏林发起总攻。城内德军、民兵和青年组织在街区中抵抗，苏军逐步包围政府区。',
    impact: '希特勒于4月30日在柏林自杀，德国于5月8日无条件投降。战役造成城市严重毁坏和大量军民伤亡。', source: '大英百科全书《柏林战役》', sourceKind: '大英百科全书', sourceUrl: 'https://www.britannica.com/topic/Battle-of-Berlin-1945',
    actors: ['苏联', '德国', '波兰'], timestamp: '1945-04-16T12:00:00Z', regionId: 'eastern-europe'
  },
  {
    id: 'WWII-1945-04', title: '欧洲胜利日（德国投降生效）', place: '中欧 · 柏林', type: 'political', city: '柏林', coords: [13.405, 52.52],
    description: '德国代表于1945年5月7日在兰斯签署无条件投降书，并按盟军要求于5月8日在柏林再次签署。投降于欧洲中部时间5月8日23时01分生效。',
    impact: '欧洲战场主要战争结束。苏联及部分东欧国家按莫斯科时间于5月9日纪念胜利。欧洲仍面临战后重建、难民安置和占领治理。', source: '帝国战争博物馆《欧洲胜利日》', sourceKind: '帝国战争博物馆', sourceUrl: 'https://www.iwm.org.uk/history/what-was-ve-day',
    actors: ['德国', '苏联', '美国', '英国', '法国'], timestamp: '1945-05-08T12:00:00Z', regionId: 'western-europe'
  },
  {
    id: 'WWII-1945-05', title: '广岛遭原子弹轰炸', place: '东亚 · 广岛', type: 'humanitarian', city: '广岛', coords: [132.455, 34.386],
    description: '1945年8月6日，美国B-29轰炸机向广岛投下原子弹。爆炸与火灾摧毁大面积城区，许多居民当场死亡，幸存者随后遭受严重烧伤和辐射伤害。',
    impact: '广岛市政府估计到1945年底约有14万人死亡，具体数字存在统计差异。核武器的使用改变了战争与国际安全史。', source: '大英百科全书《广岛与长崎原子弹轰炸》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.hiroshima,
    actors: ['美国', '日本帝国', '广岛平民'], timestamp: '1945-08-06T12:00:00Z', regionId: 'asia-pacific'
  },
  {
    id: 'WWII-1945-06', title: '长崎遭原子弹轰炸', place: '东亚 · 长崎', type: 'humanitarian', city: '长崎', coords: [129.8737, 32.7503],
    description: '1945年8月9日，美国向长崎投下第二枚原子弹。山地地形限制了爆炸破坏范围，但港口、工厂和居民区仍遭到严重破坏。',
    impact: '长崎市估计到1945年底约有7.4万人死亡，数字随统计口径而异。日本政府于8月15日宣布接受投降条件。', source: '大英百科全书《广岛与长崎原子弹轰炸》', sourceKind: '大英百科全书', sourceUrl: sourceLinks.hiroshima,
    actors: ['美国', '日本帝国', '长崎平民'], timestamp: '1945-08-09T12:00:00Z', regionId: 'asia-pacific'
  },
  {
    id: 'WWII-1945-07', title: '日本宣布接受投降条件', place: '东亚 · 东京', type: 'political', city: '东京', coords: [139.6917, 35.6895],
    description: '1945年8月15日，日本裕仁天皇通过广播宣布接受《波茨坦公告》条件。日本政府在盟军占领军抵达前下令停止战斗，部分地区交战仍持续数日。',
    impact: '公告结束了日本继续作战的政治决定，但正式投降文件尚未签署，中国等地的战斗和受降程序仍在进行。', source: '美国海军历史与遗产司令部《日本投降》', sourceKind: '美国海军历史与遗产司令部', sourceUrl: sourceLinks.surrender,
    actors: ['日本帝国', '美国', '英国', '中国', '苏联'], timestamp: '1945-08-15T12:00:00Z', regionId: 'asia-pacific'
  },
  {
    id: 'WWII-1945-08', title: '日本签署投降书，世界大战结束', place: '东亚 · 东京湾', type: 'political', city: '东京湾', coords: [139.76, 35.36],
    description: '1945年9月2日，日本代表在东京湾停泊的美国密苏里号战列舰上签署投降书，盟国代表随后签字。文件规定日本停止敌对行动并接受盟军占领。',
    impact: '第二次世界大战正式结束。东亚和太平洋地区进入解除武装、战俘遣返、殖民统治终结及战后秩序重组阶段。', source: '美国海军历史与遗产司令部《日本投降》', sourceKind: '美国海军历史与遗产司令部', sourceUrl: sourceLinks.surrender,
    actors: ['日本帝国', '美国', '英国', '中国', '苏联'], timestamp: '1945-09-02T12:00:00Z', regionId: 'asia-pacific'
  }
];

const regions = {
  'asia-pacific': '亚洲与太平洋',
  'eastern-europe': '东欧战场',
  'western-europe': '西欧战场',
  africa: '北非战场'
};

const typeLabels = { military: '军事行动', political: '政治节点', humanitarian: '平民影响' };

export const reports = rawReports
  .toSorted((left, right) => Date.parse(left.timestamp) - Date.parse(right.timestamp))
  .map((report, index) => ({
    ...report,
    time: report.timestamp.slice(0, 10),
    tag: typeLabels[report.type],
    regionLabel: regions[report.regionId],
    sourceCount: 1,
    eventHour: Number(report.timestamp.slice(11, 13)),
    sequence: index + 1
  }));

export const reportTypes = [
  { id: 'all', label: '全部事件' },
  { id: 'military', label: '军事行动' },
  { id: 'political', label: '政治节点' },
  { id: 'humanitarian', label: '平民影响' }
];

export const regionOrder = Object.keys(regions);
export const regionLabels = regions;
export const warStart = reports[0].timestamp;
export const warEnd = reports[reports.length - 1].timestamp;

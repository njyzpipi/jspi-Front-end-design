import { expect, test } from '@playwright/test';

async function ready(page) {
  await page.goto('/');
  // 无头 SwiftShader 首次编译 Cesium 着色器可能超过半分钟；机器同时跑着
  // 其他浏览器任务时会进一步变慢，因此给足 90 秒，避免把环境抖动误判为回归。
  await expect(page.locator('#cesiumContainer canvas')).toBeVisible({ timeout: 60_000 });
  await page.waitForFunction(() => Boolean(window.ORBIT_MAP_API && window.__ORBIT_VIEWER__), null, { timeout: 90_000 });
  // 等 React 初始的 1944-06 截面和国界纹理都应用完毕，避免和用例里的时间跳转互相覆盖。
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API.debugState?.();
    return state?.history === '19440630' && state.features > 0;
  }, null, { timeout: 90_000 });
  await expect(page.locator('.orbit-timeline-date strong')).toHaveText('1944-06');
}

async function setCutoff(page, cutoff, snapshot) {
  await page.evaluate(value => window.ORBIT_MAP_API.setTimeCutoff(value), cutoff);
  await page.waitForFunction(expected => {
    const state = window.ORBIT_MAP_API.debugState();
    return state.history === expected && state.features > 0;
  }, snapshot, { timeout: 40_000 });
  // 让纹理交叉淡化和国家要素一并落位。
  await page.waitForTimeout(500);
}

test('loads the Cesium globe and control-range layer', async ({ page }) => {
  await ready(page);
  const button = page.locator('.map-tool[data-layer="controlZones"]');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.orbit-control-zone')).toBeVisible();
  const zones = await page.evaluate(() =>
    window.__ORBIT_VIEWER__.entities.values.filter(entity => entity.name?.includes('控制带')).length);
  expect(zones).toBeGreaterThan(0);
});

test('strategic layer shows cities, railways, facility symbols and operation arrows', async ({ page }) => {
  await page.goto('/?m=1944-06');
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19440630' && state.strategicEntities > 0;
  }, null, { timeout: 60_000 });
  const button = page.locator('.map-tool[data-layer="strategic"]');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  const names = await page.evaluate(() =>
    window.__ORBIT_VIEWER__.entities.values.map(entity => entity.name).filter(Boolean));
  expect(names).toContain('柏林');
  expect(names).toContain('柏林—莫斯科干线');
  expect(names).toContain('比金山机场');
  expect(names).toContain('克虏伯埃森工厂');
  expect(names).toContain('利物浦港');
  expect(names).toContain('汉堡港');
  expect(names).toContain('英加军向卡昂');
  expect(names).toContain('明斯克合围');
  expect(names.some(name => name.includes('巴黎'))).toBe(true);

  const allHidden = await page.evaluate(() => {
    const entities = window.__ORBIT_VIEWER__.entities.values.filter(entity => entity.name === '柏林');
    return entities.length > 0 && entities.every(entity => entity.show === false);
  });
  expect(allHidden).toBe(false);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => page.evaluate(() => {
    const entities = window.__ORBIT_VIEWER__.entities.values.filter(entity => entity.name === '柏林');
    return entities.length > 0 && entities.every(entity => entity.show === false);
  })).toBe(true);
});

test('airfields, factories and ports render as symbol billboards', async ({ page }) => {
  await page.goto('/?m=1942-09');
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19420930' && state.strategicEntities > 0;
  }, null, { timeout: 60_000 });
  // 等 React 初始的时间轴同步完成，避免随后调用 setTimeCutoff 被首帧的 URL 月份覆盖。
  await page.waitForFunction(() => document.querySelector('.orbit-boot')?.classList.contains('ready'), null, { timeout: 90_000 });
  await page.waitForTimeout(500);

  const symbols = await page.evaluate(() => {
    const entities = window.__ORBIT_VIEWER__.entities.values;
    const find = name => entities.find(entity => entity.name === name);
    const airfield = find('比金山机场');
    const factory = find('克虏伯埃森工厂');
    const port = find('塞瓦斯托波尔港');
    const time = window.__ORBIT_VIEWER__.clock.currentTime;
    return {
      airfieldBillboard: Boolean(airfield?.billboard),
      airfieldPoint: Boolean(airfield?.point),
      factoryBillboard: Boolean(factory?.billboard),
      factoryPoint: Boolean(factory?.point),
      portBillboard: Boolean(port?.billboard),
      portShown: port?.show === true,
      portImage: decodeURIComponent(port?.billboard.image.getValue(time) ?? '')
    };
  });
  expect(symbols.airfieldBillboard).toBe(true);
  expect(symbols.airfieldPoint).toBe(false);
  expect(symbols.factoryBillboard).toBe(true);
  expect(symbols.factoryPoint).toBe(false);
  expect(symbols.portBillboard).toBe(true);
  expect(symbols.portShown).toBe(true);
  // 1942-09 塞瓦斯托波尔由轴心国控制，锚形图标外环应为轴心砖红。
  expect(symbols.portImage).toContain('#b25e4e');

  await setCutoff(page, '1944-06-30T23:59:59Z', '19440630');
  const restored = await page.evaluate(() => {
    const port = window.__ORBIT_VIEWER__.entities.values.find(entity => entity.name === '塞瓦斯托波尔港');
    const time = window.__ORBIT_VIEWER__.clock.currentTime;
    return decodeURIComponent(port?.billboard.image.getValue(time) ?? '');
  });
  // 苏军收复后，同一实体切换为共产国际阵营色，不再保留轴心外环。
  expect(restored).toContain('#8f4e5e');
});

test('strategic facilities and operation arrows follow the selected month', async ({ page }) => {
  await page.goto('/?m=1941-12');
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19411231' && state.strategicEntities > 0;
  }, null, { timeout: 60_000 });
  // 战略设施实体只创建一次，换月时通过显隐切换；因此这里断言“未显示”，
  // 而不是要求实体从场景中删除。
  const shown = await page.evaluate(() =>
    window.__ORBIT_VIEWER__.entities.values
      .filter(entity => entity.show)
      .map(entity => entity.name)
      .filter(Boolean));
  expect(shown).not.toContain('威洛伦工厂');
  expect(shown).not.toContain('加来欺骗方向');
  expect(shown).toContain('中央集团军群');
});

test('default political map opens a country dossier with focus, economy and military tabs', async ({ page }) => {
  await page.goto('/?m=1938-04');
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19380430' && state.features > 0;
  }, null, { timeout: 90_000 });
  // 单张战略地图默认使用阵营着色，四个预设已移除。
  await expect(page.locator('.map-legend')).toContainText('轴心国');
  await expect(page.locator('.map-legend')).toContainText('共产国际');
  await expect(page.locator('.map-fill-switcher')).toContainText('政治地图');
  const detail = await page.evaluate(() => window.ORBIT_MAP_API.describeCountryAt(13.4, 52.5));
  expect(detail?.name).toBe('Germany (Prussia)');
  expect(detail?.faction).toBe('axis');
  await page.evaluate(detail => window.dispatchEvent(new CustomEvent('orbit:select-country', { detail })), detail);
  const dossier = page.locator('.orbit-country-dossier');
  await expect(dossier).toContainText('纳粹德国');
  await expect(dossier).toContainText('阿道夫·希特勒');
  await expect(dossier).toContainText('660 万');

  await dossier.getByRole('tab', { name: '国策' }).click();
  await expect(dossier.locator('.orbit-focus-card').first()).toBeVisible();
  await expect(dossier).toContainText('重整军备');
  await expect(dossier).toContainText('已完成');

  await dossier.getByRole('tab', { name: '经济' }).click();
  await expect(dossier.locator('.orbit-economy-card')).toHaveCount(4);
  await expect(dossier).toContainText('钢产量');
  await expect(dossier).toContainText('437'); // 1944 年 GDP，十亿 1990 国际元

  await dossier.getByRole('tab', { name: '军事' }).click();
  await expect(dossier).toContainText('武装力量');
  await expect(dossier).toContainText('67,429 辆');
});

test('faction-switching countries are marked on the political map', async ({ page }) => {
  await page.goto('/?m=1943-10');
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19431031' && state.factionMarkers > 0;
  }, null, { timeout: 60_000 });
  const markers = await page.evaluate(() =>
    window.__ORBIT_VIEWER__.entities.values
      .filter(entity => entity.name?.startsWith('阵营变更'))
      .map(entity => entity.name));
  expect(markers).toContain('阵营变更 · 意大利');
  await expect(page.locator('.map-legend')).toContainText('本月阵营变更');
});

test('archive clamps pre-1937 links to the first CShapes snapshot', async ({ page }) => {
  await page.goto('/?m=1934-06');
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19370131';
  }, null, { timeout: 90_000 });
  await expect(page.locator('.orbit-timeline-date strong')).toHaveText('1937-01');
  await expect(page.locator('.map-nodata')).toHaveCount(0);
  await expect(page.locator('.map-legend')).not.toContainText('该月无主权国界资料');
});

test('historical borders follow the selected month', async ({ page }) => {
  await ready(page);
  await setCutoff(page, '1938-01-31T23:59:59Z', '19380131');
  const austriaBefore = await page.evaluate(() => window.ORBIT_MAP_API.describeCountryAt(14.4, 47.6));
  expect(austriaBefore?.name).toBe('Austria');

  await setCutoff(page, '1938-04-30T23:59:59Z', '19380430');
  const austriaAfter = await page.evaluate(() => window.ORBIT_MAP_API.describeCountryAt(14.4, 47.6));
  expect(austriaAfter?.status).toContain('德国');
  expect(austriaAfter?.changes.some(change => change.id === 'anschluss')).toBe(true);
});

test('borders morph between months instead of snapping', async ({ page }) => {
  await ready(page);
  await setCutoff(page, '1938-01-31T23:59:59Z', '19380131');
  const before = await page.evaluate(() => window.ORBIT_MAP_API.debugState().borderLines);
  expect(before).toBeGreaterThan(300);

  // 不等待 500ms，直接跨到德奥合并生效的月份，捕捉过渡中的矢量国界。
  await page.evaluate(() => window.ORBIT_MAP_API.setTimeCutoff('1938-03-31T23:59:59Z'));
  // 条件里同时要求过渡实体存在，证明几何确实处在逐帧插值状态。
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API.debugState();
    const transitions = window.__ORBIT_VIEWER__.entities.values
      .filter(entity => entity.name === '历史国界 · 过渡线段').length;
    // 上个月的长过渡可能还没结束，必须确认当前动画已经带上本次过渡线段。
    return state.history === '19380331' && state.borderAnimating &&
      state.borderPairs + state.borderRemoved + state.borderAdded > 0 && transitions > 0;
  }, null, { timeout: 60_000 });

  // 过渡实体要等新的地面折线图元 ready 后才移除，避免最后一帧回跳；
  // 这里等动画结束且过渡实体清空。
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API.debugState();
    const transitions = window.__ORBIT_VIEWER__.entities.values
      .filter(entity => entity.name === '历史国界 · 过渡线段').length;
    return !state.borderAnimating && transitions === 0;
  }, null, { timeout: 20_000 });
  const after = await page.evaluate(() => window.ORBIT_MAP_API.debugState().borderLines);
  // 切换到新快照后国界线集合会变化，且德奥之间的内部旧国界已被过滤。
  expect(after).toBeGreaterThan(300);
  expect(after).toBe(311);
  const remaining = await page.evaluate(() =>
    window.__ORBIT_VIEWER__.entities.values.filter(entity => entity.name === '历史国界 · 过渡线段').length);
  expect(remaining).toBe(0);
});

test('admin reference layer appears at regional zoom and can be toggled', async ({ page }) => {
  await page.goto('/?m=1944-06');
  await page.waitForFunction(() => document.querySelector('.orbit-boot')?.classList.contains('ready'), null, { timeout: 90_000 });
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19440630' && state.features > 0 && state.adminLines > 0;
  }, null, { timeout: 90_000 });
  // 全球视角保持干净：行政区划只在缩进到区域尺度后才显示。
  await expect.poll(() => page.evaluate(() => window.ORBIT_MAP_API.debugState().adminVisible)).toBe(false);
  await page.evaluate(() => {
    window.__ORBIT_VIEWER__.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(20, 45, 1_800_000),
      orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 },
    });
  });
  await expect.poll(() => page.evaluate(() => window.ORBIT_MAP_API.debugState().adminVisible)).toBe(true);
  await expect(page.locator('.map-legend')).toContainText('行政区划参照');
  const button = page.locator('.map-tool[data-layer="admin"]');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => page.evaluate(() => window.ORBIT_MAP_API.debugState().adminVisible)).toBe(false);
});

test('intel workbench opens from the event dossier with network, filters and review mode', async ({ page }) => {
  await page.goto('/?m=1944-06&e=wa-normandy_b');
  await page.waitForFunction(() => Boolean(window.ORBIT_MAP_API && window.__ORBIT_VIEWER__), null, { timeout: 60_000 });
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19440630';
  }, null, { timeout: 60_000 });
  // 预设移除后工作台不再自动弹出，入口保留在事件卷宗里。
  const entry = page.locator('.orbit-dossier-intel-entry');
  await expect(entry).toBeVisible({ timeout: 30_000 });
  await entry.click();

  const workbench = page.locator('.orbit-intel-workbench');
  await expect(workbench).toBeVisible({ timeout: 30_000 });
  await expect(workbench.locator('.intel-bluf-copy h2')).toContainText('加来');
  await expect(workbench).toContainText('Admiralty B2');
  await expect(workbench.locator('.intel-indicator')).toHaveCount(6);
  await expect(workbench.locator('canvas').first()).toBeVisible();
  await expect(workbench.locator('.intel-sticky-shell')).toBeVisible();
  await expect(workbench.locator('.react-flow__node').first()).toBeVisible({ timeout: 20_000 });
  await expect(workbench.locator('.intel-wordcloud-svg')).toBeVisible();
  await expect(workbench.locator('.intel-topic-matrix .analysis-chart-canvas canvas').first()).toBeVisible();
  await expect(workbench.locator('.intel-minimap-canvas')).toBeVisible();
  expect(await page.evaluate(() => window.ORBIT_MAP_API.debugState().intelEntities)).toBeGreaterThan(0);

  // 章节导航写入 URL，刷新或分享后能回到同一节。
  await workbench.getByRole('button', { name: /原文/ }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get('wsec')).toBe('reports');

  await workbench.locator('.intel-source-list button').first().click();
  await expect(workbench.locator('.intel-filter-row').first()).toContainText('正在查看来源');
  await expect.poll(() => new URL(page.url()).searchParams.get('wsrc')).toBeTruthy();
  await workbench.getByRole('button', { name: '清除筛选' }).first().click();

  // 词云词条按报告正文筛选；第一个高频词至少覆盖两份报告。
  await workbench.locator('.intel-word-bars button').first().click();
  await expect(workbench.locator('.intel-filter-row').first()).toContainText('关键词');
  await expect.poll(() => new URL(page.url()).searchParams.get('wword')).toBeTruthy();
  await expect(workbench.locator('.intel-report')).toHaveCount(4);
  await workbench.getByRole('button', { name: '清除筛选' }).first().click();

  await workbench.locator('.intel-sticky-head .ant-segmented-item').nth(1).click();
  await expect.poll(() => new URL(page.url()).searchParams.get('wm')).toBe('review');
  await expect(workbench.locator('.intel-hindsight')).toBeVisible();
  await expect(workbench).toContainText('欺骗行动“坚韧”取得显著效果');

  await workbench.locator('.orbit-intel-close').click();
  await expect(workbench).toHaveCount(0);
  expect(await page.evaluate(() => window.ORBIT_MAP_API.debugState().intelEntities)).toBe(0);
});

test('intel mode aggregates the case archive and filters down to one case', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => document.querySelector('.orbit-boot')?.classList.contains('ready'), null, { timeout: 90_000 });
  await expect(page.locator('.view-switcher')).toBeVisible();
  await page.locator('.view-switcher .ant-segmented-item', { hasText: '情报模式' }).click();

  const mode = page.locator('.orbit-intel-mode');
  await expect(mode).toBeVisible({ timeout: 20_000 });
  await expect(mode).toContainText('情报判断实验室');
  await expect(mode.locator('.intel-mode-metric')).toHaveCount(6);
  await expect(mode.locator('.intel-mode-panel')).toHaveCount(6);
  await expect(mode.locator('.intel-mode-panel canvas').first()).toBeVisible({ timeout: 30_000 });

  // 选中单份卷宗后，六个指标与全部图表使用同一份筛选结果。
  await mode.locator('.intel-mode-cases button', { hasText: '珍珠港' }).click();
  await expect(mode.locator('.intel-mode-metric b').first()).toHaveText('1案');
  await expect(mode.locator('.intel-mode-metric b').nth(1)).toHaveText('6份');
  await expect(mode.locator('.intel-mode-cases button.active')).toContainText('珍珠港');

  await mode.locator('.intel-mode-survival .ant-segmented-item', { hasText: '报告时延' }).click();
  await mode.locator('.intel-mode-parallel .ant-segmented-item', { hasText: '情景空间' }).click();
  await expect(mode.locator('.intel-mode-panel canvas').first()).toBeVisible();

  await mode.getByRole('button', { name: /打开《珍珠港》卷宗/ }).click();
  const workbench = page.locator('.orbit-intel-workbench');
  await expect(workbench).toBeVisible({ timeout: 30_000 });
  await workbench.locator('.orbit-intel-close').click();
  await expect(workbench).toHaveCount(0);
});

test('intel mode projects source nodes into a 3D flow over the battlefield', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => document.querySelector('.orbit-boot')?.classList.contains('ready'), null, { timeout: 90_000 });
  await page.locator('.view-switcher .ant-segmented-item', { hasText: '情报模式' }).click();

  const mode = page.locator('.orbit-intel-mode');
  await expect(mode).toBeVisible({ timeout: 20_000 });
  await mode.locator('.intel-mode-view-switch .ant-segmented-item', { hasText: '3D 流向' }).click();
  await expect(mode).toHaveClass(/intel-flow-mode/);
  await expect(mode.locator('.intel-flow-case-card')).toBeVisible({ timeout: 20_000 });
  await expect(mode.locator('.intel-flow-sources li').first()).toBeVisible();

  // Cesium 侧应生成每个来源一条弧线，以及战场信标与情报包。
  await expect.poll(() => page.evaluate(() => window.ORBIT_MAP_API?.debugState?.().intelFlowEntities ?? 0),
    { timeout: 30_000 }).toBeGreaterThan(10);
  const flow = await page.evaluate(() => window.ORBIT_MAP_API.debugState());
  expect(flow.intelFlowArcs).toBeGreaterThanOrEqual(4);

  await mode.locator('.intel-mode-cases button', { hasText: '库尔斯克' }).click();
  await expect(mode.locator('.intel-flow-case-card h2')).toContainText('库尔斯克');
  await expect.poll(() => page.evaluate(() => window.ORBIT_MAP_API.debugState().intelFlowCase)).toBe('kursk-1943');

  await mode.locator('.intel-mode-view-switch .ant-segmented-item', { hasText: '统计仪表' }).click();
  await expect(mode).not.toHaveClass(/intel-flow-mode/);
  await expect.poll(() => page.evaluate(() => window.ORBIT_MAP_API.debugState().intelFlowEntities)).toBe(0);
  expect(await page.evaluate(() => window.ORBIT_MAP_API.debugState().layers.frontlines)).toBe(true);
  await expect(mode.locator('.intel-mode-metric')).toHaveCount(6);
});

test('story mode walks through the ten stops and moves the timeline', async ({ page }) => {
  await ready(page);
  await page.getByRole('button', { name: '故事模式' }).click();
  const story = page.locator('.orbit-story');
  await expect(story).toBeVisible();
  await expect(story.locator('.orbit-story-body small')).toHaveText('1937-07');
  await expect(page.locator('.orbit-timeline-date strong')).toHaveText('1937-07');

  await story.getByRole('button', { name: '下一步' }).click();
  await expect(story.locator('.orbit-story-body small')).toHaveText('1938-03');
  await expect(page.locator('.orbit-timeline-date strong')).toHaveText('1938-03');

  await story.getByRole('button', { name: '退出故事模式' }).click();
  await expect(story).toHaveCount(0);
});

test('share links restore the month and selected event', async ({ page }) => {
  await page.goto('/?m=1942-06&e=wa-midway_b');
  await page.waitForFunction(() => Boolean(window.ORBIT_MAP_API && window.__ORBIT_VIEWER__), null, { timeout: 90_000 });
  await expect(page.locator('.orbit-timeline-date strong')).toHaveText('1942-06');
  await expect(page.locator('.orbit-dossier-panel')).toContainText('中途岛海战');
  await page.waitForFunction(() => window.ORBIT_MAP_API.debugState?.().history === '19420630', null, { timeout: 90_000 });
});

test('map export downloads a PNG', async ({ page }) => {
  await ready(page);
  const download = page.waitForEvent('download', { timeout: 30_000 });
  await page.getByRole('button', { name: '导出地图' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('orbit-1944-06.png');
});

test('timeline playback advances the month automatically', async ({ page }) => {
  await ready(page);
  const label = page.locator('.orbit-timeline-date strong');
  const playButton = page.locator('.orbit-timeline-controls button').first();
  await expect(label).toHaveText('1944-06');
  await playButton.click();
  // 无头 SwiftShader 下 Cesium 逐帧渲染很慢，月份推进可能被主线程阻塞数秒。
  await expect(label).not.toHaveText('1944-06', { timeout: 20_000 });
  await playButton.click();
  await expect(playButton).toHaveText(/播\s*放/);
  // 暂停后月份不应继续自行前进。
  const paused = await label.textContent();
  await page.waitForTimeout(1_200);
  await expect(label).toHaveText(paused);
});

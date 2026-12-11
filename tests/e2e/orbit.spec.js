import { expect, test } from '@playwright/test';

async function ready(page) {
  await page.goto('/');
  // 无头 SwiftShader 首次编译 Cesium 着色器可能超过 15 秒，给画布更宽的等待窗口。
  await expect(page.locator('#cesiumContainer canvas')).toBeVisible({ timeout: 45_000 });
  await page.waitForFunction(() => Boolean(window.ORBIT_MAP_API && window.__ORBIT_VIEWER__), null, { timeout: 40_000 });
  // 等 React 初始的 1944-06 截面和国界纹理都应用完毕，避免和用例里的时间跳转互相覆盖。
  // 无头 SwiftShader 下首次纹理构建可能超过 40 秒，因此这里同时等待 features。
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API.debugState?.();
    return state?.history === '19440630' && state.features > 0;
  }, null, { timeout: 60_000 });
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

test('strategic layer shows cities, railways, airfields, factories and operation arrows', async ({ page }) => {
  await page.goto('/?m=1944-06&p=military');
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

test('strategic facilities and operation arrows follow the selected month', async ({ page }) => {
  await page.goto('/?m=1941-12&p=military');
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

test('political preset uses faction colors and opens a country dossier', async ({ page }) => {
  await page.goto('/?m=1938-04&p=political');
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19380430' && state.features > 0;
  }, null, { timeout: 40_000 });
  await expect(page.locator('.map-legend')).toContainText('轴心国');
  await expect(page.locator('.map-legend')).toContainText('共产国际');
  const detail = await page.evaluate(() => window.ORBIT_MAP_API.describeCountryAt(13.4, 52.5));
  expect(detail?.name).toBe('Germany (Prussia)');
  expect(detail?.faction).toBe('axis');
  await page.evaluate(detail => window.dispatchEvent(new CustomEvent('orbit:select-country', { detail })), detail);
  const dossier = page.locator('.orbit-country-dossier');
  await expect(dossier).toContainText('纳粹德国');
  await expect(dossier).toContainText('阿道夫·希特勒');
  await expect(dossier).toContainText('660 万');
  await page.getByText('军事战线', { exact: true }).click();
  await expect(page.locator('.map-legend')).toContainText('战事节点');
  await expect(page.locator('.map-legend')).not.toContainText('主权国界');
});

test('faction-switching countries are marked on the political map', async ({ page }) => {
  await page.goto('/?m=1943-10&p=political');
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19431031' && state.factionMarkers > 0;
  }, null, { timeout: 40_000 });
  const markers = await page.evaluate(() =>
    window.__ORBIT_VIEWER__.entities.values
      .filter(entity => entity.name?.startsWith('阵营变更'))
      .map(entity => entity.name));
  expect(markers).toContain('阵营变更 · 意大利');
  await expect(page.locator('.map-legend')).toContainText('本月阵营变更');
});

test('archive clamps pre-1937 links to the first CShapes snapshot', async ({ page }) => {
  await page.goto('/?m=1934-06&p=political');
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19370131';
  }, null, { timeout: 40_000 });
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

test('intel workbench opens a case file with network, filters and review mode', async ({ page }) => {
  await page.goto('/?m=1944-06&p=intel&e=wa-normandy_b');
  await page.waitForFunction(() => Boolean(window.ORBIT_MAP_API && window.__ORBIT_VIEWER__), null, { timeout: 60_000 });
  await page.waitForFunction(() => {
    const state = window.ORBIT_MAP_API?.debugState?.();
    return state?.history === '19440630';
  }, null, { timeout: 60_000 });
  // 带情报预设和情报事件的分享链接会直接打开工作台，档案入口仍在抽屉后面。
  const entry = page.locator('.orbit-dossier-intel-entry');
  await expect(entry).toHaveCount(1, { timeout: 30_000 });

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
  await page.goto('/?m=1942-06&e=wa-midway_b&p=military');
  await page.waitForFunction(() => Boolean(window.ORBIT_MAP_API && window.__ORBIT_VIEWER__), null, { timeout: 40_000 });
  await expect(page.locator('.orbit-timeline-date strong')).toHaveText('1942-06');
  await expect(page.locator('.orbit-dossier-panel')).toContainText('中途岛海战');
  await page.waitForFunction(() => window.ORBIT_MAP_API.debugState?.().history === '19420630', null, { timeout: 40_000 });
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

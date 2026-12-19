import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

// 构建后的体积预算：主包允许拆分，但所有 JS 的压缩总量必须有上限，
// 避免新增图表或数据层后悄无声息地膨胀。
// 情报工作台是独立懒加载分块，React Flow、Leaflet、visx 与 MiniSearch 只在打开卷宗时下载；
// 预算随这些能力上调，但首屏主包仍应保持在 2 MiB 以内。
const directory = new URL('../dist/assets/', import.meta.url);
const files = readdirSync(directory).filter(file => file.endsWith('.js'));
const initialFiles = files.filter(file => /^index-/.test(file));
let raw = 0;
let gzip = 0;
let initialRaw = 0;
let initialGzip = 0;
for (const file of files) {
  const path = new URL(file, directory);
  const size = statSync(path).size;
  const compressed = gzipSync(readFileSync(path)).length;
  raw += size;
  gzip += compressed;
  if (initialFiles.includes(file)) {
    initialRaw += size;
    initialGzip += compressed;
  }
}
// 33 份情报卷宗把数据层扩大到原来的三倍，总预算随之上调；
// 首屏主包仍保持 2 MiB 上限，卷宗与图表继续走懒加载分块。
const budget = { raw: 3.35 * 1024 * 1024, gzip: 1.03 * 1024 * 1024, initialRaw: 2.0 * 1024 * 1024 };
console.log(`JS bundle: ${(raw / 1024).toFixed(0)} KiB raw · ${(gzip / 1024).toFixed(0)} KiB gzip (${files.length} files)`);
console.log(`Initial JS: ${(initialRaw / 1024).toFixed(0)} KiB raw · ${(initialGzip / 1024).toFixed(0)} KiB gzip (${initialFiles.length} files)`);
if (raw > budget.raw || gzip > budget.gzip || initialRaw > budget.initialRaw) {
  console.error(`Bundle budget exceeded: raw ≤ ${(budget.raw / 1024).toFixed(0)} KiB, gzip ≤ ${(budget.gzip / 1024).toFixed(0)} KiB, initial raw ≤ ${(budget.initialRaw / 1024).toFixed(0)} KiB`);
  process.exit(1);
}

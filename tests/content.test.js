'use strict';
/**
 * 内容完整性校验
 * 六个区域、十二张碎片、三个结局、终局动线：这些都是玩法契约，缺一条就无法通关。
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8');

test('六个区域按 1～6 编号声明', () => {
  const regionBlock = html.slice(html.indexOf('const REGIONS = {'), html.indexOf('const REGIONS = {') + 40000);
  for (let i = 1; i <= 6; i++) {
    assert.match(regionBlock, new RegExp(`\\n  ${i}: \\{`), `缺少区域 ${i}`);
  }
});

test('六个区域标题与关卡设计一致', () => {
  const titles = [
    '前厅 · 扭曲之门',
    '档案室 · 纸之迷宫',
    '回廊 · 无尽头',
    '实验室 · 腐蚀温室',
    '重型收容区 · 不灭牢笼',
    '闸门 · 记忆之庭',
  ];
  titles.forEach((t) => assert.ok(html.includes(`title: '${t}'`), `缺少区域标题 ${t}`));
});

test('每个区域都声明出生点与 HUD 提示', () => {
  const spawns = html.match(/spawn: \{ x: \d+, y: \d+ \}/g) || [];
  const hints = html.match(/hudHint: '/g) || [];
  assert.ok(spawns.length >= 6, `出生点只有 ${spawns.length} 个`);
  assert.ok(hints.length >= 6, `HUD 提示只有 ${hints.length} 条`);
});

test('区域三的三盏应急灯有明确顺序', () => {
  assert.match(html, /id:'sw1', kind:'switch', order:1/);
  assert.match(html, /id:'sw2', kind:'switch', order:2/);
  assert.match(html, /id:'sw3', kind:'switch', order:3/);
});

test('区域六四段记忆以逆时针动线排布：左上 → 左下 → 右下 → 右上', () => {
  assert.match(html, /x:600,\s*y:\s*140,\s*r:46,\s*id:'mem1', kind:'memory', idx:1/);
  assert.match(html, /x:600,\s*y:\s*1290,\s*r:46,\s*id:'mem2', kind:'memory', idx:2/);
  assert.match(html, /x:1300,\s*y:\s*1200,\s*r:46,\s*id:'mem3', kind:'memory', idx:3/);
  assert.match(html, /x:820,\s*y:\s*300,\s*r:46,\s*id:'mem4', kind:'memory', idx:4/);
  // 记忆闸的落点必须与第四段记忆同处一室，否则无法压制
  assert.match(html, /const MEM_ZONE = \{x:900, y:250, w:300, h:260\}/);
});

test('十二张碎片编号连续', () => {
  for (let i = 1; i <= 12; i++) {
    assert.match(html, new RegExp(`frag${i}:\\s*${i}`), `缺少碎片编号 frag${i}`);
  }
});

test('十二张碎片都有正文，且不是占位文字', () => {
  const block = html.slice(html.indexOf('const FRAG_TEXT = {'), html.indexOf('const FRAG_TEXT = {') + 12000);
  for (let i = 1; i <= 12; i++) {
    const re = new RegExp(`frag${i}:\\s*\\n?\\s*'([\\s\\S]*?)',\\n`);
    const m = block.match(re);
    assert.ok(m, `碎片 frag${i} 缺少正文`);
    assert.ok(m[1].replace(/\\n/g, '').length >= 20, `碎片 frag${i} 正文过短`);
  }
});

test('三个结局齐备且标签与设计一致', () => {
  assert.match(html, /normal: \{[\s\S]{0,120}title: '失 忆 的 出 口'/);
  assert.match(html, /true: \{[\s\S]{0,120}title: '收 容 协 议'/);
  assert.match(html, /hidden: \{[\s\S]{0,120}title: '这 里 很 安 全'/);
  assert.match(html, /ENDING_LABEL = \{ normal:'失忆的出口', true:'收容协议', hidden:'这里很安全' \}/);
});

test('结局判定：集齐十二张进真相结局，否则普通结局，隐藏结局独立入口', () => {
  assert.match(html, /triggerEnding\(Player\.frag >= 12 \? 'true' : 'normal'\)/);
  assert.match(html, /triggerEnding\('hidden'\)/);
});

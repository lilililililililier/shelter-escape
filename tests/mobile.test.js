'use strict';
/**
 * 移动端适配校验
 * 手机版是独立构建：虚拟摇杆、点击转向、靠近才可交互、强制横屏，四项都不能缺。
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const mobile = fs.readFileSync(path.join(ROOT, 'mobile.html'), 'utf8');
const desktop = fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8');

test('手机版是自包含的单文件页面', () => {
  assert.match(mobile, /^<!DOCTYPE html>/i);
  assert.equal((mobile.match(/<script\s+src=/g) || []).length, 0);
  assert.equal((mobile.match(/<link[^>]+stylesheet/gi) || []).length, 0);
});

test('虚拟摇杆由底盘与摇杆头两层构成', () => {
  assert.match(mobile, /id="joy"/);
  assert.match(mobile, /id="joy-base"/);
  assert.match(mobile, /id="joy-stick"/);
  assert.match(mobile, /const JOY_R = 52/);
});

test('右下角提供互动 / 奔跑 / 闪光 / 眨眼四个动作键', () => {
  ['btn-act', 'btn-run', 'btn-flash', 'btn-blink'].forEach((id) => {
    assert.match(mobile, new RegExp(`id="${id}"`), `缺少触屏按钮 #${id}`);
  });
});

test('提供暂停键与强制全屏入口', () => {
  assert.match(mobile, /id="btn-pause"/);
  assert.match(mobile, /id="btn-force"/);
});

test('竖屏时给出旋转提示而非直接开打', () => {
  assert.match(mobile, /id="rotate"/);
  assert.match(mobile, /orientation/);
  assert.match(mobile, /横屏/);
});

test('全部操作走触屏事件，未依赖键鼠', () => {
  assert.match(mobile, /addEventListener\('touchstart'/);
  assert.match(mobile, /addEventListener\('touchmove'/);
  assert.match(mobile, /addEventListener\('touchend'/);
});

test('排行榜与三档难度在手机版中保留', () => {
  assert.match(mobile, /id="rank"/);
  assert.match(mobile, /id="rank-list"/);
  assert.match(mobile, /class="menu-btn diff-btn/);
  assert.match(mobile, /DIFF_CN = \{ easy:'简单', normal:'普通', hard:'困难' \}/);
});

test('手机版与电脑版共享同一套核心数值', () => {
  const pick = (src, re) => {
    const m = src.match(re);
    assert.ok(m, `常量缺失：${re}`);
    return m[1];
  };
  [
    [/const W = (\d+), H = 720/, /const W = (\d+), H = 720/],
    [/S173_JUMP_IVL = (\d+)/, /S173_JUMP_IVL = (\d+)/],
    [/S682_TRAP_TIME = (\d+)/, /S682_TRAP_TIME = (\d+)/],
    [/HARD_EXTRA_CHANCE = ([\d.]+)/, /HARD_EXTRA_CHANCE = ([\d.]+)/],
    [/BLINK_FULL = (\d+)/, /BLINK_FULL = (\d+)/],
  ].forEach(([a, b]) => {
    assert.equal(pick(mobile, a), pick(desktop, b), `手机版与电脑版数值不一致：${a}`);
  });
});

test('只有走近可交互物时才允许触发互动', () => {
  const m = mobile.match(/function tryInteract\(\)\{[\s\S]{0,400}/);
  assert.ok(m, '缺少 tryInteract');
  assert.match(m[0], /dist2\(Player\.x,\s*Player\.y,\s*it\.x,\s*it\.y\)\s*<=\s*it\.r\*it\.r/);
});

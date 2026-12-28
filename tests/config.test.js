'use strict';
/**
 * 配置与数值校验
 * 难度参数、怪物常量、理智规则都是可调项，这里锁住对外承诺的默认值。
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8');
const num = (re, fallback) => {
  const m = html.match(re);
  return m ? Number(m[1]) : fallback;
};

test('默认难度为普通', () => {
  assert.match(html, /const Difficulty = \{[\s\S]{0,80}mode: 'normal'/);
});

test('三档难度的中文名与内部键一一对应', () => {
  assert.match(html, /DIFF_CN = \{ easy:'简单', normal:'普通', hard:'困难' \}/);
});

test('理智消耗速度滑杆对应 0.5×～2.0×', () => {
  assert.match(html, /id="san-speed" min="50" max="200" value="100"/);
  assert.match(html, /Difficulty\.sanitySpeed = \$\('san-speed'\)\.value \/ 100/);
});

test('理智规则：刷新三档齐备，且被动消耗受难度倍率影响', () => {
  assert.match(html, /sanityRefresh: 'partial'/);
  assert.match(html, /Difficulty\.sanityRefresh === 'full'/);
  assert.match(html, /Difficulty\.sanityRefresh === 'none'/);
  assert.match(html, /Player\.san = clamp\(Player\.san - dt\*0\.00012\*Difficulty\.sanitySpeed/);
});

test('SCP-173：瞬移间隔 460ms、单次 185px、即死距离 62px', () => {
  assert.equal(num(/S173_JUMP_IVL = (\d+)/), 460);
  assert.equal(num(/S173_JUMP_DIST = (\d+)/), 185);
  assert.equal(num(/S173_ATTACK = (\d+)/), 62);
});

test('SCP-096：面部暴露 700ms 触发狂暴、接触距离 44px', () => {
  assert.equal(num(/S096_EXPOSE_MAX = (\d+)/), 700);
  assert.equal(num(/S096_CONTACT = (\d+)/), 44);
});

test('SCP-106：灯光逼退半径 150px、抓取距离 36px', () => {
  assert.equal(num(/S106_LIGHT_RANGE = (\d+)/), 150);
  assert.equal(num(/S106_CONTACT = (\d+)/), 36);
});

test('SCP-682：蓄力前摇 800ms、闸板压制 18000ms', () => {
  assert.equal(num(/S682_CHARGE_WINDUP = (\d+)/), 800);
  assert.equal(num(/S682_TRAP_TIME = (\d+)/), 18000);
});

test('视野与眨眼的基础常量保持稳定', () => {
  assert.equal(num(/const VIEW_DIST = (\d+)/), 560);
  assert.equal(num(/const CONE_HALF = ([\d.]+)/), 0.62);
  assert.equal(num(/const BLINK_TIME = (\d+)/), 400);
  assert.equal(num(/const BLINK_FULL = (\d+)/), 4500);
});

test('困难模式的额外怪物按 50% 概率追加', () => {
  assert.match(html, /HARD_EXTRA_CHANCE = 0\.5/);
  assert.match(html, /HARD_EXTRAS = \{/);
});

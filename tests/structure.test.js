'use strict';
/**
 * 结构与入口校验
 * 只读源码，不需要浏览器：确认交付物完整、入口分流正确、面板与资源不缺件。
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('入口页是合法的 HTML 文档', () => {
  const html = read('index.html');
  assert.match(html, /^<!DOCTYPE html>/i);
  assert.match(html, /<html lang="zh-CN">/);
  assert.match(html, /<\/html>\s*$/);
});

test('入口页对触屏设备分流到手机版', () => {
  const html = read('index.html');
  assert.match(html, /ontouchstart/);
  assert.match(html, /maxTouchPoints/);
  assert.match(html, /location\.replace\('mobile\.html'\)/);
});

test('入口页提供电脑版、手机版、作品简介三个入口', () => {
  const html = read('index.html');
  ['game.html', 'mobile.html', 'about.html'].forEach((href) => {
    assert.ok(html.includes(`href="${href}"`), `缺少入口 ${href}`);
  });
});

test('电脑版是自包含的单文件页面', () => {
  const html = read('game.html');
  assert.match(html, /^<!DOCTYPE html>/i);
  assert.match(html, /<\/html>\s*$/);
  // 单文件意味着：没有外部脚本、没有外部样式表
  assert.equal((html.match(/<script\s+src=/g) || []).length, 0);
  assert.equal((html.match(/<link[^>]+stylesheet/gi) || []).length, 0);
});

test('电脑版只有一个脚本块与一个样式块', () => {
  const html = read('game.html');
  assert.equal((html.match(/<script/g) || []).length, 1);
  assert.equal((html.match(/<style/g) || []).length, 1);
});

test('电脑版包含主画布与眨眼特效画布', () => {
  const html = read('game.html');
  assert.match(html, /<canvas id="game"/);
  assert.match(html, /<canvas id="blink-fx"/);
});

test('逻辑画布尺寸为 1280×720', () => {
  const html = read('game.html');
  assert.match(html, /const W = 1280, H = 720/);
});

test('九个主面板齐备', () => {
  const html = read('game.html');
  const panels = ['menu', 'pause', 'howto', 'death', 'clear', 'guide', 'ending', 'rank', 'read-panel'];
  panels.forEach((id) => {
    assert.ok(html.includes(`id="${id}"`), `缺少面板 #${id}`);
  });
});

test('主菜单四个按钮齐备', () => {
  const html = read('game.html');
  ['btn-start', 'btn-rank', 'btn-howto', 'btn-settings'].forEach((id) => {
    assert.ok(html.includes(`id="${id}"`), `缺少按钮 #${id}`);
  });
});

test('作品简介页指向在线试玩与仓库地址', () => {
  const html = read('about.html');
  assert.match(html, /在\s*线\s*试\s*玩/);
  assert.match(html, /https:\/\/lilililililililier\.github\.io\/bu-gan-zha-yan\//);
  assert.match(html, /https:\/\/github\.com\/lilililililililier\/bu-gan-zha-yan/);
});

test('排行榜数据文件的形状为总榜 + 六关分榜', () => {
  const raw = read('rank.json');
  const data = JSON.parse(raw);
  assert.ok(Array.isArray(data.all));
  assert.ok(Array.isArray(data.levels));
  assert.equal(data.levels.length, 6);
});

test('仓库不包含构建产物与依赖目录', () => {
  ['node_modules', 'dist', 'build'].forEach((dir) => {
    assert.equal(fs.existsSync(path.join(ROOT, dir)), false, `不应提交 ${dir}/`);
  });
});

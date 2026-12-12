import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { frameMetrics } from '../lib/art.mjs';
import { tableProblems } from '../lib/i18n.mjs';
import { loadPackage, openBrowser, pressStart, serve } from '../lib/runtime.mjs';

const cli = fileURLToPath(new URL('../ga.mjs', import.meta.url));
const examples = {
  plain: {
    opening: ['#goal', 'Harvest 9 crops before frost.', '霜冻前收获 9 株。', '서리가 내리기 전에 작물 9개를 수확하세요.'],
    control: ['[data-ga-action="tend-plot-0"] .tag', 'Tend', '照料', '돌보기'],
    win: ['#hud', 'Harvest saved', '收成保住了', '수확 성공'],
    loss: ['#hud', 'Frost took the crop', '庄稼冻坏了', '서리가 내려 작물을 잃었습니다'],
  },
  realtime: {
    opening: ['#score', 'Sparks 0 / 4', '火花 0 / 4', '스파크 0 / 4'],
    control: ['#yard', 'Three lanes with sparks and striped barriers approaching a crossing.', '三条车道上的火花和条纹路障正接近道口。', '스파크와 줄무늬 차단기가 건널목으로 다가오는 3개 선로입니다.', 'aria-label'],
    win: ['#message', 'You cleared the yard.', '驶过了道岔场。', '조차장 통과 완료.'],
    loss: ['#message', 'You hit a barrier.', '撞上路障了。', '차단기에 충돌했습니다.'],
  },
  scene: {
    opening: ['#counter', 'Approach · 01/22', '入口 · 01/22', '진입 구역 · 01/22'],
    control: ['[data-ga-action="upper"]', 'Latch upper relay', '扣合上方继电器', '상단 릴레이 체결', 'aria-label'],
    win: ['#counter', 'Grid live', '电网已通', '전력망 가동'],
    loss: ['#counter', 'Line down', '线路中断', '회선 중단'],
  },
  '3d': {
    opening: ['#brief', 'Disable the scout', '击落巡逻机', '볼트 3발로 정찰기를 무력화한 뒤'],
    control: ['[data-ga-action="forward"]', 'Forward', '前进', '전진', 'aria-label'],
    win: ['#brief', 'Relay secured', '中继站已占领', '릴레이 확보 완료'],
    loss: ['#brief', 'Armor lost', '装甲耗尽', '장갑 파괴됨'],
  },
};

function expectCopy(page, example, lang) {
  const [selector, en, zh, ko, attr] = example;
  const expected = lang === 'en' ? en : lang === 'ko' ? ko : zh;
  return page.waitForFunction(({ selector, expected, attr }) => {
    const el = document.querySelector(selector);
    const copy = attr ? el?.getAttribute(attr) : el?.textContent;
    return copy?.includes(expected);
  }, { selector, expected, attr });
}

async function assertMobileFit(page) {
  assert.deepEqual((await frameMetrics(page)).textOverlaps, []);
  const clipped = await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const clipped = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!node.textContent.trim() || el.closest('script, style, [hidden]')) continue;
      const style = getComputedStyle(el);
      if (style.visibility !== 'visible' || Number(style.opacity) <= 0.05) continue;
      range.selectNodeContents(node);
      if ([...range.getClientRects()].some((r) => r.width > 1 && r.height > 1
          && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1))) {
        clipped.push(node.textContent.trim());
      }
    }
    return clipped;
  });
  assert.deepEqual(clipped, []);
}

test('fresh starters localize phone layouts, controls and both endings without changing game state', async (t) => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'ga-starter-i18n-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const browser = await openBrowser();
  t.after(() => browser.close());

  for (const [engine, copy] of Object.entries(examples)) {
    await t.test(engine, async () => {
      const dir = path.join(tmp, engine);
      const args = [cli, 'init', dir, '--engine', engine, '--id', 'starter-i18n', '--title', 'Starter test'];
      if (engine === 'plain') args.push('--title-zh', '起步测试');
      execFileSync(process.execPath, args);
      assert.deepEqual(tableProblems(loadPackage(dir)), []);
      const server = await serve(dir);
      const runs = [];
      try {
        for (const lang of ['ko', 'en', 'zh-CN']) {
          const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
          const errors = [];
          page.on('pageerror', (error) => errors.push(error.message));
          try {
            if (engine === 'scene') {
              // The first line changes after 2.3 seconds. Observe it even if
              // the driver is still measuring the rest of the opening screen.
              await page.addInitScript(() => {
                const observer = new MutationObserver(() => {
                  const line = document.querySelector('#bubble[data-ga-life-speech]:not([hidden]) #line');
                  if (!line) return;
                  window.sceneOpeningLine = line.textContent;
                  observer.disconnect();
                });
                observer.observe(document, { subtree: true, attributes: true, attributeFilter: ['data-ga-life-speech'] });
              });
            }
            const fast = engine === 'realtime' || engine === '3d' ? '&fast=1' : '';
            await page.goto(`${server.base}/game/index.html?lang=${lang}&seed=7${fast}`);
            await page.waitForFunction(() => window.__GA__?.version === 1);
            assert.equal(await page.locator('html').getAttribute('lang'), lang);
            assert.equal(/\p{Script=Han}/u.test(await page.title()), lang === 'zh-CN');
            await expectCopy(page, copy.opening, lang);
            await expectCopy(page, copy.control, lang);
            await assertMobileFit(page);

            if (engine === 'plain') {
              await page.evaluate(() => {
                window.__GA__.step('tend-plot-0');
              });
              await expectCopy(page, ['#ceremony', 'Harvest!', '丰收！', '수확!'], lang);
            }
            if (engine === 'scene') {
              await page.waitForFunction(() => window.sceneOpeningLine !== undefined);
              assert.equal(await page.evaluate(() => window.sceneOpeningLine),
                lang === 'en' ? 'Match the open ports.' : lang === 'ko' ? '열린 포트를 맞추세요.' : '对准两处接口。');
              assert.equal(await pressStart(page), true);
              await page.getByRole('button', { name: lang === 'en' ? 'Talk to keeper' : lang === 'ko' ? '역무원과 대화' : '和站务员说话' }).tap();
              await expectCopy(page, ['#line', 'ports meet.', '接口对齐了。', '포트가 맞물립니다.'], lang);
              await page.evaluate(() => {
                const G = window.__GA__;
                for (let i = 0; i < 6; i++) {
                  G.step(G.legalActions().find((action) => G.actionTags(action).includes('K1:follow')));
                }
              });
              await expectCopy(page, ['#stamp', 'SECTOR LIVE', '本区通电', '구역 통전'], lang);
              await assertMobileFit(page);
            }

            const winning = await page.evaluate((engine) => {
              const G = window.__GA__;
              for (let i = 0; i < 150 && G.status() === 'playing'; i++) {
                const s = G.state();
                if (engine === 'plain') {
                  const plot = s.plots.reduce((ripe, candidate) => candidate.growth > ripe.growth ? candidate : ripe);
                  G.step(s.waterLeft ? `tend-${plot.id}` : 'wait');
                }
                if (engine === 'scene') G.step(G.legalActions().find((action) => G.actionTags(action).includes('K1:follow')));
                if (engine === 'realtime') {
                  const { spark } = s.waves[s.nextWave];
                  G.step(s.lane < spark ? 'right' : s.lane > spark ? 'left' : 'wait');
                }
                if (engine === '3d') {
                  const pulse = G.legalActions().find(({ id }) => id === 'pulse');
                  if (s.scout.hp) G.step('fire');
                  else if (s.z > -2) G.step('forward');
                  else if (pulse && G.actionTags(pulse).includes('K1:follow')) G.step(pulse);
                  else G.step('wait');
                }
              }
              return { status: G.status(), state: G.state() };
            }, engine);
            assert.equal(winning.status, 'won');
            await expectCopy(page, copy.win, lang);
            await assertMobileFit(page);
            const losing = await page.evaluate(() => {
              const G = window.__GA__;
              G.reset(7);
              for (let i = 0; i < 150 && G.status() === 'playing'; i++) G.step('wait');
              return { status: G.status(), state: G.state() };
            });
            assert.equal(losing.status, 'lost');
            await expectCopy(page, copy.loss, lang);
            await assertMobileFit(page);
            await page.evaluate(() => {
              const game = window.__GA__;
              for (let run = 0; run < 4; run++) {
                game.reset(7);
                for (let i = 0; i < 150 && game.status() === 'playing'; i++) game.step('wait');
              }
            });
            assert.equal(await page.locator('[data-ga-history] li:visible').count(), 5);
            await assertMobileFit(page);
            assert.deepEqual(errors, []);
            runs.push({ winning, losing });
          } finally {
            await page.close();
          }
        }
        assert.deepEqual(runs[0], runs[1]);
      } finally {
        await server.close();
      }
    });
  }
});

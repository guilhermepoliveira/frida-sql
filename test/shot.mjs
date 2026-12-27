// Uso: node shot.mjs <script de passos .js> — abre o app num Chromium headless com tela de celular.
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const steps = (await import(process.argv[2])).default;
const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args.concat(['--autoplay-policy=no-user-gesture-required']), headless: true, defaultViewport: { width: 400, height: 860, deviceScaleFactor: Number(process.env.DSF || 1), isMobile: true, hasTouch: true } });
const page = await browser.newPage();
const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
fs.mkdirSync('/tmp/shots', { recursive: true });
const shot = async (n) => { await new Promise(r => setTimeout(r, 350)); await page.screenshot({ path: '/tmp/shots/' + n + '.png' }); console.log('shot', n); };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
try { await steps({ page, shot, sleep, errs }); } catch (e) { console.log('STEP ERROR', e.message); await shot('error'); }
console.log('ERRORS:', errs.length ? '\n' + errs.join('\n') : 'nenhum');
await browser.close();

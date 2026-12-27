import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const USER = 'zsiss';
const ROWS = [
  { file: 'stackdb', name: 'StackDB', text: 'Free hosting for Discord bots' },
  { file: 'website', name: 'notzz.codes', text: 'My website' },
  { file: 'discord', name: 'Discord', text: 'Join the community' },
  { file: 'coffee', name: 'Buy me a coffee', text: 'Support my work' },
];
const THEMES = {
  dark: { paper: '#0b0a0a', ink: '#f5f2ef', soft: '#a8a19c', line: '#2b2828', empty: '#1a1818', levels: ['#5a1015', '#8f121a', '#d81420', '#ff4a50'] },
  light: { paper: '#ffffff', ink: '#0b0a0a', soft: '#5f5955', line: '#dcd7d3', empty: '#efebe8', levels: ['#f3b6b8', '#e8686e', '#d81420', '#8f0a12'] },
};
const { eagle, box, black, sans } = JSON.parse(readFileSync(new URL('parts.json', import.meta.url), 'utf8'));
const out = new URL('../assets/', import.meta.url);
async function days(tries = 3) {
  const answer = await fetch(`https://github.com/users/${USER}/contributions`, { headers: { 'User-Agent': `${USER}-profile` }, signal: AbortSignal.timeout(20000) });
  const html = await answer.text();
  const found = [...html.matchAll(/<td[^>]*data-date="(\d{4}-\d\d-\d\d)"[^>]*data-level="([0-4])"/g)].map(([, date, level]) => ({ date, level: +level })).sort((a, b) => (a.date < b.date ? -1 : 1));
  if ((!answer.ok || found.length < 360) && tries > 1) {
    await new Promise((done) => setTimeout(done, 20000));
    return days(tries - 1);
  }
  if (!answer.ok || found.length < 360) throw new Error(`calendar: ${answer.status}, ${found.length} days`);
  return found;
}
function write(font, text, x, y, size, fill, letter = () => '') {
  let at = x;
  return [...text].map((char, i) => {
    const [width, d] = font[char], place = at;
    at += (width * size) / 1000;
    return d && `<g transform="translate(${place.toFixed(1)} ${y}) scale(${size / 1000})"><path d="${d}" fill="${fill}"${letter(i)}/></g>`;
  }).join('');
}

const wide = (font, text, size) => [...text].reduce((sum, char) => sum + (font[char][0] * size) / 1000, 0);

function hero(c, list) {
  const W = 1200, H = 800, size = 16, step = 20.6, left = 56, top = 612;
  const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay(), first = weekday(list[0].date);
  const at = (i) => [Math.floor((i + first) / 7), (i + first) % 7];
  const cells = list.map((day, i) => { const [x, y] = at(i); return `<rect x="${(left + x * step).toFixed(1)}" y="${(top + y * step).toFixed(1)}" width="${size}" height="${size}" rx="3" fill="${day.level ? c.levels[day.level - 1] : c.empty}" style="animation-delay:${(1.5 + x * 0.018 + y * 0.02).toFixed(2)}s"/>`; }).join('');
  let shown = -9;
  const months = list.map((day, i) => { const [x] = at(i); if (!day.date.endsWith('-01') || x - shown < 3 || x > 51) return ''; shown = x; return write(sans, new Date(`${day.date}T00:00:00Z`).toLocaleString('en', { month: 'short', timeZone: 'UTC' }), left + x * step, top - 14, 17, c.soft); }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Notzz. Software engineering. JavaScript, TypeScript, Python, Rust, C++.">
<style>
.eagle{transform-origin:735px 250px;animation:burst .7s cubic-bezier(.16,1.2,.3,1) .5s both}
.drop{animation:fall .5s cubic-bezier(.6,0,1,.6) both}
.slam{animation:slam .55s cubic-bezier(.16,1.1,.3,1) both}
.in{animation:in .6s ease-out 1.2s both}
.days rect{animation:in .4s ease-out both}
@keyframes fall{0%{transform:translateY(-300px);opacity:1}99%{transform:none;opacity:1}to{opacity:0}}
@keyframes burst{from{transform:scale(.05);opacity:0}to{transform:none;opacity:1}}
@keyframes slam{from{transform:translateY(360px);opacity:0}to{transform:none;opacity:1}}
@keyframes in{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.drop{opacity:0}}
</style>
<clipPath id="card"><rect width="${W}" height="${H}" rx="20"/></clipPath>
<g clip-path="url(#card)"><rect width="${W}" height="${H}" fill="${c.paper}"/>
<path class="drop" d="M735 205c14 24 22 36 22 49a22 22 0 0 1-44 0c0-13 8-25 22-49z" fill="#d81420"/>
<g class="eagle"><svg x="290" y="14" width="890" height="485" viewBox="${box}"><path d="${eagle}" fill="${c.ink}" fill-rule="evenodd"/></svg></g>
${write(black, 'Notzz', 48, 520, 216.3, c.ink, (i) => ` class="slam" style="animation-delay:${(0.75 + i * 0.075).toFixed(2)}s" stroke="${c.paper}" stroke-width="64" paint-order="stroke" stroke-linejoin="round"`)}
<g class="in"><rect x="806" y="426" width="44" height="5" fill="#d81420"/>${write(sans, 'Software engineering', 806, 474, 28, c.ink)}${write(sans, 'JavaScript, TypeScript, Python', 806, 512, 20, c.soft)}${write(sans, 'Rust, C++', 806, 540, 20, c.soft)}</g>
<g class="in">${months}</g><g class="days">${cells}</g></g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="19" fill="none" stroke="${c.line}" stroke-width="2"/></svg>\n`;
}
const row = (c, { name, text }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 418 52" role="img" aria-label="${name}: ${text}">
<style>.go{animation:go 2.4s ease-in-out infinite}@keyframes go{50%{transform:translateX(4px)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect x=".5" y=".5" width="417" height="51" rx="10" fill="${c.paper}" stroke="${c.line}"/>
${write(black, name, 18, 34.5, 24.0, c.ink)}
${write(sans, text, 368 - wide(sans, text, 13), 30.5, 13, c.soft)}
<path class="go" d="M380 26h15m-6-6 6 6-6 6" fill="none" stroke="#d81420" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`;

const list = await days();
mkdirSync(out, { recursive: true });
for (const [theme, c] of Object.entries(THEMES)) {
  writeFileSync(new URL(`card-${theme}.svg`, out), hero(c, list));
  for (const item of ROWS) writeFileSync(new URL(`${item.file}-${theme}.svg`, out), row(c, item));
}
console.log(`${list.length} days, ${list.filter((day) => day.level).length} with contributions`);

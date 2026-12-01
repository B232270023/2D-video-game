const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawnSync } = require('node:child_process');

const [type, outputDir] = process.argv.slice(2);
const workDir = path.join(__dirname, '../evidence');
const browser = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const screenshot = path.join(outputDir, type + '.png');
fs.mkdirSync(outputDir, { recursive: true });

const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
let width = 1152;
let height = 720;
let url = 'http://localhost:3000/';
if (type !== 'lab8-app') {
  const titles = {
    'lab8-build-cache': 'Lab 8 | Docker build cache',
    'lab9-deployment': 'Lab 9 | Kubernetes deployment',
    'lab9-self-healing': 'Lab 9 | Pod self-healing',
  };
  let lines;
  if (type === 'lab8-build-cache') {
    const read = (file) => fs.readFileSync(path.join(workDir, file), 'utf8').split(/\r?\n/);
    const relevant = (file) => {
      const log = read(file);
      return log.flatMap((line, index) =>
        /\] (COPY package\.json package-lock\.json \.\/|RUN npm ci --omit=dev|COPY \. \.)$/.test(line)
          ? [line, ...log.slice(index + 1).filter((next) =>
              next.startsWith(line.split(' ')[0] + ' ') && / (CACHED|DONE)( |$)/.test(next)).slice(0, 1)]
          : []);
    };
    lines = [
      'First build (dependency and source layers)',
      '$ docker build --progress=plain -t video-game-labs:1.0 .',
      ...relevant('build-first.txt'),
      '',
      'Changed public/index.html subtitle (source only)',
      '',
      'Second build (dependency cache reused)',
      '$ docker build --progress=plain -t video-game-labs:1.0 .',
      ...relevant('build-second.txt'),
      ...read('build-second.txt').filter((line) => /naming to docker\.io\/library\/video-game-labs:1\.0/.test(line)),
    ];
  } else {
    const file = type === 'lab9-deployment' ? 'deployment-output.txt' : 'self-healing-output.txt';
    lines = fs.readFileSync(path.join(workDir, file), 'utf8').trim().split(/\r?\n/);
  }
  const htmlLines = lines.map((line) => {
    const styling = line.startsWith('$ ') ? 'command' : /\b(CACHED|Running|Available)\b/.test(line) ? 'success' : '';
    return '<span class="' + styling + '">' + escape(line) + '</span>';
  }).join('\n');
  const template = '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>' + titles[type] + '</title>'
    + '<style>body{margin:0;padding:30px;background:#111b28;color:#e1eaf4;font:16px/1.5 "Cascadia Mono",Consolas,monospace}'
    + 'h1{font:600 23px/1.2 "Segoe UI",sans-serif;margin:0 0 5px} p{margin:0 0 19px;color:#b7c9db}'
    + 'pre{font:inherit;margin:0;padding:20px;background:#182536;border-radius:10px;border:1px solid #34465b;white-space:pre-wrap;overflow-wrap:anywhere}'
    + '.command{color:#9dc9ff}.success{color:#82e4b9}</style><h1>' + titles[type] + '</h1>'
    + '<p>Captured CLI output' + (type === 'lab8-build-cache' ? ' (layer excerpts)' : '') + '</p><pre>' + htmlLines + '</pre>';
  const index = path.join(workDir, type + '.html');
  fs.writeFileSync(index, template);
  url = pathToFileURL(index).href;
  width = 1320;
  height = 160 + lines.length * 24 + lines.reduce((extra, line) => extra + Math.max(0, Math.ceil(line.length / 121) - 1) * 24, 0);
}

const result = spawnSync(browser, [
  '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--user-data-dir=' + path.join(workDir, 'chrome-' + type), '--window-size=' + width + ',' + height,
  '--force-device-scale-factor=1', '--timeout=5000', '--screenshot=' + screenshot, url,
], { timeout: 45000, encoding: 'utf8', windowsHide: true });
if (result.error || result.status !== 0 || !fs.existsSync(screenshot)) throw new Error(String(result.error || result.stderr));
const png = fs.readFileSync(screenshot);
console.log(type + ': ' + png.readUInt32BE(16) + ' x ' + png.readUInt32BE(20) + ' / ' + png.length + ' bytes');



const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const sum = require('./sum');

function sendJson(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/health') {
    return sendJson(response, 200, { status: 'ok', hostname: os.hostname() });
  }
  if (url.pathname === '/api/sum') {
    const rawA = url.searchParams.get('a');
    const rawB = url.searchParams.get('b');
    const a = Number(rawA);
    const b = Number(rawB);
    if (!rawA?.trim() || !rawB?.trim() || !Number.isFinite(a) || !Number.isFinite(b)) {
      return sendJson(response, 400, { error: 'Хоёр хүчинтэй тоо оруулна уу.' });
    }
    const result = sum(a, b);
    if (!Number.isFinite(result)) {
      return sendJson(response, 400, { error: 'Нийлбэр тоон хязгаараас хэтэрлээ.' });
    }
    return sendJson(response, 200, { a, b, result, hostname: os.hostname() });
  }
  if (url.pathname === '/') {
    fs.readFile(path.join(__dirname, 'public', 'index.html'), (error, content) => {
      if (error) return sendJson(response, 500, { error: 'Хуудсыг уншиж чадсангүй.' });
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(content);
    });
    return;
  }
  sendJson(response, 404, { error: 'Хуудас олдсонгүй.' });
});

server.listen(3000, '0.0.0.0', () => console.log('2D-video-game lab web app listening on 0.0.0.0:3000'));

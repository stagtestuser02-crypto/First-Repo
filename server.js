import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/site.js', ['site.js', 'text/javascript; charset=utf-8']],
  ['/crest.svg', ['crest.svg', 'image/svg+xml']],
  ['/images/campus.jpg', ['images/campus.jpg', 'image/jpeg']],
  ['/images/academics.jpg', ['images/academics.jpg', 'image/jpeg']],
  ['/images/student-life.jpg', ['images/student-life.jpg', 'image/jpeg']],
]);

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const path = request.url.split('?')[0];
  if (path === '/api/health') {
    response
      .writeHead(200, { 'Content-Type': 'application/json' })
      .end('{"status":"ok"}');
    return;
  }

  const asset = assets.get(path);
  if (!asset) {
    response
      .writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      .end('Not found');
    return;
  }

  const [file, contentType] = asset;
  try {
    const content = await readFile(
      new URL(`./public/${file}`, import.meta.url),
    );
    response
      .writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': content.length,
      })
      .end(content);
  } catch (error) {
    console.error(error);
    response
      .writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
      .end('Unable to load page');
  }
});

const port = Number(process.env.PORT ?? 3000);
server.listen(port, '0.0.0.0', () =>
  console.log(`Northfield Academy listening on port ${port}`),
);

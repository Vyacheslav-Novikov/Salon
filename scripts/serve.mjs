import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { stories } from '../src/data.mjs';
import app from '../dist/server/index.js';

const videos = new Set(stories.map(s => '/media/stories/' + s.slug + '.mp4'));
async function streamVideo(path, incoming, outgoing) {
  const file = new URL('../dist/assets' + path, import.meta.url);
  const { size } = await stat(file);
  const range = /^bytes=(\d*)-(\d*)$/.exec(incoming.headers.range || '');
  let start = 0, end = size - 1;
  if (range) {
    if (!range[1]) start = Math.max(0, size - Number(range[2]));
    else {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    }
    if (start > end) {
      outgoing.writeHead(416, { 'Content-Range': 'bytes */' + size });
      return outgoing.end();
    }
    outgoing.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  }
  outgoing.writeHead(range ? 206 : 200, {
    'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1,
  });
  if (incoming.method === 'HEAD') return outgoing.end();
  const stream = createReadStream(file, { start, end });
  outgoing.on('close', () => stream.destroy());
  stream.on('error', () => outgoing.destroy()).pipe(outgoing);
}

const port = Number(process.env.PORT) || 4173;
createServer(async (incoming, outgoing) => {
  try {
    const request = new Request('http://127.0.0.1:' + port + incoming.url, { method: incoming.method });
    const path = new URL(request.url).pathname;
    if (videos.has(path) && ['GET','HEAD'].includes(request.method)) return await streamVideo(path, incoming, outgoing);
    const response = await app.fetch(request, process.env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    outgoing.writeHead(500);
    outgoing.end();
  }
}).listen(port, '127.0.0.1', () => console.log('Local http://127.0.0.1:' + port));

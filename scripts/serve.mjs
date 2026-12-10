import { createServer } from 'node:http';
import app from '../dist/server/index.js';

const port = Number(process.env.PORT) || 4173;
createServer(async (incoming, outgoing) => {
  try {
    const request = new Request('http://127.0.0.1:' + port + incoming.url, { method: incoming.method });
    const response = await app.fetch(request, process.env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    outgoing.writeHead(500);
    outgoing.end();
  }
}).listen(port, '127.0.0.1', () => console.log('Local http://127.0.0.1:' + port));

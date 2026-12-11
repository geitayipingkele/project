const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const port = Number(process.argv[2] || 4178);
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.png':'image/png' };

http.createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const resource = url.pathname === '/' ? 'net-topo-report.html' : url.pathname.slice(1);
  const contentType = types[path.extname(resource)];
  if (!contentType || !/^(?:[\w-]+\.(?:html|js|css)|assets\/logo\.png)$/.test(resource)) {
    response.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(__dirname, resource), (error, content) => {
    if (error) return response.writeHead(404).end();
    response.writeHead(200, { 'Content-Type': contentType, 'Cache-Control':'no-store' }).end(content);
  });
}).listen(port, '127.0.0.1', () => {
  console.log('原型入口 http://127.0.0.1:' + port + '/net-topo-report.html');
  console.log('告警监控 http://127.0.0.1:' + port + '/alarm-monitor.html');
});

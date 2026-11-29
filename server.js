const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// 以这个脚本所在文件夹为网站根目录，避免依赖从哪个目录启动命令。
const root = __dirname;
// 可通过 ORBIT_PORT 环境变量换端口，未设置时使用 4173。
const port = Number(process.env.ORBIT_PORT || 4173);
// 浏览器需要根据文件后缀知道如何解释服务器返回的内容。
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

// 收到浏览器请求后，只查找项目根目录内的文件并返回给浏览器。
http.createServer((request, response) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;
  if (pathname === '/favicon.ico') {
    response.writeHead(204).end();
    return;
  }
  // 把网址路径转换成磁盘路径。解码失败时返回 400，避免继续处理坏请求。
  let filePath;

  try {
    filePath = path.resolve(root, `.${pathname === '/' ? '/index.html' : decodeURIComponent(pathname)}`);
  } catch {
    response.writeHead(400).end('Bad request');
    return;
  }

  // 防止网址中的 ../ 让请求跑到项目目录之外。
  if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  // 先确认路径存在且是普通文件，然后才发送文件内容。
  fs.stat(filePath, (statError, stats) => {
    if (statError || !stats.isFile()) {
      response.writeHead(404).end('Not found');
      return;
    }

    response.writeHead(200, {
      'Content-Length': stats.size,
      'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream',
      'Cache-Control': 'public, max-age=86400'
    });

    // HEAD 只返回文件信息，不发送正文，方便工具测试文件是否存在。
    if (request.method === 'HEAD') {
      response.end();
      return;
    }

    // 用数据流发送文件，避免一次把大型影像文件全部读进内存。
    fs.createReadStream(filePath).pipe(response);
  });
}).listen(port, '127.0.0.1', () => {
  process.stdout.write(`ORBIT is available at http://127.0.0.1:${port}\n`);
});

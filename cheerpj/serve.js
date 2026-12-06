// Minimal static file server for the CheerpJ port of Oméga Orbital Port.
//
// CheerpJ fetches /app/* (its read-only virtual-FS mount) over HTTP, and it
// streams omega.jar with Range requests, so this server must honour the
// Range header. Python's http.server and file:// URLs do not cut it.
//
// Usage:  node cheerpj/serve.js [port]
// Serves: cheerpj/web/  (index.html, omega.jar, assets/, config/)

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'web');
const port = Number(process.argv[2] || 8080);

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.jar': 'application/java-archive',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.txt': 'text/plain; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
};

function notFound(res) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
}

const server = http.createServer((req, res) => {
    let urlPath;
    try {
        urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    } catch (e) {
        return notFound(res);
    }
    if (urlPath === '/' || urlPath === '') {
        urlPath = '/index.html';
    }

    const filePath = path.normalize(path.join(root, urlPath));
    if (filePath !== root && !filePath.startsWith(root + path.sep)) {
        return notFound(res); // path traversal guard
    }

    fs.stat(filePath, (err, stat) => {
        if (err || !stat.isFile()) {
            return notFound(res);
        }

        const headers = {
            'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'no-cache',
        };

        let start = 0;
        let end = stat.size - 1;
        let status = 200;

        const range = req.headers['range'];
        if (range) {
            const m = /^bytes=(\d*)-(\d*)$/.exec(range);
            if (m && (m[1] !== '' || m[2] !== '')) {
                if (m[1] === '') {
                    // Suffix range: last N bytes.
                    start = Math.max(0, stat.size - Number(m[2]));
                } else {
                    start = Number(m[1]);
                    end = m[2] === '' ? stat.size - 1 : Math.min(Number(m[2]), stat.size - 1);
                }
                if (start > end || start >= stat.size) {
                    res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
                    return res.end();
                }
                status = 206;
                headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
            }
        }

        headers['Content-Length'] = String(end - start + 1);
        res.writeHead(status, headers);

        if (req.method === 'HEAD') {
            return res.end();
        }
        fs.createReadStream(filePath, { start, end }).pipe(res);
    });
});

server.listen(port, () => {
    console.log(`Serving ${root}`);
    console.log(`  -> http://localhost:${port}/`);
});

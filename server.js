// server.js

// load the built-in http module
const http = require("http");
const path = require("path");
const fs = require("fs");

// create an absloute path to the public directory, which is the folder the server exposes to the broswer
const publicDir = path.join(__dirname, "public"); // __dirname = the folder where server.js is in

// tells the broswer what file it is receving based on the file extension
const mimeTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
};

// a routing table works better than a bunch of if statements, it maps the request url to a function that handles the request and sends a response back to the broswer.
const routes = {
  "/about": (req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("This is the about page.");
  },
  "/api/time": (req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ time: new Date().toISOString() }));
  },
};

// takes an paramater of the request and converts it into a file path that the server can use to find the file on the server.
function getFilePath(req) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = path.normalize(path.join(publicDir, requestedPath));

  if (!filePath.startsWith(publicDir + path.sep) && filePath !== publicDir) {
    return null;
  }

  return filePath;
}

/* 
arguments: response object, file path, and optional status code (default is 200)
checks the file extension and chooses the matching content type, else uses application/octet-stream as a default content type. 
then reads the file and sends it to the broswer with the correct status code and content type. 
404 error if the file is not found, 500 error if the error is not a missing file but some other error occured.
returns file content by writing the headers and ending the response with the file content.
*/
function sendFile(res, filePath, statusCode = 200) {
  const extname = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[extname] || "application/octet-stream";

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === "ENOENT") {
        sendFile(res, path.join(publicDir, "404.html"), 404);
        return;
      }

      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end(`Server Error: ${err.code}`);
      return;
    }

    res.writeHead(statusCode, { "Content-Type": contentType });
    res.end(content);
  });
}

// req = request object, res = response object
// GET = req = send a file, HEAD = req = send headers only, no file content
const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain" });
    res.end("Method Not Allowed");
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const handler = routes[url.pathname];

  if (handler) {
    handler(req, res);
    return;
  }

  const filePath = getFilePath(req);

  // blocks unsafe paths if getFilePath() returns null, which means the requested path is outside of the public directory
  if (!filePath) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
    return;
  }

  sendFile(res, filePath); //only after everythng is valid, requested file sent
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

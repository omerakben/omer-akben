// Loopback-only Upstash REST responses for the production-build browser suite.
// Exercise the real download endpoint without spending a visitor's quota.
const { createServer } = require("node:http");

function reply([operation]) {
  switch (operation.toUpperCase()) {
    case "EVAL":
    case "EVALSHA":
      return { result: [59, 60] };
    case "ZINCRBY":
      return { result: 1 };
    case "GET":
      return { result: null };
    default:
      throw new Error("Unhandled test command");
  }
}

createServer(async (request, response) => {
  try {
    let body = "";
    for await (const chunk of request) body += chunk;
    const command = JSON.parse(body);
    const result = Array.isArray(command[0])
      ? command.map(reply)
      : reply(command);
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(result));
  } catch {
    response.writeHead(400);
    response.end();
  }
}).listen(3419, "127.0.0.1");

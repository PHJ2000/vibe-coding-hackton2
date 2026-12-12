const fs = require("node:fs");
const load = (path) => fs.readFileSync(path, "utf8");
const icon =
  "data:image/svg+xml;base64," +
  fs.readFileSync("data/mark.svg").toString("base64");
const content = load("index.html")
  .replaceAll("data/mark.svg", icon)
  .replace(
    '<link rel="stylesheet" href="styles.css">',
    () => "<style>" + load("styles.css") + "</style>",
  )
  .replace(
    /<script src="([^"]+\.js)"><\/script>/g,
    (_, path) => "<script>\n" + load(path) + "\n</script>",
  );
if (
  content.match(/<(script src|link rel="stylesheet")/g) ||
  content.match(/<script>/g)?.length !== 4
)
  throw new Error("모든 파일을 포함하지 못했습니다.");
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/BadaBusan.html", content);
console.log("dist/BadaBusan.html", Buffer.byteLength(content), "bytes");

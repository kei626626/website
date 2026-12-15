set -e
./node_modules/.bin/esbuild main.js --bundle --loader:.jpg=dataurl --loader:.mp3=dataurl --outfile=app.js
node -e 'const fs=require("fs");fs.writeFileSync("../index.html",fs.readFileSync("shell.html","utf8")+"<script>"+fs.readFileSync("app.js","utf8").replaceAll("</script","<\\/script")+"</script>")'

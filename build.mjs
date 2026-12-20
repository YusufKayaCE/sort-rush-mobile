import {readFileSync,writeFileSync} from "node:fs";
process.chdir(import.meta.dirname);
const read = f => readFileSync("web/"+f,"utf8");
const engine = read("engine.mjs").replace(/^export /gm,"");
const solver = engine+"\nonmessage = e => postMessage(solve(e.data, 20000) === null);";
const code = engine+"\nconst solverURL=URL.createObjectURL(new Blob(["+JSON.stringify(solver)+"],{type:'text/javascript'}));\n"+read("game.js");
const html = [
  '<!doctype html><html lang="tr"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">',
  '<title>Sort Rush</title><style>',read("style.css"),'</style></head>',
  '<body><main id="app"></main><dialog></dialog>',
  '<script>"use strict";(()=>{',code,'})();</script></body></html>'
].join("\n");
writeFileSync("web/index.html",html);
writeFileSync("bundle.json",JSON.stringify({html}));

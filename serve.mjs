import {createServer} from "node:http";
import {readFileSync} from "node:fs";
const html=readFileSync(new URL("./web/index.html",import.meta.url));
const port=Number(process.env.PORT||4173);
createServer((req,res)=>{
  if(!["/","/index.html"].includes(req.url.split("?")[0]) || !["GET","HEAD"].includes(req.method)){
    res.writeHead(404);res.end();return;
  }
  res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"});
  res.end(html);
}).listen(port,"127.0.0.1",()=>console.log("Sort Rush http://127.0.0.1:"+port));

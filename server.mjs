import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-5.5";

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method === "POST" && url.pathname === "/api/chat") {
    if (!API_KEY) return send(res, 503, {error:"السيرفر مازال ما فيهش OPENAI_API_KEY."});
    try {
      const body = await readBody(req);
      const level = ["A1","A2","B1"].includes(body.level) ? body.level : "A1";
      const history = Array.isArray(body.history) ? body.history.slice(-16) : [];
      const safeHistory = history.filter(m =>
        m && ["user","assistant"].includes(m.role) &&
        typeof m.content === "string"
      ).map(m => ({role:m.role, content:m.content.slice(0,3000)}));
      if (!safeHistory.length || safeHistory[safeHistory.length-1].role !== "user") {
        return send(res, 400, {error:"رسالة المستخدم ناقصة."});
      }
      const instructions = `You are a friendly Spanish conversation tutor for Moroccan Darija-speaking learners. Teach at CEFR ${level}. Learner may use Spanish, Darija, Arabic, or English. Return ONLY valid JSON: {"reply":"short natural Spanish reply and question","correction":"Darija explanation and corrected Spanish if mistake, otherwise empty","translation":"Moroccan Darija translation of reply"}. Keep Spanish appropriate to ${level}, 1-3 short sentences. If learner writes Darija/Arabic/English, translate intended meaning into Spanish and explain in Darija. Be kind. No markdown fences.`;
      const apiRes = await fetch("https://api.openai.com/v1/responses", {
        method:"POST",
        headers:{"Authorization":`Bearer ${API_KEY}`,"Content-Type":"application/json"},
        body:JSON.stringify({model:MODEL,instructions,input:safeHistory,text:{format:{type:"json_object"}}})
      });
      const payload = await apiRes.json().catch(()=>({}));
      if (!apiRes.ok) {
        const message = payload?.error?.message || `OpenAI API error ${apiRes.status}`;
        return send(res, apiRes.status, {error:message});
      }
      const output = payload.output_text || (payload.output || [])
        .flatMap(item => item.content || [])
        .filter(c => c.type === "output_text")
        .map(c => c.text).join("");
      let parsed;
      try { parsed = JSON.parse(output); }
      catch { return send(res, 502, {error:"الجواب ما جاوش بصيغة مفهومة. عاود المحاولة."}); }
      return send(res, 200, {
        reply:String(parsed.reply || ""),
        correction:String(parsed.correction || ""),
        translation:String(parsed.translation || "")
      });
    } catch (err) {
      return send(res, 500, {error:err.message || "خطأ داخلي."});
    }
  }
  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    try {
      const html = await readFile(path.join(__dirname,"index.html"));
      res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"});
      return res.end(html);
    } catch { return send(res,500,{error:"index.html ما لقيتوش."}); }
  }
  send(res,404,{error:"Not found"});
});
function send(res,status,obj){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(obj))}
function readBody(req){return new Promise((resolve,reject)=>{let data="";req.on("data",c=>{data+=c;if(data.length>100000)reject(new Error("الطلب كبير بزاف."))});req.on("end",()=>{try{resolve(JSON.parse(data||"{}"))}catch{reject(new Error("JSON غير صالح."))}});req.on("error",reject)})}
server.listen(PORT,()=>console.log(`Español tutor running on http://localhost:${PORT}`));

// Correct answers belong in the sensitive Vercel environment variable, never in source.
const noCache = {'Cache-Control':'no-store, private','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'};
function reply(status, body) {return new Response(JSON.stringify(body),{status,headers:noCache});}
function normalize(value) {return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,' ').trim();}
export function GET() {return reply(405,{error:'Method not allowed'});}
export async function POST(request) {
  if (!(request.headers.get('content-type')||'').startsWith('application/json')) return reply(415,{error:'Invalid content'});
  let payload;
  try {const text=await request.text();if(text.length>2048)return reply(413,{error:'Invalid request'});payload=JSON.parse(text);}catch{return reply(400,{error:'Invalid request'});}
  const {gift,answer}=payload||{};
  if(!Number.isInteger(gift)||gift<0||gift>=5||typeof answer!=='string'||!answer.trim()||answer.length>150)return reply(400,{error:'Invalid request'});
  try {
    const patterns=JSON.parse(process.env.SHISHI_QUIZ_RULES_V1||'[]');
    if(!Array.isArray(patterns)||patterns.length!==5||typeof patterns[gift]!=='string')return reply(503,{error:'Temporarily unavailable'});
    return reply(200,{correct:new RegExp(patterns[gift]).test(normalize(answer))});
  } catch {return reply(503,{error:'Temporarily unavailable'});}
}

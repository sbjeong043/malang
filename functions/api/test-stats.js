// Cloudflare Pages Function. Bind a D1 database as MALANG_STATS in production.
// No answers, names, email addresses, or IP addresses are saved.
const TESTS = ["attachment", "language", "spark", "narcissism"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const headers = {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const json = (data,status=200,extra={}) => new Response(JSON.stringify(data),{status,headers:{...headers,...extra}});
const allCounts = async db => {
  const counts = Object.fromEntries(TESTS.map(id=>[id,0]));
  const {results} = await db.prepare("SELECT test_id, total FROM malang_test_totals").all();
  for(const row of results) if(TESTS.includes(row.test_id)) counts[row.test_id]=Number(row.total);
  return counts;
};
const setup = async db => {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS malang_test_totals (test_id TEXT PRIMARY KEY, total INTEGER NOT NULL DEFAULT 0 CHECK(total >= 0))"),
    db.prepare("CREATE TABLE IF NOT EXISTS malang_participants (test_id TEXT NOT NULL, visitor_hash TEXT NOT NULL, PRIMARY KEY(test_id,visitor_hash)) WITHOUT ROWID"),
    db.prepare("CREATE TRIGGER IF NOT EXISTS malang_participant_added AFTER INSERT ON malang_participants BEGIN INSERT INTO malang_test_totals (test_id,total) VALUES (NEW.test_id,1) ON CONFLICT(test_id) DO UPDATE SET total=total+1; END")
  ]);
};
async function ready(db, operation) {
  try { return await operation(); }
  catch(err) {
    if(!/no such table/i.test(String(err?.message||err))) throw err;
    await setup(db);
    return operation();
  }
}
export async function onRequest({request,env}) {
  const db=env.MALANG_STATS;
  if(!db)return json({ok:false,reason:"database_not_bound"},503);
  if(request.method==="GET") {
    try{return json({ok:true,counts:await ready(db,()=>allCounts(db))})}
    catch{return json({ok:false,reason:"unavailable"},503)}
  }
  if(request.method!=="POST")return json({ok:false,reason:"method"},405,{Allow:"GET, POST"});
  const origin=request.headers.get("Origin");
  if(origin!==new URL(request.url).origin)return json({ok:false,reason:"origin"},403);
  if(!(request.headers.get("Content-Type")||"").startsWith("application/json"))return json({ok:false,reason:"type"},415);
  if(Number(request.headers.get("Content-Length")||0)>512)return json({ok:false,reason:"size"},413);
  let payload;try {const raw=await request.text();if(raw.length>512)return json({ok:false,reason:"size"},413);payload=JSON.parse(raw)}catch{return json({ok:false,reason:"body"},400)}
  if(!TESTS.includes(payload?.test)||!UUID.test(payload?.visitor||""))return json({ok:false,reason:"invalid"},400);
  try{
    const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(payload.test+":"+payload.visitor.toLowerCase()));
    const key=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join("");
    await ready(db,()=>db.prepare("INSERT OR IGNORE INTO malang_participants(test_id,visitor_hash) VALUES(?,?)").bind(payload.test,key).run());
    return json({ok:true,counts:await allCounts(db)});
  }catch{return json({ok:false,reason:"unavailable"},503)}
}

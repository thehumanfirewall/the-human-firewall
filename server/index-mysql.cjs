'use strict';
// Human Firewall MySQL backend. Educational/local development only.
const http=require('node:http');
const crypto=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const mysql=require('mysql2/promise');
const PORT=Number(process.env.HF_API_PORT||3117);
const pool=mysql.createPool({host:process.env.MYSQL_HOST||'127.0.0.1',port:Number(process.env.MYSQL_PORT||3308),user:process.env.MYSQL_USER||'hfapp',password:process.env.MYSQL_PASSWORD,database:process.env.MYSQL_DATABASE||'human_firewall_db',waitForConnections:true,connectionLimit:10,decimalNumbers:true,dateStrings:true,allowPublicKeyRetrieval:true});
const hashPwd=(pw,salt)=>crypto.scryptSync(pw,salt,64).toString('hex');
const idString=s=>String(s||'').slice(0,80);
const allowed=new Set(['http://localhost:5180','http://127.0.0.1:5180','http://localhost:5173','http://127.0.0.1:5173','http://localhost:5190','http://127.0.0.1:5190']);
const respond=(res,status,body,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(body))};
function cookie(req,name){return(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1)||null}
function body(req){return new Promise((resolve,reject)=>{let n=0,parts=[];req.on('data',b=>{n+=b.length;if(n>20000){reject(new Error('Payload too large'));req.destroy();return}parts.push(b)});req.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(parts).toString()||'{}'))}catch{reject(new Error('Invalid JSON'))}});req.on('error',reject)})}
const pub=u=>({id:u.id,username:u.username,displayName:u.display_name,role:u.role});
async function setup(){
  const schema=fs.readFileSync(path.join(__dirname,'mysql-schema.sql'),'utf8');
  // CREATE TABLE statements separated by semicolon; schema has no semicolons inside string literals.
  for(const statement of schema.split(';').map(x=>x.trim()).filter(Boolean)){await pool.query(statement)}
  for(const [username,display,role,password] of [['player.demo','Alex Morgan','player','Player@2026!'],['admin.demo','Security Administrator','admin','Admin@2026!']]){
    const [[existing]]=await pool.execute('SELECT id FROM users WHERE username=?',[username]);
    if(!existing){const salt=crypto.randomBytes(16).toString('hex');await pool.execute('INSERT INTO users(username,display_name,role,salt,password_hash) VALUES(?,?,?,?,?)',[username,display,role,salt,hashPwd(password,salt)])}
  }
  await pool.execute("INSERT IGNORE INTO scenarios(id,code,title,attack_type) VALUES(1,'01','Voice Cloning','Voice impersonation')");
  for(const [id,name,title] of [[1,'Foundation','The Urgent Call'],[2,'Intermediate','The IT Emergency'],[3,'Advanced','The Insider']]){
    await pool.execute('INSERT IGNORE INTO levels(id,scenario_id,level_code,name,title) VALUES(?,?,?,?,?)',[id,1,String(id).padStart(2,'0'),name,title]);
  }
  for(const [id,level,title] of [[1,1,'Protect payroll files'],[2,2,'Verify suspicious IT support'],[3,3,'Verify Sarah and HORIZON request']]){
    await pool.execute('INSERT IGNORE INTO challenges(id,level_id,title) VALUES(?,?,?)',[id,level,title]);
  }
  const scores={1:{success:100,failure:0,abandoned:null},2:{perfect:100,safe:80,partial:45,breach:0,abandoned:null},3:{perfect:100,partial:70,breach:0,abandoned:null}};
  for(const [challenge,values] of Object.entries(scores))for(const [code,score] of Object.entries(values)){
    await pool.execute('INSERT IGNORE INTO choices(challenge_id,choice_code,score,is_safe) VALUES(?,?,?,?)',[Number(challenge),code,score,score===100?1:0]);
  }
}
async function auth(req){const token=cookie(req,'hf_session');if(!token)return null;const hash=crypto.createHash('sha256').update(token).digest('hex');const [rows]=await pool.execute('SELECT u.id,u.username,u.display_name,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?',[hash,Date.now()]);return rows[0]||null}
async function overview(id){
  const [[stats]]=await pool.execute("SELECT COUNT(*) attempts, SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) completed, MAX(score) best_score, ROUND(AVG(CASE WHEN status='completed' THEN score END)) average_score FROM attempts WHERE user_id=?",[id]);
  const [attempts]=await pool.execute('SELECT id,scenario,level,status,score,started_at,finished_at,events_json FROM attempts WHERE user_id=? ORDER BY id DESC LIMIT 100',[id]);
  return {stats:{attempts:stats.attempts||0,completed:stats.completed||0,bestScore:stats.best_score??0,averageScore:stats.average_score??0},attempts:attempts.map(a=>{let events=[];try{events=typeof a.events_json==='string'?JSON.parse(a.events_json):a.events_json||[]}catch{}delete a.events_json;return {...a,events}})};
}
const server=http.createServer(async(req,res)=>{
 const origin=req.headers.origin;
 if(origin&&allowed.has(origin)){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Access-Control-Allow-Credentials','true');res.setHeader('Vary','Origin')}
 if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end()}
 try{
 const p=new URL(req.url,'http://localhost').pathname;
 if(p==='/api/health'&&req.method==='GET'){await pool.query('SELECT 1');return respond(res,200,{ok:true,service:'Human Firewall MySQL API',database:'mysql'})}
 if(p==='/api/login'&&req.method==='POST'){
   const b=await body(req);const [rows]=await pool.execute('SELECT * FROM users WHERE username=?',[idString(b.username).trim()]);const u=rows[0];const candidate=hashPwd(String(b.password||''),u?.salt||'0'.repeat(32));const valid=!!u&&crypto.timingSafeEqual(Buffer.from(candidate,'hex'),Buffer.from(u.password_hash,'hex'));
   if(!valid)return respond(res,401,{error:'Incorrect username or password'});
   const token=crypto.randomBytes(32).toString('hex'),hash=crypto.createHash('sha256').update(token).digest('hex');await pool.execute('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)',[hash,u.id,Date.now()+7*86400000]);
   return respond(res,200,{user:pub(u)},{'Set-Cookie':`hf_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`});
 }
 if(p==='/api/logout'&&req.method==='POST'){const token=cookie(req,'hf_session');if(token){await pool.execute('DELETE FROM sessions WHERE token_hash=?',[crypto.createHash('sha256').update(token).digest('hex')])}return respond(res,200,{ok:true},{'Set-Cookie':'hf_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'})}
 const u=await auth(req);if(!u)return respond(res,401,{error:'Please sign in first'});
 if(p==='/api/me'&&req.method==='GET')return respond(res,200,{user:pub(u),...(await overview(u.id))});
 if(p==='/api/catalog'&&req.method==='GET'){
   const [rows]=await pool.query('SELECT s.code scenario,l.level_code level,l.name,l.title,c.id challenge_id,c.title challenge_title FROM scenarios s JOIN levels l ON l.scenario_id=s.id JOIN challenges c ON c.level_id=l.id ORDER BY s.id,l.id,c.id');return respond(res,200,{catalog:rows});
 }
 if(p==='/api/progress'&&req.method==='GET'){const [rows]=await pool.execute('SELECT scenario,level,best_score,completed_count,last_played_at FROM user_progress WHERE user_id=? ORDER BY scenario,level',[u.id]);return respond(res,200,{progress:rows})}
 if(p==='/api/attempts/start'&&req.method==='POST'){
   if(u.role!=='player')return respond(res,403,{error:'Only players can play'});
   const b=await body(req),scenario=String(b.scenario||'01'),level=String(b.level||'01');
   const [levels]=await pool.execute('SELECT l.id FROM levels l JOIN scenarios s ON s.id=l.scenario_id WHERE s.code=? AND l.level_code=?',[scenario,level]);if(!levels.length)return respond(res,400,{error:'Unknown scenario or level'});
   const [insert]=await pool.execute("INSERT INTO attempts(user_id,scenario,level,level_id,status,events_json) VALUES(?,?,?,?,'in_progress','[]')",[u.id,scenario,level,levels[0].id]);return respond(res,201,{attemptId:insert.insertId});
 }
 if(p==='/api/attempts/event'&&req.method==='POST'){
   const b=await body(req),id=Number(b.attemptId),event=idString(b.event);
   const conn=await pool.getConnection();try{await conn.beginTransaction();const [rows]=await conn.execute('SELECT id,events_json,status FROM attempts WHERE id=? AND user_id=? FOR UPDATE',[id,u.id]);const a=rows[0];if(!a||a.status!=='in_progress'){await conn.rollback();return respond(res,404,{error:'Active attempt not found'})}let events=typeof a.events_json==='string'?JSON.parse(a.events_json):a.events_json||[];if(events.length<100){events.push({event,at:new Date().toISOString()});await conn.execute('UPDATE attempts SET events_json=? WHERE id=?',[JSON.stringify(events),id]);await conn.execute('INSERT INTO attempt_events(attempt_id,event_name) VALUES(?,?)',[id,event]);}await conn.commit();return respond(res,200,{ok:true})}catch(err){await conn.rollback();throw err}finally{conn.release()}
 }
 if(p==='/api/attempts/finish'&&req.method==='POST'){
   const b=await body(req),id=Number(b.attemptId),outcome=idString(b.outcome);
   const conn=await pool.getConnection();try{await conn.beginTransaction();const [rows]=await conn.execute('SELECT a.*,c.id challenge_id FROM attempts a JOIN challenges c ON c.level_id=a.level_id WHERE a.id=? AND a.user_id=? FOR UPDATE',[id,u.id]);const a=rows[0];if(!a||a.status!=='in_progress'){await conn.rollback();return respond(res,404,{error:'Active attempt not found'})}
   const [choices]=await conn.execute('SELECT id,score FROM choices WHERE challenge_id=? AND choice_code=?',[a.challenge_id,outcome]);if(!choices.length){await conn.rollback();return respond(res,400,{error:'Invalid outcome for level'})}const choice=choices[0];const status=outcome==='abandoned'?'abandoned':'completed';
   await conn.execute('UPDATE attempts SET status=?,score=?,finished_at=CURRENT_TIMESTAMP WHERE id=?',[status,choice.score,id]);await conn.execute('INSERT INTO attempt_decisions(attempt_id,challenge_id,choice_id) VALUES(?,?,?)',[id,a.challenge_id,choice.id]);
   if(status==='completed')await conn.execute('INSERT INTO user_progress(user_id,scenario,level,best_score,completed_count,last_played_at) VALUES(?,?,?,?,1,NOW()) ON DUPLICATE KEY UPDATE best_score=GREATEST(best_score,VALUES(best_score)),completed_count=completed_count+1,last_played_at=NOW()',[u.id,a.scenario,a.level,choice.score]);
   await conn.commit();return respond(res,200,{ok:true,score:choice.score})}catch(err){await conn.rollback();throw err}finally{conn.release()}
 }
 if(p==='/api/admin/overview'&&req.method==='GET'){
   if(u.role!=='admin')return respond(res,403,{error:'Admin access required'});
   const [users]=await pool.execute("SELECT id,username,display_name,role,created_at FROM users WHERE role='player' ORDER BY id");const players=[];
   for(const x of users)players.push({...x,...await overview(x.id)});
   return respond(res,200,{aggregate:{players:users.length,attempts:players.reduce((n,x)=>n+x.stats.attempts,0),completed:players.reduce((n,x)=>n+x.stats.completed,0)},players});
 }
 if(p==='/api/register')return respond(res,403,{error:'Registration is disabled in this demo'});
 return respond(res,404,{error:'Endpoint not found'});
 }catch(e){console.error(e);if(!res.headersSent)respond(res,500,{error:'Server error'})}
});
setup().then(()=>server.listen(PORT,'127.0.0.1',()=>console.log('HF MySQL API ready at http://localhost:'+PORT))).catch(e=>{console.error('MySQL startup failed:',e);process.exitCode=1;pool.end()});

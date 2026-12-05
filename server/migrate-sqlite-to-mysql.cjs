'use strict';
// One-time migration of existing demo users and attempt history from SQLite to MySQL.
const fs=require('node:fs');const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');const mysql=require('mysql2/promise');
(async()=>{
 const file=path.join(__dirname,'..','data','human_firewall.sqlite');
 if(!fs.existsSync(file)){console.log('No previous SQLite DB; using new MySQL demo accounts.');return}
 const sqlite=new DatabaseSync(file,{readOnly:true});
 const conn=await mysql.createConnection({host:process.env.MYSQL_HOST||'127.0.0.1',port:Number(process.env.MYSQL_PORT||3308),user:process.env.MYSQL_USER||'hfapp',password:process.env.MYSQL_PASSWORD,database:process.env.MYSQL_DATABASE||'human_firewall_db',dateStrings:true,allowPublicKeyRetrieval:true});
 try{
  const people=sqlite.prepare('SELECT id,username,display_name,role,salt,password_hash,created_at FROM users').all();
  const attempts=sqlite.prepare('SELECT id,user_id,scenario,level,status,score,started_at,finished_at,events_json FROM attempts ORDER BY id').all();
  await conn.beginTransaction();
  for(const u of people)await conn.execute('INSERT INTO users(id,username,display_name,role,salt,password_hash,created_at) VALUES(?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE username=VALUES(username),display_name=VALUES(display_name),role=VALUES(role),salt=VALUES(salt),password_hash=VALUES(password_hash)',[Number(u.id),u.username,u.display_name,u.role,u.salt,u.password_hash,u.created_at]);
  let imported=0;
  for(const a of attempts){
   const [levels]=await conn.execute('SELECT l.id FROM levels l JOIN scenarios s ON s.id=l.scenario_id WHERE s.code=? AND l.level_code=?',[a.scenario,a.level]);
   if(!levels.length){console.log('Skipped unsupported scenario/level',a.scenario,a.level);continue}
   await conn.execute('INSERT IGNORE INTO attempts(id,user_id,scenario,level,level_id,status,score,started_at,finished_at,events_json) VALUES(?,?,?,?,?,?,?,?,?,?)',[Number(a.id),Number(a.user_id),a.scenario,a.level,levels[0].id,a.status,a.score,a.started_at,a.finished_at,a.events_json||'[]']);
   if(a.status==='completed')await conn.execute('INSERT INTO user_progress(user_id,scenario,level,best_score,completed_count,last_played_at) VALUES(?,?,?,?,1,?) ON DUPLICATE KEY UPDATE best_score=GREATEST(best_score,VALUES(best_score)),completed_count=completed_count+1,last_played_at=VALUES(last_played_at)',[Number(a.user_id),a.scenario,a.level,a.score||0,a.finished_at||a.started_at]);
   imported++;
  }
  await conn.commit();console.log('SQLite -> MySQL: migrated '+people.length+' users and '+imported+' attempts.');
 }catch(e){await conn.rollback();throw e}finally{sqlite.close();await conn.end()}
})().catch(e=>{console.error('SQLite migration failed:',e);process.exitCode=1});

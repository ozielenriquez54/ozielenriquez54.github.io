'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const REF='fadbkbdbpuoekolfcbjm';
const SQL_HASH='1cb154221303adf1db852f821d6eec7e6fae5141fa19a912f21a423294265012';
const sqlFile=path.join(__dirname,'../../activation-drafts/complex-label-product-search.sql');
const signatures=['pilot_private.label_product_search(uuid,uuid,uuid,text[])'];
function check(ok,code){if(!ok)throw Object.assign(Error(code),{safe:code});}
async function apply(db,report){
 const source=fs.readFileSync(sqlFile,'utf8').replace(/\r\n/g,'\n');
 check(crypto.createHash('sha256').update(source).digest('hex')===SQL_HASH,'PACKAGE_MISMATCH');
 // Own the transaction: the draft's outer BEGIN/COMMIT must not commit before verification.
 const body=source.replace(/^begin;\n/m,'').replace(/commit;\s*$/,'');
 const definitions=[...source.matchAll(/create function pilot_private\.label_product_search\([^]*?as \$\$([^]*?)\$\$;/g)].map(m=>m[1]);
 check(definitions.length===1,'PACKAGE_MISMATCH');
 const run=s=>db.exec?db.exec(s):db.query(s),one=async(s,v)=>(await db.query(s,v)).rows[0];
 report.etapa='preflight';await run('begin');
 try{
  await run("set local search_path=pg_catalog;set local lock_timeout='4s';set local statement_timeout='15s';set local idle_in_transaction_session_timeout='30s'");
  const id=await one(`select current_database() db,current_user usr,session_user su,current_setting('supabase.project_ref',true) ref,
   to_regprocedure('public.pilot_resume_pending_activation()') is not null activation,
   (select relrowsecurity and relforcerowsecurity from pg_class where oid='pilot_private.complex_macro_scope'::regclass) protected,
   (select not rolsuper and not rolbypassrls from pg_roles where rolname='pilot_diary_server') limited,
   to_regclass('pilot_private.pilot_label_products') is not null tbl,
   to_regprocedure('pilot_private.label_product_lookup(uuid,uuid,uuid,text)') is not null lookup, to_regprocedure('pilot_private.personal_food_name_key(text)') is not null names,to_regprocedure($1) is not null installed`,signatures);
  check(id.db==='postgres'&&id.usr==='postgres'&&id.su==='postgres'&&(!id.ref||id.ref===REF)&&id.activation&&id.protected&&id.limited,'TARGET_MISMATCH');
  check(id.tbl&&id.lookup&&id.names,'PREREQUISITES_MISSING');
  report.etapa='install';if(!id.installed)await run(body);
  report.etapa='verify';
  const table=await one(`select relrowsecurity and relforcerowsecurity and relowner='postgres'::regrole
   and not exists(select 1 from pg_policy where polrelid=c.oid)
   and not exists(select 1 from aclexplode(coalesce(c.relacl,acldefault('r',c.relowner))) where grantee<>c.relowner)
   and (select count(*)=2 and bool_and(attnotnull and ((attname='code' and atttypid='text'::regtype) or (attname='product' and atttypid='jsonb'::regtype))) from pg_attribute where attrelid=c.oid and attnum>0 and not attisdropped)
   and (select count(*)=1 from pg_constraint where conrelid=c.oid and contype='p' and conkey=array[1,2]::smallint[])
   and (select count(*)=2 from pg_constraint where conrelid=c.oid and contype='c' and convalidated)
   as ok from pg_class c where c.oid='pilot_private.pilot_label_products'::regclass`);
  check(table?.ok,'TABLE_OR_PERMISSIONS_MISMATCH');
  for(let i=0;i<signatures.length;i++){
   const fn=await one(`select prosrc=$2 and prosecdef and proowner='postgres'::regrole
    and proconfig=array['search_path=""'] and prolang=(select oid from pg_language where lanname='plpgsql')
    and has_schema_privilege('pilot_diary_server','pilot_private','usage')
    and has_function_privilege('pilot_diary_server',oid,'execute')
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute')
    and not has_function_privilege('service_role',oid,'execute')
    and not exists(select 1 from aclexplode(proacl) where grantee not in (proowner,'pilot_diary_server'::regrole))
    as ok from pg_proc where oid=to_regprocedure($1)`,[signatures[i],definitions[i]]);
   check(fn?.ok,'FUNCTION_OR_PERMISSIONS_MISMATCH');
  }
  report.etapa='commit';await run('commit');
  Object.assign(report,{estado:'BASE_PILOTO_CONFIRMADA',etapa:'complete',instalacion:id.installed?'EXISTENTE':'INSTALADA',sqlSha256:SQL_HASH,servicio:'twogramms-preprod-test'});
 }catch(e){await run('rollback').catch(()=>{});throw e;}
}
async function main(){
 const report={estado:'DETENIDO',etapa:'input'};let db;
 try{
  check(process.argv.length===3&&process.argv[2]==='--aplicar','MODE');
  check(process.env.NODE_TLS_REJECT_UNAUTHORIZED!=='0','TLS_REQUIRED');
  let raw='';for await(const chunk of process.stdin){raw+=chunk;check(raw.length<12000,'INPUT');}
  check(/^[A-Za-z0-9+/]+={0,2}$/.test(raw.trim()),'INPUT');
  const pass=Buffer.from(raw.trim(),'base64').toString('utf8');raw='';
  check(pass.length>0&&!/[\r\n\0]/.test(pass),'INPUT');
  report.etapa='connection';
  const host='aws-0-us-east-1.pooler.supabase.com';
  const ca=fs.readFileSync(path.join(__dirname,'../../activation-drafts/remote-integration-20261201/supabase-project-ca.crt'),'utf8');
  db=new (require('pg').Client)({host,port:5432,database:'postgres',user:'postgres.'+REF,password:pass,
   ssl:{ca,servername:host,rejectUnauthorized:true,minVersion:'TLSv1.2'},connectionTimeoutMillis:15000,query_timeout:20000});
  db.on('error',()=>{});db.on('notice',()=>{});await db.connect();
  check(db.connection.stream.encrypted&&db.connection.stream.authorized,'TLS');
  await apply(db,report);
 }catch(e){report.codigo=e.safe||(/^[A-Z0-9]{5}$/.test(e.code||'')?'SQLSTATE_'+e.code:'UNAVAILABLE');process.exitCode=1;}
 finally{if(db)await db.end().catch(()=>{});}
 process.stdout.write(JSON.stringify(report)+'\n');
}
module.exports={apply,SQL_HASH};if(require.main===module)main();

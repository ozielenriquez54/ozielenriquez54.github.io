'use strict';
const {readJsonBody}=require('./manual-macros-http.cjs');
async function handleInventory(req,res,service,origin){
 const url=new URL(req.url,origin);if(!['/api/inventory','/api/inventory/personal-foods'].includes(url.pathname))return false;
 const send=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
 try{
  const write=req.method==='POST',token=/^Bearer ([A-Za-z0-9._-]{1,8192})$/.exec(req.headers.authorization??'')?.[1];
  if(!token||!['GET','POST'].includes(req.method)||req.headers['sec-fetch-site']==='cross-site'||(req.headers.origin&&req.headers.origin!==origin)||(write&&req.headers.origin!==origin))throw Error();
  let data;
  if(write){if(url.search)throw Error();const body=await readJsonBody(req);data=await service[url.pathname.endsWith('/personal-foods')?'createFood':'save'](token,body);}
  else{if(url.pathname!=='/api/inventory'||[...url.searchParams].length!==2||['gymId','clientId'].some(k=>url.searchParams.getAll(k).length!==1))throw Error();data=await service.read(token,Object.fromEntries(url.searchParams));}
  send(200,{data});
 }catch{send(400,{error:'INVENTORY_REJECTED_OR_RESULT_UNKNOWN'});}return true;
}
module.exports={handleInventory};

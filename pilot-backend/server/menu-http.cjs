'use strict';
const {generateDailyMenu}=require('../../nutrika/domain/daily-menu.cjs');
const {readJsonBody}=require('./manual-macros-http.cjs');
function menuHandler({inventoryService,profileService,verifySession}){
 return async function(req,res,origin){
  const send=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body));};
  try{
   const url=new URL(req.url,origin),token=/^Bearer ([A-Za-z0-9._-]{1,8192})$/.exec(req.headers.authorization??'')?.[1];
   if(req.method!=='POST'||url.search||req.headers.origin!==origin||req.headers['sec-fetch-site']==='cross-site'||!token)throw Error();
   const input=await readJsonBody(req);if(input?.readOnly===true&&Object.keys(input).sort().join(',')==='clientId,gymId,readOnly'){
    if(!await verifySession(token))throw Error();
    return send(200,{data:{weekly:false,status:'NO_SAVED_MENU'}});
   }
   if(!input||Object.keys(input).sort().join(',')!=='choices,clientId,gymId'||!input.choices||Array.isArray(input.choices)||typeof input.choices!=='object')throw Error();
   const target={gymId:input.gymId,clientId:input.clientId},actorId=await verifySession(token);if(!actorId)throw Error();
   const inventory=await inventoryService.read(token,target),profile=await profileService.read(token,target);
   const data=generateDailyMenu({...inventory,current:profile.current,actorId,choices:input.choices});
   // Recheck authorization and input versions before exposing a derived plan.
   const again=await inventoryService.read(token,target),next=await profileService.read(token,target);
   if(JSON.stringify(again)!==JSON.stringify(inventory)||JSON.stringify(next.current)!==JSON.stringify(profile.current))throw Error();
   send(200,{data});
  }catch{send(400,{error:'MENU_ACCESS_OR_INPUT_CHANGED'});}
 };
}
module.exports={menuHandler};

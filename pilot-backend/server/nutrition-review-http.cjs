'use strict';
const {readJsonBody}=require('./manual-macros-http.cjs');
async function handleReviews(req,res,service,origin){
 const send=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
 try{
  const url=new URL(req.url,origin),token=/^Bearer ([A-Za-z0-9._-]{1,8192})$/.exec(req.headers.authorization??'')?.[1];
  if(!token||req.headers['sec-fetch-site']==='cross-site'||(req.headers.origin&&req.headers.origin!==origin))throw Error();
  let data;
  if(req.method==='POST'){if(url.search||req.headers.origin!==origin)throw Error();data=await service.save(token,await readJsonBody(req));}
  else if(req.method==='GET'){
   const keys=[...url.searchParams.keys()],preview=keys.includes('periodTo');
   if(keys.length!==(preview?3:2)||new Set(keys).size!==keys.length||keys.some(k=>!['gymId','clientId','periodTo'].includes(k)))throw Error();
   const target={gymId:url.searchParams.get('gymId'),clientId:url.searchParams.get('clientId')};
   data=preview?await service.preview(token,target,url.searchParams.get('periodTo')):await service.read(token,target);
  }else throw Error();
  send(200,{data});
 }catch{send(400,{error:'REVIEW_ACCESS_INPUT_OR_STATE_CHANGED'});}
}
module.exports={handleReviews};

'use strict';
const {readJsonBody}=require('./manual-macros-http.cjs');
async function handleProfile(req,res,service,approvedOrigin){
  if(req.url.split('?',1)[0]!=='/api/nutrition-profile')return false;
  const send=(status,v)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(v));};
  if(!service){send(503,{error:'PROFILE_DISABLED'});return true;}
  try{
    const origin=approvedOrigin??'http://'+req.headers.host,url=new URL(req.url,origin);
    if(!['GET','POST'].includes(req.method)||(req.headers.origin&&req.headers.origin!==origin)||(req.method==='POST'&&req.headers.origin!==origin)||req.headers['sec-fetch-site']==='cross-site')throw new Error();
    const token=/^Bearer ([A-Za-z0-9._-]{1,8192})$/.exec(req.headers.authorization??'')?.[1];if(!token)throw new Error();
    let data;
    if(req.method==='POST'){
      if(url.search)throw new Error();data=await service.save(token,await readJsonBody(req));
    }else{
      if([...url.searchParams].length!==2||url.searchParams.getAll('gymId').length!==1||url.searchParams.getAll('clientId').length!==1)throw new Error();
      data=await service.read(token,Object.fromEntries(url.searchParams));
    }
    send(200,{data});
  }catch{send(400,{error:'PROFILE_REQUEST_REJECTED_OR_RESULT_UNKNOWN'});}
  return true;
}
module.exports={handleProfile};

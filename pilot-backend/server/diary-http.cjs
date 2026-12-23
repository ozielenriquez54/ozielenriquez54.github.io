'use strict';
const {readJsonBody}=require('./manual-macros-http.cjs');
async function handleDiary(req,res,service,approvedOrigin,barcodeLookup=require('./barcode-lookup.cjs').lookup){
  const route=req.url.split('?',1)[0];
  if(!['/api/diary/label-search','/api/diary/barcode','/api/diary/day','/api/diary/foods','/api/diary/save','/api/diary/personal-foods'].includes(route))return false;
  const send=(status,value)=>{if(!res.destroyed){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value));}};
  try{
    if(!service){send(503,{error:'DIARY_DISABLED'});return true;}
    const origin=approvedOrigin??'http://'+req.headers.host,writing=route.endsWith('/save')||(route.endsWith('/personal-foods')&&req.method==='POST');
    if(req.method!==(writing?'POST':'GET')||req.headers['sec-fetch-site']==='cross-site'||
      (req.headers.origin&&req.headers.origin!==origin)||(writing&&req.headers.origin!==origin))throw new Error();
    const token=/^Bearer ([A-Za-z0-9._-]{1,8192})$/.exec(req.headers.authorization??'')?.[1];if(!token)throw new Error();
    const url=new URL(req.url,origin),keys=[...url.searchParams.keys()];let value;
    if(route.endsWith('/label-search')){
      if(keys.length!==3||['gymId','clientId','q'].some(k=>url.searchParams.getAll(k).length!==1))throw new Error();
      value=await service.searchLabels(token,{gymId:url.searchParams.get('gymId'),clientId:url.searchParams.get('clientId')},url.searchParams.get('q'));
    }
    else if(route.endsWith('/barcode')){
      if(keys.length!==3||['gymId','clientId','code'].some(k=>url.searchParams.getAll(k).length!==1))throw new Error();
      const target={gymId:url.searchParams.get('gymId'),clientId:url.searchParams.get('clientId')},code=url.searchParams.get('code');
      if(!require('./barcode-lookup.cjs').validCode(code))throw new Error('INVALID_BARCODE');
      await service.read(token,target,new Date().toISOString().slice(0,10));
      const foods=await service.foods(token,target),matches=foods.filter(f=>(f.barcodes??[]).some(c=>c.replace(/^0+/,'')===code.replace(/^0+/,'')));
      value=matches.length?{status:'SAVED',foods:matches}:(await service.lookupLabel?.(token,target,code))??await barcodeLookup(code);
    }
    else if(route.endsWith('/save')&&writing){if(keys.length)throw new Error();value=await service.save(token,await readJsonBody(req));}
    else if(route.endsWith('/personal-foods')&&writing){if(keys.length)throw new Error();value=await service.createFood(token,await readJsonBody(req));}
    else if(route.endsWith('/foods')){
      if(req.method!=='GET'||keys.length!==2||['gymId','clientId'].some(k=>url.searchParams.getAll(k).length!==1))throw new Error();
      value=await service.foods(token,{gymId:url.searchParams.get('gymId'),clientId:url.searchParams.get('clientId')});
    }
    else{if(keys.length!==3||['gymId','clientId','date'].some(k=>url.searchParams.getAll(k).length!==1))throw new Error();
      value=await service.read(token,{gymId:url.searchParams.get('gymId'),clientId:url.searchParams.get('clientId')},url.searchParams.get('date'));}
    send(200,{data:value});
  }catch(e){
    // Diagnóstico del servidor: solo identificadores en mayúsculas (p. ej. 28P01, AUTH_REQUIRED);
    // nunca mensajes, tokens, URL ni identificadores. La respuesta al navegador no cambia.
    const safe=v=>typeof v==='string'&&/^[A-Z0-9_]{2,60}$/.test(v)?v:null;
    const codes=[...new Set([e?.message,e?.cause?.code,e?.cause?.reason].map(safe).filter(Boolean))];
    console.error('DIARY_REQUEST_FAILED',codes.length?codes.join(' '):'UNCLASSIFIED');
    send(400,{error:'DIARY_REQUEST_REJECTED_OR_RESULT_UNKNOWN'});
  }
  return true;
}
module.exports={handleDiary};

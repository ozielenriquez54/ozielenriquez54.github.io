(function(root){
  'use strict';
  function createModel(client,fetchImpl=root.fetch.bind(root)){
    let epoch=0;
    function invalidate(){epoch++;}
    async function request(target,command){
      const ticket=epoch,before=await client.auth.getSession(),s=before.data?.session;
      if(before.error||!s?.user?.id||!s.access_token||ticket!==epoch)throw new Error('PROFILE_UNAVAILABLE');
      const response=await fetchImpl('/api/nutrition-profile'+(command?'':'?'+new URLSearchParams({gymId:target.gymId,clientId:target.clientId})),{
        method:command?'POST':'GET',credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000),
        headers:{Authorization:'Bearer '+s.access_token,...(command?{'Content-Type':'application/json'}:{})},...(command?{body:JSON.stringify(command)}:{})});
      const result=await response.json(),after=await client.auth.getSession();
      if(!response.ok||after.error||after.data?.session?.user?.id!==s.user.id||ticket!==epoch||!Object.hasOwn(result,'data'))throw new Error('PROFILE_UNAVAILABLE');
      return result.data;
    }
    return {invalidate,read:t=>request(t),save:c=>request(null,structuredClone(c)),newId:()=>root.crypto.randomUUID()};
  }
  const api={createModel};if(typeof module==='object'&&module.exports)module.exports=api;else root.PilotProfileService=api;
})(typeof globalThis==='object'?globalThis:this);

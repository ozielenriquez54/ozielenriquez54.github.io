'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const {isolatedLaunchOptions}=require('../server/isolated-pilot.cjs');

test('nutrition activation requires exactly the explicit flag; old launch stays disabled',()=>{
  assert.equal(isolatedLaunchOptions([]).nutritionPilot,false);
  assert.equal(isolatedLaunchOptions(['--nutrition-pilot']).nutritionPilot,true);
  for(const args of [['--nutrition-pilot=false'],['--nutrition-pilot','--nutrition-pilot'],['--nutrition-pilot','production'],['--nutrition']]){
    assert.throws(()=>isolatedLaunchOptions(args),/ISOLATED_LAUNCH_ARGUMENTS_REJECTED/);
  }
});

test('nutrition CLI refuses unconfigured destination before opening a listener',()=>{
  const env={...process.env};
  for(const key of Object.keys(env))if(key.startsWith('PILOT_'))delete env[key];
  const child=spawnSync(process.execPath,[path.resolve(__dirname,'../server/isolated-pilot.cjs'),'--nutrition-pilot'],{
    env,encoding:'utf8',windowsHide:true,timeout:10000
  });
  assert.ifError(child.error);
  assert.equal(child.status,1);
  assert.equal(child.stdout,'');
  assert.equal(child.stderr.trim(),'ISOLATED_PILOT_CONFIGURATION_REJECTED');
});

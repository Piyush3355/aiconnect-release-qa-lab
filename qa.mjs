// Integration smoke tests against the actual published SDK using a deterministic provider fixture.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { runConversation, finalAnswer, isToolError, failureCodeOf } from '@tensorpass/aiconnect';
import { source } from './fixtures.mjs';
const user = [{role:'user',content:'Find release cases'}];
const call = (id,name='find_release_cases',args={query:'Connection'})=>({id,name,arguments:args});
const step = (calls,reason='toolCalls')=>({message:{role:'assistant',content:'',toolCalls:calls},finishReason:reason,model:'deterministic-fixture'});
const answer = (content='Review complete')=>({message:{role:'assistant',content},finishReason:'stop',model:'deterministic-fixture'});
const fixture = async (responses,opts={})=>{
  const calls=[]; const requests=[];
  const tools={listTools:()=>source.listTools(),async callTool(name,args){calls.push({name,args});return source.callTool(name,args);}};
  const session={providerId:'fixture',model:'deterministic-fixture',async chat(req){
    requests.push(structuredClone({messages:req.messages,tools:req.tools})); const response=responses.shift();
    if(!response) throw new Error('Unexpected extra model call'); return response;
  }};
  return {calls,requests,run:()=>runConversation({session,messages:user,tools,...opts})};
};
const results=[];
async function check(id,title,fn){
  const start=performance.now();
  try{const evidence=await fn();results.push({id,title,status:'PASS',evidence:String(evidence),ms:Math.round(performance.now()-start)});}
  catch(error){results.push({id,title,status:'FAIL',evidence:String(error.stack??error),ms:Math.round(performance.now()-start)});}
}
await check('R01','Tool result is available to the next model turn',async()=>{
  const t=await fixture([step([call('q1')]),answer()]);
  const history=await t.run(); assert.equal(t.calls.length,1); assert.equal(t.requests.length,2);
  const tool=t.requests[1].messages.find(m=>m.role==='tool');
  assert.equal(JSON.parse(tool.content).length,2); assert.equal(finalAnswer(history).content,'Review complete');
  return '2 fixture cases delivered to turn 2; final answer retained.';
});
await check('R02','Unknown tool does not execute',async()=>{
  const t=await fixture([step([call('q2','not_offered')]),answer()]);
  await t.run(); assert.equal(t.calls.length,0);
  const tool=t.requests[1].messages.find(m=>m.role==='tool');
  assert.ok(isToolError(tool.content));return tool.content;
});
await check('R03','Tool exception is visible in conversation',async()=>{
  const t=await fixture([step([call('q3','find_release_cases',{query:''})]),answer()]);
  await t.run(); assert.equal(t.calls.length,1);
  const tool=t.requests[1].messages.find(m=>m.role==='tool');assert.ok(isToolError(tool.content));
  assert.match(tool.content,/non-empty query/);return tool.content;
});
await check('R04','Duplicate tool call ID is not executed twice',async()=>{
  const t=await fixture([step([call('q4'),call('q4')]),answer()]);
  await t.run();assert.equal(t.calls.length,1);return 'Two same-ID calls supplied; source invoked once.';
});
await check('R05','Truncated tool call fails without execution',async()=>{
  const t=await fixture([step([call('q5')],'length')]);
  let error;try{await t.run();}catch(e){error=e;}
  assert.ok(error);assert.equal(t.calls.length,0);assert.equal(failureCodeOf(error),'answer_interrupted');
  return 'answer_interrupted; source invoked zero times.';
});
await check('R06','Tool-call cap refuses extra execution',async()=>{
  const t=await fixture([step([call('q6'),call('q7')]),answer()],{maxToolCalls:1});
  await t.run();assert.equal(t.calls.length,1);const messages=t.requests[1].messages.filter(m=>m.role==='tool');
  assert.equal(messages.length,2);assert.ok(messages.some(m=>isToolError(m.content)));return 'One result and one explicit tool error.';
});
await check('R07','Empty successful search remains a valid result',async()=>{
  const t=await fixture([step([call('q8','find_release_cases',{query:'no-match-xyz'})]),answer()]);
  await t.run();const tool=t.requests[1].messages.find(m=>m.role==='tool');assert.deepEqual(JSON.parse(tool.content),[]);
  return 'Empty JSON array; no false error or invented case.';
});
const report={sdk:'0.1.30',runtime:process.version,generatedAt:new Date().toISOString(),method:'Published SDK runConversation + deterministic provider; no live inference or account',results};
await writeFile('results.json',JSON.stringify(report,null,2)+'\n');
for(const result of results)console.log(result.status,result.id,result.title, '—',result.evidence);
console.log(results.filter(x=>x.status==='PASS').length+'/'+results.length+' passed');
if(results.some(x=>x.status==='FAIL'))process.exitCode=1;

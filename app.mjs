import { source } from './fixtures.mjs';
const el=document.querySelector('aiconnect-chat');
el.tools=source;
const state=document.querySelector('#widget-state');
customElements.whenDefined('aiconnect-chat').then(()=>{el.tools=source;state.textContent='Official AI Connect element loaded. Account connection is optional.';state.dataset.loaded='yes';});
function node(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;}
try{
  const response=await fetch('./results.json');
  if(!response.ok)throw Error('Run npm test first.');
  const report=await response.json();
  const metrics=document.querySelector('#metrics');metrics.replaceChildren();
  const passed=report.results.filter(r=>r.status==='PASS').length;
  for(const [value,label] of [[report.sdk,'Pinned SDK release'],[passed+'/'+report.results.length,'Checks passed'],['Fixture','Provider mode']]){
    const m=node('div','','metric');m.append(node('b',value),node('small',label));metrics.append(m);
  }
  const list=document.querySelector('#results');list.replaceChildren();
  for(const r of report.results){
    const row=node('div','','case');const detail=node('div','');detail.append(node('strong',r.title),node('small',r.evidence));
    row.append(node('code',r.id),detail,node('span',r.status,'status '+r.status.toLowerCase()));list.append(row);
  }
  document.querySelector('#run-time').textContent='Last run: '+report.generatedAt+' · '+report.runtime;
  document.body.dataset.report='loaded';
}catch(e){document.querySelector('#results').textContent='No results: '+e.message;}

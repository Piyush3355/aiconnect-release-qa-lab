// Synthetic sample release records; no employer or real customer data.
export const cases = Object.freeze([
  { id: 'QA-101', title: 'Connect button opens', area: 'Connection', status: 'pass', severity: 'medium' },
  { id: 'QA-102', title: 'Cancelled sign-in remains retryable', area: 'Connection', status: 'review', severity: 'high' },
  { id: 'QA-103', title: 'Tool result reaches the second turn', area: 'Tool loop', status: 'pass', severity: 'high' },
  { id: 'QA-104', title: 'Unexpected provider error is reported', area: 'Recovery', status: 'review', severity: 'high' },
]);
export const definition = {name:'find_release_cases', description:'Search synthetic QA case records by identifier, title, area or status.',annotations:{readOnlyHint:true},inputSchema:{type:'object',properties:{query:{type:'string'}},required:['query'],additionalProperties:false}};
export const source = {
  async listTools(){ return [definition]; },
  async callTool(name,args){
    if(name!==definition.name) throw new Error('Unknown tool');
    if(typeof args?.query!=='string'||!args.query.trim()) throw new Error('A non-empty query is required');
    const query=args.query.trim().toLowerCase();
    return JSON.stringify(cases.filter(c=>Object.values(c).some(v=>v.toLowerCase().includes(query))));
  }
};

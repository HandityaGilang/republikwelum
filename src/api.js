// Only the page served by the Worker carries this tag. Without it the game is the offline one and asks nothing.
const base=globalThis.document?.querySelector?.('meta[name="welum-api"]')?.content
export const online=!!base
// Set by online.js: called when the server says this browser has no session.
export const events={noSession:null}

const problem=(status,code)=>Object.assign(Error(code),{status,code})

// path is relative to the API address: api('/me'). Rejects with {status, code}; status 0 means no answer.
export async function api(path,{method='GET',body}={}){
 if(!online)throw problem(0,'offline')
 const options={method,credentials:'same-origin',cache:'no-store'}
 if(body!==undefined){
  options.headers={'Content-Type':'application/json'}
  options.body=JSON.stringify(body)
 }
 // AbortSignal.timeout exists only from Safari 16.
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),10000)
 options.signal=stop.signal
 let response,data=null
 try{
  response=await fetch(base+path,options)
  // A page or a cut-off body in place of JSON is reported below as bad_response.
  try{data=await response.json()}catch{}
 }catch{throw problem(0,'unreachable')}finally{clearTimeout(timer)}
 if(response.ok&&data)return data
 const code=data?.error?.code??'bad_response'
 if(response.status===401&&code==='no_session')events.noSession?.()
 throw problem(response.status,code)
}

// One id per tab, for ad events. It says nothing about the resident. Blocked storage costs only the reuse.
function tabId(){
 const key='welum.page.v1'
 try{
  const kept=sessionStorage.getItem(key)
  if(kept)return kept
 }catch{}
 const id=crypto.randomUUID()
 try{sessionStorage.setItem(key,id)}catch{}
 return id
}
export const pageSession=online?tabId():null

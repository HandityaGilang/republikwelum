export class HttpError extends Error{
 constructor(status,code){super(code);this.status=status;this.code=code}
}

export function json(data,status=200,headers={}){
 const all=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
 for(const [name,value] of Object.entries(headers))all.set(name,value)
 return new Response(JSON.stringify(data),{status,headers:all})
}

// Always throws, so both fail(...) and throw fail(...) end the request.
export function fail(status,code){throw new HttpError(status,code)}

export async function readJson(request,maxBytes=16384){
 const bytes=await request.arrayBuffer()
 if(bytes.byteLength>maxBytes)fail(413,'too_large')
 try{return JSON.parse(new TextDecoder().decode(bytes))}catch{fail(400,'bad_json')}
}

// A request with neither Origin nor Cookie cannot be riding a resident's session.
export function sameOrigin(request,env){
 const origin=request.headers.get('Origin')
 if(origin===null)return !request.headers.has('Cookie')
 return origin===env.PUBLIC_ORIGIN
}

import {createHash, randomBytes} from 'node:crypto';

const CODE=/^[0-9A-F]{12}$/;
const TOKEN=/^[0-9a-f]{64}$/;
const TTL=30*60*1000;
const sha=value=>createHash('sha256').update(value).digest('hex');
const response=(body,status=200)=>({body,status});
const validSdp=(value,type)=>value?.type===type&&typeof value.sdp==='string'&&
  value.sdp.startsWith('v=0')&&value.sdp.length<24000;

export function supabaseRooms({url,key,request=fetch}){
 const endpoint=new URL('/rest/v1/fmc_rooms',url);
 async function query(method,filters={},body){
   const call=new URL(endpoint);
   for(const [name,value] of Object.entries(filters))call.searchParams.set(name,value);
   const headers={apikey:key,'Content-Type':'application/json',Prefer:method==='DELETE'?'return=minimal':'return=representation'};
   if(!key.startsWith('sb_secret_'))headers.Authorization='Bearer '+key;
   const result=await request(call,{method,headers,body:body&&JSON.stringify(body)});
   if(!result.ok)throw new Error('Supabase request failed ('+result.status+').');
   return result.status===204?[]:result.json();
 }
 return {
   async create(row){
     await query('POST',{},row);
     // Expiry is enforced on all reads and answers. Cleanup is best effort.
     await query('DELETE',{expires_at:'lt.'+new Date().toISOString(),select:'code'}).catch(()=>{});
   },
   async find(code,now){
     const rows=await query('GET',{code:'eq.'+code,expires_at:'gt.'+now,select:'host_hash,offer,answer',limit:'1'});
     return rows[0];
   },
   async answer(code,now,answer){
     const rows=await query('PATCH',{code:'eq.'+code,expires_at:'gt.'+now,answer:'is.null',select:'code'},{answer});
     return rows.length===1;
   }
 };
}
export async function routeRoom({method,code,hostToken,body},store,clock=Date.now){
 if(!['GET','POST'].includes(method))return response({error:'Method not allowed.'},405);
 const now=new Date(clock()).toISOString();
 if(method==='POST'&&!code){
   if(!validSdp(body?.offer,'offer'))return response({error:'Invalid room offer.'},400);
   const code=randomBytes(6).toString('hex').toUpperCase(),host=randomBytes(32).toString('hex');
   await store.create({code,host_hash:sha(host),offer:body.offer,expires_at:new Date(clock()+TTL).toISOString()});
   return response({code,host},201);
 }
 if(typeof code!=='string'||!CODE.test(code))return response({error:'Invalid room code.'},400);
 if(method==='GET'){
   const room=await store.find(code,now);
   if(!room)return response({error:'That room expired or does not exist.'},404);
   if(typeof hostToken==='string'&&TOKEN.test(hostToken)&&sha(hostToken)===room.host_hash)
     return response({answer:room.answer});
   if(room.answer)return response({error:'That room already has two fighters.'},409);
   return response({offer:room.offer});
 }
 if(!validSdp(body?.answer,'answer'))return response({error:'Invalid room answer.'},400);
 if(!await store.answer(code,now,body.answer))return response({error:'That room expired or is full.'},409);
 return response({ok:true});
}

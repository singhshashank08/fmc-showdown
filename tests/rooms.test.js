import test from 'node:test';
import assert from 'node:assert/strict';
import {routeRoom,supabaseRooms} from '../server/rooms.js';

const offer={type:'offer',sdp:'v=0\r\nfixture offer'};
const answer={type:'answer',sdp:'v=0\r\nfixture answer'};

test('a room admits one guest and keeps the answer available to its host',async()=>{
 const rooms=new Map();
 const store={
  async create(row){rooms.set(row.code,{...row,answer:null});},
  async find(code,now){const row=rooms.get(code);if(row?.expires_at>now)return row;},
  async answer(code,now,value){const row=await this.find(code,now);if(!row||row.answer)return false;row.answer=value;return true;}
 };
 let now=Date.UTC(2026,11,8);
 const send=args=>routeRoom(args,store,()=>now);
 const made=await send({method:'POST',body:{offer}});
 assert.equal(made.status,201);
 const {code,host}=made.body;
 assert.notEqual(rooms.get(code).host_hash,host);
 assert.deepEqual((await send({method:'GET',code})).body,{offer});
 assert.equal((await send({method:'POST',code,body:{answer}})).status,200);
 assert.equal((await send({method:'POST',code,body:{answer}})).status,409);
 assert.equal((await send({method:'GET',code,hostToken:'a'.repeat(64)})).status,409);
 assert.deepEqual((await send({method:'GET',code,hostToken:host})).body,{answer});
 now+=31*60_000;
 assert.equal((await send({method:'GET',code,hostToken:host})).status,404);
 assert.equal((await send({method:'POST',body:{offer:{type:'wrong'}}})).status,400);
});

test('Supabase claims the guest slot with an atomic null-answer filter',async()=>{
 let seen;
 const store=supabaseRooms({url:'https://example.supabase.co',key:'sb_secret_fixture',
  request:async(url,options)=>{seen={url,options};return Response.json([{code:'ABCDEF012345'}]);}
 });
 assert.equal(await store.answer('ABCDEF012345','2026-12-08T00:00:00.000Z',answer),true);
 assert.equal(seen.options.method,'PATCH');
 assert.equal(seen.options.headers.apikey,'sb_secret_fixture');
 assert.equal(seen.options.headers.Authorization,undefined);
 assert.equal(seen.url.searchParams.get('answer'),'is.null');
 assert.equal(seen.url.searchParams.get('code'),'eq.ABCDEF012345');
});

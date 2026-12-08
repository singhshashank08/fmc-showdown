import {routeRoom,supabaseRooms} from '../server/rooms.js';

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 const key=process.env.SUPABASE_SECRET_KEY;
 const url=process.env.SUPABASE_URL;
 if(!key||!url)return res.status(503).json({error:'Friend rooms have not been configured.'});
 const host=req.headers['x-forwarded-host']||req.headers.host;
 const scheme=req.headers['x-forwarded-proto']||(process.env.VERCEL?'https':'http');
 if(req.method==='POST'&&req.headers.origin!==scheme+'://'+host)
   return res.status(403).json({error:'Invalid request origin.'});
 try{
   const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
   const code=req.query.code;
   const out=await routeRoom({method:req.method,code,body,hostToken:req.headers['x-room-host']},supabaseRooms({url,key}));
   return res.status(out.status).json(out.body);
 }catch(error){
   if(error instanceof SyntaxError)return res.status(400).json({error:'Invalid JSON.'});
   console.error('Room request failed:',error.message);
   return res.status(503).json({error:'Room service is temporarily unavailable.'});
 }
}

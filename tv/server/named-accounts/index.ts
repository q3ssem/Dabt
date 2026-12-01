import './named-account.js';
import './handler.js';
const N=(globalThis as any).MajlisNamedAccount,H=(globalThis as any).MajlisNamedReceiver;
const base=Deno.env.get('SUPABASE_URL')||'',key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
async function call(path:string,body:unknown){if(!base||!key)throw new Error('configuration');return fetch(base+path,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)})}
Deno.serve(H.create({origin:'https://q3ssem.github.io',credentials:N.credentials,
 reserve:async()=>{const r=await call('/rest/v1/rpc/majlis_reserve_account_registration',{});if(!r.ok)throw new Error('quota');return await r.json()===true},
 createUser:async(c:{email:string,password:string})=>{const r=await call('/auth/v1/admin/users',{email:c.email,password:c.password,email_confirm:true,app_metadata:{majlis_auth:'named-v1'}});if(r.status>=500)throw new Error('auth unavailable');return r.ok}
}));

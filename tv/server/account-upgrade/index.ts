import './named-account.js';
import './recovery-account.js';
import './handler.js';
const R=(globalThis as any).MajlisRecoveryAccount,N=(globalThis as any).MajlisNamedAccount,H=(globalThis as any).MajlisUpgradeReceiver;
const base=Deno.env.get('SUPABASE_URL')||'',key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
async function call(path:string,method:string,body?:unknown,bearer?:string){if(!base||!key)throw new Error('configuration');return fetch(base+path,{method,headers:{apikey:key,Authorization:bearer||'Bearer '+key,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(8000),redirect:'error'})}
Deno.serve(H.create({origin:'https://q3ssem.github.io',named:N.credentials,recovery:R.credentials,
 user:async(bearer:string)=>{const r=await call('/auth/v1/user','GET',undefined,bearer);return r.ok?await r.json():null},
 reserve:async(id:string)=>{const r=await call('/rest/v1/rpc/majlis_reserve_account_upgrade','POST',{p_owner:id});if(!r.ok)throw Error('lock');return await r.json()===true},
 verify:async(c:{email:string,password:string})=>{const r=await call('/auth/v1/token?grant_type=password','POST',c);if(r.status>=500)throw Error('auth unavailable');return r.ok?(await r.json()).user:null},
 update:async(id:string,c:{email:string,password:string})=>{if(!/^[a-f0-9-]{36}$/.test(id))throw Error('owner');const r=await call('/auth/v1/admin/users/'+id,'PUT',{email:c.email,password:c.password,email_confirm:true,app_metadata:{majlis_auth:'named-v1'}});if(r.status>=500)throw Error('auth unavailable');if(!r.ok)return false;const u=await r.json();if(u.id!==id||u.email!==c.email)throw Error('unconfirmed update');return true}
}));

// Browser-only Dropbox OAuth PKCE prototype. Access token is kept in memory (not persisted).
const APP_KEY = import.meta.env.VITE_DROPBOX_APP_KEY;
const REDIRECT_URI = import.meta.env.VITE_DROPBOX_REDIRECT_URI || `${location.origin}/dropbox-callback`;
let accessToken = null;
const enc = new TextEncoder();
const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
async function sha256(value) { return new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(value))); }
function rand(n = 48) { return b64url(crypto.getRandomValues(new Uint8Array(n))); }
function notify(){window.dispatchEvent(new Event('tgi-dropbox-status'));}
export async function connectDropbox(){
  if(!APP_KEY || APP_KEY === 'YOUR_DROPBOX_APP_KEY') throw new Error('VITE_DROPBOX_APP_KEY ကို .env ဖိုင်ထဲမှာ သတ်မှတ်ပါ။');
  const verifier=rand(),state=rand(24),challenge=b64url(await sha256(verifier));
  sessionStorage.setItem('tgi_db_verifier',verifier);sessionStorage.setItem('tgi_db_state',state);
  const u=new URL('https://www.dropbox.com/oauth2/authorize');
  Object.entries({client_id:APP_KEY,response_type:'code',token_access_type:'online',code_challenge:challenge,code_challenge_method:'S256',redirect_uri:REDIRECT_URI,state}).forEach(([k,v])=>u.searchParams.set(k,v));
  location.assign(u.toString());
}
export async function finishDropboxAuth(search){
  const p=new URLSearchParams(search),code=p.get('code'),state=p.get('state');
  if(p.get('error')) throw new Error(p.get('error_description')||p.get('error'));
  if(!code) throw new Error('Dropbox authorization code မတွေ့ပါ။');
  if(state!==sessionStorage.getItem('tgi_db_state')) throw new Error('OAuth state validation မအောင်မြင်ပါ။ Connect ပြန်လုပ်ပါ။');
  const verifier=sessionStorage.getItem('tgi_db_verifier');if(!verifier)throw new Error('PKCE verifier မတွေ့ပါ။ Connect ပြန်လုပ်ပါ။');
  const body=new URLSearchParams({code,grant_type:'authorization_code',client_id:APP_KEY,code_verifier:verifier,redirect_uri:REDIRECT_URI});
  const r=await fetch('https://api.dropbox.com/oauth2/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});
  const data=await r.json();if(!r.ok)throw new Error(data.error_description||data.error||`Token exchange failed (${r.status})`);
  accessToken=data.access_token;sessionStorage.removeItem('tgi_db_verifier');sessionStorage.removeItem('tgi_db_state');notify();return true;
}
export function disconnectDropbox(){accessToken=null;notify();}
export function isDropboxConnected(){return !!accessToken;}
async function api(path,body){if(!accessToken)throw new Error('Dropbox မချိတ်ဆက်ရသေးပါ။ Admin မှ Connect လုပ်ပါ။');const r=await fetch(`https://api.dropboxapi.com/2/${path}`,{method:'POST',headers:{Authorization:`Bearer ${accessToken}`,'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.error_summary||data.message||`Dropbox API ${r.status}`);return data;}
export async function createFolder(path){try{return await api('files/create_folder_v2',{path,autorename:false})}catch(e){if(/path\/conflict|already exists/i.test(e.message))return {alreadyExists:true};throw e}}
export async function uploadPdf(path,bytes){if(!accessToken)throw new Error('Dropbox မချိတ်ဆက်ရသေးပါ။');const r=await fetch('https://content.dropboxapi.com/2/files/upload',{method:'POST',headers:{Authorization:`Bearer ${accessToken}`,'Dropbox-API-Arg':JSON.stringify({path,mode:'add',autorename:false,mute:false,strict_conflict:true}),'Content-Type':'application/octet-stream'},body:bytes});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error_summary||`Upload failed (${r.status})`);return d;}
export async function listFolder(path){return api('files/list_folder',{path,recursive:false,include_deleted:false});}
export async function listFolderAll(path){let result=await listFolder(path),entries=[...(result.entries||[])];while(result.has_more){result=await api('files/list_folder/continue',{cursor:result.cursor});entries.push(...(result.entries||[]));}return entries;}
export async function testDropbox(){return api('users/get_current_account',{});}

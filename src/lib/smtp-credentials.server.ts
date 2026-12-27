import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { smtpHosts, normalizeSender } from './sending-rules';

type CredentialInput={userId:string;sender:string;host:string;username:string;password:string};
const encode=(value:string)=>new TextEncoder().encode(value);
const toBase64=(bytes:Uint8Array)=>{let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);return btoa(binary);};
const fromBase64=(value:string)=>{const binary=atob(value);return Uint8Array.from(binary,char=>char.charCodeAt(0));};
async function credentialKey(){
 const secret=process.env['SMTP_CREDENTIALS_KEY'];if(!secret)throw new Error('Criptografia de credenciais indisponível.');
 const material=await crypto.subtle.digest('SHA-256',encode(secret));
 return crypto.subtle.importKey('raw',material,{name:'AES-GCM'},false,['encrypt','decrypt']);
}
export async function sealSmtpValue(value:string,binding:string){
 const iv=crypto.getRandomValues(new Uint8Array(12));const key=await credentialKey();
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encode(binding)},key,encode(value));
 return `v1.${toBase64(iv)}.${toBase64(new Uint8Array(encrypted))}`;
}
export async function openSmtpValue(payload:string,binding:string){
 const parts=payload.split('.');const version=parts[0],iv=parts[1],ciphertext=parts[2];
 if(version!=='v1'||!iv||!ciphertext||parts.length!==3)throw new Error('Credencial criptografada inválida.');
 const key=await credentialKey();
 const decrypted=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromBase64(iv),additionalData:encode(binding)},key,fromBase64(ciphertext));
 return new TextDecoder().decode(decrypted);
}
const binding=(userId:string,sender:string,host:string,field:'username'|'password')=>`${userId}\n${sender}\n${host}\n${field}`;
// One authorization per user and sender address, saved only after the provider accepted it.
export async function saveSmtpCredentials(input:CredentialInput){
 if(!smtpHosts.includes(input.host))throw new Error('Provedor de e-mail não permitido.');
 const sender=normalizeSender(input.sender);
 const [usernameCiphertext,passwordCiphertext]=await Promise.all([
  sealSmtpValue(input.username,binding(input.userId,sender,input.host,'username')),
  sealSmtpValue(input.password,binding(input.userId,sender,input.host,'password')),
 ]);
 const now=new Date().toISOString();
 const r=await supabaseAdmin.from('smtp_credentials').upsert({user_id:input.userId,sender,smtp_host:input.host,username_ciphertext:usernameCiphertext,password_ciphertext:passwordCiphertext,verified_at:now,updated_at:now},{onConflict:'user_id,sender'});
 if(r.error)throw new Error('Não foi possível salvar a autorização com segurança.');
}
export async function loadSmtpCredentials(userId:string,senderAddress:string){
 const sender=normalizeSender(senderAddress);
 const r=await supabaseAdmin.from('smtp_credentials').select('smtp_host,username_ciphertext,password_ciphertext').eq('user_id',userId).eq('sender',sender).maybeSingle();
 if(r.error)throw new Error('Não foi possível acessar a autorização com segurança.');
 if(!r.data||!smtpHosts.includes(r.data.smtp_host))return null;
 const host=r.data.smtp_host;
 try{
  const [user,password]=await Promise.all([
   openSmtpValue(r.data.username_ciphertext,binding(userId,sender,host,'username')),
   openSmtpValue(r.data.password_ciphertext,binding(userId,sender,host,'password')),
  ]);
  return {user,password,host};
 }catch{return null;}
}
export async function listAuthorizedSenders(userId:string){
 const r=await supabaseAdmin.from('smtp_credentials').select('sender,smtp_host').eq('user_id',userId).order('sender').limit(200);
 if(r.error)throw new Error('Não foi possível verificar os remetentes autorizados.');
 return (r.data??[]).filter(row=>smtpHosts.includes(row.smtp_host)).map(row=>row.sender);
}

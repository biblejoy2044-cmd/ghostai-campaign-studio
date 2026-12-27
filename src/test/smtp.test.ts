import {describe,it,expect,vi} from 'vitest';
const state=vi.hoisted(()=>({responses:[] as (string|null)[]}));
vi.mock('node:tls',async()=>{
 const {EventEmitter}=await import('node:events');
 const connect=()=>{const socket=new EventEmitter();const respond=()=>{const r=state.responses.shift();queueMicrotask(()=>r===null?socket.emit('close'):socket.emit('data',Buffer.from(r??'500 rejected\r\n')));};Object.assign(socket,{setTimeout:()=>{},destroy:()=>{},write:respond});respond();return socket;};return {connect,default:{connect}};
});
import {smtpSession} from '@/lib/smtp.server';
describe('Secure SMTP sending',()=>{
 it('refuses a non-allowlisted SMTP host',async()=>{expect((await smtpSession('smtp.example.com',{user:'fixture-user',password:'fixture-password'})).status).toBe('failed');});
 it('marks sent only after final SMTP acceptance',async()=>{state.responses=['220 hello\r\n','250 ehlo\r\n','334 login\r\n','334 password\r\n','235 accepted\r\n','250 sender\r\n','250 recipient\r\n','354 data\r\n','250 queued confirmed\r\n'];const r=await smtpSession('smtp.gmail.com',{user:'fixture-user',password:'fixture-password'},{sender:'a@example.com',recipient:'b@example.com',subject:'Proposta',body:'Mensagem'});expect(r.status).toBe('sent');expect(r.confirmation).toBe('250 queued confirmed');});
 it('does not mark an unconfirmed delivery as sent or safe to retry',async()=>{state.responses=['220 hello\r\n','250 ehlo\r\n','334 login\r\n','334 password\r\n','235 accepted\r\n','250 sender\r\n','250 recipient\r\n','354 data\r\n',null];const r=await smtpSession('smtp.gmail.com',{user:'fixture-user',password:'fixture-password'},{sender:'a@example.com',recipient:'b@example.com',subject:'Proposta',body:'Mensagem'});expect(r.status).toBe('unknown');expect(r.confirmation).toBeNull();});
 it('refuses authentication rejected by the server',async()=>{state.responses=['220 hello\r\n','250 ehlo\r\n','535 denied\r\n'];expect((await smtpSession('smtp.gmail.com',{user:'fixture-user',password:'fixture-password'})).status).toBe('failed');});
});

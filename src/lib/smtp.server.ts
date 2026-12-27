import { connect } from 'node:tls';
import { Buffer } from 'node:buffer';
import { smtpHosts, smtpMessage } from './sending-rules';
export async function smtpSession(host:string,account:{user:string;password:string},message?:{sender:string;recipient:string;subject:string;body:string}){
 if(!smtpHosts.includes(host))return {status:'failed' as const,confirmation:null};
 const socket=connect({host,port:465,servername:host,rejectUnauthorized:true});
 let buffered='',current:string[]=[],dataStarted=false;
 const replies:{code:number;text:string}[]=[];let waiting:((r:{code:number;text:string})=>void)|undefined;let failed:Error|undefined;let rejectWaiting:((e:Error)=>void)|undefined;
 const fail=()=>{failed=new Error('Conexão SMTP interrompida');rejectWaiting?.(failed);};
 socket.on('error',fail);socket.on('close',fail);socket.setTimeout(15000,()=>{fail();socket.destroy();});
 socket.on('data',(chunk:Buffer)=>{buffered+=chunk.toString('utf8');if(buffered.length>65536){fail();socket.destroy();return;}let n;while((n=buffered.indexOf('\r\n'))>=0){const line=buffered.slice(0,n);buffered=buffered.slice(n+2);current.push(line);if(/^\d{3} /.test(line)){const reply={code:Number(line.slice(0,3)),text:current.join('\n')};current=[];if(waiting){const resolve=waiting;waiting=undefined;rejectWaiting=undefined;resolve(reply);}else replies.push(reply);}}});
 const read=()=>{if(failed)return Promise.reject(failed);const reply=replies.shift();return reply?Promise.resolve(reply):new Promise<{code:number;text:string}>((resolve,reject)=>{waiting=resolve;rejectWaiting=reject;});};
 const command=async(text:string|undefined,code:number)=>{if(text!==undefined)socket.write(text+'\r\n');const reply=await read();if(reply.code!==code)throw new Error('Servidor SMTP recusou a operação');return reply;};
 try{
  await command(undefined,220);await command('EHLO ghostai.app',250);
  await command('AUTH LOGIN',334);await command(Buffer.from(account.user).toString('base64'),334);await command(Buffer.from(account.password).toString('base64'),235);
  if(!message)return {status:'verified' as const,confirmation:null};
  await command(`MAIL FROM:<${message.sender}>`,250);await command(`RCPT TO:<${message.recipient}>`,250);await command('DATA',354);
  dataStarted=true;const result=await command(smtpMessage(message),250);
  return {status:'sent' as const,confirmation:result.text};
 }catch{return {status:dataStarted?'unknown' as const:'failed' as const,confirmation:null};}
 finally{socket.destroy();}
}

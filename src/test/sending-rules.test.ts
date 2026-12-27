import {describe,it,expect} from 'vitest';
import {smtpMessage,senderAuthenticationNotice} from '@/lib/sending-rules';
import {parseContacts,leadSchema} from '@/lib/ghost-rules';
describe('Sending settings rules',()=>{
 it('stores country and language from CSV',()=>{expect(parseContacts('empresa,email,pais,idioma\nEmpresa,contato@example.com,Portugal,en').contacts[0]).toMatchObject({country:'Portugal',language:'en'});});
 it('defaults the language for older CSV files',()=>{expect(parseContacts('empresa,email\nEmpresa,contato@example.com').contacts[0]?.language).toBe('pt');});
 it('rejects unsupported lead languages',()=>{expect(leadSchema.safeParse({company:'Empresa',email:'contato@example.com',country:'Brasil',language:'zz'}).success).toBe(false);});
 it('prevents email header injection',()=>{expect(()=>smtpMessage({sender:'a@example.com',recipient:'b@example.com',subject:'Proposta\r\nBcc: other@example.com',body:'Olá'})).toThrow();});
 it('encodes non-ascii subjects and bodies without injected SMTP terminators',()=>{const m=smtpMessage({sender:'a@example.com',recipient:'b@example.com',subject:'Olá',body:'Olá\r\n.\r\nQUIT'});expect(m).toContain('Subject: =?UTF-8?B?T2zDoQ==?=');expect(m).not.toContain('\r\nQUIT');expect(m.endsWith('\r\n.')).toBe(true);});
 it('asks for authorization of the campaign sender before sending',()=>{expect(senderAuthenticationNotice).toBe('Autorize o e-mail remetente desta campanha para começar a enviar');});
});

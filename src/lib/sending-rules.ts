// Sender rules. The sender address is chosen per campaign; nothing is preconfigured.
export const senderProviders = [
  { id: 'gmail', label: 'Gmail / Google Workspace', host: 'smtp.gmail.com', domains: ['gmail.com', 'googlemail.com'] },
  { id: 'yahoo', label: 'Yahoo Mail', host: 'smtp.mail.yahoo.com', domains: ['yahoo.com', 'yahoo.com.br', 'ymail.com'] },
  { id: 'zoho', label: 'Zoho Mail', host: 'smtp.zoho.com', domains: ['zoho.com', 'zohomail.com'] },
  { id: 'fastmail', label: 'Fastmail', host: 'smtp.fastmail.com', domains: ['fastmail.com', 'fastmail.fm'] },
] as const;
export type SenderProvider = (typeof senderProviders)[number];
export const senderProviderIds = ['gmail', 'yahoo', 'zoho', 'fastmail'] as const;
export const smtpHosts: string[] = senderProviders.map((p) => p.host);
export const senderAuthenticationNotice = 'Autorize o e-mail remetente desta campanha para começar a enviar';
const emailPattern = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
export function normalizeSender(value: string) {
  return value.trim().toLowerCase();
}
export function isSenderAddress(value: string) {
  return emailPattern.test(normalizeSender(value));
}
// The provider is detected from the address; a custom domain needs an explicit choice.
export function providerForSender(sender: string, providerId?: string): SenderProvider | null {
  const domain = normalizeSender(sender).split('@')[1] ?? '';
  const detected = senderProviders.find((p) => (p.domains as readonly string[]).includes(domain));
  if (detected) return detected;
  return senderProviders.find((p) => p.id === providerId) ?? null;
}
// Typing an address never authorizes it: only a list returned by the server does.
export function isSenderAuthorized(sender: string, authorized: readonly string[]) {
  const value = normalizeSender(sender);
  return value.length > 0 && authorized.includes(value);
}
export function smtpMessage(message:{sender:string;recipient:string;subject:string;body:string}){
 if(!emailPattern.test(message.sender)||!emailPattern.test(message.recipient)||/[\r\n]/.test(message.subject))throw new Error('Mensagem inválida');
 const encode=(s:string)=>btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join(''));
 return [`From: ${message.sender}`,`To: ${message.recipient}`,`Subject: =?UTF-8?B?${encode(message.subject)}?=`,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',encode(message.body).match(/.{1,76}/g)?.join('\r\n')??'','.'].join('\r\n');
}

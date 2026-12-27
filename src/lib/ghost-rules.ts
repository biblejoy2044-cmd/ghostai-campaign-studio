import { z } from 'zod';
export const targets = [10000,30000,50000,100000,250000,500000,1000000];
export const awardNames = ['Bronze','Silver','Gold','Prata','Ouro','Diamante','Diamante roxo'];
export const languages = [{code:'pt',name:'Português'},{code:'en',name:'English'},{code:'es',name:'Español'},{code:'fr',name:'Français'},{code:'de',name:'Deutsch'},{code:'it',name:'Italiano'}];
export const leadSchema=z.object({company:z.string().trim().min(1).max(200),email:z.email().trim().toLowerCase().max(254),country:z.string().trim().min(1).max(100),language:z.enum(['pt','en','es','fr','de','it']).default('pt')});
export function personalize(text:string,company:string){ return text.replaceAll('{{empresa}}',company); }
export function nextAward(total:number){const i=targets.findIndex(t=>t>total); return i<0?null:{name:awardNames[i]!,target:targets[i]!,progress:Math.min(100,total/targets[i]!*100)};}
export function conversion(sales:number,sent:number){return sent>0? Math.round(sales/sent*1000)/10:null;}
// RFC-style quoted CSV cells, UTF-8 BOM, commas or semicolons.
export function parseContacts(text:string,country='Brasil'){
 const lines:string[][]=[];let row:string[]=[],cell='',quoted=false;const separator=(text.split('\n')[0]??'').includes(';')?';':',';
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===separator&&!quoted){row.push(cell);cell='';}else if(c==='\n'&&!quoted){row.push(cell.replace(/\r$/,''));lines.push(row);row=[];cell='';}else cell+=c;}
 if(quoted)throw new Error('CSV com aspas incompletas.');if(cell||row.length){row.push(cell.replace(/\r$/,''));lines.push(row);}
 const header=lines.shift()?.map(v=>v.replace(/^\uFEFF/,'').trim().toLowerCase())??[];
 const ci=header.findIndex(v=>['empresa','company','nome'].includes(v));const ei=header.findIndex(v=>['email','e-mail'].includes(v));const pi=header.findIndex(v=>['país','pais','country'].includes(v));const li=header.findIndex(v=>['idioma','language'].includes(v));
 if(ci<0||ei<0)throw new Error('O CSV precisa das colunas empresa e email.');
 const seen=new Set<string>();const contacts:z.infer<typeof leadSchema>[]=[];let invalid=0,duplicates=0;
 for(const r of lines){if(r.every(v=>!v.trim()))continue;const p=leadSchema.safeParse({company:r[ci],email:r[ei]?.trim().toLowerCase(),country:(pi>=0?r[pi]:country)||country,language:li>=0?(r[li]?.trim().toLowerCase()||'pt'):'pt'});if(!p.success){invalid++;continue;}if(seen.has(p.data.email)){duplicates++;continue;}seen.add(p.data.email);contacts.push(p.data);}
 return {contacts,invalid,duplicates};
}
export function periodDates(period:string,from?:string,to?:string){const now=new Date();const end=now.toISOString().slice(0,10);const start=new Date(now);if(period==='total')return {};if(period==='custom')return {start_date:from||end,end_date:to||end};if(period==='month')start.setUTCDate(1);if(period==='7')start.setUTCDate(start.getUTCDate()-6);if(period==='30')start.setUTCDate(start.getUTCDate()-29);return {start_date:start.toISOString().slice(0,10),end_date:end};}

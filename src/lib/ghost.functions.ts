import { createServerFn } from '@tanstack/react-start';
import type { Json } from '@/integrations/supabase/types';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { leadSchema, periodDates } from './ghost-rules';
import { senderAuthenticationNotice, providerForSender, senderProviderIds } from './sending-rules';
const listSchema=z.object({section:z.string().default('overview'),page:z.number().int().min(1).default(1),q:z.string().max(200).default(''),period:z.string().default('month'),from:z.string().optional(),to:z.string().optional()});
export const getWorkspace=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(d=>listSchema.parse(d)).handler(async({context,data})=>{
 const db=context.supabase; const range=(data.page-1)*25; const dates=periodDates(data.period,data.from,data.to);
 const [stats,campaigns,templates,settings,awards]=await Promise.all([db.rpc('ghost_dashboard',dates),db.from('campaigns').select('*').order('created_at',{ascending:false}).limit(100),db.from('email_translations').select('*,email_templates(name)').order('created_at',{ascending:false}).limit(200),db.from('app_settings').select('*').maybeSingle(),db.from('user_achievements').select('*')]);
 for(const result of [stats,campaigns,templates,settings,awards])if(result.error)throw new Error(result.error.message);
 let rows:Json[]=[];let count=0;
 if(data.section==='contacts'||data.section==='settings'){let query=db.from('leads').select('*',{count:'exact'}).is('deleted_at',null).order('created_at',{ascending:false}).order('id');if(data.q)query=query.ilike('company',`%${data.q.replaceAll('%','').replaceAll('_','')}%`);const r=await query.range(range,range+24);if(r.error)throw new Error(r.error.message);rows=r.data??[];count=r.count??0;}
 if(data.section==='sales'){const r=await db.from('sales').select('*',{count:'exact'}).order('created_at',{ascending:false}).order('id').range(range,range+24);if(r.error)throw new Error(r.error.message);rows=r.data??[];count=r.count??0;}
 if(data.section==='emails'||data.section==='campaigns'){const r=await db.from('email_queue').select('*,leads(company,email),campaigns(name,language)',{count:'exact'}).order('created_at',{ascending:false}).order('id').range(range,range+24);if(r.error)throw new Error(r.error.message);rows=r.data??[];count=r.count??0;}
 if(data.section==='new'){const r=await db.from('leads').select('*',{count:'exact'}).eq('unsubscribed',false).is('deleted_at',null).order('company').order('id').range(range,range+24);if(r.error)throw new Error(r.error.message);rows=r.data??[];count=r.count??0;}
 // Only the server knows which sender addresses were really authorized.
 let senders:string[]=[];
 if(data.section==='new'){const helper=await import('./smtp-credentials.server');senders=await helper.listAuthorizedSenders(context.userId);}
 return {stats:stats.data,campaigns:campaigns.data??[],templates:templates.data??[],settings:settings.data,awards:awards.data??[],rows,count,senders};
});
const salesSchema=z.object({op:z.literal('sale'),id:z.uuid().optional(),company:z.string().trim().min(1).max(200),amount:z.number().positive().max(999999999999),sale_date:z.iso.date(),campaign_id:z.uuid().nullable(),notes:z.string().max(2000),status:z.enum(['confirmed','cancelled'])});
const writeSchema=z.discriminatedUnion('op',[
 z.object({op:z.literal('contacts'),contacts:z.array(leadSchema).min(1).max(1000)}),
 leadSchema.extend({op:z.literal('editLead'),id:z.uuid()}),
 z.object({op:z.literal('deleteLead'),id:z.uuid()}),
 z.object({op:z.literal('unsubscribe'),id:z.uuid(),value:z.boolean()}),
 salesSchema,
 z.object({op:z.literal('campaign'),name:z.string().trim().min(1).max(120),country:z.string().min(1).max(100),language:z.string().min(2).max(5),planned:z.number().int().min(1).max(10000),translation:z.uuid(),leads:z.array(z.uuid()).min(1).max(10000),sender:z.email().trim().toLowerCase().max(254),approved:z.literal(true)}),
 z.object({op:z.literal('template'),id:z.uuid().optional(),name:z.string().trim().min(1).max(120),language:z.string().min(2).max(5),subject:z.string().min(1).max(200).refine(v=>!/[\r\n]/.test(v)),body:z.string().min(1).max(10000)}),
 z.object({op:z.literal('deleteTemplate'),id:z.uuid()}),
 z.object({op:z.literal('settings'),send_interval:z.number().int().min(60).max(3600),daily_limit:z.number().int().min(1).max(500)}),
 z.object({op:z.literal('theme'),theme:z.enum(['light','dark'])}),
]);
export const saveWorkspace=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>writeSchema.parse(d)).handler(async({data,context})=>{
 const db=context.supabase; const user_id=context.userId;
 if(data.op==='contacts'){const unique=[...new Map(data.contacts.map(c=>[c.email,c])).values()];const r=await db.rpc('import_ghost_leads',{p_contacts:unique});if(r.error)throw new Error(r.error.message);return {message:`${r.data} novos contatos cadastrados. Duplicados existentes foram ignorados.`};}
 if(data.op==='editLead'){const {op,id,...lead}=data;const r=await db.from('leads').update(lead).eq('id',id).eq('user_id',user_id).is('deleted_at',null).select('id').single();if(r.error)throw new Error(r.error.code==='23505'?'Este e-mail já está cadastrado.':r.error.message);}
 if(data.op==='deleteLead'){const r=await db.rpc('remove_ghost_lead',{p_id:data.id});if(r.error)throw new Error(r.error.message);}
 if(data.op==='unsubscribe'){const r=await db.from('leads').update({unsubscribed:data.value}).eq('id',data.id).eq('user_id',user_id).select('id').single();if(r.error)throw new Error(r.error.message);}
 if(data.op==='sale'){const {op,id,...sale}=data;const r=id?await db.from('sales').update(sale).eq('id',id).eq('user_id',user_id).select().single():await db.from('sales').insert({...sale,user_id}).select().single();if(r.error)throw new Error(r.error.message);}
 if(data.op==='campaign'){const r=await db.rpc('create_ghost_campaign',{p_name:data.name,p_country:data.country,p_language:data.language,p_planned:data.planned,p_translation:data.translation,p_leads:data.leads,p_sender:data.sender});if(r.error)throw new Error(r.error.message);return {message:'Campanha criada. Confirme o envio na janela da campanha.',campaignId:r.data};}
 if(data.op==='template'){if(data.id){const r=await db.from('email_translations').update({language:data.language,subject:data.subject,body:data.body}).eq('id',data.id).eq('user_id',user_id).select().single();if(r.error)throw new Error(r.error.message);}else{const r=await db.rpc('create_ghost_template',{p_name:data.name,p_language:data.language,p_subject:data.subject,p_body:data.body});if(r.error)throw new Error(r.error.message);}}
 if(data.op==='deleteTemplate'){const r=await db.from('email_translations').delete().eq('id',data.id).eq('user_id',user_id);if(r.error)throw new Error('O modelo está em uso por uma campanha e não pode ser excluído.');}
 if(data.op==='settings'){const {op,...settings}=data;const r=await db.from('app_settings').upsert({...settings,user_id,updated_at:new Date().toISOString()});if(r.error)throw new Error(r.error.message);}
 if(data.op==='theme'){const r=await db.from('app_settings').upsert({theme:data.theme,user_id,updated_at:new Date().toISOString()});if(r.error)throw new Error(r.error.message);return {message:'Tema salvo.'};}
 return {message:'Alterações salvas com sucesso.'};
});
export const getSaleHistory=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.uuid()}).parse(d)).handler(async({context,data})=>{const r=await context.supabase.from('sale_history').select('*').eq('sale_id',data.id).order('created_at',{ascending:false});if(r.error)throw new Error(r.error.message);return r.data;});
export const getCampaignDetail=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.uuid()}).parse(d)).handler(async({context,data})=>{
 const db=context.supabase;const campaign=await db.from('campaigns').select('name,sender').eq('id',data.id).maybeSingle();if(campaign.error)throw new Error(campaign.error.message);if(!campaign.data)throw new Error('Campanha não encontrada.');
 const helper=await import('./smtp-credentials.server');const sender=campaign.data.sender;const authorized=sender?(await helper.listAuthorizedSenders(context.userId)).includes(sender):false;
 const [rows,sent,pending,failed]=await Promise.all([db.from('email_queue').select('*,leads(company,email)').eq('campaign_id',data.id).order('created_at').limit(100),db.from('email_queue').select('id',{count:'exact',head:true}).eq('campaign_id',data.id).eq('status','sent'),db.from('email_queue').select('id',{count:'exact',head:true}).eq('campaign_id',data.id).eq('status','pending'),db.from('email_queue').select('id',{count:'exact',head:true}).eq('campaign_id',data.id).eq('status','failed')]);for(const r of [rows,sent,pending,failed])if(r.error)throw new Error(r.error.message);return {name:campaign.data.name,sender,authorized,rows:rows.data??[],counts:{sent:sent.count??0,pending:pending.count??0,failed:failed.count??0}};
});

// Authorizes one sender address. The address is only accepted after the e-mail
// provider itself confirms the login; nothing is saved when it refuses.
const authorizeSchema=z.object({sender:z.email().trim().toLowerCase().max(254),password:z.string().min(1).max(512),provider:z.enum(senderProviderIds).optional()});
export const authorizeSender=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>authorizeSchema.parse(d)).handler(async({context,data})=>{
 const provider=providerForSender(data.sender,data.provider);
 if(!provider)return {authenticated:false,message:'Escolha o provedor deste e-mail para continuar.'};
 const password=provider.id==='gmail'?data.password.replace(/\s+/g,''):data.password;
 const {smtpSession}=await import('./smtp.server');
 const result=await smtpSession(provider.host,{user:data.sender,password});
 if(result.status!=='verified')return {authenticated:false,message:'O provedor não confirmou a autorização deste endereço. Confira a senha de app. Nada foi salvo.'};
 const {saveSmtpCredentials}=await import('./smtp-credentials.server');
 await saveSmtpCredentials({userId:context.userId,sender:data.sender,host:provider.host,username:data.sender,password});
 return {authenticated:true,message:`Remetente ${data.sender} autorizado.`};
});
export const startCampaignSend=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.uuid()}).parse(d)).handler(async({context,data})=>{
 const db=context.supabase;const campaign=await db.from('campaigns').select('sender').eq('id',data.id).maybeSingle();if(campaign.error||!campaign.data)throw new Error('Campanha não encontrada.');
 const sender=campaign.data.sender;if(!sender)throw new Error('Esta campanha não tem um e-mail remetente definido.');
 const {loadSmtpCredentials}=await import('./smtp-credentials.server');const account=await loadSmtpCredentials(context.userId,sender);if(!account)throw new Error(senderAuthenticationNotice);
 const {smtpSession}=await import('./smtp.server');const verification=await smtpSession(account.host,account);if(verification.status!=='verified')throw new Error(senderAuthenticationNotice);
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 // Ensure privileged finalization is available BEFORE accepting a provider send.
 const ready=await supabaseAdmin.from('campaigns').select('id').eq('id',data.id).eq('user_id',context.userId).single();if(ready.error)throw new Error('Confirmação segura de envio indisponível.');
 const claim=await db.rpc('claim_ghost_email',{p_campaign:data.id});if(claim.error)throw new Error(claim.error.message);if(!claim.data)return {message:'Não há propostas pendentes para contatos ativos.'};
 const q=z.object({id:z.uuid(),recipient:z.email(),subject:z.string(),body:z.string()}).parse(claim.data);
 const result=await smtpSession(account.host,account,{sender,recipient:q.recipient,subject:q.subject,body:q.body});
 const final=await supabaseAdmin.rpc('finish_ghost_email',{p_id:q.id,p_user:context.userId,p_status:result.status,...(result.confirmation?{p_confirmation:result.confirmation}:{})});
 if(final.error)throw new Error('O envio aguarda confirmação de registro. Não reenvie esta proposta.');
 return {message:result.status==='sent'?'Uma proposta enviada e confirmada pelo provedor. Respeite o intervalo antes da próxima.':result.status==='unknown'?'Confirmação inconclusiva. Não reenvie automaticamente.':'O provedor recusou o envio. A proposta foi registrada como falha.'};
});

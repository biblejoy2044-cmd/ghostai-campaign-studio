import { describe,it,expect } from 'vitest';
import { parseContacts,personalize,nextAward,conversion,targets } from '@/lib/ghost-rules';
describe('GhostAi commercial rules',()=>{
 it('deduplicates normalized emails and rejects malformed addresses',()=>{const r=parseContacts('empresa,email\nEmpresa A,CONTACT@EXAMPLE.COM\nEmpresa B,contact@example.com\nInválida,errado');expect(r.contacts).toHaveLength(1);expect(r.duplicates).toBe(1);expect(r.invalid).toBe(1);});
 it('supports quoted CSV names and semicolons',()=>{expect(parseContacts('empresa;email\n"Empresa; A";contato@example.com').contacts[0]?.company).toBe('Empresa; A');});
 it('requires real company and email CSV columns',()=>{expect(()=>parseContacts('name,address\nx,y')).toThrow('colunas empresa e email');});
 it('personalizes every company field without AI',()=>{expect(personalize('Olá {{empresa}}, equipe da {{empresa}}','ACME')).toBe('Olá ACME, equipe da ACME');});
 it('uses all seven official reward thresholds',()=>{expect(targets).toEqual([10000,30000,50000,100000,250000,500000,1000000]);expect(nextAward(9999)?.name).toBe('Bronze');expect(nextAward(10000)?.name).toBe('Silver');expect(nextAward(1000000)).toBeNull();});
 it('computes reward progress from confirmed revenue only',()=>{expect(nextAward(5000)?.progress).toBe(50);});
 it('does not invent conversion when there are no sent proposals',()=>{expect(conversion(0,0)).toBeNull();expect(conversion(2,10)).toBe(20);});
});

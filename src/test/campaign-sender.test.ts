import { describe, it, expect } from 'vitest';
import * as rules from '@/lib/sending-rules';
import { isSenderAuthorized, isSenderAddress, normalizeSender, providerForSender } from '@/lib/sending-rules';

describe('Campaign sender rules', () => {
  it('ships no predefined sender address', () => {
    expect(JSON.stringify(rules)).not.toContain('@gmail.com');
    expect(Object.keys(rules)).not.toContain('defaultSender');
  });
  it('does not treat a typed address as authorized', () => {
    expect(isSenderAuthorized('novo@gmail.com', [])).toBe(false);
    expect(isSenderAuthorized('novo@gmail.com', ['outro@gmail.com'])).toBe(false);
    expect(isSenderAuthorized('', [''])).toBe(false);
  });
  it('accepts only addresses the server lists as authorized, ignoring case and spaces', () => {
    expect(isSenderAuthorized('  Vendas@Empresa.com ', ['vendas@empresa.com'])).toBe(true);
  });
  it('lets each campaign use a different sender', () => {
    const authorized = ['a@gmail.com', 'b@zoho.com'];
    expect(isSenderAuthorized('a@gmail.com', authorized)).toBe(true);
    expect(isSenderAuthorized('b@zoho.com', authorized)).toBe(true);
  });
  it('detects the provider from the address and needs a choice for custom domains', () => {
    expect(providerForSender('a@gmail.com')?.host).toBe('smtp.gmail.com');
    expect(providerForSender('a@yahoo.com.br')?.host).toBe('smtp.mail.yahoo.com');
    expect(providerForSender('a@empresa.com.br')).toBeNull();
    expect(providerForSender('a@empresa.com.br', 'zoho')?.host).toBe('smtp.zoho.com');
    expect(providerForSender('a@empresa.com.br', 'smtp.evil.example')).toBeNull();
  });
  it('validates and normalizes the sender address', () => {
    expect(isSenderAddress('sem-arroba')).toBe(false);
    expect(isSenderAddress('a@b.co')).toBe(true);
    expect(normalizeSender(' A@B.Co ')).toBe('a@b.co');
  });
});

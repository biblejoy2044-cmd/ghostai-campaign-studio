import {describe,it,expect,vi,afterEach} from 'vitest';
import {sealSmtpValue,openSmtpValue} from '@/lib/smtp-credentials.server';
afterEach(()=>vi.unstubAllEnvs());
describe('Encrypted per-user SMTP credentials',()=>{
 it('stores ciphertext and decrypts only with the same binding',async()=>{
  vi.stubEnv('SMTP_CREDENTIALS_KEY','fixture-encryption-key-for-unit-tests-only');
  const binding='owner\nsender@example.com\nsmtp.gmail.com\npassword';
  const sealed=await sealSmtpValue('fixture-app-password',binding);
  expect(sealed).not.toContain('fixture-app-password');
  expect(await openSmtpValue(sealed,binding)).toBe('fixture-app-password');
 });
 it('refuses to decrypt for another user, sender or host',async()=>{
  vi.stubEnv('SMTP_CREDENTIALS_KEY','fixture-encryption-key-for-unit-tests-only');
  const sealed=await sealSmtpValue('fixture-app-password','owner\nsender@example.com\nsmtp.gmail.com\npassword');
  await expect(openSmtpValue(sealed,'other\nsender@example.com\nsmtp.gmail.com\npassword')).rejects.toThrow();
  await expect(openSmtpValue(sealed,'owner\nother@example.com\nsmtp.gmail.com\npassword')).rejects.toThrow();
  await expect(openSmtpValue(sealed,'owner\nsender@example.com\nsmtp.zoho.com\npassword')).rejects.toThrow();
 });
 it('rejects tampered ciphertext',async()=>{
  vi.stubEnv('SMTP_CREDENTIALS_KEY','fixture-encryption-key-for-unit-tests-only');
  const binding='owner\nsender@example.com\nsmtp.gmail.com\npassword';
  const sealed=await sealSmtpValue('fixture-app-password',binding);
  const tampered=`${sealed.slice(0,-1)}${sealed.endsWith('A')?'B':'A'}`;
  await expect(openSmtpValue(tampered,binding)).rejects.toThrow();
 });
});

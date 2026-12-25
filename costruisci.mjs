// Scarica il pacchetto cifrato dal repo, lo apre con la chiave e prepara il sito.
import { createDecipheriv, createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const r = await fetch(process.argv[2]);
if (!r.ok) throw new Error('pacchetto non trovato ' + r.status);
const b = Buffer.from(await r.arrayBuffer());
const d = createDecipheriv('aes-256-gcm', createHash('sha256').update(process.env.CHIAVE_SITO + '|pacchetto').digest(), b.subarray(0, 12));
d.setAuthTag(b.subarray(12, 28));
mkdirSync('public', { recursive: true });
writeFileSync('/tmp/p.tar', Buffer.concat([d.update(b.subarray(28)), d.final()]));
execSync('tar xf /tmp/p.tar -C public');
if (!existsSync('public/s/porta.mp4') || readdirSync('public/f').length !== 254) throw new Error('pacchetto incompleto');
console.log('sito pronto');

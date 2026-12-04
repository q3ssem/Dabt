import {createHash} from 'node:crypto';
export function verifyDigest(bytes,expected){if(!(bytes instanceof Uint8Array)||typeof expected!=='string'||! /^[a-f0-9]{64}$/.test(expected))return false;return createHash('sha256').update(bytes).digest('hex')===expected;}

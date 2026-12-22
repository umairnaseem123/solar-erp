import {readFileSync} from 'node:fs';
const roleConfig=JSON.parse(readFileSync(new URL('../../shared/roles.json',import.meta.url),'utf8'));
export const roleAliases=roleConfig.aliases;
export const roleOf=role=>{const normalized=String(role||'operator').toLowerCase().trim().replace(/\s+/g,'_');return roleAliases[normalized]||normalized};
const roleSpec=role=>roleConfig.roles[roleOf(String(role||'operator').toLowerCase().trim())]||roleConfig.roles.operator;
export const canAccessModule=(role,key)=>roleSpec(role).modules.includes(key);
export const canWriteModule=(role,key)=>roleSpec(role).writes.includes(key);
export const isPlatformAdmin=role=>Boolean(roleSpec(role).admin);
export const isOwner=role=>roleOf(role)==='owner';

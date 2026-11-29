export const TTL:number;
export function fingerprint(lines:any[]):string;
export function seal(lines:any[],secret:string,now?:number):{token:string;expiresAt:number;fingerprint:string};
export function unseal(token:string,secret:string,now?:number):{lines:any[];expiresAt:number};
export function exportHTML(lines:any[],url:string):string;
export const demoLines:any[];

export const FOOD_PHOTO_PROMPT:string;
export function normalizeFoodProposal(raw:any):{proposalOnly:true,items:Array<{name:string,group:string|null,unit:string|null,quantity:number|null,estimated:true,needsReview:boolean,reason:string}>,note:string};
export function validFoodImage(image:any):boolean;

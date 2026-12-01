export const PRODUCT_PHOTO_PROMPT: string;
export type RecognizedProduct={labelNutrition?:Record<string,unknown>|null;name:string;brand:string;package:string;quantity:number|null;category:string;ahProductId:string|null;ahURL:string|null;imageBox:number[]|null};
export function normalizeProducts(data:unknown):RecognizedProduct[];

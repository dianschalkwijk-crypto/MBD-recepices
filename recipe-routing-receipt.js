import {plannerSourceKey} from './planner-source-intake.js';
/** Metadata-only, partial acknowledgement. Never completes an entire source. */
export function recipeRoutingReceipt(item, receipt) {
  if (receipt?.recipeSaved !== true || receipt.registrySaved !== true || !receipt.registryPageId || !receipt.actionId ||
      !/^MDB-\d{4,}$/.test(receipt.mdb || '') || !/^[a-f0-9]{64}$/i.test(item?.digest || '') ||
      !Array.isArray(receipt.fields) || !receipt.fields.length ||
      receipt.fields.some(field => !['ingredients','steps','time','portions','storage'].includes(field))) {
    throw Error('Geen volledig bevestigd receptonderdeel voor een ontvangstbewijs.');
  }
  if (!item.origins?.length || item.origins.length>200 || item.origins.some(origin => !origin.id || !origin.sourceId)) {
    throw Error('Het ontvangstbewijs mist de oorspronkelijke bron-ID.');
  }
  if (receipt.sourceKey !== plannerSourceKey(item)+'::recipe:'+receipt.mdb+'::fields:'+receipt.fields.join('+')) {
    throw Error('Het opslagbewijs hoort bij een andere bron of een ander receptonderdeel.');
  }
  return {
    format:'mbd-routing-receipt-v1', destination:'MBD Recepten', status:'partial',
    entries:item.origins.map(origin => ({
      registryId:origin.id, sourceId:origin.sourceId, sourceHash:item.digest.toLowerCase(),
      status:'recipe-fields-saved', mdb:receipt.mdb, fields:[...new Set(receipt.fields)],
      reference:'https://madebydian-recipes-dian.vercel.app/chat-export.html',
      actionId:receipt.actionId, registryPageId:receipt.registryPageId
    }))
  };
}

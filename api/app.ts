import {appNavigationTarget} from '../lib/app-navigation.js';
import recipeIntake from '../lib/recipe-intake-api.js';
import {notion,dishBook} from './notion/save.js';
import importRegisterHandler from '../lib/import-register-api.js';
import kitchenHandler,{kitchenUser,kitchenRead} from '../lib/kitchen-api.js';
import ahHandler from '../lib/ah-import.js';
import shoppingExportHandler from '../lib/shopping-export-api.js';
import memberRecipesHandler from '../lib/member-recipes-api.js';
import extractMemberRecipe from './recipes/import.js';
import shareHandler from '../lib/shared-recipe.js';
export default function handler(_req:any,res:any){
 if(_req.query?.memberRecipes)return memberRecipesHandler(_req,res,{user:kitchenUser,extract:extractMemberRecipe});
 if(_req.query?.intake==='recipe')return recipeIntake(_req,res,{user:kitchenUser,notion,dishBook});
 if(_req.query?.intake==='registry')return importRegisterHandler(_req,res,{user:kitchenUser,notion});
 if(_req.query?.ahExport)return shoppingExportHandler(_req,res,{user:kitchenUser,read:kitchenRead});
 if(_req.query?.kitchen)return kitchenHandler(_req,res);
 if(_req.query?.ah)return ahHandler(_req,res);
 if(_req.query?.share==='1')return shareHandler(_req,res);
 res.setHeader('Cache-Control','no-store, no-cache, must-revalidate');
 res.setHeader('Location',appNavigationTarget(_req.query));
 return res.status(307).end();
}

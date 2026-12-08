import {installSpatial} from './spatial.js';
import {loadConfig} from './config.js';
let config;
const status = document.querySelector('#status');
const signIn = document.querySelector('#signin');
const reset = document.querySelector('#reset');
let identity, sharingUrl;
async function start(){
  config = await loadConfig();
  document.title = config.title;
  document.querySelector('#subtitle').textContent = config.subtitle;
  document.querySelector('#title').textContent = config.title;
  const [esriConfig, OAuthInfo, IdentityManager] = await $arcgis.import(['@arcgis/core/config.js','@arcgis/core/identity/OAuthInfo.js','@arcgis/core/identity/IdentityManager.js']);
  identity = IdentityManager;
  esriConfig.portalUrl = config.portalUrl;
  esriConfig.applicationName = config.title;
  sharingUrl = config.portalUrl + '/sharing';
  identity.registerOAuthInfos([new OAuthInfo({appId:config.clientId,portalUrl:config.portalUrl,popup:false,flowType:'authorization-code'})]);
  signIn.disabled = false;
  signIn.onclick = async () => {try {status.textContent='Signing in…'; await identity.getCredential(sharingUrl); location.reload();} catch(e){status.textContent='Sign-in failed: '+e.message;}};
  const shell = document.createElement('calcite-shell');
  shell.innerHTML = `<arcgis-map id="demo-map"><arcgis-zoom slot="top-left"></arcgis-zoom><arcgis-home slot="top-left"></arcgis-home><arcgis-expand slot="top-left"><arcgis-legend></arcgis-legend></arcgis-expand></arcgis-map><calcite-shell-panel slot="panel-end" width="l"><calcite-panel id="side"></calcite-panel></calcite-shell-panel>`;
  const map = shell.querySelector('arcgis-map');
  map.setAttribute('item-id',config.webMapId);
  document.querySelector('#workspace').append(shell);
  reset.disabled=false; reset.onclick=()=>location.reload();
  let credential;
  try {credential=await identity.checkSignInStatus(sharingUrl);} catch { /* Anonymous map access is allowed. */ }
  const side=shell.querySelector('#side');
  if(!credential){side.innerHTML='<div class="intro"><h2>Explore with AI</h2><p>Sign in with an eligible ArcGIS organizational account to activate the assistant.</p><p>Access requires an authorized NASFM account.</p></div>';status.textContent='Map mode · Sign in to enable AI';return;}
  signIn.textContent='Sign out';signIn.onclick=()=>{identity.destroyCredentials();location.reload();};
  const assistant=document.createElement('arcgis-assistant');
  assistant.setAttribute('reference-element','#demo-map');
  assistant.setAttribute('heading',config.heading);
  assistant.setAttribute('description',config.description);
  assistant.setAttribute('entry-message',config.entryMessage);
  assistant.append(document.createElement('arcgis-assistant-navigation-agent'),document.createElement('arcgis-assistant-data-exploration-agent'));
  let spatialError,rowCheck;
  if(config.spatial){try{rowCheck=await installSpatial(map,assistant,config.spatial);}catch(e){spatialError=e.message;console.error(e);}}
  side.append(assistant);
  await customElements.whenDefined('arcgis-assistant');
  assistant.suggestedPrompts=config.prompts;
  const rowNote=!rowCheck?'':rowCheck.error?' · Row check unavailable: '+rowCheck.error:rowCheck.duplicateIds!==0?` · WARNING: ${rowCheck.duplicateIds}${rowCheck.truncated?'+':''} incident IDs repeat in Incident Flat (see console)`:` · Row check: ${rowCheck.rows.toLocaleString()} rows, one per incident`;
  status.textContent=(spatialError?'Native AI enabled · Spatial tools failed: '+spatialError: 'Signed in · AI assistant enabled'+(config.spatial?' · Spatial tools ready':''))+rowNote;
}
const wait = async()=>{for(let i=0;i<300;i++){if(globalThis.$arcgis?.import)return;await new Promise(r=>setTimeout(r,100));}throw new Error('ArcGIS CDN did not initialize');};
wait().then(start).catch(e=>{status.textContent='Initialization failed: '+e.message;console.error(e);});

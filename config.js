export async function loadConfig(){
  const response = await fetch(new URL('./config.json',import.meta.url),{cache:'no-store'});
  if(!response.ok) throw new Error('Cannot load config.json');
  const config = await response.json();
  if(config.portalUrl !== 'https://nasfm.maps.arcgis.com') throw new Error('NASFM portal required');
  for(const key of ['webMapId','featureServiceItemId']) if(!/^[a-f0-9]{32}$/i.test(config[key]||'')) throw new Error('Invalid '+key+' in config.json');
  if(!config.clientId?.trim()) throw new Error('Set the NASFM OAuth clientId in config.json');
  if(config.spatial && config.spatial.itemId !== config.featureServiceItemId) throw new Error('Spatial source must match the configured NASFM view');
  return config;
}

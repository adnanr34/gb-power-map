require('./browser.cjs');
const {chromium}=require('playwright'),launch=chromium.launch.bind(chromium);
chromium.launch=async (opts={})=>{
 const b=await launch(opts),context=b.newContext.bind(b);
 b.newContext=async opt=>{
  const c=await context(opt);
  for(const host of ['data.elexon.co.uk','api.open-meteo.com','api.carbonintensity.org.uk','raw.githubusercontent.com','fonts.googleapis.com','fonts.gstatic.com'])await c.route('**/'+host+'/**',r=>r.abort());
  c.on('page',p=>p.on('pageerror',e=>console.log('PAGE ERROR',e.message)));
  return c;
 };
 return b
};

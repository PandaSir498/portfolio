const fs=require('node:fs');
const harness=fs.readFileSync('scripts/browser-check.cjs','utf8');
async function inspect(send,evaluate,waitForPage,homeUrl){
 const size=async(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 async function shot(name){
   await new Promise(r=>setTimeout(r,110));
   const res=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync('page-'+name+'.png',Buffer.from(res.data,'base64'));
 }
 for (const page of process.argv.slice(2)){
   const path=page+'.html';
   await send('Page.navigate',{url:new URL(path,homeUrl).href});
   await waitForPage(path);
   await size(1240,page==='about'?1350:1000);
   await evaluate("Promise.all(Array.from(document.images, img=>{img.loading='eager';return img.decode()}))");
   await shot(page);
   await size(390,1450);
   await evaluate("applyTheme('dark',false)");
   await shot(page+'-mobile');
 }
}
eval(harness.slice(0,harness.indexOf('  for (const path of pages)'))+'  await inspect(send,evaluate,waitForPage,homeUrl);\n'+harness.slice(harness.indexOf('})().catch(error =>')));

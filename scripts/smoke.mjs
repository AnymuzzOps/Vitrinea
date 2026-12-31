import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
const catalogue=JSON.parse(await readFile(new URL('../src/data/catalog.json',import.meta.url),'utf8'));
const available=Math.max(0,10-catalogue.filter(b=>b.featured).length);
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
const base=process.argv[2]||'http://127.0.0.1:4173/Vitrinea/';
await mkdir('evidencias',{recursive:true});
try{
 for(const [width,height] of [[320,568],[390,844],[430,932],[768,960],[1440,960]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',isMobile:width<768,hasTouch:width<768});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('vitrinea:production:v1',JSON.stringify({version:1,businesses:[{id:'ficticio'}],users:[{id:'ficticio'}],favorites:['ficticio'],preferences:{theme:'light',interests:[]}})));
  await page.route('https://vitrinea-publicaciones.spunkydrive.chatgpt.site/api/catalog',r=>r.fulfill({json:{businesses:[]},headers:{'Access-Control-Allow-Origin':'*'}}));
  let sent; await page.route('https://vitrinea-publicaciones.spunkydrive.chatgpt.site/api/submissions',r=>{sent=r.request().postDataJSON();return r.fulfill({status:201,json:{id:'local-smoke-receipt',status:'pending'},headers:{'Access-Control-Allow-Origin':'*'}})});
  await page.goto(base);
  await page.getByRole('heading',{name:/Lo bueno está/}).waitFor();
  const brand=page.getByRole('link',{name:'Vitrinea — Inicio'});assert.equal(await brand.count(),1);const mark=await brand.locator('span').first().evaluate(el=>getComputedStyle(el).backgroundImage);assert.match(mark,/vitrinea-brand/);
  const gallery=page.locator('[aria-label="Diez espacios de exposición"]');
  assert.equal(await gallery.locator(':scope > *').count(),10);
  assert.equal(await gallery.getByText('BCM IA',{exact:true}).count(),1);
  assert.equal(await gallery.getByText('Espacio disponible',{exact:true}).count(),available);
  assert.equal(await page.getByText('ficticio',{exact:true}).count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'Home overflow '+width);
  const bounds=await gallery.boundingBox();assert.ok(bounds.y+bounds.height <= height-50,'10 espacios no caben en hero '+width+': '+JSON.stringify(bounds));
  await page.screenshot({path:'evidencias/home-'+width+'.png',fullPage:false});
  assert.match(await page.locator('meta[name=viewport]').getAttribute('content'),/user-scalable=no/);
  if(width<768){assert.equal(await page.evaluate(()=>{const event=new Event('gesturestart',{cancelable:true});document.dispatchEvent(event);return event.defaultPrevented}),true);const nav=page.getByRole('navigation',{name:'Navegación móvil'});assert.equal(await nav.isVisible(),true);}
  let feedback;await page.route('https://vitrinea-publicaciones.spunkydrive.chatgpt.site/api/feedback',r=>{feedback=r.request().postDataJSON();return r.fulfill({status:201,json:{status:'received'},headers:{'Access-Control-Allow-Origin':'*'}})});
  await page.getByPlaceholder('¿Qué mejorarías de Vitrinea?').fill('Prueba local de sugerencias');await page.getByRole('button',{name:'Enviar comentario'}).click();await page.getByText('¡Gracias por tu comentario!').waitFor();assert.equal(feedback.comment,'Prueba local de sugerencias');
  await gallery.getByRole('link',{name:'Ver vitrina de BCM IA'}).click();
  await page.getByRole('heading',{name:'BCM IA',exact:true}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Contactar por Instagram'}).getAttribute('href'),'https://www.instagram.com/ia.bcm/');
  const website=page.getByRole('link',{name:'Visitar sitio web',exact:true});assert.equal(await website.getAttribute('href'),'https://ia-bcm.pages.dev/');assert.equal(await website.getAttribute('target'),'_blank');
  await page.getByRole('button',{name:'Ampliar fotografía 1 de BCM IA'}).click();
  const dialog=page.getByRole('dialog',{name:'Galería de BCM IA'});await dialog.waitFor();
  assert.equal(await dialog.getByRole('img',{name:'Fotografía 1 de BCM IA'}).count(),1);
  await dialog.getByRole('button',{name:'Fotografía siguiente'}).click();
  await dialog.getByRole('img',{name:'Fotografía 2 de BCM IA'}).waitFor();
  if(width===390)await page.screenshot({path:'evidencias/galeria-390.png'});
  await dialog.getByRole('button',{name:'Cerrar galería'}).click();await dialog.waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Ampliar portada de BCM IA'}).click();await dialog.waitFor();
  await dialog.getByRole('img',{name:'Portada de BCM IA'}).waitFor();
  await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});

  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'Vitrina overflow '+width);
  await page.goto(base+'#/publicar');
  await page.getByPlaceholder('@mi.emprendimiento o enlace del perfil').fill('@negocio.real');
  await page.getByPlaceholder('El nombre que ven tus clientes').fill('Negocio real');
  await page.getByPlaceholder('Por ejemplo, diseño web para emprendimientos').fill('Productos artesanales');
  await page.getByPlaceholder('Cuenta qué ofreces, cómo trabajas y para quién.').fill('Hecho a mano en Chile.');
  await page.getByPlaceholder('mi-negocio.cl').fill('ia-bcm.pages.dev');
  await page.getByLabel('¿Realizas entregas o retiros?').selectOption('physical');
  await page.getByLabel(/Despacho a domicilio/).check();
  await page.getByLabel('Horarios de atención').selectOption('fixed');
  await page.getByLabel('Escribe tu horario').fill('Lunes a viernes: 09:00 a 18:00');
  await page.getByLabel(/Autorizo la publicación/).check();
  await page.getByRole('button',{name:'Enviar mi postulación'}).click();
  await page.getByText('¡Postulación recibida!').waitFor();
  await page.waitForFunction(()=>{const r=document.querySelector('[role=status]');return r&&r.getBoundingClientRect().top>=0&&r.getBoundingClientRect().bottom<=window.innerHeight-48});
  assert.equal(sent.website,'https://ia-bcm.pages.dev/');assert.deepEqual(sent.delivery,['domicilio']);assert.deepEqual(sent.hours,['Lunes a viernes: 09:00 a 18:00']);
  assert.equal(await page.getByRole('link',{name:/Enviar solicitud en GitHub/}).count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'Formulario overflow '+width);
  if(width===390)await page.screenshot({path:'evidencias/publicar-390.png',fullPage:true});
  await page.goto(base+'#/explorar');
  await page.getByText('BCM IA',{exact:true}).first().waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'Explorar overflow '+width);
  await page.unroute('https://vitrinea-publicaciones.spunkydrive.chatgpt.site/api/catalog');
  await page.route('https://vitrinea-publicaciones.spunkydrive.chatgpt.site/api/catalog',r=>r.fulfill({json:{businesses:[{...sent,instagram:'https://www.instagram.com/negocio.real/',createdAt:'2026-12-31T14:00:00.000Z'}]},headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.goto(base+'#/vitrina/negocio.real');await page.reload();await page.getByRole('heading',{name:'Negocio real',exact:true}).waitFor();
  await page.getByText('Lunes a viernes: 09:00 a 18:00',{exact:true}).waitFor();await page.getByText('Despacho a domicilio',{exact:true}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Visitar sitio web',exact:true}).getAttribute('href'),'https://ia-bcm.pages.dev/');
  assert.deepEqual(errors,[]);await page.close();console.log(width+'x'+height,'px OK')
 }
}finally{await browser.close()}

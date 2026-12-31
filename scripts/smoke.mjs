import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
const catalogue=JSON.parse(await readFile(new URL('../src/data/catalog.json',import.meta.url),'utf8'));
const available=Math.max(0,10-catalogue.filter(b=>b.featured).length);
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
const base=process.argv[2]||'http://127.0.0.1:4173/Vitrinea/';
await mkdir('.evidencias',{recursive:true});
try{
 for(const width of [320,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:width<768?844:960},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('vitrinea:production:v1',JSON.stringify({version:1,businesses:[{id:'ficticio'}],users:[{id:'ficticio'}],favorites:['ficticio'],preferences:{theme:'light',interests:[]}})));
  await page.goto(base);
  await page.getByRole('heading',{name:/Lo bueno está/}).waitFor();
  const gallery=page.locator('[aria-label="Diez espacios de exposición"]');
  assert.equal(await gallery.locator(':scope > *').count(),10);
  assert.equal(await gallery.getByText('BCM IA',{exact:true}).count(),1);
  assert.equal(await gallery.getByText('Espacio disponible',{exact:true}).count(),available);
  assert.equal(await page.getByText('ficticio',{exact:true}).count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'Home overflow '+width);
  await page.screenshot({path:'.evidencias/home-'+width+'.png',fullPage:true});
  await gallery.getByRole('link',{name:'Ver vitrina de BCM IA'}).click();
  await page.getByRole('heading',{name:'BCM IA',exact:true}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Contactar por Instagram'}).getAttribute('href'),'https://www.instagram.com/ia.bcm/');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'Vitrina overflow '+width);
  await page.goto(base+'#/publicar');
  await page.getByPlaceholder('@mi.emprendimiento o enlace del perfil').fill('@negocio.real');
  await page.getByPlaceholder('El nombre que ven tus clientes').fill('Negocio real');
  await page.getByPlaceholder('Por ejemplo, diseño web para emprendimientos').fill('Productos artesanales');
  await page.getByPlaceholder('Cuenta qué ofreces, cómo trabajas y para quién.').fill('Hecho a mano en Chile.');
  await page.getByLabel(/Autorizo la publicación/).check();
  await page.getByRole('button',{name:'Preparar solicitud'}).click();
  const link=page.getByRole('link',{name:/Enviar solicitud en GitHub/});
  const u=new URL(await link.getAttribute('href')); assert.equal(u.origin,'https://github.com');assert.equal(u.pathname,'/AnymuzzOps/Vitrinea/issues/new');assert.ok(u.searchParams.get('body').includes('negocio.real'));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'Formulario overflow '+width);
  if(width===390)await page.screenshot({path:'.evidencias/publicar-390.png',fullPage:true});
  await page.goto(base+'#/explorar');
  await page.getByText('BCM IA',{exact:true}).first().waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'Explorar overflow '+width);
  assert.deepEqual(errors,[]);await page.close();console.log(width,'px OK')
 }
}finally{await browser.close()}

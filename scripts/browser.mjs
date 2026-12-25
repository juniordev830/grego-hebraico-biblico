import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import assert from 'node:assert/strict';
const server=createServer(async(req,res)=>{
  try {
    const name=new URL(req.url,'http://localhost').pathname;
    const path=resolve('dist','.'+(name==='/'?'/index.html':name));
    if(!path.startsWith(resolve('dist')+'/')) throw Error();
    res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2'})[extname(path)]||'text/plain');
    res.end(await readFile(path));
  } catch {res.statusCode=404;res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
const url='http://127.0.0.1:'+server.address().port;
try {
  browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
  const context=await browser.newContext();
  await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const page=await context.newPage();page.on('dialog',d=>d.accept());await page.goto(url);
  const key='idiomas-v1';
  const second=await context.newPage();await second.goto(url);
  await page.evaluate(()=>{navigator.locks.request('grego-hebraico-biblico:idiomas-v1',()=>new Promise(r=>{window.releaseLock=r}));});
  await page.waitForFunction(()=>!!window.releaseLock);
  await page.getByRole('button',{name:'Revelar'}).click();
  await page.getByRole('button',{name:'Lembrei',exact:true}).click();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
  await page.evaluate(()=>window.releaseLock());
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)||'{}').history?.length===1,key);
  const original=await page.evaluate(k=>localStorage.getItem(k),key);
  await second.getByRole('button',{name:'Revelar'}).click();await second.getByRole('button',{name:'Repetir hoje'}).click();
  await second.getByRole('alert').filter({hasText:'Outra aba'}).waitFor();
  assert.equal(await second.evaluate(k=>localStorage.getItem(k),key),original);
  await page.reload();
  const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Exportar backup JSON'}).click()]);
  assert.equal(await readFile(await file.path(),'utf8'),original);
  const input=page.getByLabel('Restaurar backup JSON');
  await input.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from([0xff])});
  await page.getByRole('status').filter({hasText:'Backup inválido'}).waitFor();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),original);
  await input.setInputFiles({name:'good.json',mimeType:'application/json',buffer:Buffer.from('{"reviews":{},"history":[]}')});
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).history.length===0,key);
  await page.getByLabel('Idioma').selectOption('hebraico');await page.getByLabel('Conteúdo').selectOption('words');
  await page.getByRole('button',{name:'Consultar lista'}).click();await page.getByLabel('Buscar cartão').fill('שלומ');
  await page.getByRole('status').filter({hasText:'1 de 8 cartões'}).waitFor();
  assert.equal(await page.locator('bdi[dir=rtl]').count(),1);
  await page.getByRole('button',{name:'Exercício',exact:true}).click();await page.getByRole('button',{name:'Gerar pergunta'}).click();
  await page.locator('#pratica .two button').first().click();await page.getByRole('button',{name:'Próximo exercício'}).waitFor();
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:800});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  const times=[];
  for(let i=0;i<5;i++){const start=performance.now();await page.reload();await page.getByRole('button',{name:'Revelar'}).waitFor();times.push(performance.now()-start);}
  console.log('Browser E2E OK; reload median 5:',times.sort((a,b)=>a-b)[2].toFixed(2),'ms; four viewports');
  const unsupported=await browser.newContext();
  await unsupported.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined}));
  const p=await unsupported.newPage();await p.goto(url);
  await p.getByRole('button',{name:'Revelar'}).click();await p.getByRole('button',{name:'Lembrei',exact:true}).click();
  await p.getByRole('alert').filter({hasText:'Web Locks'}).waitFor();
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
  await unsupported.close();await context.close();
  const corrupt=await browser.newContext();
  await corrupt.addInitScript(()=>localStorage.setItem('idiomas-v1','{malformed original'));
  const cp=await corrupt.newPage();await cp.goto(url);
  await cp.getByRole('alert').filter({hasText:'Não foi possível ler'}).waitFor();
  const [originalFile]=await Promise.all([cp.waitForEvent('download'),cp.getByRole('button',{name:'Exportar progresso original do navegador'}).click()]);
  assert.equal(await readFile(await originalFile.path(),'utf8'),'{malformed original');
  assert.equal(await cp.evaluate(k=>localStorage.getItem(k),key),'{malformed original');
  await corrupt.close();
} finally {await browser?.close();server.close();}

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { JSDOM, VirtualConsole } = require('jsdom');
const html = fs.readFileSync(require('node:path').join(__dirname, '../dist/index.html'), 'utf8');
const js = fs.readFileSync(require('node:path').join(__dirname, '../dist/index-bundle.js'), 'utf8');
const errors=[];
const delay=(ms=25)=>new Promise(resolve=>setTimeout(resolve,ms));
async function boot(saved) {
  const console = new VirtualConsole();
  console.on('jsdomError', e => {
    if (!/getComputedStyle|CSS stylesheet/.test(e.message)) errors.push(e.cause?.stack??e.stack);
  });
  const dom = new JSDOM(html, {url:'http://127.0.0.1:9001/',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:console});
  const w = dom.window;
  w.matchMedia = () => ({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
  w.ResizeObserver = class { observe(){} unobserve(){} disconnect(){} };
  w.confirm = () => true;
  w.addEventListener('error', event=>errors.push(event.error?.stack??event.message));
  if(saved) w.localStorage.setItem('data',saved);
  w.eval(js);
  return w;
}
async function wait(w,fn,label) {
  for(let i=0;i<80;i++){if(fn(w.document))return;await delay()}
  throw Error('Timed out: '+label+' '+JSON.stringify(errors));
}
const button=(w,label)=>[...w.document.querySelectorAll('button')].find(x=>x.textContent.trim()===label);
function click(w,label){const b=button(w,label);assert.ok(b,label);b.click();}
(async()=>{
  let w=await boot();
  try{
    await wait(w,d=>d.querySelectorAll('tbody tr').length===8,'initial report');
    click(w,'Мужской'); click(w,'Заболевание');click(w,'15-19');
    const input=w.document.querySelector('input[name=count]');
    input.value='5';
    w.document.querySelector('form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
    await wait(w,d=>d.querySelector('tbody tr')?.cells[3].textContent==='5','add');
    assert.equal(JSON.parse(w.localStorage.getItem('data'))[0].value,5);
    click(w,'Открыть историю');
    await wait(w,d=>d.body.textContent.includes('Кол-во дней: 5'),'history');
    const saved=w.localStorage.getItem('data');
    w.close();
    w=await boot(saved);
    await wait(w,d=>d.querySelector('tbody tr')?.cells[3].textContent==='5','restore on new page');
    click(w,'Ввести начальные данные');
    await wait(w,d=>!!d.querySelector('#modal_0_0'),'import modal');
    const age=w.document.querySelector('#modal_0_0');
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(age,'2');
    age.dispatchEvent(new w.Event('input',{bubbles:true}));
    click(w,'Сохранить');
    await wait(w,d=>d.body.textContent.includes('Проверьте начальные данные'),'invalid import notification');
    assert.equal(w.localStorage.getItem('data'),saved);
    assert.deepEqual(errors,[]);
    console.log('Production DOM smoke passed: render, add, history, reload persisted synthetic case, rejects an invalid import before replacing saved data.');
  }finally{w.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});

'use strict';

const TIMES = Object.freeze({
 tue10: 'Tuesday · 10:00–10:45',
 tue14: 'Tuesday · 14:00–14:45',
 thu11: 'Thursday · 11:00–11:45'
});
const DESKS = Object.freeze({
 any:'Any desk',
 power:'Near a power point',
 window:'Near a window'
});

function prepareRequest(input) {
 const errors = {};
 if (!Object.hasOwn(TIMES, input.session)) errors.session = 'Choose one study session.';
 const people = /^\d+$/.test(String(input.visitors)) ? Number(input.visitors) : NaN;
 if (!Number.isSafeInteger(people)||people<1||people>4) errors.visitors = 'Enter a whole number from 1 to 4.';
 if(!Object.hasOwn(DESKS,input.preference)) errors.preference='Choose a listed desk preference.';
 if(Object.keys(errors).length) return {errors};
 return {result:Object.freeze({session:TIMES[input.session],people,preference:DESKS[input.preference]})};
}

function worksheet(data) {
 return ['FERNWICK READING ROOM / SAMPLE DESK REQUEST','',
  `Session: ${data.session}`,`Visitors: ${data.people}`,`Desk preference: ${data.preference}`,'',
  'Fictional local preview. Nothing was submitted or reserved.',''].join('\n');
}

function contrast(foreground,background) {
 const lum = color => {
  if(!/^#[0-9a-f]{6}$/i.test(color))throw new RangeError('Use a full hex triplet.');
  const [r,g,b]=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255).map(s=>s<=.04045?s/12.92:((s+.055)/1.055)**2.4);
  return .2126*r + .7152*g + .0722*b;
 };
 const a=lum(foreground),b=lum(background);
 return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}

if(typeof module!=='undefined'&&module.exports)module.exports={prepareRequest,worksheet,contrast};

if(typeof document!=='undefined') {
 document.documentElement.classList.add('js');
 const menu=document.querySelector('[data-menu]'),nav=document.querySelector('#site-nav');
 if(menu&&nav) {
  const setMenu=open=>{menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu';nav.classList.toggle('open',open);};
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
 }

 const pairs=[...document.querySelectorAll('[data-contrast]')];
 for(const item of pairs) {
  const r=contrast(item.dataset.foreground,item.dataset.background).toFixed(2);
  item.querySelector('[data-ratio]').textContent=`${r}:1`;
 }

 const form=document.querySelector('[data-desk-form]');
 if(form) {
  const legacy=form.dataset.deskForm==='legacy';
  const panel=document.querySelector('[data-result]');
  const blank=panel.querySelector('[data-empty]');
  const details=panel.querySelector('dl');
  const download=panel.querySelector('[data-download]');
  const title=panel.querySelector('h3');
  let preview=null, legacySession='';
  function resetPreview() {
   preview=null;details.hidden=true;download.hidden=true;blank.hidden=false;
  }
  const legacySlots=[...form.querySelectorAll('[data-legacy-slot]')];

  function clearErrors() {
   if(legacy) {
    form.querySelector('[data-legacy-error]').textContent='';
   } else {
    const error=form.querySelector('[data-errors]');
    error.hidden=true;error.querySelector('ul').replaceChildren();
    form.querySelectorAll('[data-field-error]').forEach(node=>{node.textContent='';});
    form.querySelectorAll('[aria-invalid=true]').forEach(node=>node.removeAttribute('aria-invalid'));
   }
  }
  legacySlots.forEach(item=>item.addEventListener('click',()=>{
   legacySession=item.dataset.legacySlot;
   legacySlots.forEach(s=>s.classList.toggle('active',s===item));
   clearErrors();resetPreview();
  }));
  form.addEventListener('input',()=>{clearErrors();resetPreview();});
  form.addEventListener('submit',event=>{
   event.preventDefault();
   resetPreview();clearErrors();
   const data=new FormData(form);
   const outcome=prepareRequest({
    session:legacy?legacySession:String(data.get('session')||''),
    visitors:String(data.get('visitors')||''),
    preference:String(data.get('preference')||'')
   });
   if(outcome.errors) {
    if(legacy) {
     form.querySelector('[data-legacy-error]').textContent='Check the information and try again.';
    } else {
     const error=form.querySelector('[data-errors]'), list=error.querySelector('ul');
     for(const [field,msg] of Object.entries(outcome.errors)) {
      const targets={session:'desk-tue10',visitors:'after-visitors',preference:'after-preference'};
      const controls=field==='session' ? [...form.querySelectorAll('input[name=session]')] : [form.querySelector('#'+targets[field])];
      controls.forEach(control=>control?.setAttribute('aria-invalid','true'));
      const inline=form.querySelector(`[data-field-error="${field}"]`);
      if(inline)inline.textContent=msg;
      const a=document.createElement('a'), li=document.createElement('li');a.href='#'+targets[field];a.textContent=msg;
      a.addEventListener('click',action=>{action.preventDefault();controls[0]?.focus();});
      li.append(a);list.append(li);
     }
     error.hidden=false;error.focus();
    }
    return;
   }
   preview=outcome.result;
   panel.querySelector('[data-request-session]').textContent=preview.session;
   panel.querySelector('[data-request-visitors]').textContent=preview.people;
   panel.querySelector('[data-request-preference]').textContent=preview.preference;
   blank.hidden=true;details.hidden=false;download.hidden=false;
   if(!legacy)title.focus();
  });
  download.addEventListener('click',()=>{
   if(!preview)return;
   const uri=URL.createObjectURL(new Blob([worksheet(preview)],{type:'text/plain;charset=utf-8'}));
   const a=document.createElement('a');a.href=uri;a.download='fernwick-sample-desk.txt';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(uri),1000);
  });
 }
}

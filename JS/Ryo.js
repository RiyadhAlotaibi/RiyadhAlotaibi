document.documentElement.classList.add('js');
const uiCopy=document.getElementById('ui-copy')?.content;
const copy=key=>uiCopy?.querySelector('[data-copy="'+key+'"]')?.textContent.trim()||'';
const numbered=(key,n)=>copy(key).replace('{n}',String(n));
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const WHATSAPP='966556840949';

/* keep the section when switching language */
document.querySelectorAll('[data-lang-switch]').forEach(link=>{
  link.addEventListener('click',()=>{const url=new URL(link.href);url.hash=location.hash;link.href=url.href;});
});

/* ---------- header ---------- */
const header=document.querySelector('.site-header');
const onScroll=()=>header?.classList.toggle('scrolled',window.scrollY>12);
onScroll();window.addEventListener('scroll',onScroll,{passive:true});

const toggle=document.getElementById('menu-toggle');
const links=document.getElementById('nav-links');
function closeNavigation(){
  links?.classList.remove('open');
  toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label',copy('navOpen'));
}
if(toggle&&links){
  toggle.addEventListener('click',()=>{const open=links.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',copy(open?'navClose':'navOpen'));});
  links.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeNavigation));
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNavigation();});
document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))closeNavigation();});

/* active nav link follows the section in view */
const navLinks=[...document.querySelectorAll('#nav-links a[href^="#"]')];
if('IntersectionObserver' in window&&navLinks.length){
  const sections=navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const spy=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));
    });
  },{rootMargin:'-45% 0px -50% 0px'});
  sections.forEach(s=>spy.observe(s));
}

/* ---------- reveal on scroll ---------- */
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}})},{threshold:.1,rootMargin:'0px 0px -40px 0px'}):null;
document.querySelectorAll('.reveal').forEach(el=>{
  const siblings=[...el.parentElement.children].filter(c=>c.classList.contains('reveal'));
  if(!el.style.getPropertyValue('--delay'))el.style.setProperty('--delay',(Math.min(siblings.indexOf(el),6)*0.07)+'s');
  if(observer)observer.observe(el);else el.classList.add('visible');
});

/* ---------- spotlight on cards ---------- */
if(!reduceMotion&&window.matchMedia('(hover: hover)').matches){
  document.querySelectorAll('.card').forEach(card=>{
    card.addEventListener('pointermove',e=>{
      const r=card.getBoundingClientRect();
      card.style.setProperty('--mx',(e.clientX-r.left)+'px');
      card.style.setProperty('--my',(e.clientY-r.top)+'px');
    });
  });
}

/* ---------- metric counters ---------- */
const counters=document.querySelectorAll('[data-count]');
function runCounter(el){
  const target=Number(el.dataset.count);
  if(reduceMotion||!target){el.textContent=String(target);return;}
  const start=performance.now(),duration=1400;
  const step=now=>{const t=Math.min(1,(now-start)/duration);el.textContent=String(Math.round(target*(1-Math.pow(1-t,4))));if(t<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
if('IntersectionObserver' in window){
  const countObs=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){runCounter(entry.target);countObs.unobserve(entry.target);}}),{threshold:.6});
  counters.forEach(el=>{el.textContent='0';countObs.observe(el);});
}else counters.forEach(runCounter);

/* ---------- WhatsApp links for services ---------- */
document.querySelectorAll('[data-wa]').forEach(a=>{
  a.href='https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(copy('waPrefix')+' '+a.dataset.wa+'.');
});

/* ---------- project filter ---------- */
const filterButtons=document.querySelectorAll('.filter');
const repos=document.querySelectorAll('.repo');
filterButtons.forEach(btn=>btn.addEventListener('click',()=>{
  const value=btn.dataset.filter;
  filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  repos.forEach(repo=>{repo.hidden=value!=='all'&&!repo.dataset.cat.split(' ').includes(value);});
}));

/* ---------- live GitHub stars (fails silently) ---------- */
(async()=>{
  const targets=document.querySelectorAll('[data-repo]');
  if(!targets.length)return;
  try{
    const signal=typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(10000):undefined;
    const res=await fetch('https://api.github.com/users/RiyadhAlotaibi/repos?per_page=100',{headers:{Accept:'application/vnd.github+json'},signal});
    if(!res.ok)return;
    const list=await res.json();
    const byName=new Map(list.map(r=>[r.name.toLowerCase(),r]));
    targets.forEach(el=>{
      const repo=byName.get(el.dataset.repo.toLowerCase());
      const stars=el.querySelector('.repo-stars');
      if(repo&&stars){stars.hidden=false;stars.querySelector('b').textContent=String(repo.stargazers_count);}
    });
  }catch(_){/* offline or rate-limited: cards stay as they are */}
})();

/* ---------- design preview modal ---------- */
const modal=document.getElementById('galleryModal');
const modalImg=document.getElementById('modalImage');
const modalCaption=document.getElementById('modalCaption');
document.querySelectorAll('.service-media').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const image=btn.querySelector('img');
    if(!modal||!modalImg||!image)return;
    modalImg.src=image.src;modalImg.alt=image.alt;
    if(modalCaption)modalCaption.textContent=btn.closest('.service-card')?.querySelector('h3')?.textContent||image.alt;
    if(!modal.open)modal.showModal();
    document.body.style.overflow='hidden';
  });
});
document.getElementById('modalClose')?.addEventListener('click',()=>modal?.close());
modal?.addEventListener('click',e=>{if(e.target===modal)modal.close();});
modal?.addEventListener('close',()=>{document.body.style.overflow='';});

/* ---------- CV language switch ---------- */
const cvButtons=document.querySelectorAll('[data-cv]');
cvButtons.forEach(btn=>btn.addEventListener('click',()=>{
  const lang=btn.dataset.cv,file='../'.repeat(Number(document.body.dataset.depth||0))+'Assets/CV/'+(lang==='ar'?'Arabic':'English')+'.pdf';
  const img='../'.repeat(Number(document.body.dataset.depth||0))+'Assets/Images/cv-'+lang+'-preview.png';
  cvButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  const open=document.getElementById('cvOpen'),dl=document.getElementById('cvDownload'),pic=document.getElementById('cvImage');
  if(open)open.href=file;
  if(dl){dl.href=file;dl.download='Riyadh_CV_'+(lang==='ar'?'Arabic':'English')+'.pdf';}
  if(pic)pic.src=img;
}));

/* ---------- email panel ---------- */
const emailToggle=document.getElementById('toggle-email');const emailPanel=document.getElementById('email-panel');
if(emailToggle&&emailPanel)emailToggle.addEventListener('click',()=>{const willOpen=emailPanel.hidden;emailPanel.hidden=!willOpen;emailToggle.setAttribute('aria-expanded',String(willOpen));if(willOpen)emailPanel.querySelector('input')?.focus();});

/* ---------- AI video galleries ---------- */
(function(){
  const AI_GALLERIES={
   commercial:[
    'https://drive.google.com/file/d/1ZpRnNDBowg-QJEztVOU3qoibXU0wmkWy/view',
    'https://drive.google.com/file/d/1fiaNv-yNH2xCvD2ONFOxZVJay2ig6iHx/view',
    'https://drive.google.com/file/d/1JO95Wfpd3pAC0aXm8VrSaryEqZO9l8GQ/view',
    'https://drive.google.com/file/d/1SbAFWhZpG3KAdU0CccvKgMMeYJYXPfRY/view'
   ],
   personal:[
    'https://drive.google.com/file/d/1F510R0S7VjX22oeg6qwsC-zCoFNguzAM/view',
    'https://f.top4top.io/m_3951gf6gd1.mp4',
    'https://e.top4top.io/m_3951vm0nc1.mp4',
    'https://h.top4top.io/m_3951xoz333.mp4',
    'https://i.top4top.io/m_3951io3ob4.mp4',
    'https://j.top4top.io/m_3951gz9j95.mp4',
    'https://k.top4top.io/m_395183rsd6.mp4',
    'https://c.top4top.io/m_3951mbem11.mp4',
    'https://a.top4top.io/m_3951b205b8.mp4',
    'https://d.top4top.io/m_3951gkxhx2.mp4',
    'https://c.top4top.io/m_3951o369i10.mp4',
    'https://h.top4top.io/m_3951drv7u1.mp4',
    'https://i.top4top.io/m_3951qwfmx2.mp4'
   ]
  };
  const aiGalleries=[];
  document.querySelectorAll('[data-ai-gallery]').forEach(shell=>{
    const urls=AI_GALLERIES[shell.dataset.aiGallery]||[];
    const stage=shell.querySelector('.ai-media-stage'),host=shell.querySelector('.ai-player-host');
    const prev=shell.querySelector('.ai-prev'),next=shell.querySelector('.ai-next'),indexLabel=shell.querySelector('.ai-slide-index'),dots=shell.querySelector('.gallery-dots'),openLink=shell.querySelector('.ai-video-link');
    const status=stage?.querySelector('[data-video-status]');
    let index=0,player=null;
    aiGalleries.push({pause:()=>pause(),owns:v=>v===player});
    const setLoading=on=>{stage?.classList.toggle('media-loading',on);stage?.setAttribute('aria-busy',String(on));if(on&&status)status.textContent=copy('aiLoading');};
    function pause(){
      if(player instanceof HTMLIFrameElement){if(player.dataset.active){delete player.dataset.active;player.src=player.src;}}
      else player?.pause();
      setLoading(false);
    }
    function release(){
      const old=player;player=null;if(!old)return;
      if(!(old instanceof HTMLIFrameElement)){old.pause();old.removeAttribute('src');old.load();}
      old.remove();
    }
    function show(i){
      if(!urls.length||!stage||!host)return;
      index=(i+urls.length)%urls.length;
      release();setLoading(false);stage.classList.remove('media-error');
      const src=urls[index];
      const driveId=src.match(/drive\.google\.com\/file\/d\/([\w-]+)/)?.[1];
      if(driveId){
        const frame=document.createElement('iframe');
        frame.className='ai-player';frame.src='https://drive.google.com/file/d/'+driveId+'/preview';
        frame.allow='autoplay; fullscreen';frame.allowFullscreen=true;frame.loading='lazy';
        frame.title=numbered('aiPlayerTitle',index+1);
        player=frame;host.replaceChildren(frame);
      }else{
        const video=document.createElement('video');
        video.className='ai-player';video.controls=true;video.playsInline=true;video.preload='none';
        video.setAttribute('aria-label',numbered('aiPlayerTitle',index+1));video.src=src;
        video.addEventListener('play',()=>aiGalleries.forEach(g=>{if(!g.owns(video))g.pause();}));
        ['loadstart','waiting','play'].forEach(t=>video.addEventListener(t,()=>{if(player===video&&!video.paused)setLoading(true);}));
        ['canplay','playing','pause','ended'].forEach(t=>video.addEventListener(t,()=>{if(player!==video)return;setLoading(false);if(t==='canplay'||t==='playing')stage.classList.remove('media-error');}));
        video.addEventListener('error',()=>{if(player!==video)return;setLoading(false);stage.classList.add('media-error');if(status)status.textContent=copy('aiError');});
        player=video;host.replaceChildren(video);
      }
      if(openLink)openLink.href=src;
      if(indexLabel)indexLabel.textContent=String(index+1).padStart(2,'0')+' / '+String(urls.length).padStart(2,'0');
      if(dots)[...dots.children].forEach((d,n)=>{d.classList.toggle('active',n===index);d.setAttribute('aria-pressed',String(n===index));});
    }
    if(dots){dots.replaceChildren();urls.forEach((_,n)=>{const b=document.createElement('button');b.type='button';b.className='gallery-dot'+(n===0?' active':'');b.setAttribute('aria-label',numbered('aiWork',n+1));b.addEventListener('click',()=>show(n));dots.append(b);});}
    prev?.addEventListener('click',()=>show(index-1));next?.addEventListener('click',()=>show(index+1));
    [prev,next].forEach(b=>{if(b)b.disabled=urls.length<2;});
    if(!urls.length){stage?.classList.add('media-error');if(status)status.textContent=copy('aiEmpty');}
    if(stage&&'IntersectionObserver' in window){new IntersectionObserver(e=>{if(!e[e.length-1]?.isIntersecting)pause();},{threshold:0}).observe(stage);}
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
    show(0);
  });
  window.addEventListener('blur',()=>{
    const frame=document.activeElement;
    if(!(frame instanceof HTMLIFrameElement)||!frame.classList.contains('ai-player'))return;
    frame.dataset.active='1';
    aiGalleries.forEach(g=>{if(!g.owns(frame))g.pause();});
  });
})();

/* ---------- contact form ---------- */
(function(){
  const form=document.getElementById('email-form'),status=document.getElementById('form-status');
  if(!form)return;
  const nameInput=form.querySelector('[name="name"]'),phoneInput=form.querySelector('[name="phone"]'),emailInput=form.querySelector('[name="email"]');
  const showStatus=(type,key)=>{if(!status)return;status.className='form-status show '+type;status.textContent=copy(key);};
  function validEmail(v){
    if(v.length>254)return false;
    const parts=v.split('@');if(parts.length!==2)return false;
    const [local,domain]=parts;
    if(!local||!domain||local.startsWith('.')||local.endsWith('.')||local.includes('..')||!/^[^\s@]+$/.test(local))return false;
    if(!/^[A-Za-z0-9.-]+$/.test(domain)||domain.includes('..'))return false;
    const labels=domain.split('.');
    if(labels.length<2||labels.some(x=>!x||x.startsWith('-')||x.endsWith('-')))return false;
    return /^[A-Za-z]{2,63}$/.test(labels[labels.length-1]);
  }
  const setState=(input,valid,msg)=>{if(!input)return true;input.classList.toggle('invalid',!valid);input.setAttribute('aria-invalid',String(!valid));input.setCustomValidity(valid?'':msg);return valid;};
  const vName=()=>setState(nameInput,nameInput.value.trim().length>=2,copy('invalidName'));
  const vPhone=()=>setState(phoneInput,!phoneInput.value.trim()||/^\+?[0-9]{7,15}$/.test(phoneInput.value.trim()),copy('invalidPhone'));
  const vEmail=()=>setState(emailInput,validEmail(emailInput.value.trim()),copy('invalidEmail'));
  phoneInput?.addEventListener('input',()=>{let v=phoneInput.value;const plus=v.startsWith('+');v=v.replace(/\D/g,'').slice(0,15);phoneInput.value=(plus?'+':'')+v;vPhone();});
  nameInput?.addEventListener('input',vName);emailInput?.addEventListener('input',vEmail);
  nameInput?.addEventListener('blur',vName);phoneInput?.addEventListener('blur',vPhone);emailInput?.addEventListener('blur',vEmail);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const submit=form.querySelector('button[type="submit"]');
    if(![vName(),vPhone(),vEmail(),form.checkValidity()].every(Boolean)){form.reportValidity();return;}
    if(location.protocol==='file:'){showStatus('info','emailLocal');return;}
    showStatus('sending','emailSending');if(submit)submit.disabled=true;
    try{
      const fd=new FormData(form),subject=String(fd.get('subject')||'').trim();
      const payload={name:String(fd.get('name')||'').trim(),email:String(fd.get('email')||'').trim(),phone:String(fd.get('phone')||'').trim(),subject,message:String(fd.get('message')||'').trim(),_subject:copy('emailSubject')+(subject?' - '+subject:''),_template:'table',_captcha:'false',_url:location.href};
      const res=await fetch('https://formsubmit.co/ajax/RiadAlruqi@gmail.com',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)});
      const data=await res.json();
      if(!res.ok||(data?.success!==true&&data?.success!=='true'))throw new Error(data?.message||('HTTP '+res.status));
      form.reset();[nameInput,phoneInput,emailInput].forEach(el=>{el?.classList.remove('invalid');el?.removeAttribute('aria-invalid');el?.setCustomValidity('');});
      showStatus('success','emailSuccess');
    }catch(err){console.error('Email form error:',err);showStatus('error','emailError');}
    finally{if(submit)submit.disabled=false;}
  });
})();

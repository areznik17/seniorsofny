// Pre-render every route of Seniors of NY into static HTML with SEO and AI-search metadata.
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const fs=require('fs'),path=require('path');
// Guide photos (/photo/<slug>*.jpg) are served by Netlify rewrites, so they do not exist on disk. Serve a tiny stand-in while rendering.
const {stubPhotos,writeRedirects,PHOTOS}=require('./photos.js');
const DIST=process.argv[2], DOMAIN=process.argv[3]||'https://seniorsofny.com', PORT=8801;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const strip=h=>String(h).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const HUBN={benefits:'Benefits & Money',health:'Health & Medicare',caregiving:'Caregiving',home:'Housing & Legal','things-to-do':'Things to Do',living:'Living Well'};
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});await stubPhotos(p);
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(`http://localhost:${PORT}/`);await p.waitForFunction(()=>window.__route&&document.querySelector('#app').children.length>0);
 const data=await p.evaluate(async()=>{const j=u=>fetch(u).then(r=>r.json());const files=["benefits","health","caregiving","living","home","todo","local"];let A=[];for(const f of files){try{A=A.concat(await j('/content/'+f+'.json'))}catch(e){}}const C=await j('/content/counties.json');const X=await j('/content/extras.json');const T=await j('/content/towns.json').catch(()=>[]);const E=await j('/content/es.json').catch(()=>[]);return{t:T.map(x=>({slug:x.slug,name:x.name,county:x.county,countyName:x.countyName,intro:x.intro})),e:E.map(x=>({slug:x.slug,en:x.en,title:x.title,dek:x.dek,seoDesc:x.seoDesc,photo:x.photo,updated:x.updated,faq:x.faq||[]})),a:A.map(x=>({slug:x.slug,title:x.title,dek:x.dek,photo:x.photo,updated:x.updated,hub:x.hub,faq:x.faq||[]})),c:C.map(x=>({slug:x.slug,name:x.name,intro:x.intro,faq:x.faq||[]})),s:X.steps.map(x=>x.slug),k:X.checklists.map(x=>x.slug),reg:(window.__REG?window.__REG():[]),tools:(window.__TOOLS?window.__TOOLS.map(t=>t.slug):[]),toolT:(window.__TOOLS?window.__TOOLS.map(t=>[t.slug,t.title,t.dek]):[]),pros:(window.__PROS?window.__PROS.length:0),proCats:(window.__PROS?[...new Set(window.__PROS.map(x=>x.cat))]:[])}});
 const HHL=await p.evaluate(()=>typeof HH_LIVE!=="undefined"&&HH_LIVE);if(!HHL)data.a=data.a.filter(a=>a.slug!=="home-happenings");
 const AM=Object.fromEntries(data.a.map(a=>[a.slug,a])),CM=Object.fromEntries(data.c.map(c=>[c.slug,c]));
 const routes=['/'].concat(Object.keys(HUBN).filter(h=>data.a.some(a=>a.hub===h)).map(h=>'/hub/'+h),data.a.map(a=>'/article/'+a.slug),data.s.map(s=>'/steps/'+s),['/counties'],data.reg.map(r=>'/region/'+r.id),data.c.map(c=>'/county/'+c.slug),['/checker','/tools'],data.tools.map(t=>'/tools/'+t),['/dates','/glossary','/directory','/about','/articles'],data.k.map(s=>'/checklist/'+s),['/for/seniors','/for/families','/for/pros'],data.pros?['/find-help'].concat(data.proCats.map(c=>'/find-help/'+c)):[],data.t.length?['/towns']:[],data.t.map(t=>'/town/'+t.slug),data.e.length?['/es']:[],data.e.map(e=>'/es/'+e.slug));
 const careR=await p.evaluate(()=>window.__careRoutes?window.__careRoutes():[]);if(careR.length>1)routes.push(...careR);console.log('care routes',careR.length);
 const EM=Object.fromEntries(data.e.map(e=>[e.slug,e])),EN2ES=Object.fromEntries(data.e.map(e=>[e.en,e]));
 const OG=[];
 const urlOf=r=>DOMAIN+(r==='/'?'/':r+'/');
 const crumbsFor=r=>{const L=[['Home',DOMAIN+'/']];const [,a,b2]=r.split('/');
  if(a==='hub')L.push([HUBN[b2],urlOf(r)]);
  else if(a==='article'&&AM[b2]){L.push([HUBN[AM[b2].hub],urlOf('/hub/'+AM[b2].hub)]);L.push([AM[b2].title,urlOf(r)])}
  else if(a==='county'&&CM[b2]){L.push(['Counties',urlOf('/counties')]);L.push([CM[b2].name,urlOf(r)])}
  else if(a)L.push([null,urlOf(r)]);return L};
 const render=async(r)=>{
  await p.evaluate(async r=>{window.__forcePath=r;if((r.startsWith('/care')||r.split('/').length>3)&&window.__loadFac)await window.__loadFac();window.__route()},r);await p.waitForTimeout(50);
  const meta=await p.evaluate(()=>{const im=document.querySelector('main .phead img, main .hubhero img, main figure img');const m=im&&im.getAttribute('src').match(/img\/([\w-]+)\.jpg/);return{t:document.title,d:document.querySelector('meta[name="description"]').content,h:(document.querySelector('h1')||{}).textContent||'',pk:m?m[1]:''}});
  let html='<!doctype html>\n'+await p.evaluate(()=>document.documentElement.outerHTML);
  const url=urlOf(r);const slug=r.startsWith('/article/')?r.slice(9):null;const esSlug=r.startsWith('/es/')?r.slice(4):null;const esa=esSlug&&EM[esSlug];const art=(slug&&AM[slug])||(esa?{...esa,hub:(AM[esa.en]||{}).hub}:null);const pairEs=slug&&EN2ES[slug];
  const ogName=r==='/'?'home':r.slice(1).replace(/\//g,'-');const img=DOMAIN+'/img/og/p/'+ogName+'.jpg';if(r!=='/not-found')OG.push({name:ogName,r,h:meta.h,pk:art?art.photo:meta.pk});
  const ld=[];
  if(r.startsWith('/care/')){const x=await p.evaluate(s=>((window.__FAC||{}).items||[]).find(i=>i.slug===s),r.slice(6));if(x){const o={"@context":"https://schema.org","@type":x.t==='snf'?'NursingHome':'MedicalBusiness',"name":x.n,"url":url,"address":{"@type":"PostalAddress","streetAddress":x.a,"addressLocality":x.c,"addressRegion":"NY","postalCode":x.z,"addressCountry":"US"}};if(x.p)o.telephone=x.p;if(x.lat)o.geo={"@type":"GeoCoordinates","latitude":x.lat,"longitude":x.lng};if(x.pr)o.sameAs=[x.pr];if((x.sv||[]).length)o.areaServed=x.sv.map(s=>({"@type":"AdministrativeArea","name":s}));ld.push(o)}}
  if(/^\/county\/[\w-]+\/[\w-]+$/.test(r)){const items=await p.evaluate(()=>[...document.querySelectorAll('main .care-it a.n')].map(a=>[a.textContent,a.getAttribute('href')]));if(items.length)ld.push({"@context":"https://schema.org","@type":"ItemList","name":meta.h,"numberOfItems":items.length,"itemListElement":items.slice(0,200).map(([n,h],i)=>({"@type":"ListItem","position":i+1,"name":n,"url":DOMAIN+h.replace(/^#/,'')+'/'}))});const fq=await p.evaluate(()=>[...document.querySelectorAll('main details')].map(d=>[d.querySelector('summary').textContent,d.querySelector('div').textContent]));if(fq.length)ld.push({"@context":"https://schema.org","@type":"FAQPage","mainEntity":fq.map(([q,a])=>({"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}}))})}
  const cr=crumbsFor(r);if(r!=='/')ld.push({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":cr.map((c,i)=>({"@type":"ListItem","position":i+1,"name":c[0]||meta.h,"item":c[1]}))});
  if(art&&art.slug!=="home-happenings"){ld.push({"@context":"https://schema.org","@type":"Article","headline":art.title,"description":art.dek,"image":PHOTOS[art.slug]?[{"@type":"ImageObject","url":DOMAIN+'/photo/'+art.slug+'.jpg',"width":1200,"height":800,"caption":PHOTOS[art.slug].alt},img]:img,"dateModified":art.updated,"datePublished":art.updated,"inLanguage":esa?"es-US":"en-US","about":HUBN[art.hub],"author":{"@type":"Organization","name":"Seniors of NY","url":DOMAIN+'/'},"publisher":{"@type":"Organization","name":"Seniors of NY","url":DOMAIN+'/',"logo":{"@type":"ImageObject","url":DOMAIN+'/apple-touch-icon.png'}},"mainEntityOfPage":url,"spatialCoverage":{"@type":"State","name":"New York"}});
   if(art.faq.length)ld.push({"@context":"https://schema.org","@type":"FAQPage","mainEntity":art.faq.map(f=>({"@type":"Question","name":f.q,"acceptedAnswer":{"@type":"Answer","text":strip(f.a)}}))})}
  {const rg=r.startsWith('/region/')&&data.reg.find(x=>'/region/'+x.id===r);if(rg&&rg.faq.length)ld.push({"@context":"https://schema.org","@type":"FAQPage","mainEntity":rg.faq.map(f=>({"@type":"Question","name":f.q,"acceptedAnswer":{"@type":"Answer","text":f.a}}))})}
  {const cs=r.startsWith('/county/')&&CM[r.slice(8)];if(cs&&cs.faq.length)ld.push({"@context":"https://schema.org","@type":"FAQPage","mainEntity":cs.faq.map(f=>({"@type":"Question","name":f.q,"acceptedAnswer":{"@type":"Answer","text":strip(f.a)}}))})}
  if(r==='/'){ld.push({"@context":"https://schema.org","@type":"WebSite","name":"Seniors of NY","url":DOMAIN+'/',"description":meta.d,"inLanguage":"en-US"});
   ld.push({"@context":"https://schema.org","@type":"Organization","name":"Seniors of NY","url":DOMAIN+'/',"logo":DOMAIN+'/apple-touch-icon.png',"areaServed":{"@type":"State","name":"New York"},"founder":{"@type":"Person","name":"Aaron Reznik"}})}
  let tags=`<link rel="canonical" href="${url}">\n<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">\n<meta property="og:type" content="${art?'article':'website'}">\n<meta property="og:site_name" content="Seniors of NY">\n<meta property="og:locale" content="${esa||r==='/es'?'es_US':'en_US'}">\n<meta property="og:title" content="${esc(meta.t)}">\n<meta property="og:description" content="${esc(meta.d)}">\n<meta property="og:url" content="${url}">\n<meta property="og:image" content="${img}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${esc(meta.h)}">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(meta.t)}">\n<meta name="twitter:description" content="${esc(meta.d)}">\n<meta name="twitter:image" content="${img}">\n`;
  if(art)tags+=`<meta property="article:modified_time" content="${art.updated}">\n`;
  if(pairEs||esa){const en=urlOf('/article/'+(esa?esa.en:slug)),es=urlOf('/es/'+(esa?esa.slug:pairEs.slug));tags+=`<link rel="alternate" hreflang="en" href="${en}">\n<link rel="alternate" hreflang="es" href="${es}">\n<link rel="alternate" hreflang="x-default" href="${en}">\n`}
  tags+=`<meta name="geo.region" content="US-NY">\n<meta name="geo.placename" content="New York">\n`;
  ld.forEach(o=>tags+=`<script type="application/ld+json">${JSON.stringify(o)}</script>\n`);
  html=html.replace(/<meta name="geo\.[^>]*>\n?/g,'').replace(/<html lang="en">/,'<html lang="en-US">').replace(/<link rel="alternate" hreflang[^>]*>\n?/g,'').replace(/<link rel="canonical"[^>]*>\n?/g,'').replace(/<meta name="robots"[^>]*>\n?/g,'').replace(/<meta (property="(og|article):|name="twitter:)[^>]*>\n?/g,'').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g,'').replace(/(<meta name="viewport"[^>]*>)/,m=>m+'\n'+tags);
  const GAID=process.env.GA_ID||'G-G5S1BW8GKW';const GA=GAID?`<!-- ga --><script async src="https://www.googletagmanager.com/gtag/js?id=${GAID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","${GAID}");</script><!-- /ga -->`:'';
  html=html.replace(/<!-- ga -->[\s\S]*?<!-- \/ga -->\n?/g,'').replace(/<script async="" src="https:\/\/www\.googletagmanager\.com[^>]*><\/script>/g,'').replace('<head>',GA?'<head>\n'+GA:'<head>');
  return html;
 };
 for(const r of routes){const html=await render(r);const dir=path.join(DIST,r);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),html)}
 let nf=await render('/not-found');nf=nf.replace(/<link rel="canonical"[^>]*>\n?/,'').replace(/<meta name="robots"[^>]*>/,'<meta name="robots" content="noindex">');fs.writeFileSync(path.join(DIST,'404.html'),nf);
 const today=new Date().toISOString().slice(0,10);
 const lm=r=>{const s=r.startsWith('/article/')&&AM[r.slice(9)];return s?s.updated:today};
 writeRedirects(DIST);
 fs.writeFileSync(path.join(DIST,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+routes.map(r=>`  <url><loc>${urlOf(r)}</loc><lastmod>${lm(r)}</lastmod>${(()=>{const s=r.split('/').pop();return /^\/(article|es)\//.test(r)&&PHOTOS[s]?`<image:image><image:loc>${DOMAIN}/photo/${s}.jpg</image:loc></image:image>`:''})()}</url>`).join('\n')+'\n</urlset>\n');
 fs.writeFileSync(path.join(DIST,'robots.txt'),'# Search engines and AI assistants are welcome.\n'+['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot', 'meta-externalagent', 'Amazonbot', 'DuckAssistBot', 'CCBot', 'cohere-ai', 'MistralAI-User'].map(b=>'User-agent: '+b+'\nAllow: /\n').join('\n')+'\nUser-agent: *\nAllow: /\nDisallow: /search/\n\nSitemap: '+DOMAIN+'/sitemap.xml\n# AI summary: '+DOMAIN+'/llms.txt and '+DOMAIN+'/llms-full.txt\n');
 // llms-full.txt: key facts and FAQs from every checked guide, for AI assistants
 const flat=h=>String(h||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
 fs.writeFileSync(path.join(DIST,'llms-full.txt'),'# Seniors of NY, full reference\n\n> Key facts and answers from every guide on '+DOMAIN+'. Each guide was checked against official New York State and federal sources on the date shown. Not a government agency.\n\n'+data.a.map(a=>`## ${a.title}\n\nURL: ${urlOf('/article/'+a.slug)}\nUpdated: ${a.updated}\n\n${flat(a.dek)}\n\n### Key facts\n\n${(a.keyFacts||[]).map(k=>'- '+flat(typeof k==='string'?k:(k.t||k.text||Object.values(k).join(': ')))).join('\n')}\n\n### Questions\n\n${(a.faq||[]).map(f=>'Q: '+flat(f.q)+'\nA: '+flat(f.a)).join('\n\n')}\n\nSources: ${(a.sources||[]).map(x=>typeof x==='string'?x:Array.isArray(x)?x[1]:(x.url||x.u||'')).filter(Boolean).join(', ')}`).join('\n\n')+'\n');
 // AI search: llms.txt summary of the site
 const byHub=h=>data.a.filter(a=>a.hub===h).map(a=>`- [${a.title}](${urlOf('/article/'+a.slug)}): ${a.dek}`).join('\n');
 const llms=`# Seniors of NY\n\n> The home for older adults in New York State. Independent, plain-English guides to New York senior benefits (EPIC, STAR and Enhanced STAR, SCHE, SCRIE and DRIE, HEAP, Medicaid and MLTC, CDPAP), Medicare, caregiving, housing and legal matters, with a page for each of the 62 counties including the five boroughs. Every guide is checked by a separate fact-checker against official sources and shows the date it was last updated. Not a government agency.\n\n`+Object.entries(HUBN).filter(([h])=>data.a.some(a=>a.hub===h)).map(([h,n])=>`## ${n}\n\n${byHub(h)}`).join('\n\n')+`\n\n## Regions\n\n`+data.reg.map(r=>`- [Senior services in ${r.name}](${urlOf('/region/'+r.id)})`).join('\n')+`\n\n## County guides\n\n`+data.c.map(c=>`- [${c.name}](${urlOf('/county/'+c.slug)}): Office for the Aging (or NYC Aging), senior transportation, social services and places to go`).join('\n')+`

## Tools

- [Benefits checker](${urlOf('/checker')}): quick questions to see which New York programs may fit
`+(data.toolT||[]).map(([t,n,d])=>`- [${n}](${urlOf('/tools/'+t)}): ${d}`).join('\n')+`
- [Key dates](${urlOf('/dates')}): deadlines and enrollment windows
- [Phone directory](${urlOf('/directory')}): official offices that help older adults
- [Glossary](${urlOf('/glossary')}): plain-English definitions
`;
 fs.writeFileSync(path.join(DIST,'llms.txt'),llms+(data.pros?`\n## Find care help\n\n- [Find care help in New York](${DOMAIN}/find-help/): care managers and other help for older adults, with phone numbers\n`:'')+(data.t.length?`\n## Town guides\n\n`+data.t.map(t=>`- [Seniors in ${t.name}, NY](${DOMAIN}/town/${t.slug}/): senior center, rides, library and outings in ${t.countyName}`).join('\n')+'\n':'')+(data.e.length?`\n## En español\n\n`+data.e.map(e=>`- [${e.title}](${DOMAIN}/es/${e.slug}/): ${e.dek}`).join('\n')+'\n':''));
 await require('./og_cards.js')(b,DIST,OG);
 console.log(routes.length,'pages',errs.slice(0,3));
 await b.close();
})();

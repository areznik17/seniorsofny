// One unique photo per guide. Data: src/content/photos.json {slug:{id,alt}}, id is the free Unsplash photo id.
const fs=require('fs'),path=require('path');
const SRC=path.join(__dirname,'../src/content');
const PHOTOS=JSON.parse(fs.readFileSync(path.join(SRC,'photos.json'),'utf8'));
// Sizes served at /photo/<slug><suffix>.jpg. crop=faces keeps heads in frame.
const SIZES={'':[1200,800,75],'-sm':[640,427,72],'-card':[800,400,72],'-wide':[1500,500,75],'-sq':[320,320,72]};
function check(){const ids={},bad=[];for(const [s,p] of Object.entries(PHOTOS)){if(!/^\d+-[0-9a-f]{12}$/.test(p.id))bad.push(s+': bad id');if(ids[p.id])bad.push(s+' repeats the photo of '+ids[p.id]);ids[p.id]=s;if(!p.alt||/[\u2013\u2014]|elderly/i.test(p.alt))bad.push(s+': alt text')}
 for(const f of fs.readdirSync(SRC).filter(f=>f.endsWith('.json'))){const d=JSON.parse(fs.readFileSync(path.join(SRC,f),'utf8'));if(Array.isArray(d))for(const a of d)if(a&&a.slug&&a.photo&&(a.body||a.sections)&&!PHOTOS[a.slug])bad.push(a.slug+': no photo in photos.json')}
 if(bad.length){console.error('PHOTO CHECK FAILED\n'+bad.join('\n'));process.exit(1)}}
function writeRedirects(dist){const L=['/search/*  /index.html  200','# Guide photos, one per guide (built from src/content/photos.json)'];for(const [s,p] of Object.entries(PHOTOS))for(const [x,[w,h,q]] of Object.entries(SIZES))L.push(`/photo/${s}${x}.jpg https://images.unsplash.com/photo-${p.id}?w=${w}&h=${h}&fit=crop&crop=faces&q=${q}&fm=jpg 200`);fs.writeFileSync(path.join(dist,'_redirects'),L.join('\n')+'\n')}
const PX=Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=','base64');
const stubPhotos=p=>p.route('**/photo/**',r=>r.fulfill({status:200,contentType:'image/jpeg',body:PX}));
module.exports={PHOTOS,SIZES,check,writeRedirects,stubPhotos};
if(require.main===module){check();console.log(Object.keys(PHOTOS).length+' guide photos, all unique')}

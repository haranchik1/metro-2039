
// Deterministic artwork. All textures and glyphs are drawn once per size.
function makeIntroFrame(canvas, makeCanvas, Path, tunnel, grain, duration) {
 const ctx=canvas.getContext('2d',{alpha:false}),W=canvas.width,H=canvas.height;
 const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const rise=(t,a,b)=>smooth((t-a)/(b-a));
 let seed=2039;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const jitter=(i,j)=>{let a=Math.sin(i*778.3+j*122.97)*14867.95;return a-Math.floor(a)};
 function plate(w,h,draw){
   const c=makeCanvas(w,h);draw(c.getContext('2d'),w,h);return c;
 }
 function fill(g,col,w,h){g.fillStyle=col;g.fillRect(0,0,w,h)}
 function linear(g,x,y,x2,y2,colors){
   const gr=g.createLinearGradient(x,y,x2,y2);
   for(const [pos,c] of colors)gr.addColorStop(pos,c);
   return gr;
 }
 function bloom(g,x,y,rx,ry,color){
   g.save();g.translate(x,y);g.scale(rx,ry);
   const grad=g.createRadialGradient(0,0,0,0,0,1);
   grad.addColorStop(0,color);grad.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
 }
 const M='M0 166V0H35L67 71 98 0H133V166H99V75L70 138H63L34 75V166Z';
 const E='M145 0H239V32H181V66H227V97H181V134H239V166H145Z';
 const T='M248 0H353V33H319V166H282V33H248Z';
 const R='M363 166V0H451L475 23V81L454 101L482 166H442L419 105H400V166ZM400 32V74H430L438 66V40L430 32Z';
 const O='M512 0H582L606 24V142L582 166H512L488 142V24ZM524 41V125L533 134H561L570 125V41L561 32H533Z';
 const year='M0 15L9 6H40L49 15V38L17 65H49V79H0V60L33 31V20H16V29H0Z '+
  'M71 6H103L112 15V70L103 79H71L62 70V15ZM78 22V63L80 65H94L96 63V22L94 20H80Z '+
  'M125 6H165L174 15V34L165 42L174 50V70L165 79H125V65H156L158 63V51L156 49H136V35H156L158 33V22L156 20H125Z '+
  'M196 6H228L237 15V70L228 79H190V65H219L221 63V51H196L187 42V15ZM203 22V35L205 37H221V22L219 20H205Z';
 function stamp(path,w,h,amber){
   const scale=2,margin=2;
   return plate((w+2*margin)*scale,(h+2*margin)*scale,g=>{
     g.scale(scale,scale);g.translate(margin,margin);
     const shape=new Path(path);
     g.fillStyle=linear(g,0,0,0,h,amber?
      [[0,'#ffdc69'],[.48,'#ffc025'],[1,'#e9840e']]:[[0,'#f5efe4'],[.45,'#e6e3d8'],[.82,'#d1ccc0'],[1,'#b7ac9b']]);
     g.fill(shape,'evenodd');
     g.globalCompositeOperation='source-atop';
     for(let i=0;i<w*h*.24;i++){
       const x=random()*w,y=random()*h,d=.23+Math.pow(random(),5)*2.5;
       g.globalAlpha=.08+random()*.48;g.fillStyle=random()<.28?'#fffef1':'#291e18';
       g.fillRect(x,y,d,d*(.2+random()*.75));
     }
     // Worn enamel. Chips cluster around the rim and in irregular islands.
     g.globalCompositeOperation='destination-out';
     for(let i=0;i<w*h*.011;i++){
       const x=random()*w, y=random()<.43?(random()<.5?1:h-1):random()*h;
       const size=.35+Math.pow(random(),3)*2.8;
       for(let j=0;j<9;j++){
         const a=random()*Math.PI*2,r=random()*size*2.5;
         g.globalAlpha=.15+random()*.85;g.fillStyle='#000';
         g.fillRect(x+Math.sin(a)*r,y+Math.cos(a)*r,size*(.1+random()*.95),size*(.15+random()*.76));
       }
     }
     for(let i=0;i<w*.12;i++){
       let x=w*random(),y=h*random(),l=3+random()*39;
       g.strokeStyle='#000';g.lineWidth=.2+random()*.8;g.globalAlpha=.15+random()*.7;
       g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y-l*(random()<.3?.9:.08));g.stroke();
     }
   });
 }
 const word=stamp(M+E+T+R+O,606,166,false);
 const digits=stamp(year,237,80,true);
 const markW=Math.min(W*.73,H*.8),markH=markW*170/610;
 const markX=.5*(W-markW),markY=H*.253-markH*.5;
 const numberW=markW*.32,numberH=numberW*84/241;
 const numberY=markY+markH+markW*.023,numberX=(W-numberW)*.5;
 const ratio=1672/941;
 const photoH=Math.max(H*1.13,Math.min(H*1.56,W*1.046/ratio));
 const size=photoH*ratio;
 const left=.5*W-size*(862/1672),top=.674*H-photoH*(557/941);
 const lampX=left+size*(920/1672),lampY=top+photoH*(471/941);
 const tunnelPlate=plate(W,H,(g,w,h)=>{
   fill(g,'#020406',w,h);
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(tunnel,left,top,size,photoH);
   const shade=g.createRadialGradient(w*.5,h*.637,0,w*.5,h*.637,Math.min(size*.477,w*.78));
   shade.addColorStop(0,'#02040500');shade.addColorStop(.4,'#02040733');
   shade.addColorStop(.74,'#02040682');shade.addColorStop(1,'#020406');
   fill(g,shade,w,h);
   fill(g,linear(g,0,0,0,h,[[0,'#020406ee'],[.25,'#020305ab'],[.49,'#0304061e'],[.74,'#02040608'],[.96,'#020406b5'],[1,'#020406']]),w,h);
 });
 const bank=plate(480,165,g=>{
   for(let i=0;i<95;i++){
     let x=random()*420+30;
     bloom(g,x,80+(random()-.5)*55,15+random()*60,12+random()*36,'rgba(116,112,101,.075)');
   }
 });
 const ember=plate(48,48,g=>{
   bloom(g,24,24,24,24,'#ff510098');bloom(g,24,24,8,8,'#ff7a09');
   g.fillStyle='#ffdf95';g.fillRect(22,20,4,8);
 });
 const motes=Array.from({length:Math.round(100+70*W/H)},(_,i)=>{
   let depth=Math.pow(random(),2);
   return {x:random(),y:random(),d:depth,angle:random()*6.283,drift:(random()-.48)*(.08+.13*depth),
    speed:.026+random()*.08+.115*depth,hot:i%4!==1,bright:.22+.76*random()};
 });
 const speckle=plate(384,216,(g,w,h)=>{
  if(grain){const pattern=g.createPattern(grain,'repeat');g.fillStyle=pattern;g.fillRect(0,0,w,h)}
 });
 function flakes(t){
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(const p of motes){
     const x=W*((p.x+p.drift*t*.49+Math.sin(p.angle+t*1.4)*(.006+p.d*.024)+2)%1);
     const y=H*((p.y-p.speed*t+8)%1);
     const h=H*(.004+p.d*.021),a=(.63+.37*Math.sin(p.angle+t*4.6))*p.bright;
     ctx.globalAlpha=a*clamp((H-y)/(.18*H))*clamp(y/(.18*H))*(y<H*.48?.56:1);
     if(!p.hot){ctx.fillStyle='#baafa3';ctx.fillRect(x,y,Math.max(.7,h*.098),Math.max(.8,h*.115));continue}
     ctx.save();ctx.translate(x,y);ctx.rotate(p.drift*3+Math.sin(t*1.5+p.angle)*.53);
     ctx.drawImage(ember,-h*.5,-h*.78,h,h*1.56);
     ctx.restore();
   }
   ctx.restore();
 }
 function lettering(t){
   if(t<1.19)return;
   const emergence=rise(t,1.19,2.19);
   const yearLight=rise(t,2.23,2.8);
   const pulse=(1-.45*Math.exp(-Math.pow((t-1.75)/.045,2)));
   ctx.save();
   const k=1+.052*(1-rise(t,1.21,4.9));
   ctx.translate(W*.5,H*.31);ctx.scale(k,k);ctx.translate(-W*.5,-H*.31);
   const glitch=1-rise(t,1.38,1.97);
   const step=Math.floor(t*16);
   // Burn-in by narrow, uneven exposures. No whole-screen flashes.
   if(glitch>0){
     for(let i=0;i<24;i++){
       const split=(jitter(i,step)-.5)*.023*markW*glitch;
       ctx.globalAlpha=clamp((emergence*.9+jitter(i,step+21)*glitch*.26)*pulse);
       ctx.drawImage(word,0,word.height*i/24,word.width,word.height/24,markX+split,markY+markH*i/24,markW,markH/24+.45);
     }
   }else{
     ctx.globalAlpha=emergence;ctx.drawImage(word,markX,markY,markW,markH);
   }
   if(yearLight>0){
     ctx.globalAlpha=yearLight;
     const Y=numberY+numberH*.535, margin=numberW*.098;
     const len=(numberX-margin-markX)*rise(t,2.24,2.94);
     for(const side of [-1,1]){
       const x=W*.5+side*(numberW*.5+margin);
       ctx.fillStyle='#d79d31';ctx.fillRect(x,Y-.0016*markW,len*side,.0032*markW);
       ctx.fillStyle='#ffcd57';ctx.fillRect(x+len*side,Y-.005*markW,.004*markW,.010*markW);
     }
     ctx.drawImage(digits,numberX,numberY,numberW,numberH);
     ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(.13+.13*Math.exp(-Math.pow((t-4.34)/.2,2)))*yearLight;
     bloom(ctx,W*.5,Y,numberW,numberH*1.42,'#ff6600');
   }
   ctx.restore();
 }
 return function render(t){
   const end=duration-t;
   const flicker=1-.16*Math.exp(-Math.pow((t-.64)/.058,2))-.09*Math.exp(-Math.pow((t-.86)/.036,2));
   const light=(.105+.895*rise(t,.11,1.14))*flicker;
   ctx.globalAlpha=1;fill(ctx,'#020406',W,H);
   ctx.globalAlpha=light;ctx.drawImage(tunnelPlate,0,0);
   ctx.save();ctx.globalCompositeOperation='lighter';
   ctx.globalAlpha=light*(.36+.07*Math.sin(9*t)+.21*Math.exp(-Math.pow((t-2.22)/.11,2)))*(1-rise(t,1.4,3.3)*.65);
   bloom(ctx,lampX,lampY,size*.108,size*.1,'#ff9021');
   ctx.globalAlpha=light*.21;
   bloom(ctx,lampX,lampY,size*.168,size*.0025,'#ffc876');
   ctx.globalAlpha=light*.54;
   ctx.drawImage(bank,W*.5-size*.35+size*.022*t,H*.601,size*.43,H*.27);
   ctx.globalAlpha=light*.33;
   ctx.drawImage(bank,W*.5-size*.13-size*.012*t,H*.578,size*.48,H*.26);
   ctx.restore();
   ctx.globalAlpha=1;
   lettering(t);flakes(t);
   const tick=Math.floor(t*15);
   ctx.globalAlpha=.27;
   const dx=-jitter(tick,9)*128,dy=-jitter(tick,4)*128;
   for(let x=dx;x<W;x+=384)for(let y=dy;y<H;y+=216)ctx.drawImage(speckle,x,y);
   ctx.fillStyle='#dddace';
   if(tick%13<3){ctx.globalAlpha=.038;ctx.fillRect(jitter(Math.floor(tick/13),77)*W,H*.04,1,H*.91)}
   for(let i=0;i<14;i++){
     ctx.globalAlpha=.18*jitter(i,tick+90);ctx.fillRect(jitter(i,tick)*W,jitter(tick,i+8)*H,1+jitter(i,tick+5)*2,1);
   }
   ctx.globalAlpha=1;
   const bar=H*.054;
   ctx.fillStyle='#010203';ctx.fillRect(0,0,W,bar);ctx.fillRect(0,H-bar,W,bar);
   const black=1-rise(t,0,.38)*rise(end,.26,.76);
   if(black>0){ctx.globalAlpha=black;fill(ctx,'#010203',W,H);ctx.globalAlpha=1}
 };
}


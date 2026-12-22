// Corgi Astronaut Slurping Ramen in Zero Gravity
// Pure Node.js, no dependencies. Writes a 1024x1024 PNG to /output/entry.png
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const W=1024,H=1024,px=new Uint8Array(W*H*3);
function set(x,y,r,g,b){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*3;px[i]=r;px[i+1]=g;px[i+2]=b;}
function blend(x,y,r,g,b,a){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*3;px[i]=px[i]*(1-a)+r*a;px[i+1]=px[i+1]*(1-a)+g*a;px[i+2]=px[i+2]*(1-a)+b*a;}
function rect(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,...c);}
function rrect(x,y,w,h,rad,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const dx=Math.max(x+rad-i,i-(x+w-rad-1),0),dy=Math.max(y+rad-j,j-(y+h-rad-1),0);if(dx*dx+dy*dy<=rad*rad)set(i,j,...c);}}
function ellipse(cx,cy,rx,ry,c,rot=0){const cs=Math.cos(rot),sn=Math.sin(rot),R=Math.max(rx,ry)+2;for(let j=cy-R;j<cy+R;j++)for(let i=cx-R;i<cx+R;i++){const dx=i-cx,dy=j-cy,u=dx*cs+dy*sn,v=-dx*sn+dy*cs;if(u*u/(rx*rx)+v*v/(ry*ry)<=1)set(i,j,...c);}}
function circle(cx,cy,r,c){ellipse(cx,cy,r,r,c);}
function ring(cx,cy,r,w,c){for(let a=0;a<Math.PI*2;a+=0.002)circle(cx+Math.cos(a)*r,cy+Math.sin(a)*r,w/2,c);}
function line(x1,y1,x2,y2,w,c){const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);for(let k=0;k<=n;k++)circle(x1+(x2-x1)*k/n,y1+(y2-y1)*k/n,w/2,c);}
function tri(x1,y1,x2,y2,x3,y3,c){const minx=Math.min(x1,x2,x3),maxx=Math.max(x1,x2,x3),miny=Math.min(y1,y2,y3),maxy=Math.max(y1,y2,y3);const d=(y2-y3)*(x1-x3)+(x3-x2)*(y1-y3);for(let y=miny;y<=maxy;y++)for(let x=minx;x<=maxx;x++){const a=((y2-y3)*(x-x3)+(x3-x2)*(y-y3))/d,b=((y3-y1)*(x-x3)+(x1-x3)*(y-y3))/d;if(a>=0&&b>=0&&a+b<=1)set(x,y,...c);}}
let seed=42;function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;}
// cabin wall
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=y/H;set(x,y,Math.round(28+14*t),Math.round(34+16*t),Math.round(66+22*t));}
for(let i=0;i<90;i++)circle(rnd()*W,rnd()*H,2,[90,110,160]);
// big round window with Earth
circle(512,470,430,[196,206,222]);circle(512,470,402,[10,16,48]);
for(let i=0;i<220;i++){const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*390;circle(512+Math.cos(a)*r,470+Math.sin(a)*r,rnd()<0.12?3:2,[240,246,255]);}
// Earth lower half of window
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=x-512,dy=y-470;if(dx*dx+dy*dy<402*402){const ex=x-512,ey=y-1080;if(ex*ex+ey*ey<760*760){const t=(y-470)/430;set(x,y,Math.round(40+30*t),Math.round(110+40*t),Math.round(210-30*t));}}}
// continents + clouds, clipped to the window circle
function cellipse(cx,cy,rx,ry,c,rot=0){const cs=Math.cos(rot),sn=Math.sin(rot),R=Math.max(rx,ry)+2;for(let j=cy-R;j<cy+R;j++)for(let i=cx-R;i<cx+R;i++){const dx=i-cx,dy=j-cy,u=dx*cs+dy*sn,v=-dx*sn+dy*cs,wx=i-512,wy=j-470;if(u*u/(rx*rx)+v*v/(ry*ry)<=1&&wx*wx+wy*wy<400*400)set(i,j,...c);}}
cellipse(300,800,150,62,[72,190,120],-0.3);cellipse(430,860,110,48,[86,205,130],0.2);cellipse(720,820,170,66,[72,190,120],0.25);cellipse(640,910,120,44,[96,215,140],-0.2);
for(let i=0;i<26;i++){const x=220+rnd()*580,y=720+rnd()*180;cellipse(x,y,52+rnd()*70,13+rnd()*12,[245,250,255]);}
ring(512,470,430,26,[170,182,204]);ring(512,470,402,10,[230,238,250]);
for(let i=0;i<12;i++){const a=i*Math.PI/6;circle(512+Math.cos(a)*430,470+Math.sin(a)*430,13,[120,132,158]);circle(512+Math.cos(a)*430,470+Math.sin(a)*430,6,[210,220,238]);}
// floating extras: paw-print sticker, stars, loose noodle swirl
ellipse(128,158,36,28,[255,205,90]);ellipse(84,124,14,19,[255,205,90],-0.4);ellipse(112,106,15,20,[255,205,90],-0.15);ellipse(146,106,15,20,[255,205,90],0.15);ellipse(174,126,14,19,[255,205,90],0.4);
function star(x,y,s,c){tri(x,y-s,x+s*0.28,y-s*0.28,x-s*0.28,y-s*0.28,c);tri(x,y+s,x+s*0.28,y+s*0.28,x-s*0.28,y+s*0.28,c);tri(x-s,y,x-s*0.28,y-s*0.28,x-s*0.28,y+s*0.28,c);tri(x+s,y,x+s*0.28,y-s*0.28,x+s*0.28,y+s*0.28,c);}
star(880,150,34,[255,226,130]);star(150,860,28,[255,226,130]);star(900,760,24,[255,240,180]);
// corgi body in white spacesuit, floating tilted
ellipse(512,690,215,175,[240,243,250],-0.12); // suit torso
ellipse(512,730,150,120,[226,232,244],-0.12);
rrect(430,672,164,104,24,[210,220,238]); // chest pack
circle(468,706,16,[235,90,90]);circle(512,706,16,[90,200,140]);circle(556,706,16,[90,160,240]);
rect(452,736,120,15,[150,165,195]);rect(452,758,84,12,[170,185,212]);
// suit stripes + belt
line(340,640,684,600,20,[235,110,90]);line(360,800,664,772,18,[90,160,240]);
// stubby legs kicking, boots
line(430,820,360,920,74,[240,243,250]);line(594,820,680,905,74,[240,243,250]);
ellipse(340,940,72,42,[235,110,90],-0.5);ellipse(700,925,72,42,[235,110,90],0.5);
ellipse(340,940,46,26,[250,240,235],-0.5);ellipse(700,925,46,26,[250,240,235],0.5);
// tail wagging out of suit port
for(let t=0;t<=1;t+=0.03)circle(700+t*90,700-Math.sin(t*Math.PI)*70,30-t*8,[238,150,70]);
circle(792,700,24,[255,240,220]);
// left arm holding ramen cup up
line(380,660,250,560,66,[240,243,250]);
circle(238,548,44,[238,150,70]); // paw
// ramen cup
tri(150,470,330,470,300,640,[235,90,80]);tri(150,470,330,470,316,545,[250,120,100]);
ellipse(240,470,92,30,[255,214,120]);ellipse(240,466,78,24,[255,190,90]);
for(let i=0;i<7;i++)ellipse(185+i*19,462+((i*13)%10),16,8,[255,232,160]);
// floating egg + narutomaki escaping
ellipse(352,420,34,44,[255,250,240],0.5);circle(352,424,17,[255,170,60]);
circle(128,392,28,[255,250,245]);ring(128,392,15,9,[245,130,160]);
// right arm with chopsticks to mouth
line(650,650,760,540,66,[240,243,250]);
circle(770,532,44,[238,150,70]);
// noodles: from cup up in zero-g loop to mouth, plus stray strands
for(let t=0;t<=1;t+=0.004){const x=270+t*300+Math.sin(t*Math.PI*3)*36,y=455-t*95-Math.sin(t*Math.PI)*120;circle(x,y,9,[255,220,130]);}
for(let t=0;t<=1;t+=0.004){const x=255+t*315+Math.sin(t*Math.PI*3+1)*40,y=465-t*100-Math.sin(t*Math.PI)*105;circle(x,y,7,[255,205,105]);}
for(let t=0;t<=1;t+=0.01)circle(330+Math.sin(t*9)*30,430-t*150,6,[255,220,130]);
for(let t=0;t<=1;t+=0.01)circle(700+Math.sin(t*7)*44,430-t*130,6,[255,220,130]);
circle(330,272,10,[255,220,130]);circle(742,292,9,[255,220,130]);
// chopsticks from paw to noodle bundle at mouth
line(782,520,600,392,11,[150,96,52]);line(756,556,586,420,11,[176,116,64]);
// head: corgi ears, face
tri(392,392,430,210,512,350,[238,150,70]);tri(632,392,594,210,512,350,[238,150,70]);
tri(422,356,444,262,492,340,[255,196,190]);tri(602,356,580,262,532,340,[255,196,190]);
ellipse(512,440,168,142,[246,164,88]);
ellipse(512,372,58,86,[255,246,232]); // white blaze
ellipse(512,508,104,68,[255,246,232]); // muzzle
// happy closed eyes (arcs)
for(let a=Math.PI*1.08;a<Math.PI*1.92;a+=0.03){circle(438+Math.cos(a)*36,438+Math.sin(a)*30,7,[70,42,30]);circle(586+Math.cos(a)*36,438+Math.sin(a)*30,7,[70,42,30]);}
// blush
ellipse(392,492,34,18,[255,150,150]);ellipse(632,492,34,18,[255,150,150]);
// nose + open slurping mouth with noodle going in
ellipse(512,486,34,24,[60,36,40]);circle(500,478,9,[255,255,255]);
ellipse(512,548,46,38,[150,60,70]);ellipse(512,562,32,22,[240,130,150]);
for(let t=0;t<=1;t+=0.01)circle(512+Math.sin(t*8)*14,520-t*95,8,[255,220,130]);
// glass helmet bubble + shine
ring(512,430,238,16,[205,230,250]);
for(let a=Math.PI*1.12;a<Math.PI*1.52;a+=0.01)blend(512+Math.cos(a)*205,430+Math.sin(a)*205,255,255,255,0.75);
for(let a=Math.PI*0.08;a<Math.PI*0.3;a+=0.01)blend(512+Math.cos(a)*212,430+Math.sin(a)*212,255,255,255,0.45);
ring(512,430,238,10,[225,242,255]);
// helmet base collar (behind chin, above chest pack)
ellipse(512,640,150,26,[190,202,224]);ellipse(512,634,150,21,[225,234,248]);
// PNG encode
const crcTable=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;crcTable[n]=c>>>0;}
function crc(buf){let c=0xffffffff;for(const b of buf)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function chunk(type,data){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type),data]);const cr=Buffer.alloc(4);cr.writeUInt32BE(crc(td));return Buffer.concat([len,td,cr]);}
const raw=Buffer.alloc(H*(1+W*3));for(let y=0;y<H;y++){raw[y*(1+W*3)]=0;Buffer.from(px.buffer,y*W*3,W*3).copy(raw,y*(1+W*3)+1);}
const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(W,0);ihdr.writeUInt32BE(H,4);ihdr[8]=8;ihdr[9]=2;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
let dir=process.env.OUTPUT_DIR||'/output';
try{fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'entry.png'),png);}
catch(e){dir=path.join(process.cwd(),'output');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'entry.png'),png);}
if(png.length>1024*1024)throw new Error('PNG over 1 MiB');
console.log('wrote',path.join(dir,'entry.png'),png.length,'bytes',W+'x'+H);

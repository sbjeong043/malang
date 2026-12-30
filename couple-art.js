(function(root){
const scenes=[
"햇살 아래 피크닉","꽃길 데이트","잔잔한 강가 산책","별빛 정원",
"딸기 카페","봄꽃 속 만남","보랏빛 카페","노을빛 전망대",
"초록 숲길","조용한 책방","푸른 티 가든","황혼의 호숫가",
"복숭아빛 바닷가","함께 걷는 등불 축제","꿈꾸는 달빛 정원","반딧불이 밤 산책"
];
function plan(left,right){
if(!Number.isInteger(left)||!Number.isInteger(right)||left<0||left>15||right<0||right>15)throw Error("Invalid character ID");
const scene=(left>>2)*4+(right>>2);
return {left,right,scene,name:scenes[scene],key:left+"-"+right}
}
function tile(img,id){return {x:img.naturalWidth/4*(id%4),y:img.naturalHeight/4*Math.floor(id/4),w:img.naturalWidth/4,h:img.naturalHeight/4}}
function load(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error("Image load failed: "+src));img.src=src})}
let loaded;
const masks=new Map();
function character(img,id){
 if(masks.has(id))return masks.get(id);
 const s=tile(img,id),c=document.createElement("canvas");c.width=Math.round(s.w);c.height=Math.round(s.h);
 const ctx=c.getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;ctx.drawImage(img,s.x,s.y,s.w,s.h,0,0,c.width,c.height);
 // Runtime sprite compositing: make only the edge-connected pale atlas background transparent.
 const w=c.width,h=c.height,d=ctx.getImageData(0,0,w,h),pixels=d.data,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
 const bg=[pixels[0],pixels[1],pixels[2]];let head=0,tail=0;
 function enqueue(i){if(seen[i])return;seen[i]=1;let j=i*4;if(Math.max(Math.abs(pixels[j]-bg[0]),Math.abs(pixels[j+1]-bg[1]),Math.abs(pixels[j+2]-bg[2]))<=30){pixels[j+3]=0;queue[tail++]=i}}
 for(let x=0;x<w;x++){enqueue(x);enqueue((h-1)*w+x)}for(let y=0;y<h;y++){enqueue(y*w);enqueue(y*w+w-1)}
 while(head<tail){const i=queue[head++],x=i%w,y=Math.floor(i/w);if(x>0)enqueue(i-1);if(x<w-1)enqueue(i+1);if(y>0)enqueue(i-w);if(y<h-1)enqueue(i+w)}
 ctx.putImageData(d,0,0);masks.set(id,c);return c
}
async function draw(canvas,left,right){
const spec=plan(left,right);
if(!loaded)loaded=Promise.all([load("characters.png"),load("couple-scenes.png")]).catch(e=>{loaded=null;throw e});
const [chars,bg]=await loaded;
const ctx=canvas.getContext("2d");
canvas.width=768;canvas.height=768;
ctx.imageSmoothingEnabled=false;
function part(img,id,x,y,w,h){const s=tile(img,id);ctx.drawImage(img,s.x,s.y,s.w,s.h,x,y,w,h)}
part(bg,spec.scene,0,0,768,768);
// Draw the original character art on the scene with the atlas background keyed out.
ctx.drawImage(character(chars,left),20,397,350,350);
ctx.drawImage(character(chars,right),398,397,350,350);
// Small pixel heart at the center of the scene.
const heart=["0110110","1111111","1111111","0111110","0011100","0001000"];
const size=9,ox=(768-heart[0].length*size)/2,oy=378;
ctx.fillStyle="#ac416e";
heart.forEach((row,y)=>Array.from(row).forEach((v,x)=>{if(v==="1")ctx.fillRect(ox+x*size,oy+y*size,size,size)}));
return spec;
}
root.CoupleArt={plan,draw,scenes};
})(typeof module==="object"?module.exports:window);

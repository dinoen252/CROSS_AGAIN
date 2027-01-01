import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=s=>document.querySelector(s),V=(...p)=>new T.Vector3(...p),C=c=>new T.Color(c),{PI,sin,cos,abs,min,max,floor,exp,sqrt}=Math,tau=PI*2,clamp=(x,a,b)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=(a,b,t)=>mix(a,b,1-exp(-t)),pad=x=>String(x).padStart(2,'0')
let seed=81
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const paints=['Imperial Dragon','Crimson Viper','Glacier Wolf','Jade Cobra','Azure Falcon','Orchid Lynx','Solar Tiger','Mint Mantis','Midnight Raven','Rose Shark','Lime Gecko','Copper Fox','Arctic Orca','Indigo Panther','Toxic Hornet','Coral Koi','Steel Rhino','Fire Phoenix']
const colors='ffc122 f21628 b5f5fe 0db061 0568fe bb35e8 ff7008 12dfc4 383950 ff4192 95ec05 c06639 eaf0ff 5435fa e8e308 fb6457 748ca4 ff3705'.split(' ').map(s=>'#'+s)
const names=['Gold','Rose','Ocean','Blaze','Jade','Lime','Violet','Arctic'].map(k=>'Rudi · '+k),suits=[0,9,4,1,7,10,5,12],skins=[0xe79b69,0xcc835c,0x985338,0xffc49a,0x85432c,0xc57c4b,0xf9b287,0xe5a57d]
const tracks=['Merapi Ridge','Red Mesa','Alpine Rush','Coral Bay','Ash Valley'],lengths=[3230,3480,3640,3320,3890]
let mode='home',bike=0,who=0,course=0,cup=false,round=0,first=0,time=0,clock=0,paused=false,riders=[],world,model,show,person,ground,route,camGoal,sky,fx,place=1,flip=false,flipWindow=0,slow=0,shake=0,previous='',ready=false
const gl=new T.WebGLRenderer({canvas:$('#view'),alpha:true,antialias:true,powerPreference:'high-performance'}),scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.045,750)
function group(parent,...p){let o=new T.Group();parent.add(o);if(p.length)o.position.set(...p);return o}
const garage=group(scene),race=group(scene),sun=new T.DirectionalLight(0xffead4,2.25),hemi=new T.HemisphereLight(0xfff6ec,0xe0b69c,1.66),rim=new T.DirectionalLight(0xffc97a,2)
scene.add(sun,hemi,rim);sun.position.set(-4,7,-3);rim.position.set(3,3,4)
const boxGeo=new T.BoxGeometry(),ballGeo=new T.SphereGeometry(1,20,14),roundGeo=new RoundedBoxGeometry(1,1,1,3,.21),tubeGeo=new T.CylinderGeometry(.85,1,1,14),lowGeo=new T.SphereGeometry(1,8,6),mats=new Map()
function mat(c){if(c?.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.62}));return mats.get(c)}
function mesh(g,geo,c,x=0,y=0,z=0,w=1,h=1,d=1){let o=new T.Mesh(geo,mat(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o}
function ball(g,c,...a){return mesh(g,ballGeo,c,...a)}
function box(g,c,...a){return mesh(g,roundGeo,c,...a)}
function span(o,a,b,r){o.position.copy(a).lerp(b,.5);o.scale.set(r,a.distanceTo(b)+r*.53,r);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
function rod(g,c,a,b,r){return span(mesh(g,tubeGeo,c),a,b,r)}
function canvasTex(w,h,draw){let el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t}
const plane=new T.PlaneGeometry(),ink=0x13141d,white=0xfff9ea,red=0xed2220,gold=new T.MeshStandardMaterial({color:0xffb51d,metalness:.48,roughness:.24})
const shadeTex=canvasTex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#000e');g.addColorStop(.5,'#0009');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)})
function shadow(g,w,d){let o=mesh(g,plane,new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false}),0,.036,0,w,d,1);o.rotation.x=-PI/2;return o}
function bytes(s){return Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer}
function reduced(s){let b=bytes(s),n=new Int32Array(b,0,1)[0],g=new T.BufferGeometry(),v=new Float32Array(b,4,3*n),col=new Uint8Array(b,b.byteLength-n*3),idx=new Uint16Array(b,4+12*n,(b.byteLength-4-15*n)/2)
g.setAttribute('position',new T.BufferAttribute(v,3));g.setIndex(new T.BufferAttribute(idx,1));g.setAttribute('color',new T.BufferAttribute(Float32Array.from(col,x=>(x/255)**2.2),3));g.computeVertexNormals();return g}
const near=reduced(NEAR),far=reduced(FAR),paintCache={}
function motorcycle(g,i,lod=0){
 let key=i+'-'+!!lod,m=paintCache[key]
 if(!m){
 m=lod?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):model.material.clone()
 if(!lod)m.side=T.FrontSide
 if(i){let color=C(colors[i]),accent=C(colors[(i*7+4)%18])
 let mark=canvasTex(256,192,c=>{
 let icons=['','133,9 26,112 111,102 78,182 229,60 143,73','128,5 158,71 238,65 180,117 199,182 128,150 52,182 72,115 19,65 98,71','17,139 61,44 109,90 140,8 166,87 242,39 196,143 132,176','26,158 107,48 243,16 195,67 127,79 210,79 157,120 98,118 138,147 65,173','25,94 123,6 231,91 126,184 65,96 127,42 174,91 128,126 111,96 135,89 126,74 96,99 128,148 200,93 125,27 48,112']
 c.lineWidth=11;c.strokeStyle='#12131c';c.fillStyle='#fff3ca'
 let d=new Path2D('M'+icons[(i-1)%5+1]+'Z');c.stroke(d);c.fill(d)
 })
 mark.flipY=true
 m.customProgramCacheKey=()=>key
 m.onBeforeCompile=s=>{
 s.uniforms.badge={value:mark};s.uniforms.hue={value:color};s.uniforms.accent={value:accent}
 s.vertexShader='varying vec3 xyz;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n xyz=position;')
 s.fragmentShader='uniform sampler2D badge; uniform vec3 hue,accent; varying vec3 xyz;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=diffuseColor.rgb;
 float mask=smoothstep(.03,.19,p.r-p.b)*smoothstep(.04,.24,p.r);
 float band=step(.78,fract(xyz.x*${(3+i%5).toFixed(1)}+xyz.y*${(i%3+1).toFixed(1)}+sin(xyz.x*18.)*.13));
 diffuseColor.rgb=mix(p,mix(hue,accent,band*.76)*(.15+p.r*.96),mask);
 vec2 uvMark=(xyz.xy-vec2(-.091,.176))/vec2(.239,.164)+.5;
 vec4 decal=texture2D(badge,clamp(uvMark,0.,1.));
 diffuseColor.rgb=mix(diffuseColor.rgb,decal.rgb,decal.a*step(.075,abs(xyz.z)));`)
 }}
 paintCache[key]=m}
 let o=group(g,0,.5895,0);o.scale.setScalar(1.1);o.rotation.y=-PI/2
 let [frame,...wheels]=splitBike(lod?near:model.geometry)
 let shell=mesh(o,frame,m)
 o.wheels=wheels.map((geo,j)=>{
 let [x,y,r]=axles[j],pivot=group(o,x,y,0);mesh(pivot,geo,m,-x,-y,0)
 if(!lod){
 // Inner rubber strip closes the seam alongside the stationary forks.
 mesh(pivot,new T.TorusGeometry(r-.042,.023,10,64),0x18161b)
 for(let s of [-1,1])mesh(pivot,new T.TorusGeometry(r-.068,.005,6,52),0x82736a,0,0,s*.024)
 }
 return pivot})
 o.lod=farAway=>{let a=splitBike(farAway?far:near);shell.geometry=a[0];o.wheels.forEach((w,j)=>w.children[0].geometry=a[j+1])}
 return o
}
const numbers={}
let coach,smallCoach=reduced(SUIT)
const axles=[[-.641,-.230,.305],[.647,-.240,.289]],wheelSets=new Map(),suitsGeo=new Map(),bones=Object.keys(RIG)
function splitBike(src){
 if(wheelSets.has(src))return wheelSets.get(src)
 let buckets=[[],[],[]],p=src.attributes.position,idx=src.index.array
 for(let k=0;k<idx.length;k+=3){
 let a=idx[k],b=idx[k+1],c=idx[k+2],x=(p.getX(a)+p.getX(b)+p.getX(c))/3,y=(p.getY(a)+p.getY(b)+p.getY(c))/3,z=abs((p.getZ(a)+p.getZ(b)+p.getZ(c))/3)
 let j=x>0?1:0,[cx,cy,r]=axles[j],rad=Math.hypot(x-cx,y-cy)
 let tire=rad<r+.011&&z<(rad<.145?.047:j?.066:.059)
 if(j&&x<cx&&z>.042&&(abs(y+.146+.23*(x-cx))<.022||abs(y+.318-.24*(cx-x))<.016))tire=false
 if(!j&&x>cx&&y>cy&&abs(x-cx-.53*(y-cy))<.035&&z>.046)tire=false
 buckets[tire?1+j:0].push(a,b,c)
 }
 let parts=buckets.map(list=>{let geo=new T.BufferGeometry();geo.attributes={...src.attributes};geo.setIndex(list);geo.userData.shared=true;return geo})
 wheelSets.set(src,parts);return parts
}
const smooth=(a,b,t)=>{let v=clamp((t-a)/(b-a),0,1);return v*v*(3-2*v)}
const digitNames=['Pinky','Ring','Middle','Index','Thumb']
function bindBody(racing,lite){
 let key=racing+'-'+lite
 if(suitsGeo.has(key))return suitsGeo.get(key)
 let geo=(lite?smallCoach:coach.geometry).clone(),p=geo.attributes.position,weights=[],labels=[]
 for(let k=0;k<p.count;k++){
 let x=abs(p.getX(k)),y=p.getY(k),z=p.getZ(k),s=p.getX(k)>0?'Left':'Right'
 function pair(a,b=a,t=0){labels.push(bones.indexOf(a),bones.indexOf(b),0,0);weights.push(1-t,t,0,0)}
 if(y>-.085&&y<.65&&x>min(.33,.178+max(0,.395-y)*.64)){
 let h=s+'Hand',u=.354*(x-.455)-.886*(y-.126)+.298*(z+.018),w=.756*(x-.455)+.451*(y-.126)+.487*(z+.018)
 if(u>.057){
 let thumb=w>.061&&u<.134,idx=thumb?4:w<-.029?0:w<-.011?1:w<.015?2:3
 let f=h+digitNames[idx],d=thumb?w:u
 let start=thumb?.074:.104
 if(d<start+.02)pair(h,f+'1',smooth(start-.013,start+.018,d))
 else if(d<start+.045)pair(f+'1',f+'2',smooth(start+.019,start+.039,d))
 else pair(f+'2',f+'3',smooth(start+.044,start+.066,d))
 }else if(u>-.052)pair(s+'ForeArm',h,smooth(-.046,.031,u))
 else if(y<.39)pair(s+'Arm',s+'ForeArm',smooth(.355,.284,y))
 else pair('Spine2',s+'Arm',smooth(.149,.239,x)*smooth(.632,.523,y))
 }else if(y>.67)pair('Spine2','Head',smooth(.676,.72,y))
 else if(y>.08)pair('Hips','Spine2',smooth(.08,.33,y))
 else if(y>-.25)pair('Hips',s+'UpLeg',smooth(.076,-.147,y)*smooth(.004,.059,x))
 else if(y>-.61)pair(s+'UpLeg',s+'Leg',smooth(-.295,-.467,y))
 else pair(s+'Leg',s+'Foot',smooth(-.709,-.85,y))
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(labels,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 if(racing){
 let ids=[],a=geo.index.array
 for(let k=0;k<a.length;k+=3)if((p.getY(a[k])+p.getY(a[k+1])+p.getY(a[k+2]))/3<.696)ids.push(a[k],a[k+1],a[k+2])
 geo.setIndex(ids)
 }
 geo.userData.shared=true;suitsGeo.set(key,geo);return geo
}
function kitMaterial(i,lite,ride,num){
 let m=lite?new T.MeshLambertMaterial({vertexColors:true}):coach.material.clone()
 m.side=T.DoubleSide
 m.userData.coach=true
 m.customProgramCacheKey=()=>String(ride)+'jersey'+lite
 m.onBeforeCompile=s=>{
 s.uniforms.kit={value:C(colors[suits[i]])};s.uniforms.trim={value:C(colors[[1,12,0,8,13,8,7,1][i]])};s.uniforms.gloved={value:ride?1:0}
 s.vertexShader='varying vec3 localV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localV=position;')
 s.fragmentShader='varying vec3 localV;uniform vec3 kit,trim;uniform float gloved;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 original=diffuseColor.rgb;
 float x=abs(localV.x), y=localV.y;
 bool sleeve=x>.197+max(.0,.38-y)*.64&&y>-.09;
 bool hand=sleeve&&y<.15&&x>.422&&original.r>original.g*1.19;
 if(y<.647&&!hand&&(y>.066||sleeve)){
 float shade=clamp(max(original.r,max(original.g,original.b))*.86+.21,.24,1.);
 float u=y+.42*x;
 vec3 ink=vec3(.014,.018,.028);
 vec3 paint=mix(ink,kit,smoothstep(.375,.383,u));
 if(u>.493&&u<.516 || u>.553&&u<.565 || u<.188)paint=trim;
 if(x<.011&&localV.z>0.0)paint=ink;
 if(sleeve&&y<.203)paint=ink;
 if(sleeve&&y>.211&&y<.231)paint=trim;
 if(x<.15&&localV.z>0.0&&y>.33&&y<.54)shade=max(shade,.61);
 if(localV.z<-.09&&x<.145&&y>.28&&y<.52) paint=ink;
 diffuseColor.rgb=paint*shade;
 }else if(hand&&gloved>.5)diffuseColor.rgb=vec3(.022,.024,.034)+kit*.11*original.r;
 else if(y<.067&&!hand){
 vec3 paint=vec3(.021,.023,.033);
 if(x>.174&&y>-.38||y<-.37&&y>-.47||y<-.58&&y>-.63)paint=kit;
 if(y<-.79)paint=mix(vec3(.026),trim,original.r*.39);
 diffuseColor.rgb=paint*(.65+original.r*.45);
 }`)
 }
 return m
}
function helmet(g,i,lite){
 let color=colors[suits[i]],trim=colors[[1,12,0,8,13,8,7,1][i]]
 let shell=new T.MeshStandardMaterial({color,roughness:.31,metalness:.18})
 let glass=new T.MeshStandardMaterial({color:0x173247,roughness:.19,metalness:.3})
 function panel(rows,m,start=-PI,end=PI){
 let a=[],ids=[],n=lite?14:32
 rows.forEach(([y,w,d,cz,drop=0],j)=>{
 for(let k=0;k<=n;k++){
 let t=mix(start,end,k/n),f=cos(t)
 a.push(w*sin(t),y+drop*f,cz+d*f)
 if(k&&j){let b=j*(n+1)+k;ids.push(b-n-2,b-n-1,b,b,b-1,b-n-2)}
 }})
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setIndex(ids);geo.computeVertexNormals();mat(m).side=T.DoubleSide;mesh(g,geo,m)
 }
 panel([[-.104,.094,.093,-.022,.024],[-.065,.12,.123,-.019,.027],[.03,.128,.148,-.012],[.075,.12,.135,-.01],[.113,.091,.099,-.01],[.134,.053,.059,-.01],[.141,0,0,-.01]],shell)
 panel([[-.048,.13,.145,.002,.008],[.045,.13,.15,.001]],ink)
 panel([[-.028,.126,.153,.004,.006],[.005,.131,.156,.004],[.039,.127,.153,.005]],glass,-1.18,1.18)
 panel([[-.111,.092,.141,.057,-.015],[-.074,.124,.179,.048,-.019],[-.049,.13,.166,.047,-.01]],shell,-1.88,1.88)
 panel([[.045,.137,.176,.052,.013],[.061,.141,.177,.051,.015],[.093,.102,.114,0]],shell,-1.48,1.48)
 panel([[.046,.138,.178,.052,.013],[.052,.14,.18,.053,.014]],trim,-1.48,1.48)
 for(let k of [-1,1]){
 let a=k<0?-PI:1.21,b=k<0?-1.21:PI
 panel([[-.068,.122,.127,-.019,.025],[-.043,.132,.146,.001]],trim,a,b)
 panel([[.045,.13,.151,-.002],[.081,.119,.135,-.008],[.117,.09,.097,-.009]],ink,k<0?-2.75:2.13,k<0?-2.13:2.75)
 }
 if(!lite){
 for(let k of [-1,1]){
 panel([[.093,.113,.127,-.013],[.115,.095,.102,-.011],[.137,.054,.061,-.01]],trim,k<0?-1.17:.87,k<0?-.87:1.17)
 panel([[-.072,.127,.182,.05,-.019],[-.052,.133,.168,.049,-.011]],ink,k<0?-1.46:.76,k<0?-.76:1.46)
 }
 panel([[-.103,.097,.149,.058,-.012],[-.069,.125,.183,.048,-.019]],ink,-.51,.51)
 for(let j=-2;j<=2;j++)box(g,trim,j*.016,-.094,.231-abs(j)*.002,.006,.018,.006).rotation.z=j*.15
 for(let k of [-1,1]){
 ball(g,ink,.126*k,.016,.029,.012,.031,.029)
 ball(g,white,.137*k,.016,.029,.005,.011,.011)
 }
 panel([[.02,.132,.156,.005],[.027,.132,.155,.006]],0x82c9d6,-.95,.4)
 }
}
const M=()=>new T.Matrix4(),tr=v=>M().makeTranslation(v.x,v.y,v.z),rot=(x,y,z)=>M().makeRotationFromEuler(new T.Euler(x,y,z,'YXZ'))
function mapping(a,b,u,v){
 let dir=b.clone().sub(a),goal=v.clone().sub(u)
 let q=new T.Quaternion().setFromUnitVectors(dir.normalize(),goal.normalize())
 return tr(u).multiply(M().makeRotationFromQuaternion(q)).multiply(tr(a.clone().negate()))
}
function rider(parent,i,pose,num=1){
 let g=group(parent),pivot=group(g),ride=pose==='ride',win=pose==='win',lite=num!==1
 pivot.rotation.y=PI
 let skin=new T.SkinnedMesh(bindBody(ride,lite),kitMaterial(i,lite,ride,num)),parts={}
 pivot.add(skin);skin.frustumCulled=false
 for(let name of bones){let o=new T.Bone();o.name=name;o.matrixAutoUpdate=false;parts[name]=o}
 skin.add(parts.Hips)
 for(let name of bones)for(let child of RIG[name])parts[name].add(parts[child])
 skin.bind(new T.Skeleton(bones.map(n=>parts[n]),bones.map(()=>M())),M())
 let hat=group(parts.Head,0,ride?.793:.803,0)
 if(ride){
 helmet(hat,i,lite)
 mesh(parts.Head,new T.CylinderGeometry(.079,.072,.092,14),ink,0,.696,-.011)
 }
 let tag=numbers[num]??=canvasTex(256,256,c=>{c.fillStyle='white';c.textAlign='center';c.font='bold 41px sans-serif';c.fillText('RUDI',128,53);c.font='italic bold 147px sans-serif';c.fillText(pad(num),128,196)})
 let plate=mesh(parts.Spine2,plane,new T.MeshBasicMaterial({map:tag,transparent:true}),0,.414,-.196,.244,.232);plate.rotation.y=PI
 if(win){
 let trophy=group(pivot);g.trophy=trophy;box(trophy,ink,0,0,0,.205,.063,.156);rod(trophy,gold,V(),V(0,.127,0),.04);mesh(trophy,new T.CylinderGeometry(.137,.051,.187,32),gold,0,.19,0);for(let s of [-1,1])mesh(trophy,new T.TorusGeometry(.067,.013,8,24),gold,.128*s,.194,0);mesh(trophy,new T.TorusGeometry(.136,.009,8,36),gold,0,.283,0).rotation.x=PI/2
 }
 let actor={g,parts,ride,win,lite,num}
 animate(actor,0,0,0,0);return actor
}
function animate(actor,t,turn,stunt,bounce){
 let {parts,g,ride,win,lite,num}=actor,shift=ride?-.043*turn:.014*sin(t*1.42),breath=.006*sin(2.24*t+num)
 let base=V(shift,ride?.938+bounce:.949,ride?-.128:0),torso=tr(base).multiply(rot(ride?.525+.018*sin(t*4)+bounce*.72:.013+.01*sin(t*1.2),ride?-.19*turn:.046*sin(t*.97),ride?turn*.12:.032*sin(t*1.42))).multiply(tr(V(0,breath,0)))
 let pose={Hips:tr(base),Spine:torso,Spine1:torso,Spine2:torso,Neck:torso}
 let n=V(0,.68,-.015)
 pose.Head=torso.clone().multiply(tr(n)).multiply(rot(ride?-.49-bounce*.65:.024*sin(t*1.6)+(!win?.155*max(0,sin(t*.91))**3:0),ride?-.12*turn:.154*sin(t*.77)-.084,.024*cos(t*1.1))).multiply(tr(n.negate()))
 let cup=V(.038*sin(t*2),1.89+.064*sin(3*t),.242)
 if(win)g.trophy.position.copy(cup)
 for(let s of [-1,1]){
 let side=s>0?'Left':'Right',arm=side+'Arm',hand=side+'Hand',foot=side+'Foot',hip=V(.095*s,-.013,-.046),knee=V(.136*s,-.387,-.045),ankle=V(.167*s,-.814,-.088)
 let leg=hip.clone().add(base),kn=ride?V(s*.192,.692,.185):knee.clone().add(V(shift*.44,.95,.015*s)),ft=ride?V(s*.206,.324,-.054):ankle.clone().add(V(0,.949,.019*s))
 pose[side+'UpLeg']=mapping(hip,knee,leg,kn);pose[side+'Leg']=mapping(knee,ankle,kn,ft)
 pose[foot]=tr(ft).multiply(rot(ride?.21:0,s*.088,0)).multiply(tr(ankle.clone().negate()));pose[side+'ToeBase']=pose[foot]
 let a=V(.18*s,.512,-.035),b=V(.316*s,.319,-.04),c=V(.455*s,.126,-.018)
 let shoulder=a.clone().applyMatrix4(torso),wrist,elbow
 if(ride){
 wrist=V(s*.438,1.173,.139).lerp(V(s*.649,1.611,.182),stunt)
 elbow=V(.463*s,1.258+bounce*.65,.05).lerp(V(s*.407,1.461,.215),stunt)
 }else if(win){
 wrist=cup.clone().add(V(.172*s,.098,-.039));elbow=V(.312*s,1.68+.034*sin(3*t),.12)
 }else if(s===1){
 elbow=shoulder.clone().add(V(.166,-.18,-.027));wrist=V(.20+shift,1.156+breath,.052)
 }else{
 elbow=shoulder.clone().add(V(s*.078,-.224,-.043));wrist=elbow.clone().add(V(s*.02,-.223,.068+.024*sin(t*1.6+s)))
 }
 pose[side+'Shoulder']=torso;pose[arm]=mapping(a,b,shoulder,elbow);pose[side+'ForeArm']=mapping(b,c,elbow,wrist)
 let long=V(.354*s,-.886,.298).normalize(),wide=V(.756*s,.451,.487).normalize(),norm=wide.clone().cross(long).normalize()
 wide.crossVectors(long,norm).normalize()
 let q=new T.Quaternion().setFromUnitVectors(long,wrist.clone().sub(elbow).normalize())
 if(!ride&&!win&&s===1)q.setFromUnitVectors(long,V(-.49,-.745,.42).normalize())
 if(ride){
 let basis=M().makeBasis(V(-s,0,0),V(0,0,1),V(0,s,0)).multiply(M().makeBasis(wide,long,norm).transpose())
 let grip=new T.Quaternion().setFromRotationMatrix(basis).normalize()
 q=grip.slerp(q,stunt)
 }
 let palm=tr(wrist).multiply(M().makeRotationFromQuaternion(q)).multiply(tr(c.clone().negate()))
 pose[hand]=palm
 for(let finger of digitNames){
 let fm=palm,thumb=finger==='Thumb'
 for(let j=1;j<=3;j++){
 let h=thumb?.088:.103+(j-1)*.029,w=thumb?.057+j*.014:0,v=c.clone().addScaledVector(long,h).addScaledVector(wide,w)
 let bend=ride?(1-stunt)*[0,1.03,1.10,.85][j]:win?.63:.112+.035*sin(1.9*t+j)
 let axis=thumb?long.clone().multiplyScalar(s):wide.clone().multiplyScalar(-s)
 fm=fm.clone().multiply(tr(v)).multiply(M().makeRotationAxis(axis.normalize(),thumb?bend*.55:bend)).multiply(tr(v.negate()))
 pose[hand+finger+j]=fm
 }}
 }
 parts.Hips.matrix.copy(pose.Hips)
 for(let k of bones){let inv=pose[k].clone().invert();for(let c of RIG[k])parts[c].matrix.multiplyMatrices(inv,pose[c]);parts[k].matrixWorldNeedsUpdate=true}
}
const paths=[
[[0,0],[1,4],[4,7],[3,11],[7,14],[12,13],[10,9],[14,7],[16,2],[12,-2],[7,1],[4,-4],[0,-5]],
[[0,0],[-2,5],[1,9],[6,10],[8,6],[12,8],[13,13],[18,9],[16,3],[11,1],[14,-4],[8,-5],[4,0],[2,-4]],
[[0,0],[2,6],[-1,11],[3,14],[7,10],[5,6],[8,3],[11,7],[13,13],[17,11],[15,4],[16,-3],[10,-5],[6,-2],[1,-6]],
[[0,0],[-3,6],[1,10],[6,11],[10,15],[15,12],[12,8],[17,4],[15,0],[10,2],[5,6],[5,0],[2,-5]],
[[0,0],[0,5],[4,8],[1,13],[6,16],[9,11],[14,13],[18,10],[14,5],[9,6],[8,2],[13,-1],[9,-5],[5,-2],[1,-6]]]
function makeRoute(i){
 let L=lengths[i],path=new T.CatmullRomCurve3(paths[i].map(([x,z])=>V(x,0,-z)),true);path.arcLengthDivisions=4000;let scale=L/path.getLength(),samples=[]
 for(let j=0;j<L;j++)samples.push(path.getPointAt(j/L).multiplyScalar(scale))
 let N=12+i,step=L/N
 function point(d){let x=(d%L+L)%L;return samples[floor(x)].clone().lerp(samples[(floor(x)+1)%L],x%1)}
 function bump(d){let j=Math.round((d-142)/step),u=d-(142+j*step),size=3.2+1.15*cos(j*2+i);return {j,u,size}}
 function y(d){let t=tau*d/L,{u,size}=bump(d)
 return (11+i)*sin(3*t)+6*sin(6*t+i)+2.4*cos(11*t)+size*(u<0?Math.max(0,1+u/17)**1.7:max(0,1-u/26)**2)}
 function frame(d){let p=point(d),dir=point(d+1).sub(point(d-1)).normalize(),right=V(-dir.z,0,dir.x);p.y=y(d);return {p,dir,right,yaw:Math.atan2(-dir.x,-dir.z),slope:Math.atan((y(d+.7)-y(d-.7))/1.4)}}
 function curve(d){let {dir,right}=frame(d);return point(d+22).sub(point(d+12)).normalize().dot(right)}
 function mud(d){let j=Math.round((d-65)/step);return {u:d-65-j*step,x:sin(j*8+i)*3.7}}
 return {L,point,frame,y,bump,curve,mud,samples}
}
const fogs=[0xc7d9d9,0xffba89,0xc3d5e4,0xffd1ae,0xbb8280],greens=[0x65842f,0xb86a39,0x798956,0x8f9d33,0x514641]
function texture(s){let t=new T.TextureLoader().load('data:image/jpeg;base64,'+s);t.wrapT=t.wrapS=T.RepeatWrapping;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;return t}
const treePlanes=Array.from({length:4},()=>new T.PlaneGeometry()),leaves=[],foliage=new Image()
foliage.onload=()=>{
 for(let j=0;j<4;j++){
 let tex=canvasTex(628,628,(c,w,h)=>{
 c.drawImage(foliage,(j%2)*627+1,floor(j/2)*627+1,625,625,0,0,w,h)
 let im=c.getImageData(0,0,w,h),a=im.data
 for(let k=0;k<a.length;k+=4){
 let f=max(0,min(a[k],a[k+2])-a[k+1])
 if(f>35||a[k+2]>a[k+1]+49){a[k+3]=0;a[k]=22;a[k+1]=47;a[k+2]=21}
 else if(f>0){a[k]-=f;a[k+2]-=f}
 }
 c.putImageData(im,0,0)
 })
 leaves[j]=new T.MeshBasicMaterial({map:tex,alphaTest:.36,side:T.DoubleSide})
 }
}
foliage.src='data:image/jpeg;base64,'+LEAVES
const dirt=texture(SOIL),pano=texture(SKY)
function landscape(i){
 seed=412+i
 route=makeRoute(i)
 let {L,frame,mud,bump}=route
 scene.fog=new T.FogExp2(fogs[i],.0054)
 hemi.color.set(i===4?0xb5b4e8:0xfff8ee);sun.color.set([0xffecd0,0xffbe81,0xfffaff,0xffd08a,0xff9b59][i])
 // mirrored panorama around the horizon
 let dome=new T.SphereGeometry(500,96,36),uv=dome.attributes.uv
 for(let j=0;j<uv.count;j++){let x=uv.getX(j)*2;uv.setXY(j,1-abs(x%2-1),(4-i+clamp((uv.getY(j)-.5)*3.82+.32,.026,.97))/5)}
 sky=mesh(race,dome,new T.MeshBasicMaterial({map:pano,side:T.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-10
 let positions=[],indices=[],uvs=[],rgb=[],rows=[-84,-44,-26,-15,-9,-7.6,-6.6,-6,-4,-2,0,2,4,6,6.6,7.6,9,15,26,44,84]
 let chunk=0,scenery=new Map(),rock=new T.DodecahedronGeometry(1,0),cone=new T.ConeGeometry(1,1,7),stem=new T.CylinderGeometry(.68,1,1,6),tmp=new T.Object3D(),grass=new T.ConeGeometry(1,1,4)
 function add(geo,color,p,w,h,d,ry=0,rz=0,rx=0){
 if(!scenery.has(geo))scenery.set(geo,new Map());if(!scenery.get(geo).has(chunk))scenery.get(geo).set(chunk,[])
 tmp.position.copy(p);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix()
 scenery.get(geo).get(chunk).push([tmp.matrix.clone(),C(color)])
 }
 for(let j=0;j<=L;j++){
 chunk=floor(j/128);let {p,dir,right,yaw,slope}=frame(j),at=(x,y,z=0)=>p.clone().addScaledVector(right,x).addScaledVector(dir,z).addScaledVector(V(0,1,0),y),m=mud(j),b=bump(j)
 for(let [k,x] of rows.entries()){
 let l=abs(x),r=max(0,l-7),h=r*(.155+.13*sin(j*.047+x)+.14*cos(.078*j-x))+.08*min(1,r)*random()
 if(l>40)h-=.4*(l-40)
 let pos=at(x,h),c=l>7.5?C(greens[i]).multiplyScalar(2.4+random()*1.5):C([0xf2d6bd,0xffb677,0xddd6d3,0xffdfac,0x99939a][i]).multiplyScalar(.77+random()*.32)
 if(l<7&&i!==1){let shade=sin(j*.13+x*.22)+.68*sin(j*.34+x*.7)+.35*cos(j*1.8+x);c.multiplyScalar(.81+.18*clamp(shade,-1,1))}
 if(l<7&&abs(m.u)<14&&abs(x-m.x)<3.4)c.multiplyScalar(.35)
 positions.push(...pos.toArray());uvs.push(x/11,j/13);rgb.push(...c.toArray())
 if(j&&k){let n=positions.length/3-1,q=n-rows.length;indices.push(q-1,q,n,n,n-1,q-1)}
 }
 if(abs(m.u)<.51)add(rock,0x55372a,at(m.x,.052),2.81,.078,4.5,yaw,0,slope)
 for(let s of [-1,1]){
 if(j%12===0){add(stem,0xffbd16,at(s*7,.53),.085,1.17,.085,yaw);add(stem,ink,at(s*7,.827),.091,.14,.091,yaw)}
 if((j%190<38||j<57||j>L-49)&&j%3===0)add(boxGeo,j%2?0xf2361c:0xffeee2,at(s*7.65,.45),.69,.97,2.9,yaw,0,slope)
 if(j%110===0){add(stem,ink,at(s*8,2.9),.048,6,.048);add(boxGeo,j%220?0xffba0a:0xdd2314,at(s*8,4.35,.57),.07,3,1.14,yaw)}
 if(j%3===0){let x=s*(9+random()*15),h=4+random()*10,y=abs(x)*.13-1.9
 if(i===1||i===4&&random()<.63){
 let a=1+random()*4;add(rock,i===1?0xbb603c:0x393035,at(x+s*3,y),a,a*(1+random()),a,random()*6)
 if(i===1&&random()<.4){add(stem,0x506a35,at(s*9.5,1),.193,3.6,.193);add(stem,0x507337,at(s*9.5+.36,1.6),.116,1,.116,0,-.69)}
 }else if((i!==3||s<0||j%15===0)&&j%6===0){
 let z=i===0?0:i===3?2:1
 h*=1.21
 let loc=at(s*(max(abs(x),11+h*.34)),h*.5-.44)
 let a=yaw+random()*.77
 for(let k of [0,1])add(treePlanes[z],0xffffff,loc,h*(z===1?.8:1),h,1,a+k*PI/2)
 }
 }
 if(j%2===0){
 let h=.7+random()*1.33
 add(treePlanes[3],i===4?0x8e7568:0xffffff,at(s*(8.5+random()*1.8),h*.44),h*1.9,h,1,yaw+s*.82)
 }
 if(random()<.54)add(rock,0x735443,at(s*(6.1+random()*1.2),.037),.18,.126,.14,random()*6)
 if((j<44||j>L-48||j%401<18)&&j%2===0){
 for(let k=0;k<2;k++){
 let x=(8.8+k*1.12)*s,y=.39*k,cc=colors[floor(random()*18)]
 for(let z of [-1,1])add(stem,ink,at(x,.46+y,.135*z),.119,1.1,.12,yaw)
 add(stem,cc,at(x,1.28+y),.285,.77,.226,yaw);add(rock,skins[(j+k)%8],at(x,1.87+y),.197,.241,.207);add(rock,ink,at(x,1.99+y),.214,.15,.218)
 for(let t of [-1,1]){let sign=sin(j*3.71+t+k)>.12?1:-1;add(stem,cc,at(x,1.5+y+sign*.2,t*.334),.098,.74,.1,yaw,0,t*sign*.46);add(rock,skins[(j+k)%8],at(x,1.51+y+sign*.57,t*.49),.095,.122,.096)}
 }}
 }}
 let geo=new T.BufferGeometry();for(let [k,v,n] of [['position',positions,3],['color',rgb,3],['uv',uvs,2]])geo.setAttribute(k,new T.Float32BufferAttribute(v,n));geo.setIndex(indices);geo.computeVertexNormals()
 let earth=new T.MeshStandardMaterial({map:dirt,vertexColors:true,side:T.DoubleSide,roughness:.87})
 for(let j=0;j<L;j+=128){
 let tile=new T.BufferGeometry();for(let k of Object.keys(geo.attributes))tile.setAttribute(k,geo.attributes[k])
 let stride=(rows.length-1)*6;tile.setIndex(indices.slice(j*stride,(j+128)*stride));tile.boundingSphere=new T.Sphere(frame(j+64).p,159)
 mesh(race,tile,earth).userData.chunk=j+64
 }
 for(let [g,batches] of scenery)for(let [num,list] of batches){
 let o=new T.InstancedMesh(g,leaves[treePlanes.indexOf(g)]||new T.MeshLambertMaterial(),list.length);o.userData.chunk=num*128+64;list.forEach(([m,c],k)=>{o.setMatrixAt(k,m);o.setColorAt(k,c)});race.add(o)}
 let banner=canvasTex(1024,128,c=>{c.fillStyle='#171416';c.fillRect(0,0,1024,128);c.fillStyle='#ffce21';c.font='italic bold 84px sans-serif';c.textAlign='center';c.fillText('CROSS AGAIN',512,97);for(let x=0;x<5;x++)for(let y=0;y<4;y++)if((x+y)%2)for(let r of [0,864])c.fillRect(x*32+r,y*32,32,32)})
 let f=frame(0),gate=group(race,...f.p.toArray());gate.rotation.y=f.yaw
 for(let s of [-1,1])mesh(gate,boxGeo,ink,7*s,3,0,.61,6,.61)
 mesh(gate,boxGeo,new T.MeshBasicMaterial({map:banner}),0,5.6,0,14.8,1.85,.39)
 for(let x=-14;x<14;x++)for(let z=0;z<2;z++)mesh(gate,boxGeo,(x+z)%2?white:ink,x*.5+.25,.053-z*.49*Math.tan(f.slope),z*.49,.5,.04,.5).rotation.x=f.slope
 fx=new T.InstancedMesh(rock,new T.MeshLambertMaterial(),260);fx.frustumCulled=false;race.add(fx)
}
import clips from './embedded-audio.js'
let muted=false,ac,blocked=false,unlocked=false
const cache=new Map()
function displayAudio(){
 let b=document.querySelector('[data-act=sound]')
 if(b)b.textContent=muted?'♪ OFF':(!unlocked||blocked||ac&&ac.state!=='running')?'♪ Enable audio':'♪ ON'
}
function decodeClip(name){
 if(!cache.has(name))cache.set(name,ac.decodeAudioData(bytes(clips[name])))
 return cache.get(name)
}
class Track{
 constructor(name,level,loop=true){
  this.name=name;this.level=level;this.loop=loop;this.speed=1;this.wanted=false;this.silent=false
 }
 set volume(v){this.level=v;this.adjust()}
 set muted(v){this.silent=v;this.adjust()}
 set playbackRate(v){
  this.speed=v
  if(this.node)this.node.playbackRate.setTargetAtTime(v,ac.currentTime,.045)
  if(this.alt)this.alt.playbackRate=v
 }
 adjust(){
  if(this.gain)this.gain.gain.setTargetAtTime(this.silent?0:this.level,ac.currentTime,.015)
  if(this.alt){this.alt.muted=this.silent;this.alt.volume=this.level}
 }
 pause(){
  this.wanted=false
  if(this.node){this.node.onended=null;this.node.stop();this.node.disconnect();this.gain.disconnect();this.node=this.gain=null}
  if(this.alt){this.alt.pause();this.alt.currentTime=0}
 }
 async play(){
  this.wanted=true
  if(!unlocked||this.node||this.pending)return
  this.pending=true
  try{
   if(!ac||this.alt)throw Error('Use HTML audio')
   let buf=await decodeClip(this.name)
   if(!this.wanted)return
   let node=ac.createBufferSource(),gain=ac.createGain()
   node.buffer=buf;node.loop=this.loop;node.playbackRate.value=this.speed
   gain.gain.value=this.silent?0:this.level
   node.connect(gain);gain.connect(ac.destination)
   node.onended=()=>{if(this.node===node){node.disconnect();gain.disconnect();this.node=this.gain=null;this.wanted=false}}
   node.start();this.node=node;this.gain=gain
  }catch(e){
   if(!this.wanted)return
   if(!this.alt){
    this.alt=new Audio('data:audio/mpeg;base64,'+clips[this.name])
    this.alt.loop=this.loop;this.alt.preservesPitch=false
    this.alt.onended=()=>{this.wanted=false}
   }
   this.adjust();this.alt.playbackRate=this.speed
   try{await this.alt.play()}catch(err){if(this.wanted){console.warn('Audio unavailable',this.name,err);blocked=true;displayAudio()}}
  }finally{this.pending=false}
 }
}
const music=new Track('theme',.47),motor=new Track('engine',.7),field=new Track('engine',0),crowd=new Track('crowd',.95,false)
function play(a){a.play()}
function sound(){
 for(let a of [music,motor,crowd,field])a.muted=muted||paused
 displayAudio()
 if(muted||paused||!unlocked)return
 if(mode==='race'||mode==='intro'){music.pause();play(motor);play(field)}
 else if(mode!=='finish'){motor.pause();field.pause();play(music)}
 if(crowd.wanted&&!crowd.node&&(!crowd.alt||crowd.alt.paused))play(crowd)
}
function unlock(){
 if(!ready)return
 unlocked=true;blocked=false
 const Context=window.AudioContext||window.webkitAudioContext
 if(!ac&&Context){
  try{ac=new Context();ac.onstatechange=displayAudio
   for(let n of Object.keys(clips))decodeClip(n).catch(e=>console.warn('Using HTML audio for',n,e))
  }catch(e){console.warn('Audio context unavailable',e)}
 }
 if(ac&&ac.state!=='running')ac.resume().then(displayAudio).catch(()=>{blocked=true;displayAudio()})
 sound()
}
function activate(e){
 if(e.target.closest?.('[data-act=sound]'))return
 if(!unlocked||blocked||ac&&ac.state!=='running')unlock()
}
for(let evt of ['pointerdown','click','keydown'])window.addEventListener(evt,activate,true)
function beep(f,d=.12,v=.08,type='sine'){
 if(!ac||muted)return
 let osc=ac.createOscillator(),vol=ac.createGain();osc.type=type;osc.frequency.value=f;vol.gain.setValueAtTime(v,ac.currentTime);vol.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);osc.connect(vol);vol.connect(ac.destination);osc.start();osc.stop(ac.currentTime+d)
}

function ctrl(){
 $('#controls').innerHTML=button('sound',muted?'♪ OFF':'♪ ON')+(['race','intro'].includes(mode)?button('pause','Pause'):button('help','How to play'))
 displayAudio()
}
function button(id,title,cls='',css=''){return '<button data-act="'+id+'" class="'+cls+'" style="'+css+'">'+title+'</button>'}
function tall(){return innerHeight>innerWidth}
function size(){gl.setSize(innerWidth,innerHeight,false);gl.setPixelRatio(min(devicePixelRatio,1.4,1750/innerWidth));cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
window.onresize=size;size()
function aim(x,y,z,target,offset=.18){cam.position.set(x,y,z);cam.lookAt(target);cam.clearViewOffset();cam.setViewOffset(innerWidth,innerHeight,tall()?0:-innerWidth*offset,tall()?innerHeight*.141:0,innerWidth,innerHeight)}
function dispose(root){
 let keep=new Set([boxGeo,plane,roundGeo,tubeGeo,lowGeo,ballGeo,model.geometry,near,far]),common=new Set([...mats.values(),gold,...Object.values(paintCache)])
 root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isSkinnedMesh)o.skeleton.dispose();if(o.geometry&&!o.geometry.userData.shared&&!treePlanes.includes(o.geometry)&&!keep.has(o.geometry))o.geometry.dispose();if(o.material&&!leaves.includes(o.material)&&!common.has(o.material)){let t=o.material.map;if(t&&!o.material.userData.coach&&![pano,dirt,shadeTex,...Object.values(numbers)].includes(t))t.dispose();o.material.dispose()}})
 root.clear()
}
function menu(next){
 mode=next;paused=false;clock=0;ctrl();sound();$('#hud').hidden=true;$('#shade').hidden=false;$('#pop').innerHTML=''
 scene.fog=null;garage.visible=true;race.visible=false;sun.color.set(0xffecd6);hemi.color.set(0xfff6ea)
 dispose(garage);dispose(race);riders=[]
 let home=mode==='home',win=mode==='result'&&place===1,select=mode==='bike'
 show=group(garage);shadow(show,1.55,3.45)
 motorcycle(show,home?0:bike)
 person=select?null:rider(show,home?0:who,win?'win':'side')
 if(person&&!win){person.g.position.set(.335,0,.176);person.g.rotation.y=1.24;shadow(person.g,1.18,1.1)}
 if(win){person.g.position.set(-.59,0,.15);person.g.rotation.y=1.29;shadow(person.g,1.2,1)}
 let idx=['bike','rider','track','mode'].indexOf(mode)
 let tag=home?'Motocross &nbsp; / &nbsp; Championship':mode==='result'?(cup?'Cup · Round '+(round+1)+' / 5':'Single race'):'0'+(idx+1)+' / 04 &nbsp; · &nbsp; '+['Select bike','Coach Rudi · Kit','Select track','Race mode'][idx]
 let out=home?'<h1>CROSS<br><em>AGAIN</em></h1>'+button('bike','Play now','go'):''
 if(select)out='<h2>'+paints[bike]+'</h2><small>'+(bike?'Custom livery':'Original Meshy GLB')+' &nbsp; / &nbsp; '+pad(bike+1)+' OF 18</small><div id="gallery">'+colors.map((c,i)=>button('b'+i,pad(i+1),'sw '+(i===bike?'on':''),'--c:'+c)).join('')+'</div>'+button('rider','Rider kit','go')
 if(mode==='rider')out='<h2>'+names[who]+'</h2><div class="row">'+names.map((n,i)=>button('r'+i,i===who?'✓ '+n.split(' ').pop():n.split(' ').pop(),i===who?'on':'','--c:'+colors[suits[i]])).join('')+'</div>'+button('track','Choose track','go')
 if(mode==='track')out='<h2>Race locations</h2><div class="list">'+tracks.map((n,i)=>button('t'+i,pad(i+1)+' &nbsp; '+n+'<small>'+(lengths[i]/1000).toFixed(2)+' KM</small>',course===i?'on':'')).join('')+'</div>'+button('mode','Race mode','go')
 if(mode==='mode')out='<h2>'+tracks[course]+'</h2><small>'+paints[bike]+' &nbsp; / &nbsp; '+names[who]+'</small><div class="list">'+button('single','Single race <small>1 race</small>')+button('cup','Championship Cup <small>5 rounds</small>','on')+'</div><p>Win each round to advance. Retry any missed win.</p>'
 if(mode==='result'){
 let end=win&&cup&&round===4
 out='<h2>'+(end?'Cup champion':win?'Victory!':'Place '+place+' / 16')+'</h2><p>'+tracks[course]+' &nbsp; · &nbsp; '+format(time)+' &nbsp; · &nbsp; '+names[who]+'</p>'+button(cup&&!end?win?'next':'retry':'home',cup&&!end?win?'Next round':'Retry round':'Main menu','go')+(!cup?'<br>'+button('retry','Race again'):'')
 }
 $('main').innerHTML='<header>'+(idx>=0?button(['home','bike','rider','track'][idx],'‹ Back'):'<span id="brand"><em>///</em> MX &nbsp;16</span>')+'</header><section class="'+(home?'home':'')+'"><span class="tag">'+tag+'</span>'+out+'</section><footer><span>16 riders &nbsp; / &nbsp; 05 circuits</span><span>'+(home?'01 &nbsp; · &nbsp; Imperial Dragon &nbsp; / &nbsp; Coach Rudi':paints[bike]+' &nbsp; / &nbsp; '+names[who])+'</span></footer>'
 if(mode==='track'){let el=document.createElement('canvas');el.width=540;el.height=420;el.style='position:fixed;width:37vw;right:11vw;top:50%;transform:translateY(-50%);filter:drop-shadow(0 4px 5px black)';if(tall())el.style='position:fixed;width:60vw;right:20vw;top:10%';$('main').append(el);drawMap(el,makeRoute(course),[]);show.visible=false}
}
function display(dt){
 let win=mode==='result'&&place===1,spin=mode==='bike'
 show.rotation.y=spin?clock*.53:sin(clock*.45)*.105
 if(person)animate(person,performance.now()/1000,0,0,0)
 cam.fov=tall()?49:37
 let dist=tall()?max(win?5.3:4.4,2.83/cam.aspect):win?4.74:spin?3.17:3.48
 aim(-dist,spin?1.24:1.32,-dist*(spin?.32:.285),V(0,win?1.10:spin?.58:.91,0),.185)
}
function drawMap(el,r,pack){
 let c=el.getContext('2d'),w=el.width,h=el.height
 c.clearRect(0,0,w,h)
 if(!r.map){
 let pts=r.samples.filter((_,j)=>j%6===0),box=new T.Box3().setFromPoints(pts),center=box.getCenter(V()),sz=box.getSize(V()),s=min((w-48)/sz.x,(h-48)/sz.z)
 let xy=p=>[(p.x-center.x)*s+w/2,(p.z-center.z)*s+h/2],line=new Path2D()
 pts.forEach(p=>line.lineTo(...xy(p)));line.closePath();r.map={line,xy}
 }
 let {line,xy}=r.map;c.lineJoin='round'
 for(let [col,t] of [['#141117',19],['#fffbec',9]]){c.strokeStyle=col;c.lineWidth=t;c.stroke(line)}
 let [x,y]=xy(r.point(0));c.fillStyle='#ff3812';c.fillRect(x-10,y-10,20,20)
 for(let p of [...pack].reverse()){c.beginPath();c.arc(...xy(r.point(p.d)),p.id?5:12,0,tau);c.fillStyle=p.id?'#ff753f':'#ffdf00';c.fill();c.strokeStyle='#141117';c.lineWidth=3;c.stroke()}
}
const keys={}
function clearKeys(){for(let k in keys)keys[k]=false;flip=false;flipWindow=0}
function popup(help){
 paused=true;clearKeys();sound()
 $('#pop').innerHTML='<article><h3>'+(help?'How to play':'Paused')+'</h3>'+(help?'<p>W / ↑ &nbsp; Gas &nbsp; · &nbsp; S / ↓ &nbsp; Brake<br>A D / ← → &nbsp; Steer &nbsp; · &nbsp; P &nbsp; Pause</p><p>Follow the bends. Ease off before sharp corners and avoid dark mud. Hard impacts throw both riders. Recovery is automatic.</p><p>Hit a ramp above 72 km/h. Tap SPACE near takeoff for a backflip. Late flips can crash. Otherwise your rider performs a no-hander.</p>':'')+button('resume',help?'Got it':'Resume','on')+(!help&&!cup?button('home','Exit race'):'')+'</article>'
}
function resume(){paused=false;$('#pop').innerHTML='';sound()}
function action(a){
 if(!ready)return
 beep(460,.065,.036)
 if(/^b\d/.test(a)){bike=+a.slice(1);menu('bike')}
 else if(/^r\d/.test(a)){who=+a.slice(1);menu('rider')}
 else if(/^t\d/.test(a)){course=+a.slice(1);menu('track')}
 else if(a==='sound'){if(!unlocked||blocked||(ac&&ac.state!=='running')){muted=false;unlock()}else{muted=!muted;sound()}ctrl()}
 else if(a==='help'||a==='pause')popup(a==='help')
 else if(a==='resume')resume()
 else if(a==='cup'||a==='single'){cup=a==='cup';first=course;round=0;start()}
 else if(a==='retry'||a==='next'){if(a==='next')round++;course=(first+round)%5;start()}
 else if(a==='skip')clock=6
 else menu(a)
}
document.onclick=e=>{let a=e.target.closest('[data-act]');if(a)action(a.dataset.act)}
function input(k,on){if(k===' '&&on&&!keys[k])flip=true;keys[k]=on}
window.onkeydown=e=>{if(e.repeat)return;let k=e.key.toLowerCase();if(k==='p'||k==='escape'){if(paused)resume();else if(['race','intro'].includes(mode))popup(false)}else if(!paused)input(k,true)}
window.onkeyup=e=>input(e.key.toLowerCase(),false)
window.onblur=()=>{clearKeys();if(!paused&&mode==='race')popup(false)}
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);input(b.dataset.k,true)};b.onlostpointercapture=()=>input(b.dataset.k,false)})
function format(t){let ticks=Math.round(t*100);return pad(floor(ticks/6000))+':'+pad(floor(ticks/100)%60)+'.'+pad(ticks%100)}
let countdown,particles=[],camFocus,finishTime=0
function start(){
 mode='intro';clock=time=slow=shake=0;clearKeys();countdown=5;camFocus=null;particles=[];paused=false
 ctrl();sound();crowd.pause();motor.volume=.48;motor.playbackRate=.67;field.volume=.24;field.playbackRate=.91
 $('main').innerHTML='<footer><span>'+tracks[course]+' &nbsp; / &nbsp; '+(cup?'Cup '+(round+1)+' of 5':'Single race')+'</span>'+button('skip','Skip intro ›')+'</footer>';$('#shade').hidden=true
 garage.visible=false;race.visible=true;dispose(race);landscape(course)
 riders=Array.from({length:16},(_,id)=>{
 let slot=[5,0,1,2,3,4,6,7,8,9,10,11,12,13,14,15][id],g=group(race),base=group(g),lean=group(base,0,.75,0),rig=group(lean,0,-.75,0),machine=group(rig),m=motorcycle(machine,(bike+id)%18,id),human=rider(rig,(who+id)%8,'ride',id+1),sh=shadow(g,1.37,3.32)
 return {id,g,base,lean,rig,machine,m,human,sh,d:-2-floor(slot/4)*3.7,x:(slot%4-1.5)*2.95,v:0,vx:0,leaning:0,air:0,life:0,crash:0,safe:0,finish:false,flipAt:-1,boost:0,pace:25+random()*4.7+round*.18,side:slot%4,wet:false,spin:0}
 })
}
function fall(p,sign){
 if(p.safe||p.crash||p.finish)return
 p.crash=2.65;p.sign=sign;p.v*=.54;p.air=0;p.boost=0;p.vx=0;p.spin=0
 if(!p.id){shake=.39;beep(76,.42,.36,'sawtooth')}
}
function simulate(dt){
 time+=dt
 if(flip)flipWindow=.33;else flipWindow=max(0,flipWindow-dt)
 for(let p of riders){
 if(p.finish)continue
 p.safe=max(0,p.safe-dt)
 if(p.crash){
 p.crash-=dt;p.d=min(route.L-.3,p.d+p.v*dt);p.v*=exp(-4*dt)
 if(p.crash<=0){p.crash=0;p.safe=3.1;p.x=clamp(p.x,-4,4);p.v=7;p.leaning=0}
 continue}
 let {d,id,v,x}=p,c=route.curve(d),m=route.mud(d),b=route.bump(d),gas=keys.w||keys.arrowup,brake=keys.s||keys.arrowdown,steer=+(!!(keys.d||keys.arrowright))-+(!!(keys.a||keys.arrowleft))
 p.wet=!p.air&&abs(m.u)<14&&abs(x-m.x)<3.05
 let pull=-clamp(c,-.55,.55)*v*v*.015,traction=p.wet?.54:1
 let target=brake?0:gas?p.boost>0?34:32:0,acc=brake?20:gas?9.9:5.4
 if(id){
 let line=(p.side-1.5)*2.73+sin(d*.023+id*3.114)*1.24+sin(d*.013+id)*1.08
 if(m.u<14&&m.u>-32&&abs(m.x-line)<3.1)line+=line<m.x?-2.3:2.3
 for(let q of riders)if(q!==p&&!q.finish&&q.d>d&&q.d-d<7&&abs(q.x-x)<1.6)line+=x<q.x?-2:2
 steer=clamp((clamp(line,-5.47,5.47)-x)*.49-pull*.144,-1,1)
 target=p.pace+sin(time*.76+id)*1.3-min(5,abs(c)*7)
 acc=7.3+id%4*.54
 }
 if(p.wet)target*=.55
 if(abs(x)>5.86)target*=.65
 if(!p.air)p.v=clamp(v+clamp(target-v,-dt*(brake||p.wet?22:target?10:5.4),dt*acc),0,34)
 p.boost=max(0,p.boost-dt)
 p.vx=ease(p.vx,(steer*7.8*traction+pull)*min(1,p.v/6),dt*(p.air?1.8:5.8)*traction)
 p.x+=dt*p.vx;p.d+=dt*p.v
 p.leaning=ease(p.leaning,clamp(steer*.39+c*.93,-.78,.78)*min(1,p.v/13),dt*5)
 if(abs(p.x)>6.79){if(p.v>17.5&&abs(p.vx)>3.4&&!p.air)fall(p,Math.sign(p.x));p.x=clamp(p.x,-6.69,6.69);p.vx*=-.32;p.v*=.79}
 if(b.u<0&&b.u+p.v*dt>=0&&p.v>15&&!p.crash){
 p.life=1.09+b.size*.14+(p.v-17)*.017;p.air=p.life;p.flipAt=id&&random()<.37?0:-1;p.spin=0
 if(!id)beep(239,.15,.04)
 }
 if(p.air){
 let t=p.life-p.air
 if(!id&&flipWindow>0&&p.flipAt<0&&p.v>20)p.flipAt=t
 p.air=max(0,p.air-dt)
 if(p.flipAt>=0){let f=clamp((p.life-p.air-p.flipAt)/1.25,0,1);p.spin=tau*(.5-.5*cos(PI*f))}
 if(!p.air){if(p.spin>.48&&p.spin<5.88)fall(p,p.x>0?1:-1);else if(p.spin>5.88)p.boost=2.65
 if(!id){shake=.12;beep(90,.15,.16,'triangle')}p.spin=0}
 }
 if(p.d>=route.L&&!p.crash){p.finish=true;p.d=route.L;p.finishTime=time;if(!id){finishTime=time;mode='finish';clock=0;crowd.pause();play(crowd);motor.pause();field.pause();$('#controls').innerHTML='';$('#hud').hidden=true;$('main').innerHTML='<header><h2><em>FINISH</em></h2></header>'}}
 }
 flip=false
 for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){
 let a=riders[i],b=riders[j],dx=a.x-b.x,ds=a.d-b.d
 if(abs(ds)>1.84||abs(dx)>.94||a.crash||b.crash||a.safe||b.safe||a.finish||b.finish||abs(lift(a)-lift(b))>.85)continue
 let sign=Math.sign(dx)||1
 if(max(a.v,b.v)>12&&(abs(a.v-b.v)>7.4||abs(a.vx-b.vx)>6.4)){fall(a,sign);fall(b,-sign)}
 else{let f=(.95-abs(dx))*.52*sign;a.x+=f;b.x-=f;a.vx+=sign*.49;b.vx-=sign*.49;let q=ds>0?b:a;q.v=max(0,q.v-1.25)}
 }
 place=1+riders.slice(1).filter(q=>q.finish&&(!riders[0].finish||q.finishTime<finishTime)||q.d>riders[0].d).length
}
function lift(p){return p.air?sin(PI*p.air/p.life)*(.126*p.v+1.26):0}
function pose(p,dt){
 let {p:pos,right,yaw,slope,dir}=route.frame(p.d),height=lift(p),u=p.air?1-p.air/p.life:0
 p.g.position.copy(pos).addScaledVector(right,p.x);p.g.rotation.y=yaw
 p.g.visible=!p.id||(!p.finish&&abs(p.d-riders[0].d)<155&&(mode==="intro"&&clock<6||p.d>riders[0].d-2.7||abs(p.x-riders[0].x)>1.68))
 if(!p.g.visible)return
 if(p.id)p.m.lod(abs(p.d-riders[0].d)>38)
 p.m.wheels.forEach((wheel,j)=>wheel.rotation.z=(p.d+2+Math.floor(([5,0,1,2,3,4,6,7,8,9,10,11,12,13,14,15][p.id])/4)*3.7)/(axles[j][2]*1.1))
 p.sh.rotation.x=-PI/2+slope;p.sh.material.opacity=1-height*.095
 p.base.position.y=height;p.base.rotation.y=-Math.atan2(p.vx,max(9,p.v))*.68
 p.lean.rotation.order='YXZ';p.lean.rotation.x=p.air?mix(slope,.295*cos(PI*u),min(1,sin(u*PI)*4))+p.spin:slope
 p.lean.rotation.z=-p.leaning*(p.air?.39:1)
 let man=p.human.g,mt=p.machine
 if(p.crash){
 let t=2.65-p.crash,f=min(1,t*1.49),s=p.sign
 p.lean.rotation.z=0
 mt.position.set(-s*.83*f,.53*sin(f*PI)+.19*f,.61*f);mt.rotation.set(-.32*f,1.1*f,s*1.41*f)
 man.position.set(s*1.32*f,1.86*sin(PI*f)+.36*f,-f*1.38);man.rotation.set(-tau*f,-s*.53*f,-1.55*s*f)
 }else{
 mt.position.set(0,0,0);mt.rotation.set(0,0,0);man.position.set(0,0,0);man.rotation.set(0,0,0)
 }
 animate(p.human,time+p.id*.19,p.leaning,p.air&&p.flipAt<0&&p.v>20?min(1,sin(PI*u)*2):0,p.crash?0:height*.019+sin(p.d*.7)*.008)
 if(!p.air&&!p.crash&&p.v>6&&abs(p.d-riders[0].d)<40)for(let j=0;j<(p.wet?4:2);j++)particles.push({pos:p.g.position.clone().addScaledVector(dir,-.83),v:V(random()*3-1.5,random()*(p.wet?5:2.2),random()*3-1.5).addScaledVector(dir,-random()*5),t:0,c:p.wet?0x442b21:0xad8058})
}
function effects(dt){
 let o=new T.Object3D();particles=particles.filter(p=>p.t<.62&&p.pos.y>-100).slice(-260)
 fx.count=particles.length;particles.forEach((p,i)=>{p.t+=dt;p.v.y-=dt*10;p.pos.addScaledVector(p.v,dt);o.position.copy(p.pos);o.scale.setScalar((.62-p.t)*.129);o.rotation.x=p.t*14;o.updateMatrix();fx.setMatrixAt(i,o.matrix);fx.setColorAt(i,C(p.c))})
 fx.instanceMatrix.needsUpdate=true;if(fx.instanceColor)fx.instanceColor.needsUpdate=true
}
function camera(dt){
 let p=riders[0],{p:q,dir,right,slope}=route.frame(p.d),z=lift(p),origin=q.clone().addScaledVector(right,p.x),at=(x,y,d)=>origin.clone().addScaledVector(right,x).addScaledVector(dir,d).add(V(0,y,0))
 for(let o of race.children)if(o.userData.chunk!==undefined){
 let u=(o.userData.chunk-p.d+route.L*1.5)%route.L-route.L*.5
 o.visible=u> -212&&u<395
 }
 cam.clearViewOffset()
 if(mode==='intro'&&clock<6){
 let t=clock/6
 cam.fov=tall()?61:40
 let a=clock<3?at(-2.76+.19*t,.53+t*1.4,-.86+t*3.7):at(-1.86+t*.92,1.22+t*.57,1.45)
 cam.position.copy(a);cam.lookAt(at(0,clock<3?.59:1.39,clock<3?-.22:.28))
 }else if(mode==='finish'){
 cam.position.copy(at(-4,1.3,5));cam.lookAt(at(0,1,clock*3.5));p.g.position.copy(at(0,route.y(p.d+clock*3.5)-q.y,clock*3.5))
 }else{
 let back=(p.air?6.4:5.5)+p.v*.035,here=at(-p.vx*.13,2.38+z*.73,-back)
 here.y+=max(-1.4,route.y(p.d-back)-q.y)
 let look=at(0,1.05+z*.81+clamp(slope*3,-.75,.75),2.87)
 if(!camFocus){camFocus=look;cam.position.copy(here)}
 cam.position.lerp(here,1-exp(-dt*12));cam.position.y=max(cam.position.y,here.y-.61)
 camFocus.lerp(look,1-exp(-dt*16));cam.lookAt(camFocus);cam.rotateZ(-p.leaning*.136+shake*(random()-.5)*.14)
 cam.fov=ease(cam.fov,(tall()?68:52)+p.v*.39+(p.air?4:0),dt*4)
 }
 cam.updateProjectionMatrix();sky.position.copy(cam.position);shake=max(0,shake-dt)
}
function overlay(){
 let p=riders[0],b=route.bump(p.d)
 $('#rank').innerHTML='<b>'+pad(place)+'</b> / 16<br><small>'+(cup?'CUP '+(round+1)+'/5':'SINGLE RACE')+'</small>'
 $('#speed').innerHTML='<b>'+Math.round(p.v*3.6)+'</b> KM/H<br><small>'+format(time)+'</small>'
 $('#bar span').textContent=tracks[course].toUpperCase()+'  ·  '+Math.ceil(route.L-p.d)+' M'
 $('progress').value=max(0,p.d/route.L)
 $('#msg').textContent=p.crash?'RECOVERING  '+p.crash.toFixed(1):p.air?p.flipAt>=0?'BACKFLIP':p.v>20?'NO HANDS':'':p.boost?'PERFECT LANDING':p.wet?'MUD':time<1?'GO!':p.v<1?'HOLD W / ↑':b.u>-37&&b.u<0?'JUMP AHEAD':''
 drawMap($('#map'),route,riders)
 let nearest=100,other=null
 for(let q of riders.slice(1)){let gap=abs(p.d-q.d);if(gap<nearest&&!q.finish){other=q;nearest=gap}}
 field.volume=.32*max(0,1-nearest/32)
 if(other)field.playbackRate=.71+other.v*.023+.06*sin(time*5)
 motor.volume=p.crash?.17:.72;motor.playbackRate=clamp(.48+p.v*.022+((p.v%8)/8)*.23+(p.air?.13:0)+sin(time*15)*.016,.5,1.69)
}
function run(dt){
 clock+=dt
 if(garage.visible)display(dt)
 else{
 if(mode==='intro'&&clock<9)motor.playbackRate=.63+.19*max(0,sin(clock*4))+.11*max(0,clock-6)
 if(mode==='intro'&&clock>=6){
 let n=max(0,Math.ceil(9-clock))
 if(n!==countdown){countdown=n;beep(n?480:870,n?.14:.37);$('main').innerHTML='<h1 style="text-align:center;margin-top:20vh">'+(n>0?n:'')+'</h1>'}
 if(clock>=9){mode='race';clock=0;$('#hud').hidden=false;$('main').innerHTML=''}
 }
 if(mode==='race'){for(let left=dt;left>0&&mode==='race';left-=1/90)simulate(min(left,1/90));overlay()}
 if(mode==='finish'&&clock>1.65){menu('result');display(dt);return}
 riders.forEach(p=>pose(p,dt));effects(dt);camera(dt)
 }
}
new GLTFLoader().parse(bytes(COACH),'',cg=>{cg.scene.traverse(o=>{if(o.isMesh)coach=o});new GLTFLoader().parse(bytes(BIKE),'',asset=>{
 asset.scene.traverse(o=>{if(o.isMesh)model=o})
 ready=true;menu('home')
 let last=performance.now()
 function loop(t){
 let dt=clamp((t-last)/1000,.001,.12);last=t
 if(!paused){run(dt);gl.render(scene,cam)}
 requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
},e=>{$('main').textContent='Model could not be loaded. Extract all ZIP files.';console.error(e)})

})

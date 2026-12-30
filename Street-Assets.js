/*! Street Assets • Three.js r170 • no external assets
 const S=StreetAssets.use(THREE), npc=S.createBipedalCow();
 scene.add(npc.root); npc.play('StopTraffic'); npc.update(dtInSeconds);
 Call npc.dispose() on removal. Local forward is -Z, ground at Y=0.
*/
(function(scope){
'use strict';
let T;
const {sin,cos,PI,sqrt,hypot,abs,min,max,atan2}=Math,TAU=2*PI,side=[-1,1],ink=0x1a1929,hair=0x281a22,skin=0xc57343,cream=0xffefcf,gold=0xffb837,red=0xe74528,teal=0x08756f,white=0xfff9ea,steel=0x9eaab1;
const vec=(...a)=>new T.Vector3(...a),clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
function group(p,x=0,y=0,z=0){
 const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g
}
function surface(c,params={}){return new T.MeshStandardMaterial({color:c,roughness:.63,...params})}
function bright(c,k=.7){return surface(c,{emissive:c,emissiveIntensity:k,roughness:.28})}
function mesh(p,g,c,x=0,y=0,z=0){
 const m=new T.Mesh(g,c.isMaterial?c:surface(c));p.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=!m.material.transparent;return m
}
function oval(p,c,x,y,z,w,h=w,d=w,r=0,n=12){
 const m=mesh(p,new T.SphereGeometry(1,n,max(4,Math.round(n*.61))),c,x,y,z);m.scale.set(w,h,d);m.rotation.z=r;return m
}
function cyl(p,c,x,y,z,r,h,rt=r,n=14){return mesh(p,new T.CylinderGeometry(rt,r,h,n),c,x,y,z)}
const Y=()=>vec(0,1,0);
function rod(p,c,a,b,r,top=r,n=9){
 const u=vec(...a),v=vec(...b),mid=u.clone().lerp(v,.5);
 let m=cyl(p,c,...mid.toArray(),r,u.distanceTo(v),top,n);
 m.quaternion.setFromUnitVectors(Y(),v.sub(u).normalize());return m
}
function ring(p,c,x,y,z,r,t,axis='y',n=22){
 let m=mesh(p,new T.TorusGeometry(r,t,6,n),c,x,y,z);
 if(axis==='y')m.rotation.x=PI/2;if(axis==='x')m.rotation.y=PI/2;return m
}
function geo(pos,ix){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g
}
function grid(rows,n,fn,rev=false){
 let v=[],ix=[];for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
 v.push(...fn(j,i*TAU/n,i));if(j){let a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;ix.push(...(rev?[a,b,a+n,b,b+n,a+n]:[a,a+n,b,b,a+n,b+n]))}
 }return geo(v,ix)
}
function lathe(p,c,rows,n=16,e=.94,warp){
 const k=x=>Math.sign(x)*abs(x)**e;
 const g=grid(rows.length,n,(j,t)=>{let [y,w,d=w,z=0,x=0]=rows[j],s=warp?warp(j,t):1;return [x+w*k(cos(t))*s,y,z+d*k(sin(t))*s]});
 return mesh(p,g,c)
}
function tube(p,c,points,r,n=7,segments=0){
 let path=new T.CatmullRomCurve3(points.map(v=>vec(...v))),q=segments||max(5,points.length*2),f=path.computeFrenetFrames(q,false);
 let g=grid(q+1,n,(j,t)=>{
 let x=j/q*(points.length-1),a=Math.floor(x),rad=typeof r==='number'?r:r[a]+((r[a+1]??r[a])-r[a])*(x-a);
 return path.getPointAt(j/q).addScaledVector(f.normals[j],rad*cos(t)).addScaledVector(f.binormals[j],rad*sin(t)).toArray()
 },true);return mesh(p,g,c)
}
function panel(p,c,...verts){
 let ix=[];for(let j=2;j<verts.length;j++)ix.push(0,j-1,j);
 let m=mesh(p,geo(verts.flat(),ix),c);m.material.side=T.DoubleSide;return m
}
function slab(p,c,x,y,z,w,h,d,r=.03){
 let a=w/2,b=h/2;r=min(r,a*.98,b*.98,d*.45);let s=new T.Shape();a-=r*.45;b-=r*.45;
 s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
 let g=new T.ExtrudeGeometry(s,{depth:d-r*.9,bevelThickness:r*.45,bevelSize:r*.45,bevelSegments:2,curveSegments:3});g.translate(0,0,-d*.5+r*.45);
 return mesh(p,g,c,x,y,z)
}
function textPlate(p,txt,x,y,z,w,h,bg,fg,ratio=1){
 const cn=document.createElement('canvas');cn.width=512;cn.height=Math.round(512*h/w);
 const g=cn.getContext('2d'),map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
 let plane=mesh(p,new T.PlaneGeometry(w,h),mat,x,y,z);
 function set(s,color=fg){
 g.clearRect(0,0,cn.width,cn.height);if(bg){g.fillStyle=bg;g.fillRect(0,0,cn.width,cn.height)}
 g.font='900 '+Math.floor(cn.height*.88*ratio)+'px Arial, sans-serif';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(s,256,cn.height*.555,496);map.needsUpdate=true
 }set(txt);return {set,plane}
}
// Bake the solid pieces of each rigid part into one indexed vertex-color mesh.
function bake(p){
 for(const o of [...p.children])if(o.isGroup)bake(o);
 const all=p.children.filter(m=>m.isMesh&&!m.userData.live&&!m.material.map&&!m.material.transparent&&m.material.emissive?.getHex()===0&&!m.material.metalness&&m.material.roughness===.63);
 if(all.length<2)return;
 const pos=[],colors=[],indices=[],norm=[],v=vec(),nrm=new T.Matrix3(),tint=new T.Color();
 for(const o of all){
  o.updateMatrix();const g=o.geometry,A=g.attributes,offset=pos.length/3;nrm.getNormalMatrix(o.matrix);
  for(let i=0;i<A.position.count;i++){
   v.fromBufferAttribute(A.position,i).applyMatrix4(o.matrix);pos.push(v.x,v.y,v.z);
   v.fromBufferAttribute(A.normal,i).applyNormalMatrix(nrm);norm.push(v.x,v.y,v.z);
   if(A.color)tint.fromBufferAttribute(A.color,i);else tint.copy(o.material.color);
   colors.push(tint.r,tint.g,tint.b)
  }
  if(g.index)for(let k of g.index.array)indices.push(k+offset);else for(let k=0;k<A.position.count;k++)indices.push(offset+k);
  p.remove(o);g.dispose();o.material.dispose()
 }
 const g=new T.BufferGeometry();for(let [k,a] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));g.setIndex(indices);
 mesh(p,g,surface(0xffffff,{vertexColors:true,side:T.DoubleSide}))
}
function make(label,animations,build,opt={}){
 if(!T)throw Error('Load Three.js or call StreetAssets.use(THREE) first.');
 const root=group(),base=group(root);root.name=label;base.rotation.y=opt.forward==='+Z'?0:PI;root.scale.setScalar(opt.scale??1);
 const control=build(base),tick=typeof control==='function'?control:control.tick;
 bake(base);let mode=animations[0],time=0,dead=false;
 const model={root,animations:[...animations],get animation(){return mode},get time(){return time},
 play(name){if(!animations.includes(name))throw Error(label+' has no clip '+name);mode=name;time=0;this.update(0);return this},
 update(dt){if(!dead){time+=Number.isFinite(dt)?max(0,dt):0;tick(mode,time)}return this},
 dispose(){if(dead)return;dead=true;root.removeFromParent();root.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})}};
 if(control.api)Object.assign(model,control.api);
 return model.play(opt.animation||mode)
}
function aim(node,a,b,len){
 node.position.set(...a);const d=vec(...b).sub(node.position);node.scale.y=d.length()/len;
 node.quaternion.setFromUnitVectors(vec(0,-1,0),d.normalize())
}
function arm(parent,s,c=skin,sleeve=white,width=.09,length=.43,style='normal'){
 const up=group(parent),lo=group(parent),hand=group(parent),r=width,l=length;
 oval(up,sleeve,0,0,0,1.36*r,1.35*r,1.36*r);
 cyl(up,sleeve,0,-l*.33,0,r*1.22,l*.68,r*1.36);
 cyl(up,c,0,-l*.8,0,r*.91,l*.42,r);
 oval(up,c,0,-l*.99,0,.92*r);
 cyl(lo,c,0,-l*.5,0,.72*r,l,.92*r);
 oval(lo,c,0,-l*.27,0,.93*r,l*.31,.93*r);
 if(style==='gold')cyl(lo,gold,0,-l*.84,0,.91*r,.059);
 oval(hand,c,0,0,0,r*1.02,r*1.28,r*.86);
 oval(hand,c,-s*r*.78,r*.25,r*.45,r*.55,r*.71,r*.52,-s*.4,8);
 for(let k=-1;k<=1;k++)oval(hand,c,k*r*.48,-r*.57,r*.39,.37*r,r*.68,.48*r,0,8);
 return (a,b,d)=>{aim(up,a,b,l);aim(lo,b,d,l);hand.position.set(...d)}
}
function face(p,c=skin,style='man'){
 const ghost=style==='ghost',kid=style==='kid',cop=style==='cop',big=style==='big';
 const h=group(p);
 lathe(h,c,[[-.325,.035,.045,.069],[-.29,.166,.145,.054],[-.21,.25,.219,.029],[-.07,.307,.266],[.09,.309,.263],[.22,.282,.247],[.31,.188,.182],[.35,.001,.001]],20,big?.73:.92);
 for(const s of side){
  oval(h,c,s*.302,-.061,0,.062,.094,.051);oval(h,ghost?0x62eeda:big?0x63af43:0xb05835,s*.322,-.062,.035,.03,.052,.018);
  if(!cop){
   oval(h,ghost?ink:white,s*.128,.012,.244,.09,.072,.037,s*.12);
   oval(h,ghost?bright(0x61ffff,2):ink,s*.126,.01,.276,ghost?.068:.043,.053,.018);
   oval(h,white,s*.126-.014,.03,.294,.013,.014,.007,0,7)
  }
  tube(h,hair,[[s*.049,big?.058:.098,.27],[s*.149,big?.126:.13,.243],[s*.224,.092,.193]],big?[.027,.044,.012]:[.015,.024,.006]);
  if(ghost||big)ring(h,gold,s*.328,-.158,.03,.048,.011,'z',12)
 }
 oval(h,c,0,-.064,.267,.047,.058,.052);
 tube(h,ghost?0x594679:0x642531,[[-.132,-.15,.23],[0,-.208,.247],[.132,-.14,.231]],[.006,.037,.006]);
 tube(h,white,[[-.092,-.168,.26],[0,-.188,.273],[.093,-.164,.254]],[.003,.016,.003]);
 if(!kid&&!ghost)for(let s of side)tube(h,hair,[[0,-.12,.295],[s*.067,-.125,.286],[s*.149,-.149,.247],[s*(big?.229:.18),big?-.075:-.127,.22]],big?[.02,.05,.037,.005]:[.016,.038,.023,.003]);
 oval(h,hair,0,.187,-.061,.322,.205,.282);
 for(const s of side)oval(h,hair,s*.267,.111,-.035,.055,.144,.175);
 if(!cop&&!ghost&&!kid)for(let j=-2;j<=2;j++)oval(h,j%2?hair:0x38232a,j*.093,.274+.02*cos(j),.135,.108,.102,.128,-.35,10);
 return h
}


function createBipedalCow(opt){
 return make('Gulabo',['WalkTwoLegs','StopTraffic','SarcasticClap'],p=>{
 const milk=0xfff3da,coffee=0x8c4325,muzzle=0xed9a87,foot=0x38272b;
 let body=group(p),head=group(body,0,1.6,.14),tail=group(body,0,.21,-.39),bell=group(body,0,1.012,.423),legs=[],arms=[],ears=[];
 const torso=lathe(body,milk,[[-.16,.045],[-.09,.316,.32],[.05,.458,.414],[.18,.513,.477],[.28,.542,.5],[.37,.551,.508],[.455,.546,.502],[.55,.535,.486],[.67,.504,.451],[.77,.46,.408],[.94,.427,.357],[1.11,.319,.312,.03],[1.31,.254,.245,.075],[1.47,.05,.055,.09]],26);
 // Paint a continuous hide in object space, independent of mesh density.
 const hide=document.createElement('canvas');hide.width=hide.height=512;
 const brush=hide.getContext('2d');brush.fillStyle='#fff3da';brush.fillRect(0,0,512,512);brush.fillStyle='#8c4325';
 brush.fill(new Path2D('M512 231 C426 205 458 321 398 286 C359 263 310 295 322 337 C333 377 398 354 371 397 C349 427 287 445 298 512 H512Z M0 124 C93 82 84 186 156 198 C193 204 203 268 156 275 C63 279 105 365 0 359Z M0 471 Q43 382 102 416 T165 512 H0Z'));
 brush.beginPath();brush.ellipse(240,302,17,21,-.51,0,TAU);brush.fill();
 const map=new T.CanvasTexture(hide);map.colorSpace=T.SRGBColorSpace;
 const pos=torso.geometry.attributes.position,uv=[];
 for(let i=0;i<pos.count;i++)uv.push(.5+pos.getX(i)/1.18,(pos.getY(i)+.17)/1.67);
 torso.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));torso.material.color.set(0xffffff);torso.material.map=map;
 oval(body,coffee,0,1.052,-.268,.319,.358,.29);
 oval(body,milk,0,.86,.302,.169,.274,.118);
 tube(tail,coffee,[[0,0,0],[.058,-.258,-.214],[.225,-.523,-.25],[.359,-.67,-.191]],[.052,.036,.028,.035]);
 oval(tail,foot,.397,-.742,-.165,.075,.155,.065,.54);
 ring(body,red,0,1.069,.035,.351,.052);
 for(let i=-3;i<=3;i++)oval(body,gold,.378*sin(i*.36),1.061,.034+.378*cos(i*.36),.031,.035,.024,0,8);
 ring(bell,gold,0,0,0,.067,.015,'z');
 lathe(bell,surface(gold,{metalness:.42,roughness:.29}),[[-.227,.139],[-.196,.123],[-.169,.095],[-.09,.069],[-.053,.036]]);
 oval(bell,foot,0,-.244,0,.041);
 oval(head,milk,0,.038,.018,.437,.449,.403,0,19);
 oval(head,milk,0,-.141,.226,.319,.352,.286);
 oval(head,muzzle,0,-.273,.439,.346,.199,.216,0,18);
 tube(head,foot,[[-.145,-.35,.621],[0,-.366,.642],[.148,-.336,.621]],[.005,.013,.003]);
 for(let s of side){
  let ear=group(head,s*.34,.126,0);ears.push([ear,s]);
  oval(ear,s<0?milk:coffee,s*.226,-.07,0,.267,.124,.079,-s*.38);
  oval(ear,0xe99685,s*.24,-.078,.051,.184,.077,.036,-s*.4);
  tube(head,0xe0b984,[[s*.235,.309,0],[s*.321,.425,-.018],[s*.405,.589,-.021],[s*.411,.699,.047]],[.105,.081,.05,.026],11);
  tube(head,foot,[[s*.398,.566,-.023],[s*.412,.693,.045],[s*.388,.77,.111]],[.057,.032,.002],10);
  if(s===-1)oval(head,coffee,-.227,.103,.317,.177,.213,.074,-.32);
  oval(head,white,s*.205,.089,.361,.131,.144,.075);
  oval(head,0x48231c,s*.192,.083,.417,.083,.103,.043);
  oval(head,ink,s*.187,.079,.443,.058,.073,.027);
  oval(head,white,s*.187-.019,.119,.462,.023);
  oval(head,0x743d37,s*.15,-.245,.627,.059,.039,.025,-s*.36);
  tube(head,foot,[[s*.093,.242,.36],[s*.208,.269,.32],[s*.299,.227,.276]],[.01,.026,.008]);
  const thigh=group(body,s*.239,.038,0),shin=group(thigh,0,-.493,0);
  oval(thigh,s<0?milk:coffee,0,-.168,0,.201,.347,.198);cyl(thigh,milk,0,-.387,0,.105,.23,.136);
  oval(shin,milk,0,0,0,.124);cyl(shin,milk,0,-.202,0,.085,.414,.105);
  function hoof(node,y){
   cyl(node,foot,0,y+.05,0,.122,.118,.096);
   for(let k of side)oval(node,foot,k*.061,y,.047,.077,.094,.153,k*.09)
  }
  hoof(shin,-.441);legs.push({thigh,shin,s});
  const upper=group(body),fore=group(body),end=group(body);
  oval(upper,s>0?coffee:milk,0,-.104,0,.145,.255,.153);
  cyl(upper,milk,0,-.302,0,.098,.19,.133);oval(fore,milk,0,0,0,.107);
  cyl(fore,milk,0,-.169,0,.088,.341,.101);hoof(end,0);
  arms.push({upper,fore,end,s})
 }
 for(let i=-1;i<=1;i++)oval(head,coffee,.086*i,.389,.196,.084,.137,.088,-.47);
 return (mode,t)=>{
  let walk=mode==='WalkTwoLegs',clap=mode==='SarcasticClap',phase=6.7*t,f=sin(phase),press=(1-cos(t*9.3))/2;
  body.position.set(walk?.085*f:0,.992+(walk?.049-.116*f*f:.009*sin(t*3)),0);
  body.rotation.set(.01,walk?.145*f:0,walk?.069*f:.027*sin(2*t));
  head.rotation.set(clap?.13*press:.05*sin(t*3),walk?-.14*f:.2*sin(t*1.9),walk?-.11*f:clap?.126:-.099);
  tail.rotation.z=.64*sin(4.25*t);tail.rotation.y=sin(t*3)*.6;bell.rotation.z=.28*f;
  for(let [e,s] of ears)e.rotation.z=s*(.112*sin(4*t+s)+.18*max(0,sin(1.77*t))**8);
  for(let {thigh,shin,s} of legs){thigh.rotation.x=walk?.49*s*f:0;thigh.rotation.z=s*.084;shin.rotation.x=walk?.643*max(0,-s*cos(phase)):0}
  for(let {upper,fore,end,s} of arms){
   let a=[.395*s,.888,0],b=[.528*s,.534,walk?-.212*s*f:.04],d=[.529*s,.208,walk?-.421*s*f+.08:.14];
   if(clap){b=[.439*s,.584,.341];d=[s*(.134+.39*(1-press)**2),.788,.669]}
   if(!clap&&!walk&&s===-1){b=[-.691,.935,.294];d=[-.706+.05*f,1.255,.503]}
   aim(upper,a,b,.384);aim(fore,b,d,.352);end.position.set(...d);end.quaternion.copy(fore.quaternion)
  }
 }
 },opt)
}


function createChaiwalaStall(opt){
 return make('Chai Tapri',['Idle','PourChai'],p=>{
 let wood=0x884326,edge=0x522c25,brass=surface(gold,{metalness:.55,roughness:.35}),chrome=surface(0xd3e2eb,{metalness:.48,roughness:.29});
 for(let s of side){
  for(let z of [-.62,.61])cyl(p,teal,s*1.57,1.52,z,.061,3.04);
  rod(p,wood,[1.57*s,2.98,-.72],[1.57*s,2.73,.93],.052);
  rod(p,edge,[1.57*s,2.08,-.6],[1.57*s,2.8,.18],.034)
 }
 for(let j=0;j<12;j++)slab(p,j%2?0xab5b34:0x9e5028,(j-5.5)*.262,.548,.458,.26,1.025,.34,.018);
 slab(p,wood,0,.509,-.16,3.11,.93,.9);
 slab(p,edge,0,1.02,.31,3.48,.165,.931);
 slab(p,0xdf9250,0,1.123,.31,3.53,.091,.965);
 for(let y of [.134,.917])slab(p,teal,0,y,.65,3.33,.123,.11);
 slab(p,0xffca49,0,.53,.68,2.22,.576,.071);
 slab(p,0x104948,0,.53,.723,2.14,.495,.04);
 textPlate(p,'CUTTING CHAI',0,.543,.75,2.01,.353,null,'#ffe197');
 for(let j=0;j<14;j++){
  let x=(j-6.5)*.274,c=j%2?cream:0xed512e;
  let canopy=slab(p,c,x,2.937,.018,.278,.067,1.939,.026);canopy.rotation.x=.211;
  slab(p,c,x,2.666,.961,.277,.174,.05,.021);oval(p,c,x,2.582,.961,.138,.101,.027,0,10);
 }
 slab(p,teal,0,3.135,-.93,3.84,.084,.1);
 for(let y of [1.36,2.22])slab(p,wood,0,y,-.592,3.17,.073,.32);
 for(let i=0;i<9;i++){
  const x=(i-4)*.31;let y=i%3===1?1.416:2.26;
  cyl(p,[0xd0822a,0xe3a745,0x936039][i%3],x,y+.105,-.58,.098,.224);cyl(p,steel,x,y+.232,-.58,.104,.035)
 }
 for(let s of side)for(let i=0;i<2;i++){
  let x=s*(1.103+i*.286);rod(p,gold,[x,2.86,.574],[x,1.69,.574],.007);
  for(let j=0;j<3;j++){
   let pack=group(p,x,2.399-j*.293,.57),c=[0xec3d45,0x167fd6,0xffbf24,0x139960][(j+i+(s>0?2:0))%4];
   pack.rotation.z=.1*sin(i-j*4+s);pack.rotation.y=s*.08;
   oval(pack,c,0,0,0,.129,.17,.059,0,8);
   for(let k of side)slab(pack,c,0,.133*k,0,.219,.045,.029,.008);
   oval(pack,0xffdb63,0,.009,.052,.079,.058,.014,.23,8);
   tube(pack,0xbe3b21,[[-.049,-.015,.067],[0,.013,.071],[.048,.019,.061]],.009,5,4)
  }
 }
 let bulb=group(p,-.71,2.725,.387);cyl(bulb,edge,0,-.09,0,.012,.24);
 cyl(bulb,0xb9762f,0,-.212,0,.146,.096,.046);oval(bulb,bright(0xffca58,1.8),0,-.28,0,.084,.112,.084);
 oval(bulb,new T.MeshBasicMaterial({color:0xffbf52,transparent:true,opacity:.12,depthWrite:false}),0,-.28,0,.197);
 const glow=new T.PointLight(0xffad54,1.89,2.65,1.6);glow.position.y=-.328;bulb.add(glow);
 // Stove, burner, kulhads and kettle.
 let X=-.804;
 cyl(p,brass,X,1.248,.391,.243,.151,.224);ring(p,ink,X,1.331,.391,.187,.027);
 ring(p,bright(0x42bbff,1.1),X,1.36,.391,.146,.021);
 for(let s of side)rod(p,ink,[X+s*.176,1.27,.31],[X+s*.176,1.396,.462],.021);
 rod(p,ink,[X,1.251,.563],[X,1.251,.681],.039);
 function cup(x,z){
  let q=group(p,x,1.171,z);
  cyl(q,0xb85a36,0,.087,0,.062,.175,.094,12);ring(q,0xed9556,0,.179,0,.092,.012);
  cyl(q,0x794024,0,.175,0,.088,.009);ring(q,0xe59454,0,.088,0,.077,.006)
 }
 for(let j=0;j<4;j++)cup(.522+j*.215,.536-j%2*.083);cup(-.128,.443);
 const kettle=group(p),pot=group(kettle);lathe(pot,chrome,[[0,.123],[.03,.211],[.11,.245],[.261,.211],[.318,.144],[.361,.101],[.367,.001]],20);
 cyl(pot,steel,0,.33,0,.172,.025,.162);oval(pot,ink,0,.398,0,.054,.04,.054);
 tube(pot,chrome,[[.151,.092,0],[.29,.13,0],[.356,.238,0],[.432,.269,0]],[.085,.067,.045,.038],10);
 tube(pot,ink,[[-.168,.249,0],[-.335,.254,0],[-.332,.084,0],[-.188,.08,0]],.032);
 const stream=group(p);cyl(stream,0xa55521,0,-.5,0,.014,1,.02);
 const steam=[];for(let j=0;j<7;j++){let o=oval(p,new T.MeshBasicMaterial({color:0xfff9e5,transparent:true,opacity:.32,depthWrite:false}),0,0,0,1,1,1,0,7);steam.push(o)}
 const npc=group(p,.026,1.02,-.137),h=face(npc,skin);h.position.y=1.014;
 lathe(npc,cream,[[0,.31,.223],[.28,.299,.199],[.5,.358,.23],[.628,.34,.23],[.725,.152,.127]]);
 cyl(npc,skin,0,.737,0,.111,.192);
 for(let s of side)oval(npc,skin,.335*s,.564,0,.102,.112,.126);
 tube(npc,red,[[.134,.663,-.213],[.22,.677,0],[.237,.597,.195],[.252,.367,.234],[.261,.175,.22]],.077);
 for(let i=0;i<3;i++)tube(npc,cream,[[.185,.222+i*.036,.26],[.253,.224+i*.036,.298],[.327,.217+i*.036,.256]],.008);
 const left=arm(p,-1,skin,skin,.085),right=arm(p,1,skin,skin,.083);
 return (m,t)=>{
  const pour=m==='PourChai',f=t%4/4,up=pour?ease(f/.227)*ease((.981-f)/.205):0,tilt=up*ease((f-.173)/.153)*ease((.812-f)/.133);
  kettle.position.set(X+.192*up,1.398+.387*up,.391+.052*up);kettle.rotation.z=-.823*tilt;
  let pt=v=>v.applyQuaternion(kettle.quaternion).add(kettle.position);
  let tip=pt(vec(.432,.269,0)),grab=pt(vec(-.338,.167,0));
  stream.visible=tilt>.783;
  aim(stream,tip.toArray(),[-.128,1.345,.443],1);
  left([-.301,1.59,-.127],[-.73-.012*up,1.421+.349*up,.092],grab.toArray());
  right([.352,1.59,-.137],[.706,1.342,.042],[.615-.582*up,1.294,.312+.087*up]);
  npc.position.x=.026-.066*(1-up);h.rotation.set(.121+.207*up,-.22+.083*sin(t*2),.078*sin(t*2));bulb.rotation.z=.048*sin(2.3*t);
  steam.forEach((o,i)=>{let v=(t*.72+i/steam.length)%1;o.position.copy(tip);o.position.y+=v*.534;o.position.x+=sin(7*v+t+i)*.049;o.scale.setScalar(.021+.055*v);o.material.opacity=.32*(1-v)})
 }
 },opt)
}


function createStuntChotu(opt){
 return make('Chotu',['FastPedal','VerticalWheelie','MidAir360Spin'],p=>{
 const spinner=group(p),bike=group(spinner,0,.476,-.84),wheels=[],feet=[],arms=[];
 const black=0x141f2a,rim=0xbfc9c9,orange=0xff5d20;
 for(let z of [0,1.68]){
  const wheel=group(bike,0,0,z);wheels.push(wheel);
  ring(wheel,black,0,0,0,.431,.045,'x',36);ring(wheel,rim,0,0,0,.393,.02,'x',32);
  for(let k=0;k<18;k++){
   let t=k*TAU/18;rod(wheel,steel,[k%2?.041:-.041,0,0],[0,.393*cos(t),.393*sin(t)],.006,.004,5)
  }
  rod(wheel,rim,[-.101,0,0],[.101,0,0],.053);
  oval(wheel,gold,0,.304,0,.015,.058,.029);
  let arc=[];for(let j=0;j<12;j++){let t=(j/11-.5)*2.26;arc.push([0,.497*cos(t),z+.497*sin(t)])}
  tube(bike,0x31434a,arc,.032,6,16)
 }
 for(const s of side){
  for(const v of [[.19,.666],[.764,.505]])rod(bike,black,[s*.085,0,0],[s*.04,...v],.026);
  tube(bike,black,[[s*.085,0,1.68],[s*.083,.119,1.58],[s*.023,.621,1.426]],.026);
  rod(bike,black,[s*.081,.05,0],[s*.097,.591,-.157],.016)
 }
 slab(bike,black,0,.596,.025,.294,.048,.605);
 for(const [a,b,r] of [[[.814,.455],[.769,1.393],.031],[[.615,1.42],[.893,1.365],.044]])rod(bike,black,[0,...a],[0,...b],r);
 // Lower bracket, top tube, chain guard and saddle.
 rod(bike,black,[0,.19,.666],[0,.812,.45],.047);
 rod(bike,black,[0,.19,.666],[0,.624,1.411],.046);
 rod(bike,rim,[0,.769,.477],[0,1.014,.433],.031);
 oval(bike,0x4c3026,0,.994,.446,.182,.067,.224);
 tube(bike,black,[[.122,.058,0],[.122,.306,.652],[.122,.153,.765],[.122,.055,.674],[.122,-.047,0]],.023);
 ring(bike,steel,.125,.19,.666,.139,.014,'x');
 rod(bike,steel,[0,.85,1.385],[0,1.151,1.356],.026);
 tube(bike,steel,[[-.385,1.139,1.161],[-.33,1.177,1.348],[0,1.152,1.357],[.33,1.177,1.348],[.385,1.139,1.161]],.021);
 for(let s of side)rod(bike,ink,[s*.38,1.145,1.154],[s*.347,1.169,1.275],.04);
 oval(bike,surface(gold,{metalness:.62,roughness:.24}),.272,1.216,1.348,.076,.049,.065);
 tube(bike,ink,[[.343,1.14,1.312],[.174,.887,1.594],[.05,.538,1.436]],.008);
 const rider=group(bike,0,1.084,.442);
 lathe(rider,0xffbb0d,[[-.061,.174,.151],[.061,.198,.159],[.31,.21,.155],[.463,.259,.179],[.537,.108,.098]]);
 for(let j of [0,.051])tube(rider,orange,[[-.201,.188+j,.045],[0,.178+j,.162],[.201,.188+j,.045]],.014);
 cyl(rider,skin,0,.568,0,.081,.18);
 let h=face(rider,skin,'kid');h.position.set(0,.798,.018);h.scale.setScalar(.815);
 oval(h,teal,0,.236,-.023,.347,.21,.328);oval(h,0x0fa897,0,.205,-.318,.296,.036,.234);
 oval(h,orange,0,.441,-.031,.044,.027,.043);slab(h,orange,0,.206,.286,.272,.049,.027);
 for(let s of side){
  let leg=group(bike),shin=group(bike),shoe=group(bike),crank=group(bike);
  cyl(leg,0x174671,0,-.149,0,.107,.303,.129);cyl(leg,skin,0,-.353,0,.078,.127,.089);
  oval(shin,skin,0,0,0,.084);cyl(shin,skin,0,-.215,0,.056,.43,.078);
  cyl(shin,white,0,-.369,0,.061,.145,.068);
  oval(shoe,orange,0,-.027,.04,.086,.084,.148);
  oval(shoe,white,0,-.079,.048,.091,.034,.164);slab(shoe,black,0,-.122,.021,.177,.038,.107);
  cyl(crank,steel,0,-.1,0,.023,.2);
  feet.push({leg,shin,shoe,crank,s});arms.push([arm(bike,s,skin,0xffb712,.061,.35),s])
 }
 return (m,t)=>{
  const spin=m==='MidAir360Spin',wh=m==='VerticalWheelie',u=t%3.4/3.4;
  let phase=t*(wh?6:10.8),lift=wh?ease(min(1,t*1.36))*(1.452+.065*sin(3*t)):0,air=spin?max(0,1-((u-.5)/.382)**2):0;
  spinner.rotation.y=spin?TAU*ease((u-.129)/.742):0;spinner.position.y=air*1.29;
  bike.rotation.x=-lift-.3*air;bike.position.z=-.84+.625*lift;
  for(const w of wheels)w.rotation.x=phase*1.977;
  rider.rotation.x=.478-.16*lift+.115*air;
  rider.position.y=1.084+.024*sin(2*phase);h.rotation.x=-.402+.66*lift;
  for(const [a,s] of arms){
   let shoulder=vec(s*.22,.449,0).applyQuaternion(rider.quaternion).add(rider.position);
   a(shoulder.toArray(),[s*.343,1.258+.022*cos(phase),.854],[s*.379,1.15,1.2])
  }
  for(let {leg,shin,shoe,crank,s} of feet){
   let x=s*.186,a=phase+s*PI/2,y=.19+.197*cos(a),z=.666+.197*sin(a);
   let A=[x,1.077,.459],B=[x,y+.12,z-.028],dy=A[1]-B[1],dz=B[2]-A[2],d=hypot(dy,dz),k=sqrt(max(.004,.498**2-d*d*.25));
   let K=[x,(A[1]+B[1])*.5+k*dz/d,(A[2]+B[2])*.5+k*dy/d];
   aim(leg,A,K,.417);aim(shin,K,B,.431);aim(crank,[x,.19,.666],[x,y,z],.2);shoe.position.set(x,y+.115,z)
  }
 }
 },opt)
}


function createDancingChudail(opt){
 return make('Chudail',['MidRoadDance','SpookyWave'],p=>{
 const silk=0xe6f9fb,sea=0x37cac8,moon=0xbbe4e3;
 const base=group(p),skirt=group(base),waist=group(base,0,1.14,0),h=face(waist,moon,'ghost'),arms=[],locks=[],mist=[];
 h.position.set(0,.921,.061);
 let pleat=(j,t)=>1+(.038+.009*(7-j))*sin(13*t+j*.35);
 lathe(skirt,silk,[[.203,.498,.4],[.204,.568,.432],[.258,.558,.429],[.378,.512,.413],[.679,.384,.326],[.91,.369,.283],[1.089,.294,.231],[1.29,.214,.156]],52,.97,pleat);
 lathe(skirt,sea,[[.207,.581,.451],[.269,.566,.444]],52,.97,(j,t)=>pleat(j+1,t));
 lathe(waist,silk,[[-.11,.309,.218],[.126,.238,.18],[.396,.312,.226],[.537,.289,.182],[.628,.142,.109]],18);
 cyl(waist,moon,0,.647,0,.109,.21);
 for(let j=0;j<4;j++)tube(waist,j?0xf6fffe:sea,[[-.287,.028+j*.052,.124],[-.026,.115+j*.052,.228],[.172,.317+j*.052,.231],[.278,.56+j*.025,.091],[.324,.59,-.123],[.432,.048,-.244],[.49,-.413,-.36]],.05,8);
 ring(waist,gold,0,.575,0,.16,.015);
 oval(waist,sea,0,.484,.218,.044,.065,.023);
 oval(h,0x16152c,0,.215,-.073,.369,.213,.342);
 oval(h,0x17ded1,0,.146,.265,.021,.032,.018);
 for(let i=-4;i<=4;i++){
  let x=i*.078,q=group(h,x,.211,-.127-(1-abs(i)/4)*.13);
  tube(q,i%2?0x251f3a:0x14162b,[[0,.038,0],[x*.136,-.32,-.018],[x*.39,-.73,-.109],[x*.41,-1.17,-.15],[x*.56,-1.59,-.196]],[.093,.11,.103,.086,.006],8,12);
  locks.push(q)
 }
 for(let s of side){
  tube(h,0x191731,[[0,.366,.117],[.231*s,.278,.182],[s*.303,.045,.093],[s*.346,-.364,.167],[s*.26,-.645,.226]],[.088,.101,.069,.057,.004]);
  let foot=group(base,s*.18,.059,-.185);foot.rotation.y=PI;
  cyl(foot,moon,0,.158,0,.074,.29,.093);oval(foot,moon,0,.008,.118,.098,.078,.253);
  for(let j=0;j<4;j++)oval(foot,moon,(j-1.5)*.045,-.01,.307,.027,.036,.057);
  ring(foot,gold,0,.109,0,.083,.014);
  arms.push([arm(waist,s,moon,sea,.069,.419,'gold'),s])
 }
 const fog=document.createElement('canvas');fog.width=fog.height=64;
 const ctx=fog.getContext('2d'),fade=ctx.createRadialGradient(32,32,1,32,32,32);
 fade.addColorStop(0,'#fff');fade.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
 const aura=new T.SpriteMaterial({map:new T.CanvasTexture(fog),color:0x40e7e5,transparent:true,opacity:.34,depthWrite:false});
 for(let j=0;j<10;j++){let o=new T.Sprite(aura);p.add(o);mist.push(o)}
 return (m,t)=>{
  const wave=m==='SpookyWave',f=wave?2.5*t:5.3*t,v=sin(f),w=cos(f);
  base.position.set(.119*v,.197+.076*sin(2*f),0);base.rotation.z=.09*v;skirt.position.y=.164;skirt.scale.y=.86;skirt.rotation.y=.321*w;waist.rotation.set(.111*w,.334*w,.138*v);
  h.rotation.set(-.072*w,-.38*w,.263*sin(1.5*f));locks.forEach((l,i)=>{l.rotation.z=.106*sin(f-i*.22);l.rotation.x=.098*sin(f+i*.33)});
  for(let [act,s] of arms){
   let a=[.278*s,.485,0],b=[s*(.548+.08*w),.724+.177*s*v,.173],d=[s*.155+.095*v,1.456+.096*s*w,.222];
   if(wave){b=[s*.539,s===1?.696:.196,.111];d=s===1?[.561+.215*sin(t*8),1.083,.284]:[-.354,-.104,.241]}
   else if(sin(t*2.65)<-.17){b=[s*.626,.369+.175*v*s,.17];d=[.914*s,.635+.245*s*v,.374]}
   act(a,b,d)
  }
  mist.forEach((o,i)=>{let a=t*1.12+i*2.4;o.position.set(.57*sin(a),.176+sin(2*a+i)*.119,.469*cos(a));o.scale.set(.91+.19*w,.235,.192)})
 }
 },opt)
}
function createHalku(opt){
 return make('Halku',['FlexRoadblock','FriendlyRoar'],p=>{
 const green=0x86ce30,dark=0x64aa2e,shorts=0x60338f,trim=0xffba2c;
 let trunk=group(p,0,.984,0),h=face(trunk,green,'big'),arms=[];
 lathe(trunk,green,[[-.103,.335,.251],[.161,.353,.258],[.374,.414,.297],[.625,.593,.338],[.908,.742,.374],[1.053,.564,.303],[1.16,.229,.17]],20);
 cyl(trunk,green,0,1.177,0,.219,.382);
 lathe(trunk,shorts,[[-.263,.455,.307],[-.039,.424,.31],[.09,.401,.297],[.128,.356,.254]]);
 lathe(trunk,0x341d60,[[.035,.426,.311],[.111,.415,.306]]);
 for(let s of side){
  oval(trunk,green,.314*s,.81,.273,.36,.255,.212,-s*.142,16);
  oval(trunk,dark,s*.418,1.009,.007,.355,.154,.229,-s*.287);
  for(let j=0;j<3;j++)oval(trunk,green,.131*s,.206+.137*j,.277,.136,.092,.073);
  const leg=group(p,s*.349,.199,0);leg.rotation.z=s*.162;
  oval(leg,green,0,.244,0,.194,.319,.217);
  oval(leg,green,0,.45,0,.17,.199,.217);
  cyl(leg,green,0,.114,0,.124,.254,.167);
  oval(leg,green,0,-.078,.058,.185,.119,.275);
  for(let j=-2;j<=2;j++)oval(leg,green,j*.066,-.098,.282,.043,.069,.091,0,8);
  lathe(leg,shorts,[[.402,.24,.262],[.55,.265,.27],[.851,.225,.252]]);
  for(let j=0;j<12;j++){
   let a=j*TAU/12,b=(j+1)*TAU/12;
   panel(leg,shorts,[.241*cos(a),.418,.265*sin(a)],[.242*cos(b),.418,.265*sin(b)],[.239*cos((a+b)/2),.292+.068*sin(j*12.7),.261*sin((a+b)/2)])
  }
  tube(leg,trim,[[s*.201,.816,.122],[s*.221,.574,.156],[s*.203,.389,.139]],.027);
  let up=group(trunk),low=group(trunk),fist=group(trunk);
  oval(up,green,0,-.033,0,.294,.27,.289);
  oval(up,green,0,-.311,.048,.247,.336,.244);
  oval(up,green,0,-.314,-.087,.202,.288,.207);
  oval(low,green,0,0,0,.174);oval(low,green,0,-.201,0,.207,.299,.194);
  cyl(low,green,0,-.38,0,.127,.224,.155);
  cyl(low,0x113d45,0,-.435,0,.159,.119,.172);ring(low,trim,0,-.414,0,.168,.013);
  oval(fist,green,0,0,0,.18,.195,.178);
  for(let k=-1;k<2;k++)oval(fist,green,k*.098,.053,.093,.064,.116,.093,0,9);
  oval(fist,dark,-s*.16,-.014,.086,.077,.126,.087,-s*.3);
  arms.push({s,up,low,fist})
 }
 h.position.set(0,1.506,.037);h.scale.setScalar(1.12);
 oval(h,hair,0,.495,-.117,.18,.174,.177);
 lathe(h,0xff4c28,[[.141,.325,.283],[.194,.342,.307],[.268,.313,.282]]);
 oval(h,gold,0,.21,.304,.049,.049,.013);
 for(let j=0;j<2;j++)tube(h,red,[[.275,.212,-.109],[.446,.154-j*.082,-.115],[.571,.228-j*.221,-.087]],[.052,.046,.008]);
 const mouth=group(h,0,-.206,.262);oval(mouth,0x56222c,0,0,0,.132,.079,.043);oval(mouth,white,0,.044,.019,.107,.031,.026);
 for(let i=-10;i<=10;i++){
  let x=i/10;let r=ring(trunk,gold,.397*x,.707+.442*x*x,.514-.169*x**4,.046,.018,'z',10);r.rotation.y=(i%2)*.83
 }
 cyl(trunk,gold,0,.604,.523,.123,.037,.123,18).rotation.x=PI/2;
 textPlate(trunk,'H',0,.601,.547,.169,.182,null,'#602481');
 return (m,t)=>{
  let roar=m==='FriendlyRoar',f=sin(4.5*t),k=roar?ease(.5+.5*sin(t*4)):0;
  trunk.rotation.x=-.07*k;trunk.rotation.y=.089*sin(2*t);trunk.position.y=.984+.025*f;
  h.rotation.x=.236*k-.07;h.rotation.z=.078*f;mouth.scale.set(1,.14+1.11*k,1);
  for(let {s,up,low,fist} of arms){
   let a=[s*.656,.927,0],b=[s*(1.09+.03*f),.886-.257*k,.084],c=[s*(.817+.42*k),1.382+.057*f-.485*k,.262+.264*k];
   aim(up,a,b,.559);aim(low,b,c,.558);fist.position.set(...c)
  }
 }
 },opt)
}
function createTrafficCop(opt){
 return make('Traffic police',['Idle','BlowWhistle','WriteChallan'],p=>{
 const khaki=0x9c7849,navy=0x182539;
 let b=group(p,0,1,0),h=face(b,skin,'cop'),bat=group(b),paper=group(b),pen=group(b),whistle=group(b),arms=[];
 lathe(b,white,[[-.102,.238,.176],[.039,.275,.183],[.317,.28,.197],[.578,.348,.195],[.676,.291,.165],[.722,.145,.121]],16,.82);
 lathe(b,khaki,[[-.156,.279,.207],[0,.271,.194]]);
 lathe(b,ink,[[-.056,.285,.208],[.038,.281,.197]]);
 slab(b,gold,0,-.007,.212,.108,.073,.023);
 h.position.set(0,1.031,.033);
 cyl(b,skin,0,.742,0,.113,.227);
 for(let s of side){
  let x=s*.161;
  cyl(p,khaki,x,.554,0,.116,.866,.144);oval(p,khaki,x,.795,0,.147,.231,.156);
  oval(p,navy,x,.105,.062,.142,.103,.233);
  oval(p,ink,x,.054,.064,.146,.054,.243);
  slab(b,cream,s*.167,.438,.186,.156,.153,.035);slab(b,white,s*.167,.489,.212,.168,.046,.024);
  slab(b,navy,s*.288,.669,.031,.161,.037,.217);
  for(let j=0;j<2;j++)oval(b,gold,s*(.27+.043*j),.693,.092,.016);
  panel(b,white,[s*.123,.742,.11],[s*.028,.652,.217],[s*.126,.552,.209],[s*.178,.681,.146]);
  oval(h,gold,s*.13,.014,.248,.127,.096,.046,s*.095);
  oval(h,navy,s*.13,.014,.261,.122,.091,.046,s*.095);
  tube(h,0x6383a1,[[s*.061,.047,.305],[s*.124,.071,.301],[s*.182,.063,.289]],.009);
  rod(h,ink,[s*.24,.038,.26],[s*.314,.054,.01],.012);
  arms.push([arm(b,s,skin,white,.079,.371),s])
 }
 slab(b,navy,-.163,.551,.197,.139,.046,.024);
 for(let j=0;j<4;j++)oval(b,gold,0,.13+j*.127,.202,.014);
 tube(b,navy,[[.271,.682,.155],[.151,.431,.238],[0,.371,.245],[-.109,.456,.243],[-.172,.647,.171]],.01);
 rod(h,gold,[-.044,.035,.278],[.044,.035,.278],.012);
 lathe(h,white,[[.201,.317,.286],[.286,.381,.329,.024],[.36,.373,.32,.026],[.396,.287,.272,.026],[.401,.003,.003]]);
 cyl(h,navy,0,.214,0,.325,.087);oval(h,navy,0,.17,.273,.323,.037,.231);
 oval(h,gold,0,.268,.353,.064,.074,.018);
 cyl(bat,navy,0,-.023,0,.048,.274);cyl(bat,bright(0xff3709,1.01),0,.361,0,.053,.516,.053,12);
 oval(bat,bright(0xff5822),0,.619,0,.053,.03,.053);
 for(let j=0;j<2;j++)cyl(bat,cream,0,.204+j*.21,0,.055,.03);
 slab(paper,0x704838,0,0,0,.342,.429,.05);slab(paper,white,0,0,.034,.31,.389,.027);
 for(let i=-2;i<3;i++)slab(paper,0x607183,0,.052*i,.051,.224,.006,.008,.002);
 slab(paper,steel,0,.195,.054,.123,.041,.023);
 cyl(pen,navy,0,0,0,.017,.258);cyl(pen,gold,0,-.146,0,.002,.038,.016);
 oval(whistle,steel,0,0,0,.042,.047,.068);rod(whistle,steel,[0,0,-.101],[0,0,0],.023);
 return (m,t)=>{
  let write=m==='WriteChallan',blow=m==='BlowWhistle',v=sin(t*3),w=sin(t*14);
  h.rotation.set(write?.488:blow?-.076:.031*v,write?.174:.185*sin(t*1.9),.029*v);
  b.rotation.y=.043*sin(1.54*t);
  bat.visible=!write;pen.visible=paper.visible=write;paper.position.set(.133,.386,.474);paper.rotation.x=-1.053;
  for(let [act,s] of arms){
   let d=s===1?[.425,.041,.193]:[-.421,.052,.149],mid=[s*.461,.284,.027];
   if(blow&&s===-1){d=[-.063,.801,.439];mid=[-.396,.493,.323]}
   if(blow&&s===1){d=[.714,.863+.107*v,.332];mid=[.625,.633,.183]}
   if(write){d=s===1?[.278,.347,.426]:[.035+.06*w,.509+.018*v,.563+.025*cos(t*12)];mid=[s*.387,.305,.263]}
   act([s*.322,.571,.019],mid,d);
   if(s===1){bat.position.set(...d);bat.rotation.z=blow?-.23*v:-.377;bat.rotation.x=blow?.062:2.21}
   if(s===-1)pen.position.set(...d)
  }
  pen.rotation.z=.53;pen.rotation.x=.42;
  whistle.position.set(blow?-.012:0,blow?.833:.355,blow?.391:.274)
 }
 },opt)
}


function createPotholeCluster(opt){
 return make('Monsoon potholes',['Still','RainRipples'],p=>{
 let seed=921;const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296),ripples=[];
 const tar=0x393b41,rock=0x62656a;
 for(let [x,z,w,d] of [[-.73,.29,1.232,.778],[1.249,-.404,.716,.56],[.828,.783,.452,.306]]){
  let q=group(p,x,0,z);q.scale.set(w,1,d);const n=29,r=Array.from({length:n},()=>.87+random()*.27);
  let levels=[[1.23,.002,0x43454b],[1.04,.047,0x777376],[.979,.083,0x525057],[.894,.067,0x49454b],[.792,-.063,0x2b2729],[.647,-.204,0x18151a],[.06,-.272,0x100f15]];
  let g=grid(levels.length,n,(j,a,i)=>{let k=r[i]*levels[j][0];return [k*cos(a),levels[j][1]+(j?random()*.045:0),k*sin(a)]},true).toNonIndexed();g.computeVertexNormals();
  let cols=[];for(let i=0;i<g.attributes.position.count;i+=3){let c=new T.Color(levels[1+Math.floor(i/(n*6))][2]).multiplyScalar(.63+random()*.59);for(let j=0;j<3;j++)cols.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3));mesh(q,g,surface(0xffffff,{side:T.DoubleSide,vertexColors:true}));
  const water=surface(0x495953,{roughness:.118,metalness:.18,side:T.DoubleSide});
  const pool=grid(2,n,(j,a,i)=>[j*.89*r[i]*cos(a),-.055,j*.89*r[i]*sin(a)],true);
  const puddle=group(q);mesh(puddle,pool,water);
  for(let j=0;j<3;j++){
   const o=ring(puddle,new T.MeshBasicMaterial({color:0xb6d9dc,transparent:true,opacity:.4,depthWrite:false}),random()*.57-.24,-.052,random()*.43-.19,.197,.006,'y',18);ripples.push(o)
  }
  for(let j=0;j<6;j++){let a=random()*TAU,k=.35+.16*random();oval(puddle,0x88958b,k*cos(a),-.051,k*sin(a),.037+random()*.112,.003,.013,0,8)}
  if(opt?.flatRoad||opt?.flatRoad===undefined){
   // In uncut roads, hide the base plane with a shallow dark liner. Use flatRoad:false above a real hole.
   mesh(q,grid(2,n,(j,a,i)=>[j*.918*r[i]*cos(a),.012,j*.918*r[i]*sin(a)],true),surface(0x191a1e,{side:T.DoubleSide}));
   puddle.position.y=.073
  }
  for(let j=0;j<36;j++){
   let a=random()*TAU,dist=.933+random()*.352;let o=mesh(q,new T.IcosahedronGeometry(1,0),j%2?tar:rock,cos(a)*dist,.044,sin(a)*dist);
   o.scale.set(.023+.064*random(),.036+.054*random(),.037+.093*random());o.rotation.y=a
  }
  for(let j=0;j<8;j++){
   let a=j*PI/4+random()*.31,u=1.056*cos(a),v=1.056*sin(a);
   for(let k=0;k<5;k++){let U=u+(.094+.065*random())*cos(a+1.55*(random()-.5)),V=v+(.092+.065*random())*sin(a+1.7*(random()-.5));let y=.009-.0008*k;
    panel(q,0x25252b,[u-.014*sin(a),y,v+.014*cos(a)],[u+.014*sin(a),y,v-.014*cos(a)],[U+.008*sin(a),y,V-.008*cos(a)],[U-.008*sin(a),y,V+.008*cos(a)]);
    if(k===1||k===3){
     let b=a+(j%2?-1:1)*(k===1?.93:-1.05);
     panel(q,0x25252b,[U-.011*sin(b),y,V+.011*cos(b)],[U+.011*sin(b),y,V-.011*cos(b)],[U+.156*cos(b),y,V+.156*sin(b)])
    }
    u=U;v=V}
  }
 }
 let cone=group(p,-1.348,.154,-.772);cone.rotation.set(-.09,.21,.24);
 slab(cone,ink,0,0,0,.702,.098,.682,.052);slab(cone,0xe04614,0,.071,0,.569,.047,.566);
 for(let j=0;j<5;j++)cyl(cone,j%2?white:0xff5916,0,.17+j*.143,0,.249-j*.039,.146,.21-j*.039,20);
 ring(cone,red,0,.824,0,.054,.013);cyl(cone,ink,0,.818,0,.043,.008);
 return (m,t)=>ripples.forEach((o,i)=>{let u=m==='Still'?(i%3)*.2+.17:(t*.8+i*.341)%1;o.scale.setScalar(.1+u*1.41);o.material.opacity=(1-u)*.44})
 },opt)
}
function createSignalGantry(opt){
 return make('Signal gantry',['Cycle','Red','Yellow','Green'],p=>{
 const paint=0x445161,al=0x9da9af,amber=0xffbe23,top=group(p,0,14.4,0),lights=[];
 for(let s of side){
  const x=s*10;
  cyl(p,paint,x,7.43,0,.243,15.01,.175);
  cyl(p,0x717d87,x,.329,0,.492,.658,.419);
  for(let i=0;i<8;i++)cyl(p,i%2?amber:ink,x,.816+i*.356,0,.258,.357);
  for(let i of [3.81,10.72,13.87])ring(p,al,x,i,0,.252,.056);
  rod(top,paint,[x,.254,0],[x,4.61,0],.18);
  rod(top,paint,[x,.22,0],[x-s*3.23,3.738,0],.123);
  for(let j of [-.32,.32])rod(top,paint,[-10,s*.394+3.935,j],[10,s*.394+3.935,j],.087)
 }
 for(let k=0;k<20;k++){
  let x=k-10;rod(top,al,[x,3.94-(k%2?.396:-.396),.324],[x+1,3.94+(k%2?.396:-.396),.324],.056)
 }
 for(let s of side){
  let x=s*4.219;
  slab(top,0x19242e,x,1.946,.5,1.552,3.752,.713,.21);
  for(let j=0;j<3;j++){
   let y=3.105-1.157*j;
   ring(top,0x374855,x,y,.876,.522,.079,'z',24);
   let mat=bright([0xff1e29,0xffbd16,0x17ed71][j]);
   oval(top,mat,x,y,.909,.47,.47,.126,0,22);
   lights.push({j,mat,color:mat.color.clone()});
   const hood=mesh(top,new T.CylinderGeometry(.599,.599,.553,18,1,true,-PI*.46,PI*.92),surface(0x23303a,{side:T.DoubleSide}),x,y,1.1);
   hood.rotation.x=-PI/2
  }
 }
 slab(top,ink,0,2.153,.59,4.25,2.79,.494,.223);
 for(let y of [.963,3.29])slab(top,0x9eaaad,0,y,.848,3.891,.044,.042);
 const segments=[];
 for(let s of side)for(let [x,y,hor] of [[0,.87,1],[.53,.439,0],[.53,-.439,0],[0,-.87,1],[-.53,-.439,0],[-.53,.439,0],[0,0,1]]){
  let m=bright(0x18fa8c,1);
  slab(top,m,x+s*.849,2.14+y,.886,hor?1.007:.152,hor?.152:.743,.065);
  segments.push(m)
 }
 for(let [r,c,z] of [[1.519,0xdddde3,.262],[1.427,0xd41124,.327],[1.287,white,.393],[1.237,0xe01b26,.432]]){
  let m=cyl(top,c,-7.291,1.661,z,r,.091,r,8);m.rotation.set(PI/2,PI/8,0)
 }
 textPlate(top,'STOP',-7.291,1.67,.502,2.186,.881,null,'#fff9e7');
 const codes=[63,6,91,79,102,109,125,7,127,111],names=['Red','Yellow','Green'],colors=[0xff2c27,0xffb916,0x15ee83];
 let prev='',state={phase:'Red',seconds:12,clearance:14.47*(opt?.scale??1)};
 function tick(m,t){
  let u=Math.floor(t%25),j=m==='Cycle'?(u<12?0:u<22?2:1):names.indexOf(m);
  let seconds=m==='Cycle'?(u<12?12-u:u<22?22-u:25-u):[12,3,10][j]-Math.floor(t)%[12,3,10][j];
  let key=j+'-'+seconds;if(key===prev)return;prev=key;
  state.phase=names[j];state.seconds=seconds;
  for(let q of lights){
   q.mat.color.copy(q.color).multiplyScalar(q.j===j?.99:.093);q.mat.emissiveIntensity=q.j===j?1.09:0
  }
  segments.forEach((a,i)=>{let lit=codes[i<7?Math.floor(seconds/10):seconds%10]&(1<<(i%7));
   a.color.set(lit?colors[j]:0x2b3039);a.emissive.set(lit?colors[j]:0);a.emissiveIntensity=lit?1.05:0})
 }
 return {tick,api:{state}}
 },opt)
}
const factories={createBipedalCow,createChaiwalaStall,createStuntChotu,createDancingChudail,createHalku,createTrafficCop,createPotholeCluster,createSignalGantry};
const api={use(three){T=three;return api},...factories};
T=typeof THREE!=='undefined'?THREE:scope.THREE;
scope.StreetAssets=api;
})(globalThis);

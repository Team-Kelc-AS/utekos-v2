var Qe=["parka-b244206e6ede.glb","eira-1e9493ed0fe9.glb","ask-7420f818b496.glb"];var $e={liten:{fyll_g:520,muffehoyde_langs_som_cm:14,plaggmaal_cm:{A1:27,A3:83,A5:152,A6:103,B5:32,B9:30.5}},middels:{fyll_g:620,muffehoyde_langs_som_cm:14,plaggmaal_cm:{A1:28,A3:89,A5:160,A6:114,B5:35,B9:30.5}},stor:{fyll_g:720,muffehoyde_langs_som_cm:15,plaggmaal_cm:{A1:29,A3:92,A5:162,A6:116,B5:35,B9:32}},storre:{fyll_g:820,muffehoyde_langs_som_cm:15,plaggmaal_cm:{A1:32,A3:96,A5:170,A6:118,B5:35,B9:35}}};function hh(s,e){let t=Object.values(s.morphAttributes).flat()[0];return s.userData.morphStorage?.shared&&t?.isInterleavedBufferAttribute&&t.data.array.buffer.byteLength===e*4?new Float32Array(t.data.array.buffer):new Float32Array(e)}function uh(s,e,t,n,i,r){let o=s.attributes.position.count,a=r*4,l={position:0,normal:4,color:8};for(let[c,h]of Object.entries(s.morphAttributes)){if(!(c in l)||h.length!==i)throw new Error("Unsupported morph storage layout");for(let u of h)if(u.count!==o||u.normalized||u.itemSize>4)throw new Error("Unsupported morph attribute")}for(let c=0;c<i;c++){let h=new Float32Array(e.buffer,e.byteOffset+c*t*n*16,o*a),u=new Wn(h,a);for(let[d,f]of Object.entries(s.morphAttributes)){let m=f[c],g=new Pn(u,m.itemSize,l[d]);g.name=m.name,f[c]=g}}s.userData.morphStorage={shared:!0,textureBytes:e.byteLength,logicalAttributeBytes:Object.values(s.morphAttributes).flat().reduce((c,h)=>c+h.count*h.itemSize*4,0)}}var Jh=0,Uc=1,jh=2;var Pr=1,Qh=2,Gn=3,Tn=0,wt=1,Rt=2,oi=0,Ri=1,Fr=2,Dc=3,Nc=4,$h=5,Ai=100,eu=101,tu=102,nu=103,iu=104,su=200,ru=201,ou=202,au=203,_o=204,Mo=205,cu=206,lu=207,hu=208,uu=209,du=210,fu=211,pu=212,Au=213,mu=214,zo=0,Ho=1,Wo=2,Ii=3,qo=4,Xo=5,Yo=6,Ko=7,Zo=0,gu=1,bu=2,ai=0,xu=1,yu=2,vu=3,Jo=4,_u=5,Mu=6,Su=7,Mc="attached",wu="detached",Oc=300,Vi=301,zi=302,jo=303,Qo=304,Lr=306,mi=1e3,Ln=1001,gi=1002,kt=1003,$o=1004;var Hi=1005;var Jt=1006,Rs=1007;var En=1008;var Cn=1009,kc=1010,Bc=1011,Is=1012,ea=1013,yi=1014,gn=1015,Ps=1016,ta=1017,na=1018,Fs=1020,Gc=35902,Vc=35899,zc=1021,Hc=1022,hn=1023,bs=1026,Ls=1027,ia=1028,sa=1029,Wc=1030,ra=1031;var oa=1033,Ur=33776,Dr=33777,Nr=33778,Or=33779,aa=35840,ca=35841,la=35842,ha=35843,ua=36196,da=37492,fa=37496,pa=37808,Aa=37809,ma=37810,ga=37811,ba=37812,xa=37813,ya=37814,va=37815,_a=37816,Ma=37817,Sa=37818,wa=37819,Ta=37820,Ea=37821,Ca=36492,Ra=36494,Ia=36495,Pa=36283,Fa=36284,La=36285,Ua=36286;var Pi=2300,Fi=2301,vo=2302,Sc=2400,wc=2401,Tc=2402,Tu=2500;var qc=0,kr=1,Us=2,Eu=3200,Cu=3201;var Da=0,Ru=1,ci="",_t="srgb",Bt="srgb-linear",sr="linear",rt="srgb";var Ci=7680;var Ec=519,Iu=512,Pu=513,Fu=514,Xc=515,Lu=516,Uu=517,Du=518,Nu=519,So=35044;var Yc="300 es",Sn=2e3,rr=2001;var $n=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,e);e.target=null}}},zt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],dh=1234567,nr=Math.PI/180,Li=180/Math.PI;function wn(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(zt[s&255]+zt[s>>8&255]+zt[s>>16&255]+zt[s>>24&255]+"-"+zt[e&255]+zt[e>>8&255]+"-"+zt[e>>16&15|64]+zt[e>>24&255]+"-"+zt[t&63|128]+zt[t>>8&255]+"-"+zt[t>>16&255]+zt[t>>24&255]+zt[n&255]+zt[n>>8&255]+zt[n>>16&255]+zt[n>>24&255]).toLowerCase()}function We(s,e,t){return Math.max(e,Math.min(t,s))}function Kc(s,e){return(s%e+e)%e}function tf(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function nf(s,e,t){return s!==e?(t-s)/(e-s):0}function ir(s,e,t){return(1-t)*s+t*e}function sf(s,e,t,n){return ir(s,e,1-Math.exp(-t*n))}function rf(s,e=1){return e-Math.abs(Kc(s,e*2)-e)}function of(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function af(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function cf(s,e){return s+Math.floor(Math.random()*(e-s+1))}function lf(s,e){return s+Math.random()*(e-s)}function hf(s){return s*(.5-Math.random())}function uf(s){s!==void 0&&(dh=s);let e=dh+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function df(s){return s*nr}function ff(s){return s*Li}function pf(s){return(s&s-1)===0&&s!==0}function Af(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function mf(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function gf(s,e,t,n,i){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),d=o((e-n)/2),f=r((n-e)/2),m=o((n-e)/2);switch(i){case"XYX":s.set(a*h,l*u,l*d,a*c);break;case"YZY":s.set(l*d,a*h,l*u,a*c);break;case"ZXZ":s.set(l*u,l*d,a*h,a*c);break;case"XZX":s.set(a*h,l*m,l*f,a*c);break;case"YXY":s.set(l*f,a*h,l*m,a*c);break;case"ZYZ":s.set(l*m,l*f,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Mn(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function st(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}var Tt={DEG2RAD:nr,RAD2DEG:Li,generateUUID:wn,clamp:We,euclideanModulo:Kc,mapLinear:tf,inverseLerp:nf,lerp:ir,damp:sf,pingpong:rf,smoothstep:of,smootherstep:af,randInt:cf,randFloat:lf,randFloatSpread:hf,seededRandom:uf,degToRad:df,radToDeg:ff,isPowerOfTwo:pf,ceilPowerOfTwo:Af,floorPowerOfTwo:mf,setQuaternionFromProperEuler:gf,normalize:st,denormalize:Mn},Te=class s{constructor(e=0,t=0){s.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*i+e.x,this.y=r*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},en=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,o,a){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=r[o+0],f=r[o+1],m=r[o+2],g=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=d,e[t+1]=f,e[t+2]=m,e[t+3]=g;return}if(u!==g||l!==d||c!==f||h!==m){let A=1-a,p=l*d+c*f+h*m+u*g,x=p>=0?1:-1,y=1-p*p;if(y>Number.EPSILON){let M=Math.sqrt(y),T=Math.atan2(M,p*x);A=Math.sin(A*T)/M,a=Math.sin(a*T)/M}let b=a*x;if(l=l*A+d*b,c=c*A+f*b,h=h*A+m*b,u=u*A+g*b,A===1-a){let M=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=M,c*=M,h*=M,u*=M}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,r,o){let a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[o],d=r[o+1],f=r[o+2],m=r[o+3];return e[t]=a*m+h*u+l*f-c*d,e[t+1]=l*m+h*d+c*u-a*f,e[t+2]=c*m+h*f+a*d-l*u,e[t+3]=h*m-a*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),u=a(r/2),d=l(n/2),f=l(i/2),m=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-i)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+o)/f,this._z=(r+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(r-c)/f,this._x=(i+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(We(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+i*c-r*l,this._y=i*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-i*a,this._w=o*h-n*a-i*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+i*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=i,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*i+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-t)*h)/c,d=Math.sin(t*h)/c;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},R=class s{constructor(e=0,t=0,n=0){s.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(fh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(fh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*i-a*n),h=2*(a*t-r*i),u=2*(r*n-o*t);return this.x=t+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=i+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=i*l-r*a,this.y=r*o-n*l,this.z=n*a-i*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Za.copy(this).projectOnVector(e),this.sub(Za)}reflect(e){return this.sub(Za.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Za=new R,fh=new en,De=class s{constructor(e,t,n,i,r,o,a,l,c){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,l,c)}set(e,t,n,i,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=i,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],g=i[0],A=i[3],p=i[6],x=i[1],y=i[4],b=i[7],M=i[2],T=i[5],E=i[8];return r[0]=o*g+a*x+l*M,r[3]=o*A+a*y+l*T,r[6]=o*p+a*b+l*E,r[1]=c*g+h*x+u*M,r[4]=c*A+h*y+u*T,r[7]=c*p+h*b+u*E,r[2]=d*g+f*x+m*M,r[5]=d*A+f*y+m*T,r[8]=d*p+f*b+m*E,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+i*r*c-i*o*l}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,m=t*u+n*d+i*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/m;return e[0]=u*g,e[1]=(i*c-h*n)*g,e[2]=(a*n-i*o)*g,e[3]=d*g,e[4]=(h*t-i*l)*g,e[5]=(i*r-a*t)*g,e[6]=f*g,e[7]=(n*l-c*t)*g,e[8]=(o*t-n*r)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-i*c,i*l,-i*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Ja.makeScale(e,t)),this}rotate(e){return this.premultiply(Ja.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ja.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ja=new De;function Zc(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function xs(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Ou(){let s=xs("canvas");return s.style.display="block",s}var ph={};function ys(s){s in ph||(ph[s]=!0,console.warn(s))}function ku(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Ah=new De().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),mh=new De().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function bf(){let s={enabled:!0,workingColorSpace:Bt,spaces:{},convert:function(i,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===rt&&(i.r=Qn(i.r),i.g=Qn(i.g),i.b=Qn(i.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===rt&&(i.r=gs(i.r),i.g=gs(i.g),i.b=gs(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ci?sr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,o){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,r){return ys("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(i,r)},toWorkingColorSpace:function(i,r){return ys("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(i,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Bt]:{primaries:e,whitePoint:n,transfer:sr,toXYZ:Ah,fromXYZ:mh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:_t},outputColorSpaceConfig:{drawingBufferColorSpace:_t}},[_t]:{primaries:e,whitePoint:n,transfer:rt,toXYZ:Ah,fromXYZ:mh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:_t}}}),s}var Ke=bf();function Qn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function gs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var $i,wo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{$i===void 0&&($i=xs("canvas")),$i.width=e.width,$i.height=e.height;let i=$i.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=$i}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=xs("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=Qn(r[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Qn(t[n]/255)*255):t[n]=Qn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},xf=0,vs=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:xf++}),this.uuid=wn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(ja(i[o].image)):r.push(ja(i[o]))}else r=ja(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function ja(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?wo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var yf=0,Qa=new R,It=class s extends $n{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,n=Ln,i=Ln,r=Jt,o=En,a=hn,l=Cn,c=s.DEFAULT_ANISOTROPY,h=ci){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:yf++}),this.uuid=wn(),this.name="",this.source=new vs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Te(0,0),this.repeat=new Te(1,1),this.center=new Te(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new De,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Qa).x}get height(){return this.source.getSize(Qa).y}get depth(){return this.source.getSize(Qa).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Oc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case mi:e.x=e.x-Math.floor(e.x);break;case Ln:e.x=e.x<0?0:1;break;case gi:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case mi:e.y=e.y-Math.floor(e.y);break;case Ln:e.y=e.y<0?0:1;break;case gi:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};It.DEFAULT_IMAGE=null;It.DEFAULT_MAPPING=Oc;It.DEFAULT_ANISOTROPY=1;var qe=class s{constructor(e=0,t=0,n=0,i=1){s.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],g=l[2],A=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-g)<.01&&Math.abs(m-A)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+g)<.1&&Math.abs(m+A)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,b=(f+1)/2,M=(p+1)/2,T=(h+d)/4,E=(u+g)/4,I=(m+A)/4;return y>b&&y>M?y<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(y),i=T/n,r=E/n):b>M?b<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(b),n=T/i,r=I/i):M<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(M),n=E/r,i=I/r),this.set(n,i,r,t),this}let x=Math.sqrt((A-m)*(A-m)+(u-g)*(u-g)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(A-m)/x,this.y=(u-g)/x,this.z=(d-h)/x,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this.w=We(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this.w=We(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},To=class extends $n{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Jt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new qe(0,0,e,t),this.scissorTest=!1,this.viewport=new qe(0,0,e,t);let i={width:e,height:t,depth:n.depth},r=new It(i);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:Jt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n,this.textures[i].isArrayTexture=this.textures[i].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new vs(i)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Dn=class extends To{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},or=class extends It{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=kt,this.minFilter=kt,this.wrapR=Ln,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Eo=class extends It{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=kt,this.minFilter=kt,this.wrapR=Ln,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Wt=class{constructor(e=new R(1/0,1/0,1/0),t=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(yn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(yn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=yn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,yn):yn.fromBufferAttribute(r,o),yn.applyMatrix4(e.matrixWorld),this.expandByPoint(yn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Yr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Yr.copy(n.boundingBox)),Yr.applyMatrix4(e.matrixWorld),this.union(Yr)}let i=e.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,yn),yn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(qs),Kr.subVectors(this.max,qs),es.subVectors(e.a,qs),ts.subVectors(e.b,qs),ns.subVectors(e.c,qs),li.subVectors(ts,es),hi.subVectors(ns,ts),Si.subVectors(es,ns);let t=[0,-li.z,li.y,0,-hi.z,hi.y,0,-Si.z,Si.y,li.z,0,-li.x,hi.z,0,-hi.x,Si.z,0,-Si.x,-li.y,li.x,0,-hi.y,hi.x,0,-Si.y,Si.x,0];return!$a(t,es,ts,ns,Kr)||(t=[1,0,0,0,1,0,0,0,1],!$a(t,es,ts,ns,Kr))?!1:(Zr.crossVectors(li,hi),t=[Zr.x,Zr.y,Zr.z],$a(t,es,ts,ns,Kr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,yn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(yn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(qn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},qn=[new R,new R,new R,new R,new R,new R,new R,new R],yn=new R,Yr=new Wt,es=new R,ts=new R,ns=new R,li=new R,hi=new R,Si=new R,qs=new R,Kr=new R,Zr=new R,wi=new R;function $a(s,e,t,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){wi.fromArray(s,r);let a=i.x*Math.abs(wi.x)+i.y*Math.abs(wi.y)+i.z*Math.abs(wi.z),l=e.dot(wi),c=t.dot(wi),h=n.dot(wi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var vf=new Wt,Xs=new R,ec=new R,tn=class{constructor(e=new R,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):vf.setFromPoints(e).getCenter(n);let i=0;for(let r=0,o=e.length;r<o;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Xs.subVectors(e,this.center);let t=Xs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Xs,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ec.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Xs.copy(e.center).add(ec)),this.expandByPoint(Xs.copy(e.center).sub(ec))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Xn=new R,tc=new R,Jr=new R,ui=new R,nc=new R,jr=new R,ic=new R,Ui=class{constructor(e=new R,t=new R(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Xn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Xn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Xn.copy(this.origin).addScaledVector(this.direction,t),Xn.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){tc.copy(e).add(t).multiplyScalar(.5),Jr.copy(t).sub(e).normalize(),ui.copy(this.origin).sub(tc);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Jr),a=ui.dot(this.direction),l=-ui.dot(Jr),c=ui.lengthSq(),h=Math.abs(1-o*o),u,d,f,m;if(h>0)if(u=o*l-a,d=o*a-l,m=r*h,u>=0)if(d>=-m)if(d<=m){let g=1/h;u*=g,d*=g,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(tc).addScaledVector(Jr,d),f}intersectSphere(e,t){Xn.subVectors(e.center,this.origin);let n=Xn.dot(this.direction),i=Xn.dot(Xn)-n*n,r=e.radius*e.radius;if(i>r)return null;let o=Math.sqrt(r-i),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,i=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,i=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),u>=0?(a=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Xn)!==null}intersectTriangle(e,t,n,i,r){nc.subVectors(t,e),jr.subVectors(n,e),ic.crossVectors(nc,jr);let o=this.direction.dot(ic),a;if(o>0){if(i)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ui.subVectors(this.origin,e);let l=a*this.direction.dot(jr.crossVectors(ui,jr));if(l<0)return null;let c=a*this.direction.dot(nc.cross(ui));if(c<0||l+c>o)return null;let h=-a*ui.dot(ic);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Le=class s{constructor(e,t,n,i,r,o,a,l,c,h,u,d,f,m,g,A){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,l,c,h,u,d,f,m,g,A)}set(e,t,n,i,r,o,a,l,c,h,u,d,f,m,g,A){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=i,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=m,p[11]=g,p[15]=A,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/is.setFromMatrixColumn(e,0).length(),r=1/is.setFromMatrixColumn(e,1).length(),o=1/is.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=o*h,f=o*u,m=a*h,g=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+m*c,t[5]=d-g*c,t[9]=-a*l,t[2]=g-d*c,t[6]=m+f*c,t[10]=o*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,m=c*h,g=c*u;t[0]=d+g*a,t[4]=m*a-f,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-m,t[6]=g+d*a,t[10]=o*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,m=c*h,g=c*u;t[0]=d-g*a,t[4]=-o*u,t[8]=m+f*a,t[1]=f+m*a,t[5]=o*h,t[9]=g-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let d=o*h,f=o*u,m=a*h,g=a*u;t[0]=l*h,t[4]=m*c-f,t[8]=d*c+g,t[1]=l*u,t[5]=g*c+d,t[9]=f*c-m,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let d=o*l,f=o*c,m=a*l,g=a*c;t[0]=l*h,t[4]=g-d*u,t[8]=m*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*u+m,t[10]=d-g*u}else if(e.order==="XZY"){let d=o*l,f=o*c,m=a*l,g=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+g,t[5]=o*h,t[9]=f*u-m,t[2]=m*u-f,t[6]=a*h,t[10]=g*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(_f,e,Mf)}lookAt(e,t,n){let i=this.elements;return cn.subVectors(e,t),cn.lengthSq()===0&&(cn.z=1),cn.normalize(),di.crossVectors(n,cn),di.lengthSq()===0&&(Math.abs(n.z)===1?cn.x+=1e-4:cn.z+=1e-4,cn.normalize(),di.crossVectors(n,cn)),di.normalize(),Qr.crossVectors(cn,di),i[0]=di.x,i[4]=Qr.x,i[8]=cn.x,i[1]=di.y,i[5]=Qr.y,i[9]=cn.y,i[2]=di.z,i[6]=Qr.z,i[10]=cn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],g=n[6],A=n[10],p=n[14],x=n[3],y=n[7],b=n[11],M=n[15],T=i[0],E=i[4],I=i[8],S=i[12],_=i[1],P=i[5],U=i[9],k=i[13],V=i[2],q=i[6],z=i[10],$=i[14],H=i[3],ie=i[7],le=i[11],ve=i[15];return r[0]=o*T+a*_+l*V+c*H,r[4]=o*E+a*P+l*q+c*ie,r[8]=o*I+a*U+l*z+c*le,r[12]=o*S+a*k+l*$+c*ve,r[1]=h*T+u*_+d*V+f*H,r[5]=h*E+u*P+d*q+f*ie,r[9]=h*I+u*U+d*z+f*le,r[13]=h*S+u*k+d*$+f*ve,r[2]=m*T+g*_+A*V+p*H,r[6]=m*E+g*P+A*q+p*ie,r[10]=m*I+g*U+A*z+p*le,r[14]=m*S+g*k+A*$+p*ve,r[3]=x*T+y*_+b*V+M*H,r[7]=x*E+y*P+b*q+M*ie,r[11]=x*I+y*U+b*z+M*le,r[15]=x*S+y*k+b*$+M*ve,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],m=e[3],g=e[7],A=e[11],p=e[15];return m*(+r*l*u-i*c*u-r*a*d+n*c*d+i*a*f-n*l*f)+g*(+t*l*f-t*c*d+r*o*d-i*o*f+i*c*h-r*l*h)+A*(+t*c*u-t*a*f-r*o*u+n*o*f+r*a*h-n*c*h)+p*(-i*a*h-t*l*u+t*a*d+i*o*u-n*o*d+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],m=e[12],g=e[13],A=e[14],p=e[15],x=u*A*c-g*d*c+g*l*f-a*A*f-u*l*p+a*d*p,y=m*d*c-h*A*c-m*l*f+o*A*f+h*l*p-o*d*p,b=h*g*c-m*u*c+m*a*f-o*g*f-h*a*p+o*u*p,M=m*u*l-h*g*l-m*a*d+o*g*d+h*a*A-o*u*A,T=t*x+n*y+i*b+r*M;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/T;return e[0]=x*E,e[1]=(g*d*r-u*A*r-g*i*f+n*A*f+u*i*p-n*d*p)*E,e[2]=(a*A*r-g*l*r+g*i*c-n*A*c-a*i*p+n*l*p)*E,e[3]=(u*l*r-a*d*r-u*i*c+n*d*c+a*i*f-n*l*f)*E,e[4]=y*E,e[5]=(h*A*r-m*d*r+m*i*f-t*A*f-h*i*p+t*d*p)*E,e[6]=(m*l*r-o*A*r-m*i*c+t*A*c+o*i*p-t*l*p)*E,e[7]=(o*d*r-h*l*r+h*i*c-t*d*c-o*i*f+t*l*f)*E,e[8]=b*E,e[9]=(m*u*r-h*g*r-m*n*f+t*g*f+h*n*p-t*u*p)*E,e[10]=(o*g*r-m*a*r+m*n*c-t*g*c-o*n*p+t*a*p)*E,e[11]=(h*a*r-o*u*r-h*n*c+t*u*c+o*n*f-t*a*f)*E,e[12]=M*E,e[13]=(h*g*i-m*u*i+m*n*d-t*g*d-h*n*A+t*u*A)*E,e[14]=(m*a*i-o*g*i-m*n*l+t*g*l+o*n*A-t*a*A)*E,e[15]=(o*u*i-h*a*i+h*n*l-t*u*l-o*n*d+t*a*d)*E,this}scale(e){let t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*o,0,c*l-i*a,h*l+i*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,o){return this.set(1,n,r,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,m=r*u,g=o*h,A=o*u,p=a*u,x=l*c,y=l*h,b=l*u,M=n.x,T=n.y,E=n.z;return i[0]=(1-(g+p))*M,i[1]=(f+b)*M,i[2]=(m-y)*M,i[3]=0,i[4]=(f-b)*T,i[5]=(1-(d+p))*T,i[6]=(A+x)*T,i[7]=0,i[8]=(m+y)*E,i[9]=(A-x)*E,i[10]=(1-(d+g))*E,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,r=is.set(i[0],i[1],i[2]).length(),o=is.set(i[4],i[5],i[6]).length(),a=is.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),e.x=i[12],e.y=i[13],e.z=i[14],vn.copy(this);let c=1/r,h=1/o,u=1/a;return vn.elements[0]*=c,vn.elements[1]*=c,vn.elements[2]*=c,vn.elements[4]*=h,vn.elements[5]*=h,vn.elements[6]*=h,vn.elements[8]*=u,vn.elements[9]*=u,vn.elements[10]*=u,t.setFromRotationMatrix(vn),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,i,r,o,a=Sn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-i),d=(t+e)/(t-e),f=(n+i)/(n-i),m,g;if(l)m=r/(o-r),g=o*r/(o-r);else if(a===Sn)m=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===rr)m=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,r,o,a=Sn,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-i),d=-(t+e)/(t-e),f=-(n+i)/(n-i),m,g;if(l)m=1/(o-r),g=o/(o-r);else if(a===Sn)m=-2/(o-r),g=-(o+r)/(o-r);else if(a===rr)m=-1/(o-r),g=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},is=new R,vn=new Le,_f=new R(0,0,0),Mf=new R(1,1,1),di=new R,Qr=new R,cn=new R,gh=new Le,bh=new en,pn=class s{constructor(e=0,t=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,r=i[0],o=i[4],a=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(We(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-We(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(We(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-We(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(We(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-We(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return gh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(gh,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return bh.setFromEuler(this),this.setFromQuaternion(bh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};pn.DEFAULT_ORDER="XYZ";var ar=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Sf=0,xh=new R,ss=new en,Yn=new Le,$r=new R,Ys=new R,wf=new R,Tf=new en,yh=new R(1,0,0),vh=new R(0,1,0),_h=new R(0,0,1),Mh={type:"added"},Ef={type:"removed"},rs={type:"childadded",child:null},sc={type:"childremoved",child:null},ot=class s extends $n{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Sf++}),this.uuid=wn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new R,t=new pn,n=new en,i=new R(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Le},normalMatrix:{value:new De}}),this.matrix=new Le,this.matrixWorld=new Le,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ar,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ss.setFromAxisAngle(e,t),this.quaternion.multiply(ss),this}rotateOnWorldAxis(e,t){return ss.setFromAxisAngle(e,t),this.quaternion.premultiply(ss),this}rotateX(e){return this.rotateOnAxis(yh,e)}rotateY(e){return this.rotateOnAxis(vh,e)}rotateZ(e){return this.rotateOnAxis(_h,e)}translateOnAxis(e,t){return xh.copy(e).applyQuaternion(this.quaternion),this.position.add(xh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(yh,e)}translateY(e){return this.translateOnAxis(vh,e)}translateZ(e){return this.translateOnAxis(_h,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Yn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?$r.copy(e):$r.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Ys.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Yn.lookAt(Ys,$r,this.up):Yn.lookAt($r,Ys,this.up),this.quaternion.setFromRotationMatrix(Yn),i&&(Yn.extractRotation(i.matrixWorld),ss.setFromRotationMatrix(Yn),this.quaternion.premultiply(ss.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Mh),rs.child=e,this.dispatchEvent(rs),rs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ef),sc.child=e,this.dispatchEvent(sc),sc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Yn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Yn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Yn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Mh),rs.child=e,this.dispatchEvent(rs),rs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ys,e,wf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ys,Tf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));i.material=a}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];i.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),f=o(e.animations),m=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=i,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};ot.DEFAULT_UP=new R(0,1,0);ot.DEFAULT_MATRIX_AUTO_UPDATE=!0;ot.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _n=new R,Kn=new R,rc=new R,Zn=new R,os=new R,as=new R,Sh=new R,oc=new R,ac=new R,cc=new R,lc=new qe,hc=new qe,uc=new qe,jn=class s{constructor(e=new R,t=new R,n=new R){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),_n.subVectors(e,t),i.cross(_n);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){_n.subVectors(i,t),Kn.subVectors(n,t),rc.subVectors(e,t);let o=_n.dot(_n),a=_n.dot(Kn),l=_n.dot(rc),c=Kn.dot(Kn),h=Kn.dot(rc),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-a*h)*d,m=(o*h-a*l)*d;return r.set(1-f-m,m,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Zn)===null?!1:Zn.x>=0&&Zn.y>=0&&Zn.x+Zn.y<=1}static getInterpolation(e,t,n,i,r,o,a,l){return this.getBarycoord(e,t,n,i,Zn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Zn.x),l.addScaledVector(o,Zn.y),l.addScaledVector(a,Zn.z),l)}static getInterpolatedAttribute(e,t,n,i,r,o){return lc.setScalar(0),hc.setScalar(0),uc.setScalar(0),lc.fromBufferAttribute(e,t),hc.fromBufferAttribute(e,n),uc.fromBufferAttribute(e,i),o.setScalar(0),o.addScaledVector(lc,r.x),o.addScaledVector(hc,r.y),o.addScaledVector(uc,r.z),o}static isFrontFacing(e,t,n,i){return _n.subVectors(n,t),Kn.subVectors(e,t),_n.cross(Kn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _n.subVectors(this.c,this.b),Kn.subVectors(this.a,this.b),_n.cross(Kn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,r=this.c,o,a;os.subVectors(i,n),as.subVectors(r,n),oc.subVectors(e,n);let l=os.dot(oc),c=as.dot(oc);if(l<=0&&c<=0)return t.copy(n);ac.subVectors(e,i);let h=os.dot(ac),u=as.dot(ac);if(h>=0&&u<=h)return t.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return o=l/(l-h),t.copy(n).addScaledVector(os,o);cc.subVectors(e,r);let f=os.dot(cc),m=as.dot(cc);if(m>=0&&f<=m)return t.copy(r);let g=f*c-l*m;if(g<=0&&c>=0&&m<=0)return a=c/(c-m),t.copy(n).addScaledVector(as,a);let A=h*m-f*u;if(A<=0&&u-h>=0&&f-m>=0)return Sh.subVectors(r,i),a=(u-h)/(u-h+(f-m)),t.copy(i).addScaledVector(Sh,a);let p=1/(A+g+d);return o=g*p,a=d*p,t.copy(n).addScaledVector(os,o).addScaledVector(as,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Bu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},fi={h:0,s:0,l:0},eo={h:0,s:0,l:0};function dc(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var he=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=_t){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ke.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=Ke.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ke.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=Ke.workingColorSpace){if(e=Kc(e,1),t=We(t,0,1),n=We(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=dc(o,r,e+1/3),this.g=dc(o,r,e),this.b=dc(o,r,e-1/3)}return Ke.colorSpaceToWorking(this,i),this}setStyle(e,t=_t){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=_t){let n=Bu[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Qn(e.r),this.g=Qn(e.g),this.b=Qn(e.b),this}copyLinearToSRGB(e){return this.r=gs(e.r),this.g=gs(e.g),this.b=gs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=_t){return Ke.workingToColorSpace(Ht.copy(this),e),Math.round(We(Ht.r*255,0,255))*65536+Math.round(We(Ht.g*255,0,255))*256+Math.round(We(Ht.b*255,0,255))}getHexString(e=_t){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ke.workingColorSpace){Ke.workingToColorSpace(Ht.copy(this),t);let n=Ht.r,i=Ht.g,r=Ht.b,o=Math.max(n,i,r),a=Math.min(n,i,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Ke.workingColorSpace){return Ke.workingToColorSpace(Ht.copy(this),t),e.r=Ht.r,e.g=Ht.g,e.b=Ht.b,e}getStyle(e=_t){Ke.workingToColorSpace(Ht.copy(this),e);let t=Ht.r,n=Ht.g,i=Ht.b;return e!==_t?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(fi),this.setHSL(fi.h+e,fi.s+t,fi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(fi),e.getHSL(eo);let n=ir(fi.h,eo.h,t),i=ir(fi.s,eo.s,t),r=ir(fi.l,eo.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ht=new he;he.NAMES=Bu;var Cf=0,qt=class extends $n{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Cf++}),this.uuid=wn(),this.name="",this.type="Material",this.blending=Ri,this.side=Tn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=_o,this.blendDst=Mo,this.blendEquation=Ai,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new he(0,0,0),this.blendAlpha=0,this.depthFunc=Ii,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ec,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ci,this.stencilZFail=Ci,this.stencilZPass=Ci,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ri&&(n.blending=this.blending),this.side!==Tn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==_o&&(n.blendSrc=this.blendSrc),this.blendDst!==Mo&&(n.blendDst=this.blendDst),this.blendEquation!==Ai&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ii&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ec&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ci&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ci&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ci&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=i(e.textures),o=i(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Gt=class extends qt{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new he(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pn,this.combine=Zo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Et=new R,to=new Te,Rf=0,gt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=So,this.updateRanges=[],this.gpuType=gn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)to.fromBufferAttribute(this,t),to.applyMatrix3(e),this.setXY(t,to.x,to.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix3(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix4(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyNormalMatrix(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.transformDirection(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Mn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=st(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Mn(t,this.array)),t}setX(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Mn(t,this.array)),t}setY(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Mn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Mn(t,this.array)),t}setW(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array),i=st(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array),i=st(i,this.array),r=st(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==So&&(e.usage=this.usage),e}};var cr=class extends gt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var lr=class extends gt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ke=class extends gt{constructor(e,t,n){super(new Float32Array(e),t,n)}},If=0,fn=new Le,fc=new ot,cs=new R,ln=new Wt,Ks=new Wt,Ot=new R,ht=class s extends $n{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:If++}),this.uuid=wn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Zc(e)?lr:cr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new De().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return fn.makeRotationFromQuaternion(e),this.applyMatrix4(fn),this}rotateX(e){return fn.makeRotationX(e),this.applyMatrix4(fn),this}rotateY(e){return fn.makeRotationY(e),this.applyMatrix4(fn),this}rotateZ(e){return fn.makeRotationZ(e),this.applyMatrix4(fn),this}translate(e,t,n){return fn.makeTranslation(e,t,n),this.applyMatrix4(fn),this}scale(e,t,n){return fn.makeScale(e,t,n),this.applyMatrix4(fn),this}lookAt(e){return fc.lookAt(e),fc.updateMatrix(),this.applyMatrix4(fc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(cs).negate(),this.translate(cs.x,cs.y,cs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,r=e.length;i<r;i++){let o=e[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ke(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Wt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let r=t[n];ln.setFromBufferAttribute(r),this.morphTargetsRelative?(Ot.addVectors(this.boundingBox.min,ln.min),this.boundingBox.expandByPoint(Ot),Ot.addVectors(this.boundingBox.max,ln.max),this.boundingBox.expandByPoint(Ot)):(this.boundingBox.expandByPoint(ln.min),this.boundingBox.expandByPoint(ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new tn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new R,1/0);return}if(e){let n=this.boundingSphere.center;if(ln.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Ks.setFromBufferAttribute(a),this.morphTargetsRelative?(Ot.addVectors(ln.min,Ks.min),ln.expandByPoint(Ot),Ot.addVectors(ln.max,Ks.max),ln.expandByPoint(Ot)):(ln.expandByPoint(Ks.min),ln.expandByPoint(Ks.max))}ln.getCenter(n);let i=0;for(let r=0,o=e.count;r<o;r++)Ot.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(Ot));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Ot.fromBufferAttribute(a,c),l&&(cs.fromBufferAttribute(e,c),Ot.add(cs)),i=Math.max(i,n.distanceToSquared(Ot))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new gt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let I=0;I<n.count;I++)a[I]=new R,l[I]=new R;let c=new R,h=new R,u=new R,d=new Te,f=new Te,m=new Te,g=new R,A=new R;function p(I,S,_){c.fromBufferAttribute(n,I),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,_),d.fromBufferAttribute(r,I),f.fromBufferAttribute(r,S),m.fromBufferAttribute(r,_),h.sub(c),u.sub(c),f.sub(d),m.sub(d);let P=1/(f.x*m.y-m.x*f.y);isFinite(P)&&(g.copy(h).multiplyScalar(m.y).addScaledVector(u,-f.y).multiplyScalar(P),A.copy(u).multiplyScalar(f.x).addScaledVector(h,-m.x).multiplyScalar(P),a[I].add(g),a[S].add(g),a[_].add(g),l[I].add(A),l[S].add(A),l[_].add(A))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let I=0,S=x.length;I<S;++I){let _=x[I],P=_.start,U=_.count;for(let k=P,V=P+U;k<V;k+=3)p(e.getX(k+0),e.getX(k+1),e.getX(k+2))}let y=new R,b=new R,M=new R,T=new R;function E(I){M.fromBufferAttribute(i,I),T.copy(M);let S=a[I];y.copy(S),y.sub(M.multiplyScalar(M.dot(S))).normalize(),b.crossVectors(T,S);let P=b.dot(l[I])<0?-1:1;o.setXYZW(I,y.x,y.y,y.z,P)}for(let I=0,S=x.length;I<S;++I){let _=x[I],P=_.start,U=_.count;for(let k=P,V=P+U;k<V;k+=3)E(e.getX(k+0)),E(e.getX(k+1)),E(e.getX(k+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new gt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new R,r=new R,o=new R,a=new R,l=new R,c=new R,h=new R,u=new R;if(e)for(let d=0,f=e.count;d<f;d+=3){let m=e.getX(d+0),g=e.getX(d+1),A=e.getX(d+2);i.fromBufferAttribute(t,m),r.fromBufferAttribute(t,g),o.fromBufferAttribute(t,A),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),a.fromBufferAttribute(n,m),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,A),a.add(h),l.add(h),c.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(A,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)i.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ot.fromBufferAttribute(e,t),Ot.normalize(),e.setXYZ(t,Ot.x,Ot.y,Ot.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),f=0,m=0;for(let g=0,A=l.length;g<A;g++){a.isInterleavedBufferAttribute?f=l[g]*a.data.stride+a.offset:f=l[g]*h;for(let p=0;p<h;p++)d[m++]=c[f++]}return new gt(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,n=this.index.array,i=this.attributes;for(let a in i){let l=i[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(i[l]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},wh=new Le,Ti=new Ui,no=new tn,Th=new R,io=new R,so=new R,ro=new R,pc=new R,oo=new R,Eh=new R,ao=new R,Ne=class extends ot{constructor(e=new ht,t=new Gt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let a=this.morphTargetInfluences;if(r&&a){oo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(pc.fromBufferAttribute(u,e),o?oo.addScaledVector(pc,h):oo.addScaledVector(pc.sub(t),h))}t.add(oo)}return t}raycast(e,t){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),no.copy(n.boundingSphere),no.applyMatrix4(r),Ti.copy(e.ray).recast(e.near),!(no.containsPoint(Ti.origin)===!1&&(Ti.intersectSphere(no,Th)===null||Ti.origin.distanceToSquared(Th)>(e.far-e.near)**2))&&(wh.copy(r).invert(),Ti.copy(e.ray).applyMatrix4(wh),!(n.boundingBox!==null&&Ti.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ti)))}_computeIntersections(e,t,n){let i,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,g=d.length;m<g;m++){let A=d[m],p=o[A.materialIndex],x=Math.max(A.start,f.start),y=Math.min(a.count,Math.min(A.start+A.count,f.start+f.count));for(let b=x,M=y;b<M;b+=3){let T=a.getX(b),E=a.getX(b+1),I=a.getX(b+2);i=co(this,p,e,n,c,h,u,T,E,I),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=A.materialIndex,t.push(i))}}else{let m=Math.max(0,f.start),g=Math.min(a.count,f.start+f.count);for(let A=m,p=g;A<p;A+=3){let x=a.getX(A),y=a.getX(A+1),b=a.getX(A+2);i=co(this,o,e,n,c,h,u,x,y,b),i&&(i.faceIndex=Math.floor(A/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(o))for(let m=0,g=d.length;m<g;m++){let A=d[m],p=o[A.materialIndex],x=Math.max(A.start,f.start),y=Math.min(l.count,Math.min(A.start+A.count,f.start+f.count));for(let b=x,M=y;b<M;b+=3){let T=b,E=b+1,I=b+2;i=co(this,p,e,n,c,h,u,T,E,I),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=A.materialIndex,t.push(i))}}else{let m=Math.max(0,f.start),g=Math.min(l.count,f.start+f.count);for(let A=m,p=g;A<p;A+=3){let x=A,y=A+1,b=A+2;i=co(this,o,e,n,c,h,u,x,y,b),i&&(i.faceIndex=Math.floor(A/3),t.push(i))}}}};function Pf(s,e,t,n,i,r,o,a){let l;if(e.side===wt?l=n.intersectTriangle(o,r,i,!0,a):l=n.intersectTriangle(i,r,o,e.side===Tn,a),l===null)return null;ao.copy(a),ao.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(ao);return c<t.near||c>t.far?null:{distance:c,point:ao.clone(),object:s}}function co(s,e,t,n,i,r,o,a,l,c){s.getVertexPosition(a,io),s.getVertexPosition(l,so),s.getVertexPosition(c,ro);let h=Pf(s,e,t,n,io,so,ro,Eh);if(h){let u=new R;jn.getBarycoord(Eh,io,so,ro,u),i&&(h.uv=jn.getInterpolatedAttribute(i,a,l,c,u,new Te)),r&&(h.uv1=jn.getInterpolatedAttribute(r,a,l,c,u,new Te)),o&&(h.normal=jn.getInterpolatedAttribute(o,a,l,c,u,new R),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new R,materialIndex:0};jn.getNormal(io,so,ro,d.normal),h.face=d,h.barycoord=u}return h}var nn=class s extends ht{constructor(e=1,t=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};let a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,t,e,o,r,0),m("z","y","x",1,-1,n,t,-e,o,r,1),m("x","z","y",1,1,e,n,t,i,o,2),m("x","z","y",1,-1,e,n,-t,i,o,3),m("x","y","z",1,-1,e,t,n,i,r,4),m("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new ke(c,3)),this.setAttribute("normal",new ke(h,3)),this.setAttribute("uv",new ke(u,2));function m(g,A,p,x,y,b,M,T,E,I,S){let _=b/E,P=M/I,U=b/2,k=M/2,V=T/2,q=E+1,z=I+1,$=0,H=0,ie=new R;for(let le=0;le<z;le++){let ve=le*P-k;for(let He=0;He<q;He++){let at=He*_-U;ie[g]=at*x,ie[A]=ve*y,ie[p]=V,c.push(ie.x,ie.y,ie.z),ie[g]=0,ie[A]=0,ie[p]=T>0?1:-1,h.push(ie.x,ie.y,ie.z),u.push(He/E),u.push(1-le/I),$+=1}}for(let le=0;le<I;le++)for(let ve=0;ve<E;ve++){let He=d+ve+q*le,at=d+ve+q*(le+1),ct=d+(ve+1)+q*(le+1),nt=d+(ve+1)+q*le;l.push(He,at,nt),l.push(at,ct,nt),H+=6}a.addGroup(f,H,S),f+=H,d+=$}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Wi(s){let e={};for(let t in s){e[t]={};for(let n in s[t]){let i=s[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Yt(s){let e={};for(let t=0;t<s.length;t++){let n=Wi(s[t]);for(let i in n)e[i]=n[i]}return e}function Ff(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function Jc(s){let e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ke.workingColorSpace}var Gu={clone:Wi,merge:Yt},Lf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Uf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Pt=class extends qt{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Lf,this.fragmentShader=Uf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Wi(e.uniforms),this.uniformsGroups=Ff(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let o=this.uniforms[i].value;o&&o.isTexture?t.uniforms[i]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[i]={type:"m4",value:o.toArray()}:t.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},hr=class extends ot{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Le,this.projectionMatrix=new Le,this.projectionMatrixInverse=new Le,this.coordinateSystem=Sn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},pi=new R,Ch=new Te,Rh=new Te,Ct=class extends hr{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Li*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(nr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Li*2*Math.atan(Math.tan(nr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){pi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(pi.x,pi.y).multiplyScalar(-e/pi.z),pi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(pi.x,pi.y).multiplyScalar(-e/pi.z)}getViewSize(e,t){return this.getViewBounds(e,Ch,Rh),t.subVectors(Rh,Ch)}setViewOffset(e,t,n,i,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(nr*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*i/l,t-=o.offsetY*n/c,i*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ls=-90,hs=1,Co=class extends ot{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Ct(ls,hs,e,t);i.layers=this.layers,this.add(i);let r=new Ct(ls,hs,e,t);r.layers=this.layers,this.add(r);let o=new Ct(ls,hs,e,t);o.layers=this.layers,this.add(o);let a=new Ct(ls,hs,e,t);a.layers=this.layers,this.add(a);let l=new Ct(ls,hs,e,t);l.layers=this.layers,this.add(l);let c=new Ct(ls,hs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Sn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===rr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,r),e.setRenderTarget(n,1,i),e.render(t,o),e.setRenderTarget(n,2,i),e.render(t,a),e.setRenderTarget(n,3,i),e.render(t,l),e.setRenderTarget(n,4,i),e.render(t,c),n.texture.generateMipmaps=g,e.setRenderTarget(n,5,i),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},ur=class extends It{constructor(e=[],t=Vi,n,i,r,o,a,l,c,h){super(e,t,n,i,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ro=class extends Dn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new ur(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new nn(5,5,5),r=new Pt({name:"CubemapFromEquirect",uniforms:Wi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:wt,blending:oi});r.uniforms.tEquirect.value=t;let o=new Ne(i,r),a=t.minFilter;return t.minFilter===En&&(t.minFilter=Jt),new Co(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,i);e.setRenderTarget(r)}},Ze=class extends ot{constructor(){super(),this.isGroup=!0,this.type="Group"}},Df={type:"move"},_s=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ze,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ze,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new R,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new R),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ze,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new R,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new R),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let g of e.hand.values()){let A=t.getJointPose(g,n),p=this._getHandJoint(c,g);A!==null&&(p.matrix.fromArray(A.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=A.radius),p.visible=A!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Df)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ze;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},dr=class s{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new he(e),this.density=t}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Di=class extends ot{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new pn,this.environmentIntensity=1,this.environmentRotation=new pn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Wn=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=So,this.updateRanges=[],this.version=0,this.uuid=wn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=wn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=wn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Zt=new R,Pn=class s{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Zt.fromBufferAttribute(this,t),Zt.applyMatrix4(e),this.setXYZ(t,Zt.x,Zt.y,Zt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Zt.fromBufferAttribute(this,t),Zt.applyNormalMatrix(e),this.setXYZ(t,Zt.x,Zt.y,Zt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Zt.fromBufferAttribute(this,t),Zt.transformDirection(e),this.setXYZ(t,Zt.x,Zt.y,Zt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Mn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=st(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Mn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Mn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Mn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Mn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=st(t,this.array),n=st(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=st(t,this.array),n=st(n,this.array),i=st(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=st(t,this.array),n=st(n,this.array),i=st(i,this.array),r=st(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new gt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Ms=class extends qt{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new he(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},us,Zs=new R,ds=new R,fs=new R,ps=new Te,Js=new Te,Vu=new Le,lo=new R,js=new R,ho=new R,Ih=new Te,Ac=new Te,Ph=new Te,fr=class extends ot{constructor(e=new Ms){if(super(),this.isSprite=!0,this.type="Sprite",us===void 0){us=new ht;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Wn(t,5);us.setIndex([0,1,2,0,2,3]),us.setAttribute("position",new Pn(n,3,0,!1)),us.setAttribute("uv",new Pn(n,2,3,!1))}this.geometry=us,this.material=e,this.center=new Te(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ds.setFromMatrixScale(this.matrixWorld),Vu.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),fs.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ds.multiplyScalar(-fs.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let o=this.center;uo(lo.set(-.5,-.5,0),fs,o,ds,i,r),uo(js.set(.5,-.5,0),fs,o,ds,i,r),uo(ho.set(.5,.5,0),fs,o,ds,i,r),Ih.set(0,0),Ac.set(1,0),Ph.set(1,1);let a=e.ray.intersectTriangle(lo,js,ho,!1,Zs);if(a===null&&(uo(js.set(-.5,.5,0),fs,o,ds,i,r),Ac.set(0,1),a=e.ray.intersectTriangle(lo,ho,js,!1,Zs),a===null))return;let l=e.ray.origin.distanceTo(Zs);l<e.near||l>e.far||t.push({distance:l,point:Zs.clone(),uv:jn.getInterpolation(Zs,lo,js,ho,Ih,Ac,Ph,new Te),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function uo(s,e,t,n,i,r){ps.subVectors(s,t).addScalar(.5).multiply(n),i!==void 0?(Js.x=r*ps.x-i*ps.y,Js.y=i*ps.x+r*ps.y):Js.copy(ps),s.copy(e),s.x+=Js.x,s.y+=Js.y,s.applyMatrix4(Vu)}var Fh=new R,Lh=new qe,Uh=new qe,Nf=new R,Dh=new Le,fo=new R,mc=new tn,Nh=new Le,gc=new Ui,pr=class extends Ne{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Mc,this.bindMatrix=new Le,this.bindMatrixInverse=new Le,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Wt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,fo),this.boundingBox.expandByPoint(fo)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new tn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,fo),this.boundingSphere.expandByPoint(fo)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),mc.copy(this.boundingSphere),mc.applyMatrix4(i),e.ray.intersectsSphere(mc)!==!1&&(Nh.copy(i).invert(),gc.copy(e.ray).applyMatrix4(Nh),!(this.boundingBox!==null&&gc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,gc)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new qe,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Mc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===wu?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;Lh.fromBufferAttribute(i.attributes.skinIndex,e),Uh.fromBufferAttribute(i.attributes.skinWeight,e),Fh.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let o=Uh.getComponent(r);if(o!==0){let a=Lh.getComponent(r);Dh.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(Nf.copy(Fh).applyMatrix4(Dh),o)}}return t.applyMatrix4(this.bindMatrixInverse)}},Ss=class extends ot{constructor(){super(),this.isBone=!0,this.type="Bone"}},Ar=class extends It{constructor(e=null,t=1,n=1,i,r,o,a,l,c=kt,h=kt,u,d){super(null,o,a,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Oh=new Le,Of=new Le,mr=class s{constructor(e=[],t=[]){this.uuid=wn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Le)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Le;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:Of;Oh.multiplyMatrices(a,t[r]),Oh.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Ar(t,e,e,hn,gn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let r=e.bones[n],o=t[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new Ss),this.bones.push(o),this.boneInverses.push(new Le().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){let o=t[i];e.bones.push(o.uuid);let a=n[i];e.boneInverses.push(a.toArray())}return e}},bi=class extends gt{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},As=new Le,kh=new Le,po=[],Bh=new Wt,kf=new Le,Qs=new Ne,$s=new tn,ei=class extends Ne{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new bi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,kf)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Wt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,As),Bh.copy(e.boundingBox).applyMatrix4(As),this.boundingBox.union(Bh)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new tn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,As),$s.copy(e.boundingSphere).applyMatrix4(As),this.boundingSphere.union($s)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(Qs.geometry=this.geometry,Qs.material=this.material,Qs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),$s.copy(this.boundingSphere),$s.applyMatrix4(n),e.ray.intersectsSphere($s)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,As),kh.multiplyMatrices(n,As),Qs.matrixWorld=kh,Qs.raycast(e,po);for(let o=0,a=po.length;o<a;o++){let l=po[o];l.instanceId=r,l.object=this,t.push(l)}po.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new bi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ar(new Float32Array(i*this.count),i,this.count,ia,gn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=i*e;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},bc=new R,Bf=new R,Gf=new De,Fn=class{constructor(e=new R(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=bc.subVectors(n,t).cross(Bf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(bc),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Gf.getNormalMatrix(e),i=this.coplanarPoint(bc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ei=new tn,Vf=new Te(.5,.5),Ao=new R,ws=class{constructor(e=new Fn,t=new Fn,n=new Fn,i=new Fn,r=new Fn,o=new Fn){this.planes=[e,t,n,i,r,o]}set(e,t,n,i,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Sn,n=!1){let i=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],m=r[8],g=r[9],A=r[10],p=r[11],x=r[12],y=r[13],b=r[14],M=r[15];if(i[0].setComponents(c-o,f-h,p-m,M-x).normalize(),i[1].setComponents(c+o,f+h,p+m,M+x).normalize(),i[2].setComponents(c+a,f+u,p+g,M+y).normalize(),i[3].setComponents(c-a,f-u,p-g,M-y).normalize(),n)i[4].setComponents(l,d,A,b).normalize(),i[5].setComponents(c-l,f-d,p-A,M-b).normalize();else if(i[4].setComponents(c-l,f-d,p-A,M-b).normalize(),t===Sn)i[5].setComponents(c+l,f+d,p+A,M+b).normalize();else if(t===rr)i[5].setComponents(l,d,A,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ei.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ei.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ei)}intersectsSprite(e){Ei.center.set(0,0,0);let t=Vf.distanceTo(e.center);return Ei.radius=.7071067811865476+t,Ei.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ei)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(Ao.x=i.normal.x>0?e.max.x:e.min.x,Ao.y=i.normal.y>0?e.max.y:e.min.y,Ao.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Ao)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Ts=class extends qt{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new he(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Io=new R,Po=new R,Gh=new Le,er=new Ui,mo=new tn,xc=new R,Vh=new R,Ni=class extends ot{constructor(e=new ht,t=new Ts){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)Io.fromBufferAttribute(t,i-1),Po.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Io.distanceTo(Po);e.setAttribute("lineDistance",new ke(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),mo.copy(n.boundingSphere),mo.applyMatrix4(i),mo.radius+=r,e.ray.intersectsSphere(mo)===!1)return;Gh.copy(i).invert(),er.copy(e.ray).applyMatrix4(Gh);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,o.start),m=Math.min(h.count,o.start+o.count);for(let g=f,A=m-1;g<A;g+=c){let p=h.getX(g),x=h.getX(g+1),y=go(this,e,er,l,p,x,g);y&&t.push(y)}if(this.isLineLoop){let g=h.getX(m-1),A=h.getX(f),p=go(this,e,er,l,g,A,m-1);p&&t.push(p)}}else{let f=Math.max(0,o.start),m=Math.min(d.count,o.start+o.count);for(let g=f,A=m-1;g<A;g+=c){let p=go(this,e,er,l,g,g+1,g);p&&t.push(p)}if(this.isLineLoop){let g=go(this,e,er,l,m-1,f,m-1);g&&t.push(g)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function go(s,e,t,n,i,r,o){let a=s.geometry.attributes.position;if(Io.fromBufferAttribute(a,i),Po.fromBufferAttribute(a,r),t.distanceSqToSegment(Io,Po,xc,Vh)>n)return;xc.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(xc);if(!(c<e.near||c>e.far))return{distance:c,point:Vh.clone().applyMatrix4(s.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:s}}var zh=new R,Hh=new R,gr=class extends Ni{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)zh.fromBufferAttribute(t,i),Hh.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+zh.distanceTo(Hh);e.setAttribute("lineDistance",new ke(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},br=class extends Ni{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Es=class extends qt{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new he(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Wh=new Le,Cc=new Ui,bo=new tn,xo=new R,xr=class extends ot{constructor(e=new ht,t=new Es){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),bo.copy(n.boundingSphere),bo.applyMatrix4(i),bo.radius+=r,e.ray.intersectsSphere(bo)===!1)return;Wh.copy(i).invert(),Cc.copy(e.ray).applyMatrix4(Wh);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let m=d,g=f;m<g;m++){let A=c.getX(m);xo.fromBufferAttribute(u,A),qh(xo,A,l,i,e,t,this)}}else{let d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let m=d,g=f;m<g;m++)xo.fromBufferAttribute(u,m),qh(xo,m,l,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function qh(s,e,t,n,i,r,o){let a=Cc.distanceSqToPoint(s);if(a<t){let l=new R;Cc.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var ti=class extends It{constructor(e,t,n,i,r,o,a,l,c){super(e,t,n,i,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},yr=class extends It{constructor(e,t,n=yi,i,r,o,a=kt,l=kt,c,h=bs,u=1){if(h!==bs&&h!==Ls)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,i,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new vs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},vr=class extends It{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var _r=class s extends ht{constructor(e=1,t=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);let r=[],o=[],a=[],l=[],c=new R,h=new Te;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=n+u/t*i;c.x=e*Math.cos(f),c.y=e*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/e+1)/2,h.y=(o[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ke(o,3)),this.setAttribute("normal",new ke(a,3)),this.setAttribute("uv",new ke(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Xt=class s extends ht{constructor(e=1,t=1,n=1,i=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],d=[],f=[],m=0,g=[],A=n/2,p=0;x(),o===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new ke(u,3)),this.setAttribute("normal",new ke(d,3)),this.setAttribute("uv",new ke(f,2));function x(){let b=new R,M=new R,T=0,E=(t-e)/n;for(let I=0;I<=r;I++){let S=[],_=I/r,P=_*(t-e)+e;for(let U=0;U<=i;U++){let k=U/i,V=k*l+a,q=Math.sin(V),z=Math.cos(V);M.x=P*q,M.y=-_*n+A,M.z=P*z,u.push(M.x,M.y,M.z),b.set(q,E,z).normalize(),d.push(b.x,b.y,b.z),f.push(k,1-_),S.push(m++)}g.push(S)}for(let I=0;I<i;I++)for(let S=0;S<r;S++){let _=g[S][I],P=g[S+1][I],U=g[S+1][I+1],k=g[S][I+1];(e>0||S!==0)&&(h.push(_,P,k),T+=3),(t>0||S!==r-1)&&(h.push(P,U,k),T+=3)}c.addGroup(p,T,0),p+=T}function y(b){let M=m,T=new Te,E=new R,I=0,S=b===!0?e:t,_=b===!0?1:-1;for(let U=1;U<=i;U++)u.push(0,A*_,0),d.push(0,_,0),f.push(.5,.5),m++;let P=m;for(let U=0;U<=i;U++){let V=U/i*l+a,q=Math.cos(V),z=Math.sin(V);E.x=S*z,E.y=A*_,E.z=S*q,u.push(E.x,E.y,E.z),d.push(0,_,0),T.x=q*.5+.5,T.y=z*.5*_+.5,f.push(T.x,T.y),m++}for(let U=0;U<i;U++){let k=M+U,V=P+U;b===!0?h.push(V,V+1,k):h.push(V+1,V,k),I+=3}c.addGroup(p,I,b===!0?1:2),p+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Fo=class s extends ht{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};let r=[],o=[];a(i),c(n),h(),this.setAttribute("position",new ke(r,3)),this.setAttribute("normal",new ke(r.slice(),3)),this.setAttribute("uv",new ke(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(x){let y=new R,b=new R,M=new R;for(let T=0;T<t.length;T+=3)f(t[T+0],y),f(t[T+1],b),f(t[T+2],M),l(y,b,M,x)}function l(x,y,b,M){let T=M+1,E=[];for(let I=0;I<=T;I++){E[I]=[];let S=x.clone().lerp(b,I/T),_=y.clone().lerp(b,I/T),P=T-I;for(let U=0;U<=P;U++)U===0&&I===T?E[I][U]=S:E[I][U]=S.clone().lerp(_,U/P)}for(let I=0;I<T;I++)for(let S=0;S<2*(T-I)-1;S++){let _=Math.floor(S/2);S%2===0?(d(E[I][_+1]),d(E[I+1][_]),d(E[I][_])):(d(E[I][_+1]),d(E[I+1][_+1]),d(E[I+1][_]))}}function c(x){let y=new R;for(let b=0;b<r.length;b+=3)y.x=r[b+0],y.y=r[b+1],y.z=r[b+2],y.normalize().multiplyScalar(x),r[b+0]=y.x,r[b+1]=y.y,r[b+2]=y.z}function h(){let x=new R;for(let y=0;y<r.length;y+=3){x.x=r[y+0],x.y=r[y+1],x.z=r[y+2];let b=A(x)/2/Math.PI+.5,M=p(x)/Math.PI+.5;o.push(b,1-M)}m(),u()}function u(){for(let x=0;x<o.length;x+=6){let y=o[x+0],b=o[x+2],M=o[x+4],T=Math.max(y,b,M),E=Math.min(y,b,M);T>.9&&E<.1&&(y<.2&&(o[x+0]+=1),b<.2&&(o[x+2]+=1),M<.2&&(o[x+4]+=1))}}function d(x){r.push(x.x,x.y,x.z)}function f(x,y){let b=x*3;y.x=e[b+0],y.y=e[b+1],y.z=e[b+2]}function m(){let x=new R,y=new R,b=new R,M=new R,T=new Te,E=new Te,I=new Te;for(let S=0,_=0;S<r.length;S+=9,_+=6){x.set(r[S+0],r[S+1],r[S+2]),y.set(r[S+3],r[S+4],r[S+5]),b.set(r[S+6],r[S+7],r[S+8]),T.set(o[_+0],o[_+1]),E.set(o[_+2],o[_+3]),I.set(o[_+4],o[_+5]),M.copy(x).add(y).add(b).divideScalar(3);let P=A(M);g(T,_+0,x,P),g(E,_+2,y,P),g(I,_+4,b,P)}}function g(x,y,b,M){M<0&&x.x===1&&(o[y]=x.x-1),b.x===0&&b.z===0&&(o[y]=M/2/Math.PI+.5)}function A(x){return Math.atan2(x.z,-x.x)}function p(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.vertices,e.indices,e.radius,e.details)}};var Oi=class s extends Fo{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new s(e.radius,e.detail)}};var Ft=class s extends ht{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(i),c=a+1,h=l+1,u=e/a,d=t/l,f=[],m=[],g=[],A=[];for(let p=0;p<h;p++){let x=p*d-o;for(let y=0;y<c;y++){let b=y*u-r;m.push(b,-x,0),g.push(0,0,1),A.push(y/a),A.push(1-p/l)}}for(let p=0;p<l;p++)for(let x=0;x<a;x++){let y=x+c*p,b=x+c*(p+1),M=x+1+c*(p+1),T=x+1+c*p;f.push(y,b,T),f.push(b,M,T)}this.setIndex(f),this.setAttribute("position",new ke(m,3)),this.setAttribute("normal",new ke(g,3)),this.setAttribute("uv",new ke(A,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}};var An=class s extends ht{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new R,d=new R,f=[],m=[],g=[],A=[];for(let p=0;p<=n;p++){let x=[],y=p/n,b=0;p===0&&o===0?b=.5/t:p===n&&l===Math.PI&&(b=-.5/t);for(let M=0;M<=t;M++){let T=M/t;u.x=-e*Math.cos(i+T*r)*Math.sin(o+y*a),u.y=e*Math.cos(o+y*a),u.z=e*Math.sin(i+T*r)*Math.sin(o+y*a),m.push(u.x,u.y,u.z),d.copy(u).normalize(),g.push(d.x,d.y,d.z),A.push(T+b,1-y),x.push(c++)}h.push(x)}for(let p=0;p<n;p++)for(let x=0;x<t;x++){let y=h[p][x+1],b=h[p][x],M=h[p+1][x],T=h[p+1][x+1];(p!==0||o>0)&&f.push(y,b,T),(p!==n-1||l<Math.PI)&&f.push(b,M,T)}this.setIndex(f),this.setAttribute("position",new ke(m,3)),this.setAttribute("normal",new ke(g,3)),this.setAttribute("uv",new ke(A,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var ki=class s extends ht{constructor(e=1,t=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);let o=[],a=[],l=[],c=[],h=new R,u=new R,d=new R;for(let f=0;f<=n;f++)for(let m=0;m<=i;m++){let g=m/i*r,A=f/n*Math.PI*2;u.x=(e+t*Math.cos(A))*Math.cos(g),u.y=(e+t*Math.cos(A))*Math.sin(g),u.z=t*Math.sin(A),a.push(u.x,u.y,u.z),h.x=e*Math.cos(g),h.y=e*Math.sin(g),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(m/i),c.push(f/n)}for(let f=1;f<=n;f++)for(let m=1;m<=i;m++){let g=(i+1)*f+m-1,A=(i+1)*(f-1)+m-1,p=(i+1)*(f-1)+m,x=(i+1)*f+m;o.push(g,A,x),o.push(A,p,x)}this.setIndex(o),this.setAttribute("position",new ke(a,3)),this.setAttribute("normal",new ke(l,3)),this.setAttribute("uv",new ke(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var pt=class extends qt{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new he(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new he(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Da,this.normalScale=new Te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},sn=class extends pt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Te(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return We(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new he(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new he(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new he(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Mr=class extends qt{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new he(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new he(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Da,this.normalScale=new Te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pn,this.combine=Zo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Lo=class extends qt{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Eu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Uo=class extends qt{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function yo(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function zf(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Hf(s){function e(i,r){return s[i]-s[r]}let t=s.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function Xh(s,e,t){let n=s.length,i=new s.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let l=0;l!==e;++l)i[o++]=s[a+l]}return i}function zu(s,e,t,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=s[i++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=s[i++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=s[i++];while(r!==void 0)}var ni=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=t[++n],e<i)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let o=0;o!==i;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Do=class extends ni{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Sc,endingEnd:Sc}}intervalChanged_(e,t,n){let i=this.parameterPositions,r=e-2,o=e+1,a=i[r],l=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case wc:r=e,a=2*t-n;break;case Tc:r=i.length-2,a=t+i[r]-i[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case wc:o=e,l=2*n-t;break;case Tc:o=1,l=n+i[1]-i[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-t)/(i-t),g=m*m,A=g*m,p=-d*A+2*d*g-d*m,x=(1+d)*A+(-1.5-2*d)*g+(-.5+d)*m+1,y=(-1-f)*A+(1.5+f)*g+.5*m,b=f*A-f*g;for(let M=0;M!==a;++M)r[M]=p*o[h+M]+x*o[c+M]+y*o[l+M]+b*o[u+M];return r}},No=class extends ni{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(i-t),u=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*u+o[l+d]*h;return r}},Oo=class extends ni{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},rn=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=yo(t,this.TimeBufferType),this.values=yo(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:yo(e.times,Array),values:yo(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Oo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new No(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Do(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Pi:t=this.InterpolantFactoryMethodDiscrete;break;case Fi:t=this.InterpolantFactoryMethodLinear;break;case vo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Pi;case this.InterpolantFactoryMethodLinear:return Fi;case this.InterpolantFactoryMethodSmooth:return vo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,r=0,o=i-1;for(;r!==i&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(i!==void 0&&zf(i))for(let a=0,l=i.length;a!==l;++a){let c=i[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===vo,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(i)l=!0;else{let u=a*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let g=t[u+m];if(g!==t[d+m]||g!==t[f+m]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,d=o*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};rn.prototype.ValueTypeName="";rn.prototype.TimeBufferType=Float32Array;rn.prototype.ValueBufferType=Float32Array;rn.prototype.DefaultInterpolation=Fi;var ii=class extends rn{constructor(e,t,n){super(e,t,n)}};ii.prototype.ValueTypeName="bool";ii.prototype.ValueBufferType=Array;ii.prototype.DefaultInterpolation=Pi;ii.prototype.InterpolantFactoryMethodLinear=void 0;ii.prototype.InterpolantFactoryMethodSmooth=void 0;var Sr=class extends rn{constructor(e,t,n,i){super(e,t,n,i)}};Sr.prototype.ValueTypeName="color";var Nn=class extends rn{constructor(e,t,n,i){super(e,t,n,i)}};Nn.prototype.ValueTypeName="number";var ko=class extends ni{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(i-t),c=e*a;for(let h=c+a;c!==h;c+=4)en.slerpFlat(r,0,o,c-a,o,c,l);return r}},On=class extends rn{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new ko(this.times,this.values,this.getValueSize(),e)}};On.prototype.ValueTypeName="quaternion";On.prototype.InterpolantFactoryMethodSmooth=void 0;var si=class extends rn{constructor(e,t,n){super(e,t,n)}};si.prototype.ValueTypeName="string";si.prototype.ValueBufferType=Array;si.prototype.DefaultInterpolation=Pi;si.prototype.InterpolantFactoryMethodLinear=void 0;si.prototype.InterpolantFactoryMethodSmooth=void 0;var kn=class extends rn{constructor(e,t,n,i){super(e,t,n,i)}};kn.prototype.ValueTypeName="vector";var wr=class{constructor(e="",t=-1,n=[],i=Tu){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=wn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(qf(n[o]).scale(i));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(rn.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let h=Hf(l);l=Xh(l,1,h),c=Xh(c,1,h),!i&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new Nn(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],h=c.name.match(r);if(h&&h.length>1){let u=h[1],d=i[u];d||(i[u]=d=[]),d.push(c)}}let o=[];for(let a in i)o.push(this.CreateFromMorphTargetSequence(a,i[a],t,n));return o}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,d,f,m,g){if(f.length!==0){let A=[],p=[];zu(f,A,p,m),A.length!==0&&g.push(new u(d,A,p))}},i=[],r=e.name||"default",o=e.fps||30,a=e.blendMode,l=e.length||-1,c=e.hierarchy||[];for(let u=0;u<c.length;u++){let d=c[u].keys;if(!(!d||d.length===0))if(d[0].morphTargets){let f={},m;for(m=0;m<d.length;m++)if(d[m].morphTargets)for(let g=0;g<d[m].morphTargets.length;g++)f[d[m].morphTargets[g]]=-1;for(let g in f){let A=[],p=[];for(let x=0;x!==d[m].morphTargets.length;++x){let y=d[m];A.push(y.time),p.push(y.morphTarget===g?1:0)}i.push(new Nn(".morphTargetInfluence["+g+"]",A,p))}l=f.length*o}else{let f=".bones["+t[u].name+"]";n(kn,f+".position",d,"pos",i),n(On,f+".quaternion",d,"rot",i),n(kn,f+".scale",d,"scl",i)}}return i.length===0?null:new this(r,l,i,a)}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Wf(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Nn;case"vector":case"vector2":case"vector3":case"vector4":return kn;case"color":return Sr;case"quaternion":return On;case"bool":case"boolean":return ii;case"string":return si}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function qf(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Wf(s.type);if(s.times===void 0){let t=[],n=[];zu(s.keys,t,n,"value"),s.times=t,s.values=n}return e.parse!==void 0?e.parse(s):new e(s.name,s.times,s.values,s.interpolation)}var Un={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(this.files[s]=e)},get:function(s){if(this.enabled!==!1)return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}},Bo=class{constructor(e,t,n){let i=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,r===!1&&i.onStart!==void 0&&i.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,a),o===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],m=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Hu=new Bo,Bn=class{constructor(e){this.manager=e!==void 0?e:Hu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Bn.DEFAULT_MATERIAL_NAME="__DEFAULT";var Jn={},Rc=class extends Error{constructor(e,t){super(e),this.response=t}},Cs=class extends Bn{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Un.get(`file:${e}`);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Jn[e]!==void 0){Jn[e].push({onLoad:t,onProgress:n,onError:i});return}Jn[e]=[],Jn[e].push({onLoad:t,onProgress:n,onError:i});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Jn[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,m=f!==0,g=0,A=new ReadableStream({start(p){x();function x(){u.read().then(({done:y,value:b})=>{if(y)p.close();else{g+=b.byteLength;let M=new ProgressEvent("progress",{lengthComputable:m,loaded:g,total:f});for(let T=0,E=h.length;T<E;T++){let I=h[T];I.onProgress&&I.onProgress(M)}p.enqueue(b),x()}},y=>{p.error(y)})}}});return new Response(A)}else throw new Rc(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return c.json();default:if(a==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(m=>f.decode(m))}}}).then(c=>{Un.add(`file:${e}`,c);let h=Jn[e];delete Jn[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Jn[e];if(h===void 0)throw this.manager.itemError(e),c;delete Jn[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var ms=new WeakMap,Go=class extends Bn{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Un.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let u=ms.get(o);u===void 0&&(u=[],ms.set(o,u)),u.push({onLoad:t,onError:i})}return o}let a=xs("img");function l(){h(),t&&t(this);let u=ms.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}ms.delete(this),r.manager.itemEnd(e)}function c(u){h(),i&&i(u),Un.remove(`image:${e}`);let d=ms.get(this)||[];for(let f=0;f<d.length;f++){let m=d[f];m.onError&&m.onError(u)}ms.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Un.add(`image:${e}`,a),r.manager.itemStart(e),a.src=e,a}};var Tr=class extends Bn{constructor(e){super(e)}load(e,t,n,i){let r=new It,o=new Go(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},Bi=class extends ot{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new he(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Er=class extends Bi{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ot.DEFAULT_UP),this.updateMatrix(),this.groundColor=new he(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},yc=new Le,Yh=new R,Kh=new R,Cr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Te(512,512),this.mapType=Cn,this.map=null,this.mapPass=null,this.matrix=new Le,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ws,this._frameExtents=new Te(1,1),this._viewportCount=1,this._viewports=[new qe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Yh.setFromMatrixPosition(e.matrixWorld),t.position.copy(Yh),Kh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Kh),t.updateMatrixWorld(),yc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(yc,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(yc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ic=class extends Cr{constructor(){super(new Ct(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Li*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Rr=class extends Bi{constructor(e,t,n=0,i=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(ot.DEFAULT_UP),this.updateMatrix(),this.target=new ot,this.distance=n,this.angle=i,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Ic}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Zh=new Le,tr=new R,vc=new R,Pc=class extends Cr{constructor(){super(new Ct(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Te(4,2),this._viewportCount=6,this._viewports=[new qe(2,1,1,1),new qe(0,1,1,1),new qe(3,1,1,1),new qe(1,1,1,1),new qe(3,0,1,1),new qe(1,0,1,1)],this._cubeDirections=[new R(1,0,0),new R(-1,0,0),new R(0,0,1),new R(0,0,-1),new R(0,1,0),new R(0,-1,0)],this._cubeUps=[new R(0,1,0),new R(0,1,0),new R(0,1,0),new R(0,1,0),new R(0,0,1),new R(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,i=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),tr.setFromMatrixPosition(e.matrixWorld),n.position.copy(tr),vc.copy(n.position),vc.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(vc),n.updateMatrixWorld(),i.makeTranslation(-tr.x,-tr.y,-tr.z),Zh.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Zh,n.coordinateSystem,n.reversedDepth)}},mn=class extends Bi{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Pc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Gi=class extends hr{constructor(e=-1,t=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-e,o=n+e,a=i+t,l=i-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Fc=class extends Cr{constructor(){super(new Gi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},xi=class extends Bi{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ot.DEFAULT_UP),this.updateMatrix(),this.target=new ot,this.shadow=new Fc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var ri=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var _c=new WeakMap,Ir=class extends Bn{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Un.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{if(_c.has(o)===!0)i&&i(_c.get(o)),r.manager.itemError(e),r.manager.itemEnd(e);else return t&&t(c),r.manager.itemEnd(e),c});return}return setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o}let a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Un.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){i&&i(c),_c.set(l,c),Un.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Un.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Vo=class extends Ct{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var jc="\\[\\]\\.:\\/",Xf=new RegExp("["+jc+"]","g"),Qc="[^"+jc+"]",Yf="[^"+jc.replace("\\.","")+"]",Kf=/((?:WC+[\/:])*)/.source.replace("WC",Qc),Zf=/(WCOD+)?/.source.replace("WCOD",Yf),Jf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Qc),jf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Qc),Qf=new RegExp("^"+Kf+Zf+Jf+jf+"$"),$f=["material","materials","bones","map"],Lc=class{constructor(e,t,n){let i=n||dt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},dt=class s{constructor(e,t,n){this.path=t,this.parsedPath=n||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,n):new s(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Xf,"")}static parseTrackName(e){let t=Qf.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);$f.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[i];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};dt.Composite=Lc;dt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};dt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};dt.prototype.GetterByBindingType=[dt.prototype._getValue_direct,dt.prototype._getValue_array,dt.prototype._getValue_arrayElement,dt.prototype._getValue_toArray];dt.prototype.SetterByBindingTypeAndVersioning=[[dt.prototype._setValue_direct,dt.prototype._setValue_direct_setNeedsUpdate,dt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[dt.prototype._setValue_array,dt.prototype._setValue_array_setNeedsUpdate,dt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[dt.prototype._setValue_arrayElement,dt.prototype._setValue_arrayElement_setNeedsUpdate,dt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[dt.prototype._setValue_fromArray,dt.prototype._setValue_fromArray_setNeedsUpdate,dt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Tb=new Float32Array(1);function $c(s,e,t,n){let i=ep(n);switch(t){case zc:return s*e;case ia:return s*e/i.components*i.byteLength;case sa:return s*e/i.components*i.byteLength;case Wc:return s*e*2/i.components*i.byteLength;case ra:return s*e*2/i.components*i.byteLength;case Hc:return s*e*3/i.components*i.byteLength;case hn:return s*e*4/i.components*i.byteLength;case oa:return s*e*4/i.components*i.byteLength;case Ur:case Dr:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Nr:case Or:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case ca:case ha:return Math.max(s,16)*Math.max(e,8)/4;case aa:case la:return Math.max(s,8)*Math.max(e,8)/2;case ua:case da:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case fa:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case pa:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Aa:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case ma:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case ga:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case ba:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case xa:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case ya:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case va:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case _a:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case Ma:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case Sa:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case wa:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case Ta:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case Ea:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case Ca:case Ra:case Ia:return Math.ceil(s/4)*Math.ceil(e/4)*16;case Pa:case Fa:return Math.ceil(s/4)*Math.ceil(e/4)*8;case La:case Ua:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ep(s){switch(s){case Cn:case kc:return{byteLength:1,components:1};case Is:case Bc:case Ps:return{byteLength:2,components:1};case ta:case na:return{byteLength:2,components:4};case yi:case ea:case gn:return{byteLength:4,components:1};case Gc:case Vc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function fd(){let s=null,e=!1,t=null,n=null;function i(r,o){t(r,o),n=s.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function ap(s){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(s.bindBuffer(c,a),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){let m=u[d],g=u[f];g.start<=m.start+m.count+1?m.count=Math.max(m.count,g.start+g.count-m.start):(++d,u[d]=g)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){let g=u[f];s.bufferSubData(c,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(s.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:i,remove:r,update:o}}var cp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,lp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,hp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,up=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,dp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,fp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,pp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ap=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,mp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,gp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,bp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,xp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,yp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,vp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,_p=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Mp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Sp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,wp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Tp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ep=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Cp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Rp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ip=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Pp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Fp=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Lp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Up=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Dp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Np=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Op=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,kp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Bp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Gp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Vp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,zp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Hp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Wp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,qp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Yp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Kp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Zp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Jp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,jp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Qp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,$p=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,eA=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,tA=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,nA=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,iA=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,sA=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,rA=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,oA=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,aA=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,cA=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lA=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,hA=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,uA=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dA=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,fA=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,pA=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,AA=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,mA=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,gA=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,bA=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,xA=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,yA=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,vA=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,_A=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,MA=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,SA=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wA=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,TA=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,EA=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,CA=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,RA=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,IA=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,PA=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,FA=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,LA=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,UA=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,DA=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,NA=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,OA=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,kA=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,BA=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,GA=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,VA=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,zA=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,HA=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,WA=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,qA=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,XA=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,YA=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,KA=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,ZA=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,JA=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,jA=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,QA=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,$A=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,em=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,tm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,nm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,im=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,sm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,rm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,om=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,am=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,cm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hm=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,um=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,dm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,pm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Am=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,mm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,gm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,bm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ym=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,vm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,_m=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Sm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Tm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Em=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Cm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Rm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Im=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Pm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Fm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Um=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Nm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Om=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,km=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Bm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Gm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ze={alphahash_fragment:cp,alphahash_pars_fragment:lp,alphamap_fragment:hp,alphamap_pars_fragment:up,alphatest_fragment:dp,alphatest_pars_fragment:fp,aomap_fragment:pp,aomap_pars_fragment:Ap,batching_pars_vertex:mp,batching_vertex:gp,begin_vertex:bp,beginnormal_vertex:xp,bsdfs:yp,iridescence_fragment:vp,bumpmap_pars_fragment:_p,clipping_planes_fragment:Mp,clipping_planes_pars_fragment:Sp,clipping_planes_pars_vertex:wp,clipping_planes_vertex:Tp,color_fragment:Ep,color_pars_fragment:Cp,color_pars_vertex:Rp,color_vertex:Ip,common:Pp,cube_uv_reflection_fragment:Fp,defaultnormal_vertex:Lp,displacementmap_pars_vertex:Up,displacementmap_vertex:Dp,emissivemap_fragment:Np,emissivemap_pars_fragment:Op,colorspace_fragment:kp,colorspace_pars_fragment:Bp,envmap_fragment:Gp,envmap_common_pars_fragment:Vp,envmap_pars_fragment:zp,envmap_pars_vertex:Hp,envmap_physical_pars_fragment:eA,envmap_vertex:Wp,fog_vertex:qp,fog_pars_vertex:Xp,fog_fragment:Yp,fog_pars_fragment:Kp,gradientmap_pars_fragment:Zp,lightmap_pars_fragment:Jp,lights_lambert_fragment:jp,lights_lambert_pars_fragment:Qp,lights_pars_begin:$p,lights_toon_fragment:tA,lights_toon_pars_fragment:nA,lights_phong_fragment:iA,lights_phong_pars_fragment:sA,lights_physical_fragment:rA,lights_physical_pars_fragment:oA,lights_fragment_begin:aA,lights_fragment_maps:cA,lights_fragment_end:lA,logdepthbuf_fragment:hA,logdepthbuf_pars_fragment:uA,logdepthbuf_pars_vertex:dA,logdepthbuf_vertex:fA,map_fragment:pA,map_pars_fragment:AA,map_particle_fragment:mA,map_particle_pars_fragment:gA,metalnessmap_fragment:bA,metalnessmap_pars_fragment:xA,morphinstance_vertex:yA,morphcolor_vertex:vA,morphnormal_vertex:_A,morphtarget_pars_vertex:MA,morphtarget_vertex:SA,normal_fragment_begin:wA,normal_fragment_maps:TA,normal_pars_fragment:EA,normal_pars_vertex:CA,normal_vertex:RA,normalmap_pars_fragment:IA,clearcoat_normal_fragment_begin:PA,clearcoat_normal_fragment_maps:FA,clearcoat_pars_fragment:LA,iridescence_pars_fragment:UA,opaque_fragment:DA,packing:NA,premultiplied_alpha_fragment:OA,project_vertex:kA,dithering_fragment:BA,dithering_pars_fragment:GA,roughnessmap_fragment:VA,roughnessmap_pars_fragment:zA,shadowmap_pars_fragment:HA,shadowmap_pars_vertex:WA,shadowmap_vertex:qA,shadowmask_pars_fragment:XA,skinbase_vertex:YA,skinning_pars_vertex:KA,skinning_vertex:ZA,skinnormal_vertex:JA,specularmap_fragment:jA,specularmap_pars_fragment:QA,tonemapping_fragment:$A,tonemapping_pars_fragment:em,transmission_fragment:tm,transmission_pars_fragment:nm,uv_pars_fragment:im,uv_pars_vertex:sm,uv_vertex:rm,worldpos_vertex:om,background_vert:am,background_frag:cm,backgroundCube_vert:lm,backgroundCube_frag:hm,cube_vert:um,cube_frag:dm,depth_vert:fm,depth_frag:pm,distanceRGBA_vert:Am,distanceRGBA_frag:mm,equirect_vert:gm,equirect_frag:bm,linedashed_vert:xm,linedashed_frag:ym,meshbasic_vert:vm,meshbasic_frag:_m,meshlambert_vert:Mm,meshlambert_frag:Sm,meshmatcap_vert:wm,meshmatcap_frag:Tm,meshnormal_vert:Em,meshnormal_frag:Cm,meshphong_vert:Rm,meshphong_frag:Im,meshphysical_vert:Pm,meshphysical_frag:Fm,meshtoon_vert:Lm,meshtoon_frag:Um,points_vert:Dm,points_frag:Nm,shadow_vert:Om,shadow_frag:km,sprite_vert:Bm,sprite_frag:Gm},re={common:{diffuse:{value:new he(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new De},alphaMap:{value:null},alphaMapTransform:{value:new De},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new De}},envmap:{envMap:{value:null},envMapRotation:{value:new De},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new De}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new De}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new De},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new De},normalScale:{value:new Te(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new De},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new De}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new De}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new De}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new he(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new he(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new De},alphaTest:{value:0},uvTransform:{value:new De}},sprite:{diffuse:{value:new he(16777215)},opacity:{value:1},center:{value:new Te(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new De},alphaMap:{value:null},alphaMapTransform:{value:new De},alphaTest:{value:0}}},Vn={basic:{uniforms:Yt([re.common,re.specularmap,re.envmap,re.aomap,re.lightmap,re.fog]),vertexShader:ze.meshbasic_vert,fragmentShader:ze.meshbasic_frag},lambert:{uniforms:Yt([re.common,re.specularmap,re.envmap,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.fog,re.lights,{emissive:{value:new he(0)}}]),vertexShader:ze.meshlambert_vert,fragmentShader:ze.meshlambert_frag},phong:{uniforms:Yt([re.common,re.specularmap,re.envmap,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.fog,re.lights,{emissive:{value:new he(0)},specular:{value:new he(1118481)},shininess:{value:30}}]),vertexShader:ze.meshphong_vert,fragmentShader:ze.meshphong_frag},standard:{uniforms:Yt([re.common,re.envmap,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.roughnessmap,re.metalnessmap,re.fog,re.lights,{emissive:{value:new he(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag},toon:{uniforms:Yt([re.common,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.gradientmap,re.fog,re.lights,{emissive:{value:new he(0)}}]),vertexShader:ze.meshtoon_vert,fragmentShader:ze.meshtoon_frag},matcap:{uniforms:Yt([re.common,re.bumpmap,re.normalmap,re.displacementmap,re.fog,{matcap:{value:null}}]),vertexShader:ze.meshmatcap_vert,fragmentShader:ze.meshmatcap_frag},points:{uniforms:Yt([re.points,re.fog]),vertexShader:ze.points_vert,fragmentShader:ze.points_frag},dashed:{uniforms:Yt([re.common,re.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ze.linedashed_vert,fragmentShader:ze.linedashed_frag},depth:{uniforms:Yt([re.common,re.displacementmap]),vertexShader:ze.depth_vert,fragmentShader:ze.depth_frag},normal:{uniforms:Yt([re.common,re.bumpmap,re.normalmap,re.displacementmap,{opacity:{value:1}}]),vertexShader:ze.meshnormal_vert,fragmentShader:ze.meshnormal_frag},sprite:{uniforms:Yt([re.sprite,re.fog]),vertexShader:ze.sprite_vert,fragmentShader:ze.sprite_frag},background:{uniforms:{uvTransform:{value:new De},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ze.background_vert,fragmentShader:ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new De}},vertexShader:ze.backgroundCube_vert,fragmentShader:ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ze.cube_vert,fragmentShader:ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ze.equirect_vert,fragmentShader:ze.equirect_frag},distanceRGBA:{uniforms:Yt([re.common,re.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ze.distanceRGBA_vert,fragmentShader:ze.distanceRGBA_frag},shadow:{uniforms:Yt([re.lights,re.fog,{color:{value:new he(0)},opacity:{value:1}}]),vertexShader:ze.shadow_vert,fragmentShader:ze.shadow_frag}};Vn.physical={uniforms:Yt([Vn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new De},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new De},clearcoatNormalScale:{value:new Te(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new De},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new De},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new De},sheen:{value:0},sheenColor:{value:new he(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new De},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new De},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new De},transmissionSamplerSize:{value:new Te},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new De},attenuationDistance:{value:0},attenuationColor:{value:new he(0)},specularColor:{value:new he(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new De},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new De},anisotropyVector:{value:new Te},anisotropyMap:{value:null},anisotropyMapTransform:{value:new De}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag};var Na={r:0,b:0,g:0},qi=new pn,Vm=new Le;function zm(s,e,t,n,i,r,o){let a=new he(0),l=r===!0?0:1,c,h,u=null,d=0,f=null;function m(y){let b=y.isScene===!0?y.background:null;return b&&b.isTexture&&(b=(y.backgroundBlurriness>0?t:e).get(b)),b}function g(y){let b=!1,M=m(y);M===null?p(a,l):M&&M.isColor&&(p(M,1),b=!0);let T=s.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,o):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(s.autoClear||b)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function A(y,b){let M=m(b);M&&(M.isCubeTexture||M.mapping===Lr)?(h===void 0&&(h=new Ne(new nn(1,1,1),new Pt({name:"BackgroundCubeMaterial",uniforms:Wi(Vn.backgroundCube.uniforms),vertexShader:Vn.backgroundCube.vertexShader,fragmentShader:Vn.backgroundCube.fragmentShader,side:wt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,E,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),qi.copy(b.backgroundRotation),qi.x*=-1,qi.y*=-1,qi.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(qi.y*=-1,qi.z*=-1),h.material.uniforms.envMap.value=M,h.material.uniforms.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Vm.makeRotationFromEuler(qi)),h.material.toneMapped=Ke.getTransfer(M.colorSpace)!==rt,(u!==M||d!==M.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,u=M,d=M.version,f=s.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new Ne(new Ft(2,2),new Pt({name:"BackgroundMaterial",uniforms:Wi(Vn.background.uniforms),vertexShader:Vn.background.vertexShader,fragmentShader:Vn.background.fragmentShader,side:Tn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=Ke.getTransfer(M.colorSpace)!==rt,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(u!==M||d!==M.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,u=M,d=M.version,f=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function p(y,b){y.getRGB(Na,Jc(s)),n.buffers.color.setClear(Na.r,Na.g,Na.b,b,o)}function x(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,b=1){a.set(y),l=b,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,p(a,l)},render:g,addToRenderList:A,dispose:x}}function Hm(s,e){let t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null),r=i,o=!1;function a(_,P,U,k,V){let q=!1,z=u(k,U,P);r!==z&&(r=z,c(r.object)),q=f(_,k,U,V),q&&m(_,k,U,V),V!==null&&e.update(V,s.ELEMENT_ARRAY_BUFFER),(q||o)&&(o=!1,b(_,P,U,k),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function l(){return s.createVertexArray()}function c(_){return s.bindVertexArray(_)}function h(_){return s.deleteVertexArray(_)}function u(_,P,U){let k=U.wireframe===!0,V=n[_.id];V===void 0&&(V={},n[_.id]=V);let q=V[P.id];q===void 0&&(q={},V[P.id]=q);let z=q[k];return z===void 0&&(z=d(l()),q[k]=z),z}function d(_){let P=[],U=[],k=[];for(let V=0;V<t;V++)P[V]=0,U[V]=0,k[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:U,attributeDivisors:k,object:_,attributes:{},index:null}}function f(_,P,U,k){let V=r.attributes,q=P.attributes,z=0,$=U.getAttributes();for(let H in $)if($[H].location>=0){let le=V[H],ve=q[H];if(ve===void 0&&(H==="instanceMatrix"&&_.instanceMatrix&&(ve=_.instanceMatrix),H==="instanceColor"&&_.instanceColor&&(ve=_.instanceColor)),le===void 0||le.attribute!==ve||ve&&le.data!==ve.data)return!0;z++}return r.attributesNum!==z||r.index!==k}function m(_,P,U,k){let V={},q=P.attributes,z=0,$=U.getAttributes();for(let H in $)if($[H].location>=0){let le=q[H];le===void 0&&(H==="instanceMatrix"&&_.instanceMatrix&&(le=_.instanceMatrix),H==="instanceColor"&&_.instanceColor&&(le=_.instanceColor));let ve={};ve.attribute=le,le&&le.data&&(ve.data=le.data),V[H]=ve,z++}r.attributes=V,r.attributesNum=z,r.index=k}function g(){let _=r.newAttributes;for(let P=0,U=_.length;P<U;P++)_[P]=0}function A(_){p(_,0)}function p(_,P){let U=r.newAttributes,k=r.enabledAttributes,V=r.attributeDivisors;U[_]=1,k[_]===0&&(s.enableVertexAttribArray(_),k[_]=1),V[_]!==P&&(s.vertexAttribDivisor(_,P),V[_]=P)}function x(){let _=r.newAttributes,P=r.enabledAttributes;for(let U=0,k=P.length;U<k;U++)P[U]!==_[U]&&(s.disableVertexAttribArray(U),P[U]=0)}function y(_,P,U,k,V,q,z){z===!0?s.vertexAttribIPointer(_,P,U,V,q):s.vertexAttribPointer(_,P,U,k,V,q)}function b(_,P,U,k){g();let V=k.attributes,q=U.getAttributes(),z=P.defaultAttributeValues;for(let $ in q){let H=q[$];if(H.location>=0){let ie=V[$];if(ie===void 0&&($==="instanceMatrix"&&_.instanceMatrix&&(ie=_.instanceMatrix),$==="instanceColor"&&_.instanceColor&&(ie=_.instanceColor)),ie!==void 0){let le=ie.normalized,ve=ie.itemSize,He=e.get(ie);if(He===void 0)continue;let at=He.buffer,ct=He.type,nt=He.bytesPerElement,Y=ct===s.INT||ct===s.UNSIGNED_INT||ie.gpuType===ea;if(ie.isInterleavedBufferAttribute){let J=ie.data,fe=J.stride,Ue=ie.offset;if(J.isInstancedInterleavedBuffer){for(let Se=0;Se<H.locationSize;Se++)p(H.location+Se,J.meshPerAttribute);_.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let Se=0;Se<H.locationSize;Se++)A(H.location+Se);s.bindBuffer(s.ARRAY_BUFFER,at);for(let Se=0;Se<H.locationSize;Se++)y(H.location+Se,ve/H.locationSize,ct,le,fe*nt,(Ue+ve/H.locationSize*Se)*nt,Y)}else{if(ie.isInstancedBufferAttribute){for(let J=0;J<H.locationSize;J++)p(H.location+J,ie.meshPerAttribute);_.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let J=0;J<H.locationSize;J++)A(H.location+J);s.bindBuffer(s.ARRAY_BUFFER,at);for(let J=0;J<H.locationSize;J++)y(H.location+J,ve/H.locationSize,ct,le,ve*nt,ve/H.locationSize*J*nt,Y)}}else if(z!==void 0){let le=z[$];if(le!==void 0)switch(le.length){case 2:s.vertexAttrib2fv(H.location,le);break;case 3:s.vertexAttrib3fv(H.location,le);break;case 4:s.vertexAttrib4fv(H.location,le);break;default:s.vertexAttrib1fv(H.location,le)}}}}x()}function M(){I();for(let _ in n){let P=n[_];for(let U in P){let k=P[U];for(let V in k)h(k[V].object),delete k[V];delete P[U]}delete n[_]}}function T(_){if(n[_.id]===void 0)return;let P=n[_.id];for(let U in P){let k=P[U];for(let V in k)h(k[V].object),delete k[V];delete P[U]}delete n[_.id]}function E(_){for(let P in n){let U=n[P];if(U[_.id]===void 0)continue;let k=U[_.id];for(let V in k)h(k[V].object),delete k[V];delete U[_.id]}}function I(){S(),o=!0,r!==i&&(r=i,c(r.object))}function S(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:I,resetDefaultState:S,dispose:M,releaseStatesOfGeometry:T,releaseStatesOfProgram:E,initAttributes:g,enableAttribute:A,disableUnusedAttributes:x}}function Wm(s,e,t){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),t.update(h,n,1)}function o(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function a(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let m=0;m<u;m++)f+=h[m];t.update(f,n,1)}function l(c,h,u,d){if(u===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let m=0;m<c.length;m++)o(c[m],h[m],d[m]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let m=0;for(let g=0;g<u;g++)m+=h[g]*d[g];t.update(m,n,1)}}this.setMode=i,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function qm(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){let E=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(E){return!(E!==hn&&n.convert(E)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){let I=E===Ps&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==Cn&&n.convert(E)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==gn&&!I)}function l(E){if(E==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_TEXTURE_SIZE),A=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),x=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),y=s.getParameter(s.MAX_VARYING_VECTORS),b=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),M=m>0,T=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:g,maxCubemapSize:A,maxAttributes:p,maxVertexUniforms:x,maxVaryings:y,maxFragmentUniforms:b,vertexTextures:M,maxSamples:T}}function Xm(s){let e=this,t=null,n=0,i=!1,r=!1,o=new Fn,a=new De,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,g=u.clipIntersection,A=u.clipShadows,p=s.get(u);if(!i||m===null||m.length===0||r&&!A)r?h(null):c();else{let x=r?0:n,y=x*4,b=p.clippingState||null;l.value=b,b=h(m,d,y,f);for(let M=0;M!==y;++M)b[M]=t[M];p.clippingState=b,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,m){let g=u!==null?u.length:0,A=null;if(g!==0){if(A=l.value,m!==!0||A===null){let p=f+g*4,x=d.matrixWorldInverse;a.getNormalMatrix(x),(A===null||A.length<p)&&(A=new Float32Array(p));for(let y=0,b=f;y!==g;++y,b+=4)o.copy(u[y]).applyMatrix4(x,a),o.normal.toArray(A,b),A[b+3]=o.constant}l.value=A,l.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,A}}function Ym(s){let e=new WeakMap;function t(o,a){return a===jo?o.mapping=Vi:a===Qo&&(o.mapping=zi),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===jo||a===Qo)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new Ro(l.height);return c.fromEquirectangularTexture(s,o),e.set(o,c),o.addEventListener("dispose",i),t(c.texture,o.mapping)}else return null}}return o}function i(o){let a=o.target;a.removeEventListener("dispose",i);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var Ns=4,Wu=[.125,.215,.35,.446,.526,.582],Ki=20,el=new Gi,qu=new he,tl=null,nl=0,il=0,sl=!1,Yi=(1+Math.sqrt(5))/2,Ds=1/Yi,Xu=[new R(-Yi,Ds,0),new R(Yi,Ds,0),new R(-Ds,0,Yi),new R(Ds,0,Yi),new R(0,Yi,-Ds),new R(0,Yi,Ds),new R(-1,1,-1),new R(1,1,-1),new R(-1,1,1),new R(1,1,1)],Km=new R,ks=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100,r={}){let{size:o=256,position:a=Km}=r;tl=this._renderer.getRenderTarget(),nl=this._renderer.getActiveCubeFace(),il=this._renderer.getActiveMipmapLevel(),sl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,i,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Zu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ku(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(tl,nl,il),this._renderer.xr.enabled=sl,e.scissorTest=!1,Oa(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Vi||e.mapping===zi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),tl=this._renderer.getRenderTarget(),nl=this._renderer.getActiveCubeFace(),il=this._renderer.getActiveMipmapLevel(),sl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Jt,minFilter:Jt,generateMipmaps:!1,type:Ps,format:hn,colorSpace:Bt,depthBuffer:!1},i=Yu(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Yu(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Zm(r)),this._blurMaterial=Jm(r,e,t)}return i}_compileMaterial(e){let t=new Ne(this._lodPlanes[0],e);this._renderer.compile(t,el)}_sceneToCubeUV(e,t,n,i,r){let l=new Ct(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(qu),u.toneMapping=ai,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(i),u.clearDepth(),u.setRenderTarget(null));let g=new Gt({name:"PMREM.Background",side:wt,depthWrite:!1,depthTest:!1}),A=new Ne(new nn,g),p=!1,x=e.background;x?x.isColor&&(g.color.copy(x),e.background=null,p=!0):(g.color.copy(qu),p=!0);for(let y=0;y<6;y++){let b=y%3;b===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[y],r.y,r.z)):b===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[y]));let M=this._cubeSize;Oa(i,b*M,y>2?M:0,M,M),u.setRenderTarget(i),p&&u.render(A,l),u.render(e,l)}A.geometry.dispose(),A.material.dispose(),u.toneMapping=f,u.autoClear=d,e.background=x}_textureToCubeUV(e,t){let n=this._renderer,i=e.mapping===Vi||e.mapping===zi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Zu()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ku());let r=i?this._cubemapMaterial:this._equirectMaterial,o=new Ne(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;Oa(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,el)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let i=this._lodPlanes.length;for(let r=1;r<i;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Xu[(i-r-1)%Xu.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,i,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,i,"latitudinal",r),this._halfBlur(o,e,n,n,i,"longitudinal",r)}_halfBlur(e,t,n,i,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Ne(this._lodPlanes[i],c),d=c.uniforms,f=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Ki-1),g=r/m,A=isFinite(r)?1+Math.floor(h*g):Ki;A>Ki&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${A} samples when the maximum is set to ${Ki}`);let p=[],x=0;for(let E=0;E<Ki;++E){let I=E/g,S=Math.exp(-I*I/2);p.push(S),E===0?x+=S:E<A&&(x+=2*S)}for(let E=0;E<p.length;E++)p[E]=p[E]/x;d.envMap.value=e.texture,d.samples.value=A,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:y}=this;d.dTheta.value=m,d.mipInt.value=y-n;let b=this._sizeLods[i],M=3*b*(i>y-Ns?i-y+Ns:0),T=4*(this._cubeSize-b);Oa(t,M,T,3*b,2*b),l.setRenderTarget(t),l.render(u,el)}};function Zm(s){let e=[],t=[],n=[],i=s,r=s-Ns+1+Wu.length;for(let o=0;o<r;o++){let a=Math.pow(2,i);t.push(a);let l=1/a;o>s-Ns?l=Wu[o-s+Ns-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,m=6,g=3,A=2,p=1,x=new Float32Array(g*m*f),y=new Float32Array(A*m*f),b=new Float32Array(p*m*f);for(let T=0;T<f;T++){let E=T%3*2/3-1,I=T>2?0:-1,S=[E,I,0,E+2/3,I,0,E+2/3,I+1,0,E,I,0,E+2/3,I+1,0,E,I+1,0];x.set(S,g*m*T),y.set(d,A*m*T);let _=[T,T,T,T,T,T];b.set(_,p*m*T)}let M=new ht;M.setAttribute("position",new gt(x,g)),M.setAttribute("uv",new gt(y,A)),M.setAttribute("faceIndex",new gt(b,p)),e.push(M),i>Ns&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Yu(s,e,t){let n=new Dn(s,e,t);return n.texture.mapping=Lr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Oa(s,e,t,n,i){s.viewport.set(e,t,n,i),s.scissor.set(e,t,n,i)}function Jm(s,e,t){let n=new Float32Array(Ki),i=new R(0,1,0);return new Pt({name:"SphericalGaussianBlur",defines:{n:Ki,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:pl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:oi,depthTest:!1,depthWrite:!1})}function Ku(){return new Pt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:pl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:oi,depthTest:!1,depthWrite:!1})}function Zu(){return new Pt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:pl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:oi,depthTest:!1,depthWrite:!1})}function pl(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function jm(s){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===jo||l===Qo,h=l===Vi||l===zi;if(c||h){let u=e.get(a),d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return t===null&&(t=new ks(s)),u=c?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let f=a.image;return c&&f&&f.height>0||h&&f&&i(f)?(t===null&&(t=new ks(s)),u=c?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function i(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function Qm(s){let e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let i=t(n);return i===null&&ys("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function $m(s,e,t,n){let i={},r=new WeakMap;function o(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let m in d.attributes)e.remove(d.attributes[m]);d.removeEventListener("dispose",o),delete i[d.id];let f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(u,d){return i[d.id]===!0||(d.addEventListener("dispose",o),i[d.id]=!0,t.memory.geometries++),d}function l(u){let d=u.attributes;for(let f in d)e.update(d[f],s.ARRAY_BUFFER)}function c(u){let d=[],f=u.index,m=u.attributes.position,g=0;if(f!==null){let x=f.array;g=f.version;for(let y=0,b=x.length;y<b;y+=3){let M=x[y+0],T=x[y+1],E=x[y+2];d.push(M,T,T,E,E,M)}}else if(m!==void 0){let x=m.array;g=m.version;for(let y=0,b=x.length/3-1;y<b;y+=3){let M=y+0,T=y+1,E=y+2;d.push(M,T,T,E,E,M)}}else return;let A=new(Zc(d)?lr:cr)(d,1);A.version=g;let p=r.get(u);p&&e.remove(p),r.set(u,A)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function eg(s,e,t){let n;function i(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,f){s.drawElements(n,f,r,d*o),t.update(f,n,1)}function c(d,f,m){m!==0&&(s.drawElementsInstanced(n,f,r,d*o,m),t.update(f,n,m))}function h(d,f,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,m);let A=0;for(let p=0;p<m;p++)A+=f[p];t.update(A,n,1)}function u(d,f,m,g){if(m===0)return;let A=e.get("WEBGL_multi_draw");if(A===null)for(let p=0;p<d.length;p++)c(d[p]/o,f[p],g[p]);else{A.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,g,0,m);let p=0;for(let x=0;x<m;x++)p+=f[x]*g[x];t.update(p,n,1)}}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function tg(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case s.TRIANGLES:t.triangles+=a*(r/3);break;case s.LINES:t.lines+=a*(r/2);break;case s.LINE_STRIP:t.lines+=a*(r-1);break;case s.LINE_LOOP:t.lines+=a*r;break;case s.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function ng(s,e,t){let n=new WeakMap,i=new qe;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let S=function(){E.dispose(),n.delete(a),a.removeEventListener("dispose",S)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,A=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],x=a.morphAttributes.color||[],y=0;f===!0&&(y=1),m===!0&&(y=2),g===!0&&(y=3);let b=a.attributes.position.count*y,M=1;b>e.maxTextureSize&&(M=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let T=hh(a,b*M*4*u),E=new or(T,b,M,u);E.type=gn,E.needsUpdate=!0;let I=y*4;for(let _=0;_<u;_++){let P=A[_],U=p[_],k=x[_],V=b*M*4*_;for(let q=0;q<P.count;q++){let z=q*I;f===!0&&(i.fromBufferAttribute(P,q),T[V+z+0]=i.x,T[V+z+1]=i.y,T[V+z+2]=i.z,T[V+z+3]=0),m===!0&&(i.fromBufferAttribute(U,q),T[V+z+4]=i.x,T[V+z+5]=i.y,T[V+z+6]=i.z,T[V+z+7]=0),g===!0&&(i.fromBufferAttribute(k,q),T[V+z+8]=i.x,T[V+z+9]=i.y,T[V+z+10]=i.z,T[V+z+11]=k.itemSize===4?i.w:1)}}uh(a,T,b,M,u,y),d={count:u,texture:E,size:new Te(b,M)},n.set(a,d),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,t);else{let f=0;for(let g=0;g<c.length;g++)f+=c[g];let m=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function ig(s,e,t,n){let i=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=e.get(l,h);if(i.get(u)!==c&&(e.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),i.get(l)!==c&&(t.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;i.get(d)!==c&&(d.update(),i.set(d,c))}return u}function o(){i=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}var pd=new It,Ju=new yr(1,1),Ad=new or,md=new Eo,gd=new ur,ju=[],Qu=[],$u=new Float32Array(16),ed=new Float32Array(9),td=new Float32Array(4);function Bs(s,e,t){let n=s[0];if(n<=0||n>0)return s;let i=e*t,r=ju[i];if(r===void 0&&(r=new Float32Array(i),ju[i]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,s[o].toArray(r,a)}return r}function Lt(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function Ut(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function Ga(s,e){let t=Qu[e];t===void 0&&(t=new Int32Array(e),Qu[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function sg(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function rg(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;s.uniform2fv(this.addr,e),Ut(t,e)}}function og(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Lt(t,e))return;s.uniform3fv(this.addr,e),Ut(t,e)}}function ag(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;s.uniform4fv(this.addr,e),Ut(t,e)}}function cg(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Lt(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Ut(t,e)}else{if(Lt(t,n))return;td.set(n),s.uniformMatrix2fv(this.addr,!1,td),Ut(t,n)}}function lg(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Lt(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Ut(t,e)}else{if(Lt(t,n))return;ed.set(n),s.uniformMatrix3fv(this.addr,!1,ed),Ut(t,n)}}function hg(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Lt(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Ut(t,e)}else{if(Lt(t,n))return;$u.set(n),s.uniformMatrix4fv(this.addr,!1,$u),Ut(t,n)}}function ug(s,e){let t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function dg(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;s.uniform2iv(this.addr,e),Ut(t,e)}}function fg(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Lt(t,e))return;s.uniform3iv(this.addr,e),Ut(t,e)}}function pg(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;s.uniform4iv(this.addr,e),Ut(t,e)}}function Ag(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function mg(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;s.uniform2uiv(this.addr,e),Ut(t,e)}}function gg(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Lt(t,e))return;s.uniform3uiv(this.addr,e),Ut(t,e)}}function bg(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;s.uniform4uiv(this.addr,e),Ut(t,e)}}function xg(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(Ju.compareFunction=Xc,r=Ju):r=pd,t.setTexture2D(e||r,i)}function yg(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||md,i)}function vg(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||gd,i)}function _g(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||Ad,i)}function Mg(s){switch(s){case 5126:return sg;case 35664:return rg;case 35665:return og;case 35666:return ag;case 35674:return cg;case 35675:return lg;case 35676:return hg;case 5124:case 35670:return ug;case 35667:case 35671:return dg;case 35668:case 35672:return fg;case 35669:case 35673:return pg;case 5125:return Ag;case 36294:return mg;case 36295:return gg;case 36296:return bg;case 35678:case 36198:case 36298:case 36306:case 35682:return xg;case 35679:case 36299:case 36307:return yg;case 35680:case 36300:case 36308:case 36293:return vg;case 36289:case 36303:case 36311:case 36292:return _g}}function Sg(s,e){s.uniform1fv(this.addr,e)}function wg(s,e){let t=Bs(e,this.size,2);s.uniform2fv(this.addr,t)}function Tg(s,e){let t=Bs(e,this.size,3);s.uniform3fv(this.addr,t)}function Eg(s,e){let t=Bs(e,this.size,4);s.uniform4fv(this.addr,t)}function Cg(s,e){let t=Bs(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function Rg(s,e){let t=Bs(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function Ig(s,e){let t=Bs(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function Pg(s,e){s.uniform1iv(this.addr,e)}function Fg(s,e){s.uniform2iv(this.addr,e)}function Lg(s,e){s.uniform3iv(this.addr,e)}function Ug(s,e){s.uniform4iv(this.addr,e)}function Dg(s,e){s.uniform1uiv(this.addr,e)}function Ng(s,e){s.uniform2uiv(this.addr,e)}function Og(s,e){s.uniform3uiv(this.addr,e)}function kg(s,e){s.uniform4uiv(this.addr,e)}function Bg(s,e,t){let n=this.cache,i=e.length,r=Ga(t,i);Lt(n,r)||(s.uniform1iv(this.addr,r),Ut(n,r));for(let o=0;o!==i;++o)t.setTexture2D(e[o]||pd,r[o])}function Gg(s,e,t){let n=this.cache,i=e.length,r=Ga(t,i);Lt(n,r)||(s.uniform1iv(this.addr,r),Ut(n,r));for(let o=0;o!==i;++o)t.setTexture3D(e[o]||md,r[o])}function Vg(s,e,t){let n=this.cache,i=e.length,r=Ga(t,i);Lt(n,r)||(s.uniform1iv(this.addr,r),Ut(n,r));for(let o=0;o!==i;++o)t.setTextureCube(e[o]||gd,r[o])}function zg(s,e,t){let n=this.cache,i=e.length,r=Ga(t,i);Lt(n,r)||(s.uniform1iv(this.addr,r),Ut(n,r));for(let o=0;o!==i;++o)t.setTexture2DArray(e[o]||Ad,r[o])}function Hg(s){switch(s){case 5126:return Sg;case 35664:return wg;case 35665:return Tg;case 35666:return Eg;case 35674:return Cg;case 35675:return Rg;case 35676:return Ig;case 5124:case 35670:return Pg;case 35667:case 35671:return Fg;case 35668:case 35672:return Lg;case 35669:case 35673:return Ug;case 5125:return Dg;case 36294:return Ng;case 36295:return Og;case 36296:return kg;case 35678:case 36198:case 36298:case 36306:case 35682:return Bg;case 35679:case 36299:case 36307:return Gg;case 35680:case 36300:case 36308:case 36293:return Vg;case 36289:case 36303:case 36311:case 36292:return zg}}var ol=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Mg(t.type)}},al=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Hg(t.type)}},cl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let r=0,o=i.length;r!==o;++r){let a=i[r];a.setValue(e,t[a.id],n)}}},rl=/(\w+)(\])?(\[|\.)?/g;function nd(s,e){s.seq.push(e),s.map[e.id]=e}function Wg(s,e,t){let n=s.name,i=n.length;for(rl.lastIndex=0;;){let r=rl.exec(n),o=rl.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===i){nd(t,c===void 0?new ol(a,s,e):new al(a,s,e));break}else{let u=t.map[a];u===void 0&&(u=new cl(a),nd(t,u)),t=u}}}var Os=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let r=e.getActiveUniform(t,i),o=e.getUniformLocation(t,r.name);Wg(r,o,this)}}setValue(e,t,n,i){let r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,r=e.length;i!==r;++i){let o=e[i];o.id in t&&n.push(o)}return n}};function id(s,e,t){let n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}var qg=37297,Xg=0;function Yg(s,e){let t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=i;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var sd=new De;function Kg(s){Ke._getMatrix(sd,Ke.workingColorSpace,s);let e=`mat3( ${sd.elements.map(t=>t.toFixed(4))} )`;switch(Ke.getTransfer(s)){case sr:return[e,"LinearTransferOETF"];case rt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function rd(s,e,t){let n=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+Yg(s.getShaderSource(e),a)}else return r}function Zg(s,e){let t=Kg(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Jg(s,e){let t;switch(e){case xu:t="Linear";break;case yu:t="Reinhard";break;case vu:t="Cineon";break;case Jo:t="ACESFilmic";break;case Mu:t="AgX";break;case Su:t="Neutral";break;case _u:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var ka=new R;function jg(){Ke.getLuminanceCoefficients(ka);let s=ka.x.toFixed(4),e=ka.y.toFixed(4),t=ka.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Qg(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Br).join(`
`)}function $g(s){let e=[];for(let t in s){let n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function e0(s,e){let t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(e,i),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:s.getAttribLocation(e,o),locationSize:a}}return t}function Br(s){return s!==""}function od(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ad(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var t0=/^[ \t]*#include +<([\w\d./]+)>/gm;function ll(s){return s.replace(t0,i0)}var n0=new Map;function i0(s,e){let t=ze[e];if(t===void 0){let n=n0.get(e);if(n!==void 0)t=ze[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return ll(t)}var s0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function cd(s){return s.replace(s0,r0)}function r0(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function ld(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function o0(s){let e="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Pr?e="SHADOWMAP_TYPE_PCF":s.shadowMapType===Qh?e="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Gn&&(e="SHADOWMAP_TYPE_VSM"),e}function a0(s){let e="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Vi:case zi:e="ENVMAP_TYPE_CUBE";break;case Lr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function c0(s){let e="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case zi:e="ENVMAP_MODE_REFRACTION";break}return e}function l0(s){let e="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Zo:e="ENVMAP_BLENDING_MULTIPLY";break;case gu:e="ENVMAP_BLENDING_MIX";break;case bu:e="ENVMAP_BLENDING_ADD";break}return e}function h0(s){let e=s.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function u0(s,e,t,n){let i=s.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=o0(t),c=a0(t),h=c0(t),u=l0(t),d=h0(t),f=Qg(t),m=$g(r),g=i.createProgram(),A,p,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(A=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Br).join(`
`),A.length>0&&(A+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Br).join(`
`),p.length>0&&(p+=`
`)):(A=[ld(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Br).join(`
`),p=[ld(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ai?"#define TONE_MAPPING":"",t.toneMapping!==ai?ze.tonemapping_pars_fragment:"",t.toneMapping!==ai?Jg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ze.colorspace_pars_fragment,Zg("linearToOutputTexel",t.outputColorSpace),jg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Br).join(`
`)),o=ll(o),o=od(o,t),o=ad(o,t),a=ll(a),a=od(a,t),a=ad(a,t),o=cd(o),a=cd(a),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,A=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+A,p=["#define varying in",t.glslVersion===Yc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Yc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=x+A+o,b=x+p+a,M=id(i,i.VERTEX_SHADER,y),T=id(i,i.FRAGMENT_SHADER,b);i.attachShader(g,M),i.attachShader(g,T),t.index0AttributeName!==void 0?i.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(g,0,"position"),i.linkProgram(g);function E(P){if(s.debug.checkShaderErrors){let U=i.getProgramInfoLog(g)||"",k=i.getShaderInfoLog(M)||"",V=i.getShaderInfoLog(T)||"",q=U.trim(),z=k.trim(),$=V.trim(),H=!0,ie=!0;if(i.getProgramParameter(g,i.LINK_STATUS)===!1)if(H=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,g,M,T);else{let le=rd(i,M,"vertex"),ve=rd(i,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(g,i.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+q+`
`+le+`
`+ve)}else q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",q):(z===""||$==="")&&(ie=!1);ie&&(P.diagnostics={runnable:H,programLog:q,vertexShader:{log:z,prefix:A},fragmentShader:{log:$,prefix:p}})}i.deleteShader(M),i.deleteShader(T),I=new Os(i,g),S=e0(i,g)}let I;this.getUniforms=function(){return I===void 0&&E(this),I};let S;this.getAttributes=function(){return S===void 0&&E(this),S};let _=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=i.getProgramParameter(g,qg)),_},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Xg++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=M,this.fragmentShader=T,this}var d0=0,hl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(i)===!1&&(o.add(i),i.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ul(e),t.set(e,n)),n}},ul=class{constructor(e){this.id=d0++,this.code=e,this.usedTimes=0}};function f0(s,e,t,n,i,r,o){let a=new ar,l=new hl,c=new Set,h=[],u=i.logarithmicDepthBuffer,d=i.vertexTextures,f=i.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(S){return c.add(S),S===0?"uv":`uv${S}`}function A(S,_,P,U,k){let V=U.fog,q=k.geometry,z=S.isMeshStandardMaterial?U.environment:null,$=(S.isMeshStandardMaterial?t:e).get(S.envMap||z),H=$&&$.mapping===Lr?$.image.height:null,ie=m[S.type];S.precision!==null&&(f=i.getMaxPrecision(S.precision),f!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));let le=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,ve=le!==void 0?le.length:0,He=0;q.morphAttributes.position!==void 0&&(He=1),q.morphAttributes.normal!==void 0&&(He=2),q.morphAttributes.color!==void 0&&(He=3);let at,ct,nt,Y;if(ie){let it=Vn[ie];at=it.vertexShader,ct=it.fragmentShader}else at=S.vertexShader,ct=S.fragmentShader,l.update(S),nt=l.getVertexShaderID(S),Y=l.getFragmentShaderID(S);let J=s.getRenderTarget(),fe=s.state.buffers.depth.getReversed(),Ue=k.isInstancedMesh===!0,Se=k.isBatchedMesh===!0,je=!!S.map,Vt=!!S.matcap,F=!!$,bt=!!S.aoMap,Be=!!S.lightMap,Pe=!!S.bumpMap,me=!!S.normalMap,xt=!!S.displacementMap,ge=!!S.emissiveMap,Ve=!!S.metalnessMap,Nt=!!S.roughnessMap,St=S.anisotropy>0,C=S.clearcoat>0,v=S.dispersion>0,O=S.iridescence>0,X=S.sheen>0,Z=S.transmission>0,W=St&&!!S.anisotropyMap,_e=C&&!!S.clearcoatMap,ne=C&&!!S.clearcoatNormalMap,be=C&&!!S.clearcoatRoughnessMap,xe=O&&!!S.iridescenceMap,ee=O&&!!S.iridescenceThicknessMap,ce=X&&!!S.sheenColorMap,Ie=X&&!!S.sheenRoughnessMap,ye=!!S.specularMap,oe=!!S.specularColorMap,Ge=!!S.specularIntensityMap,L=Z&&!!S.transmissionMap,te=Z&&!!S.thicknessMap,se=!!S.gradientMap,de=!!S.alphaMap,j=S.alphaTest>0,K=!!S.alphaHash,Ae=!!S.extensions,Oe=ai;S.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Oe=s.toneMapping);let ft={shaderID:ie,shaderType:S.type,shaderName:S.name,vertexShader:at,fragmentShader:ct,defines:S.defines,customVertexShaderID:nt,customFragmentShaderID:Y,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:Se,batchingColor:Se&&k._colorsTexture!==null,instancing:Ue,instancingColor:Ue&&k.instanceColor!==null,instancingMorph:Ue&&k.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:J===null?s.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:Bt,alphaToCoverage:!!S.alphaToCoverage,map:je,matcap:Vt,envMap:F,envMapMode:F&&$.mapping,envMapCubeUVHeight:H,aoMap:bt,lightMap:Be,bumpMap:Pe,normalMap:me,displacementMap:d&&xt,emissiveMap:ge,normalMapObjectSpace:me&&S.normalMapType===Ru,normalMapTangentSpace:me&&S.normalMapType===Da,metalnessMap:Ve,roughnessMap:Nt,anisotropy:St,anisotropyMap:W,clearcoat:C,clearcoatMap:_e,clearcoatNormalMap:ne,clearcoatRoughnessMap:be,dispersion:v,iridescence:O,iridescenceMap:xe,iridescenceThicknessMap:ee,sheen:X,sheenColorMap:ce,sheenRoughnessMap:Ie,specularMap:ye,specularColorMap:oe,specularIntensityMap:Ge,transmission:Z,transmissionMap:L,thicknessMap:te,gradientMap:se,opaque:S.transparent===!1&&S.blending===Ri&&S.alphaToCoverage===!1,alphaMap:de,alphaTest:j,alphaHash:K,combine:S.combine,mapUv:je&&g(S.map.channel),aoMapUv:bt&&g(S.aoMap.channel),lightMapUv:Be&&g(S.lightMap.channel),bumpMapUv:Pe&&g(S.bumpMap.channel),normalMapUv:me&&g(S.normalMap.channel),displacementMapUv:xt&&g(S.displacementMap.channel),emissiveMapUv:ge&&g(S.emissiveMap.channel),metalnessMapUv:Ve&&g(S.metalnessMap.channel),roughnessMapUv:Nt&&g(S.roughnessMap.channel),anisotropyMapUv:W&&g(S.anisotropyMap.channel),clearcoatMapUv:_e&&g(S.clearcoatMap.channel),clearcoatNormalMapUv:ne&&g(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&g(S.clearcoatRoughnessMap.channel),iridescenceMapUv:xe&&g(S.iridescenceMap.channel),iridescenceThicknessMapUv:ee&&g(S.iridescenceThicknessMap.channel),sheenColorMapUv:ce&&g(S.sheenColorMap.channel),sheenRoughnessMapUv:Ie&&g(S.sheenRoughnessMap.channel),specularMapUv:ye&&g(S.specularMap.channel),specularColorMapUv:oe&&g(S.specularColorMap.channel),specularIntensityMapUv:Ge&&g(S.specularIntensityMap.channel),transmissionMapUv:L&&g(S.transmissionMap.channel),thicknessMapUv:te&&g(S.thicknessMap.channel),alphaMapUv:de&&g(S.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(me||St),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:k.isPoints===!0&&!!q.attributes.uv&&(je||de),fog:!!V,useFog:S.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:S.flatShading===!0&&S.wireframe===!1,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:fe,skinning:k.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:ve,morphTextureStride:He,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:s.shadowMap.enabled&&P.length>0,shadowMapType:s.shadowMap.type,toneMapping:Oe,decodeVideoTexture:je&&S.map.isVideoTexture===!0&&Ke.getTransfer(S.map.colorSpace)===rt,decodeVideoTextureEmissive:ge&&S.emissiveMap.isVideoTexture===!0&&Ke.getTransfer(S.emissiveMap.colorSpace)===rt,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Rt,flipSided:S.side===wt,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:Ae&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ae&&S.extensions.multiDraw===!0||Se)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return ft.vertexUv1s=c.has(1),ft.vertexUv2s=c.has(2),ft.vertexUv3s=c.has(3),c.clear(),ft}function p(S){let _=[];if(S.shaderID?_.push(S.shaderID):(_.push(S.customVertexShaderID),_.push(S.customFragmentShaderID)),S.defines!==void 0)for(let P in S.defines)_.push(P),_.push(S.defines[P]);return S.isRawShaderMaterial===!1&&(x(_,S),y(_,S),_.push(s.outputColorSpace)),_.push(S.customProgramCacheKey),_.join()}function x(S,_){S.push(_.precision),S.push(_.outputColorSpace),S.push(_.envMapMode),S.push(_.envMapCubeUVHeight),S.push(_.mapUv),S.push(_.alphaMapUv),S.push(_.lightMapUv),S.push(_.aoMapUv),S.push(_.bumpMapUv),S.push(_.normalMapUv),S.push(_.displacementMapUv),S.push(_.emissiveMapUv),S.push(_.metalnessMapUv),S.push(_.roughnessMapUv),S.push(_.anisotropyMapUv),S.push(_.clearcoatMapUv),S.push(_.clearcoatNormalMapUv),S.push(_.clearcoatRoughnessMapUv),S.push(_.iridescenceMapUv),S.push(_.iridescenceThicknessMapUv),S.push(_.sheenColorMapUv),S.push(_.sheenRoughnessMapUv),S.push(_.specularMapUv),S.push(_.specularColorMapUv),S.push(_.specularIntensityMapUv),S.push(_.transmissionMapUv),S.push(_.thicknessMapUv),S.push(_.combine),S.push(_.fogExp2),S.push(_.sizeAttenuation),S.push(_.morphTargetsCount),S.push(_.morphAttributeCount),S.push(_.numDirLights),S.push(_.numPointLights),S.push(_.numSpotLights),S.push(_.numSpotLightMaps),S.push(_.numHemiLights),S.push(_.numRectAreaLights),S.push(_.numDirLightShadows),S.push(_.numPointLightShadows),S.push(_.numSpotLightShadows),S.push(_.numSpotLightShadowsWithMaps),S.push(_.numLightProbes),S.push(_.shadowMapType),S.push(_.toneMapping),S.push(_.numClippingPlanes),S.push(_.numClipIntersection),S.push(_.depthPacking)}function y(S,_){a.disableAll(),_.supportsVertexTextures&&a.enable(0),_.instancing&&a.enable(1),_.instancingColor&&a.enable(2),_.instancingMorph&&a.enable(3),_.matcap&&a.enable(4),_.envMap&&a.enable(5),_.normalMapObjectSpace&&a.enable(6),_.normalMapTangentSpace&&a.enable(7),_.clearcoat&&a.enable(8),_.iridescence&&a.enable(9),_.alphaTest&&a.enable(10),_.vertexColors&&a.enable(11),_.vertexAlphas&&a.enable(12),_.vertexUv1s&&a.enable(13),_.vertexUv2s&&a.enable(14),_.vertexUv3s&&a.enable(15),_.vertexTangents&&a.enable(16),_.anisotropy&&a.enable(17),_.alphaHash&&a.enable(18),_.batching&&a.enable(19),_.dispersion&&a.enable(20),_.batchingColor&&a.enable(21),_.gradientMap&&a.enable(22),S.push(a.mask),a.disableAll(),_.fog&&a.enable(0),_.useFog&&a.enable(1),_.flatShading&&a.enable(2),_.logarithmicDepthBuffer&&a.enable(3),_.reversedDepthBuffer&&a.enable(4),_.skinning&&a.enable(5),_.morphTargets&&a.enable(6),_.morphNormals&&a.enable(7),_.morphColors&&a.enable(8),_.premultipliedAlpha&&a.enable(9),_.shadowMapEnabled&&a.enable(10),_.doubleSided&&a.enable(11),_.flipSided&&a.enable(12),_.useDepthPacking&&a.enable(13),_.dithering&&a.enable(14),_.transmission&&a.enable(15),_.sheen&&a.enable(16),_.opaque&&a.enable(17),_.pointsUvs&&a.enable(18),_.decodeVideoTexture&&a.enable(19),_.decodeVideoTextureEmissive&&a.enable(20),_.alphaToCoverage&&a.enable(21),S.push(a.mask)}function b(S){let _=m[S.type],P;if(_){let U=Vn[_];P=Gu.clone(U.uniforms)}else P=S.uniforms;return P}function M(S,_){let P;for(let U=0,k=h.length;U<k;U++){let V=h[U];if(V.cacheKey===_){P=V,++P.usedTimes;break}}return P===void 0&&(P=new u0(s,_,S,r),h.push(P)),P}function T(S){if(--S.usedTimes===0){let _=h.indexOf(S);h[_]=h[h.length-1],h.pop(),S.destroy()}}function E(S){l.remove(S)}function I(){l.dispose()}return{getParameters:A,getProgramCacheKey:p,getUniforms:b,acquireProgram:M,releaseProgram:T,releaseShaderCache:E,programs:h,dispose:I}}function p0(){let s=new WeakMap;function e(o){return s.has(o)}function t(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function n(o){s.delete(o)}function i(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function A0(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.z!==e.z?s.z-e.z:s.id-e.id}function hd(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function ud(){let s=[],e=0,t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function o(u,d,f,m,g,A){let p=s[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:m,renderOrder:u.renderOrder,z:g,group:A},s[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=g,p.group=A),e++,p}function a(u,d,f,m,g,A){let p=o(u,d,f,m,g,A);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):t.push(p)}function l(u,d,f,m,g,A){let p=o(u,d,f,m,g,A);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):t.unshift(p)}function c(u,d){t.length>1&&t.sort(u||A0),n.length>1&&n.sort(d||hd),i.length>1&&i.sort(d||hd)}function h(){for(let u=e,d=s.length;u<d;u++){let f=s[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:a,unshift:l,finish:h,sort:c}}function m0(){let s=new WeakMap;function e(n,i){let r=s.get(n),o;return r===void 0?(o=new ud,s.set(n,[o])):i>=r.length?(o=new ud,r.push(o)):o=r[i],o}function t(){s=new WeakMap}return{get:e,dispose:t}}function g0(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new R,color:new he};break;case"SpotLight":t={position:new R,direction:new R,color:new he,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new R,color:new he,distance:0,decay:0};break;case"HemisphereLight":t={direction:new R,skyColor:new he,groundColor:new he};break;case"RectAreaLight":t={color:new he,position:new R,halfWidth:new R,halfHeight:new R};break}return s[e.id]=t,t}}}function b0(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var x0=0;function y0(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function v0(s){let e=new g0,t=b0(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new R);let i=new R,r=new Le,o=new Le;function a(c){let h=0,u=0,d=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let f=0,m=0,g=0,A=0,p=0,x=0,y=0,b=0,M=0,T=0,E=0;c.sort(y0);for(let S=0,_=c.length;S<_;S++){let P=c[S],U=P.color,k=P.intensity,V=P.distance,q=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=U.r*k,u+=U.g*k,d+=U.b*k;else if(P.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(P.sh.coefficients[z],k);E++}else if(P.isDirectionalLight){let z=e.get(P);if(z.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let $=P.shadow,H=t.get(P);H.shadowIntensity=$.intensity,H.shadowBias=$.bias,H.shadowNormalBias=$.normalBias,H.shadowRadius=$.radius,H.shadowMapSize=$.mapSize,n.directionalShadow[f]=H,n.directionalShadowMap[f]=q,n.directionalShadowMatrix[f]=P.shadow.matrix,x++}n.directional[f]=z,f++}else if(P.isSpotLight){let z=e.get(P);z.position.setFromMatrixPosition(P.matrixWorld),z.color.copy(U).multiplyScalar(k),z.distance=V,z.coneCos=Math.cos(P.angle),z.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),z.decay=P.decay,n.spot[g]=z;let $=P.shadow;if(P.map&&(n.spotLightMap[M]=P.map,M++,$.updateMatrices(P),P.castShadow&&T++),n.spotLightMatrix[g]=$.matrix,P.castShadow){let H=t.get(P);H.shadowIntensity=$.intensity,H.shadowBias=$.bias,H.shadowNormalBias=$.normalBias,H.shadowRadius=$.radius,H.shadowMapSize=$.mapSize,n.spotShadow[g]=H,n.spotShadowMap[g]=q,b++}g++}else if(P.isRectAreaLight){let z=e.get(P);z.color.copy(U).multiplyScalar(k),z.halfWidth.set(P.width*.5,0,0),z.halfHeight.set(0,P.height*.5,0),n.rectArea[A]=z,A++}else if(P.isPointLight){let z=e.get(P);if(z.color.copy(P.color).multiplyScalar(P.intensity),z.distance=P.distance,z.decay=P.decay,P.castShadow){let $=P.shadow,H=t.get(P);H.shadowIntensity=$.intensity,H.shadowBias=$.bias,H.shadowNormalBias=$.normalBias,H.shadowRadius=$.radius,H.shadowMapSize=$.mapSize,H.shadowCameraNear=$.camera.near,H.shadowCameraFar=$.camera.far,n.pointShadow[m]=H,n.pointShadowMap[m]=q,n.pointShadowMatrix[m]=P.shadow.matrix,y++}n.point[m]=z,m++}else if(P.isHemisphereLight){let z=e.get(P);z.skyColor.copy(P.color).multiplyScalar(k),z.groundColor.copy(P.groundColor).multiplyScalar(k),n.hemi[p]=z,p++}}A>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=re.LTC_FLOAT_1,n.rectAreaLTC2=re.LTC_FLOAT_2):(n.rectAreaLTC1=re.LTC_HALF_1,n.rectAreaLTC2=re.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let I=n.hash;(I.directionalLength!==f||I.pointLength!==m||I.spotLength!==g||I.rectAreaLength!==A||I.hemiLength!==p||I.numDirectionalShadows!==x||I.numPointShadows!==y||I.numSpotShadows!==b||I.numSpotMaps!==M||I.numLightProbes!==E)&&(n.directional.length=f,n.spot.length=g,n.rectArea.length=A,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=b,n.spotShadowMap.length=b,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=b+M-T,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=E,I.directionalLength=f,I.pointLength=m,I.spotLength=g,I.rectAreaLength=A,I.hemiLength=p,I.numDirectionalShadows=x,I.numPointShadows=y,I.numSpotShadows=b,I.numSpotMaps=M,I.numLightProbes=E,n.version=x0++)}function l(c,h){let u=0,d=0,f=0,m=0,g=0,A=h.matrixWorldInverse;for(let p=0,x=c.length;p<x;p++){let y=c[p];if(y.isDirectionalLight){let b=n.directional[u];b.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(A),u++}else if(y.isSpotLight){let b=n.spot[f];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(A),b.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(A),f++}else if(y.isRectAreaLight){let b=n.rectArea[m];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(A),o.identity(),r.copy(y.matrixWorld),r.premultiply(A),o.extractRotation(r),b.halfWidth.set(y.width*.5,0,0),b.halfHeight.set(0,y.height*.5,0),b.halfWidth.applyMatrix4(o),b.halfHeight.applyMatrix4(o),m++}else if(y.isPointLight){let b=n.point[d];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(A),d++}else if(y.isHemisphereLight){let b=n.hemi[g];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(A),g++}}}return{setup:a,setupView:l,state:n}}function dd(s){let e=new v0(s),t=[],n=[];function i(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function _0(s){let e=new WeakMap;function t(i,r=0){let o=e.get(i),a;return o===void 0?(a=new dd(s),e.set(i,[a])):r>=o.length?(a=new dd(s),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var M0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,S0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function w0(s,e,t){let n=new ws,i=new Te,r=new Te,o=new qe,a=new Lo({depthPacking:Cu}),l=new Uo,c={},h=t.maxTextureSize,u={[Tn]:wt,[wt]:Tn,[Rt]:Rt},d=new Pt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Te},radius:{value:4}},vertexShader:M0,fragmentShader:S0}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new ht;m.setAttribute("position",new gt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Ne(m,d),A=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Pr;let p=this.type;this.render=function(T,E,I){if(A.enabled===!1||A.autoUpdate===!1&&A.needsUpdate===!1||T.length===0)return;let S=s.getRenderTarget(),_=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),U=s.state;U.setBlending(oi),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let k=p!==Gn&&this.type===Gn,V=p===Gn&&this.type!==Gn;for(let q=0,z=T.length;q<z;q++){let $=T[q],H=$.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;i.copy(H.mapSize);let ie=H.getFrameExtents();if(i.multiply(ie),r.copy(H.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/ie.x),i.x=r.x*ie.x,H.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/ie.y),i.y=r.y*ie.y,H.mapSize.y=r.y)),H.map===null||k===!0||V===!0){let ve=this.type!==Gn?{minFilter:kt,magFilter:kt}:{};H.map!==null&&H.map.dispose(),H.map=new Dn(i.x,i.y,ve),H.map.texture.name=$.name+".shadowMap",H.camera.updateProjectionMatrix()}s.setRenderTarget(H.map),s.clear();let le=H.getViewportCount();for(let ve=0;ve<le;ve++){let He=H.getViewport(ve);o.set(r.x*He.x,r.y*He.y,r.x*He.z,r.y*He.w),U.viewport(o),H.updateMatrices($,ve),n=H.getFrustum(),b(E,I,H.camera,$,this.type)}H.isPointLightShadow!==!0&&this.type===Gn&&x(H,I),H.needsUpdate=!1}p=this.type,A.needsUpdate=!1,s.setRenderTarget(S,_,P)};function x(T,E){let I=e.update(g);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new Dn(i.x,i.y)),d.uniforms.shadow_pass.value=T.map.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(E,null,I,d,g,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(E,null,I,f,g,null)}function y(T,E,I,S){let _=null,P=I.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(P!==void 0)_=P;else if(_=I.isPointLight===!0?l:a,s.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){let U=_.uuid,k=E.uuid,V=c[U];V===void 0&&(V={},c[U]=V);let q=V[k];q===void 0&&(q=_.clone(),V[k]=q,E.addEventListener("dispose",M)),_=q}if(_.visible=E.visible,_.wireframe=E.wireframe,S===Gn?_.side=E.shadowSide!==null?E.shadowSide:E.side:_.side=E.shadowSide!==null?E.shadowSide:u[E.side],_.alphaMap=E.alphaMap,_.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,_.map=E.map,_.clipShadows=E.clipShadows,_.clippingPlanes=E.clippingPlanes,_.clipIntersection=E.clipIntersection,_.displacementMap=E.displacementMap,_.displacementScale=E.displacementScale,_.displacementBias=E.displacementBias,_.wireframeLinewidth=E.wireframeLinewidth,_.linewidth=E.linewidth,I.isPointLight===!0&&_.isMeshDistanceMaterial===!0){let U=s.properties.get(_);U.light=I}return _}function b(T,E,I,S,_){if(T.visible===!1)return;if(T.layers.test(E.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&_===Gn)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,T.matrixWorld);let k=e.update(T),V=T.material;if(Array.isArray(V)){let q=k.groups;for(let z=0,$=q.length;z<$;z++){let H=q[z],ie=V[H.materialIndex];if(ie&&ie.visible){let le=y(T,ie,S,_);T.onBeforeShadow(s,T,E,I,k,le,H),s.renderBufferDirect(I,null,k,le,T,H),T.onAfterShadow(s,T,E,I,k,le,H)}}}else if(V.visible){let q=y(T,V,S,_);T.onBeforeShadow(s,T,E,I,k,q,null),s.renderBufferDirect(I,null,k,q,T,null),T.onAfterShadow(s,T,E,I,k,q,null)}}let U=T.children;for(let k=0,V=U.length;k<V;k++)b(U[k],E,I,S,_)}function M(T){T.target.removeEventListener("dispose",M);for(let I in c){let S=c[I],_=T.target.uuid;_ in S&&(S[_].dispose(),delete S[_])}}}var T0={[zo]:Ho,[Wo]:Yo,[qo]:Ko,[Ii]:Xo,[Ho]:zo,[Yo]:Wo,[Ko]:qo,[Xo]:Ii};function E0(s,e){function t(){let L=!1,te=new qe,se=null,de=new qe(0,0,0,0);return{setMask:function(j){se!==j&&!L&&(s.colorMask(j,j,j,j),se=j)},setLocked:function(j){L=j},setClear:function(j,K,Ae,Oe,ft){ft===!0&&(j*=Oe,K*=Oe,Ae*=Oe),te.set(j,K,Ae,Oe),de.equals(te)===!1&&(s.clearColor(j,K,Ae,Oe),de.copy(te))},reset:function(){L=!1,se=null,de.set(-1,0,0,0)}}}function n(){let L=!1,te=!1,se=null,de=null,j=null;return{setReversed:function(K){if(te!==K){let Ae=e.get("EXT_clip_control");K?Ae.clipControlEXT(Ae.LOWER_LEFT_EXT,Ae.ZERO_TO_ONE_EXT):Ae.clipControlEXT(Ae.LOWER_LEFT_EXT,Ae.NEGATIVE_ONE_TO_ONE_EXT),te=K;let Oe=j;j=null,this.setClear(Oe)}},getReversed:function(){return te},setTest:function(K){K?J(s.DEPTH_TEST):fe(s.DEPTH_TEST)},setMask:function(K){se!==K&&!L&&(s.depthMask(K),se=K)},setFunc:function(K){if(te&&(K=T0[K]),de!==K){switch(K){case zo:s.depthFunc(s.NEVER);break;case Ho:s.depthFunc(s.ALWAYS);break;case Wo:s.depthFunc(s.LESS);break;case Ii:s.depthFunc(s.LEQUAL);break;case qo:s.depthFunc(s.EQUAL);break;case Xo:s.depthFunc(s.GEQUAL);break;case Yo:s.depthFunc(s.GREATER);break;case Ko:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}de=K}},setLocked:function(K){L=K},setClear:function(K){j!==K&&(te&&(K=1-K),s.clearDepth(K),j=K)},reset:function(){L=!1,se=null,de=null,j=null,te=!1}}}function i(){let L=!1,te=null,se=null,de=null,j=null,K=null,Ae=null,Oe=null,ft=null;return{setTest:function(it){L||(it?J(s.STENCIL_TEST):fe(s.STENCIL_TEST))},setMask:function(it){te!==it&&!L&&(s.stencilMask(it),te=it)},setFunc:function(it,Hn,In){(se!==it||de!==Hn||j!==In)&&(s.stencilFunc(it,Hn,In),se=it,de=Hn,j=In)},setOp:function(it,Hn,In){(K!==it||Ae!==Hn||Oe!==In)&&(s.stencilOp(it,Hn,In),K=it,Ae=Hn,Oe=In)},setLocked:function(it){L=it},setClear:function(it){ft!==it&&(s.clearStencil(it),ft=it)},reset:function(){L=!1,te=null,se=null,de=null,j=null,K=null,Ae=null,Oe=null,ft=null}}}let r=new t,o=new n,a=new i,l=new WeakMap,c=new WeakMap,h={},u={},d=new WeakMap,f=[],m=null,g=!1,A=null,p=null,x=null,y=null,b=null,M=null,T=null,E=new he(0,0,0),I=0,S=!1,_=null,P=null,U=null,k=null,V=null,q=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,$=0,H=s.getParameter(s.VERSION);H.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(H)[1]),z=$>=1):H.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),z=$>=2);let ie=null,le={},ve=s.getParameter(s.SCISSOR_BOX),He=s.getParameter(s.VIEWPORT),at=new qe().fromArray(ve),ct=new qe().fromArray(He);function nt(L,te,se,de){let j=new Uint8Array(4),K=s.createTexture();s.bindTexture(L,K),s.texParameteri(L,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(L,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ae=0;Ae<se;Ae++)L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY?s.texImage3D(te,0,s.RGBA,1,1,de,0,s.RGBA,s.UNSIGNED_BYTE,j):s.texImage2D(te+Ae,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,j);return K}let Y={};Y[s.TEXTURE_2D]=nt(s.TEXTURE_2D,s.TEXTURE_2D,1),Y[s.TEXTURE_CUBE_MAP]=nt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[s.TEXTURE_2D_ARRAY]=nt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Y[s.TEXTURE_3D]=nt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),J(s.DEPTH_TEST),o.setFunc(Ii),Pe(!1),me(Uc),J(s.CULL_FACE),bt(oi);function J(L){h[L]!==!0&&(s.enable(L),h[L]=!0)}function fe(L){h[L]!==!1&&(s.disable(L),h[L]=!1)}function Ue(L,te){return u[L]!==te?(s.bindFramebuffer(L,te),u[L]=te,L===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=te),L===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=te),!0):!1}function Se(L,te){let se=f,de=!1;if(L){se=d.get(te),se===void 0&&(se=[],d.set(te,se));let j=L.textures;if(se.length!==j.length||se[0]!==s.COLOR_ATTACHMENT0){for(let K=0,Ae=j.length;K<Ae;K++)se[K]=s.COLOR_ATTACHMENT0+K;se.length=j.length,de=!0}}else se[0]!==s.BACK&&(se[0]=s.BACK,de=!0);de&&s.drawBuffers(se)}function je(L){return m!==L?(s.useProgram(L),m=L,!0):!1}let Vt={[Ai]:s.FUNC_ADD,[eu]:s.FUNC_SUBTRACT,[tu]:s.FUNC_REVERSE_SUBTRACT};Vt[nu]=s.MIN,Vt[iu]=s.MAX;let F={[su]:s.ZERO,[ru]:s.ONE,[ou]:s.SRC_COLOR,[_o]:s.SRC_ALPHA,[du]:s.SRC_ALPHA_SATURATE,[hu]:s.DST_COLOR,[cu]:s.DST_ALPHA,[au]:s.ONE_MINUS_SRC_COLOR,[Mo]:s.ONE_MINUS_SRC_ALPHA,[uu]:s.ONE_MINUS_DST_COLOR,[lu]:s.ONE_MINUS_DST_ALPHA,[fu]:s.CONSTANT_COLOR,[pu]:s.ONE_MINUS_CONSTANT_COLOR,[Au]:s.CONSTANT_ALPHA,[mu]:s.ONE_MINUS_CONSTANT_ALPHA};function bt(L,te,se,de,j,K,Ae,Oe,ft,it){if(L===oi){g===!0&&(fe(s.BLEND),g=!1);return}if(g===!1&&(J(s.BLEND),g=!0),L!==$h){if(L!==A||it!==S){if((p!==Ai||b!==Ai)&&(s.blendEquation(s.FUNC_ADD),p=Ai,b=Ai),it)switch(L){case Ri:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Fr:s.blendFunc(s.ONE,s.ONE);break;case Dc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Nc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case Ri:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Fr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Dc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Nc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}x=null,y=null,M=null,T=null,E.set(0,0,0),I=0,A=L,S=it}return}j=j||te,K=K||se,Ae=Ae||de,(te!==p||j!==b)&&(s.blendEquationSeparate(Vt[te],Vt[j]),p=te,b=j),(se!==x||de!==y||K!==M||Ae!==T)&&(s.blendFuncSeparate(F[se],F[de],F[K],F[Ae]),x=se,y=de,M=K,T=Ae),(Oe.equals(E)===!1||ft!==I)&&(s.blendColor(Oe.r,Oe.g,Oe.b,ft),E.copy(Oe),I=ft),A=L,S=!1}function Be(L,te){L.side===Rt?fe(s.CULL_FACE):J(s.CULL_FACE);let se=L.side===wt;te&&(se=!se),Pe(se),L.blending===Ri&&L.transparent===!1?bt(oi):bt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),o.setFunc(L.depthFunc),o.setTest(L.depthTest),o.setMask(L.depthWrite),r.setMask(L.colorWrite);let de=L.stencilWrite;a.setTest(de),de&&(a.setMask(L.stencilWriteMask),a.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),a.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),ge(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?J(s.SAMPLE_ALPHA_TO_COVERAGE):fe(s.SAMPLE_ALPHA_TO_COVERAGE)}function Pe(L){_!==L&&(L?s.frontFace(s.CW):s.frontFace(s.CCW),_=L)}function me(L){L!==Jh?(J(s.CULL_FACE),L!==P&&(L===Uc?s.cullFace(s.BACK):L===jh?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):fe(s.CULL_FACE),P=L}function xt(L){L!==U&&(z&&s.lineWidth(L),U=L)}function ge(L,te,se){L?(J(s.POLYGON_OFFSET_FILL),(k!==te||V!==se)&&(s.polygonOffset(te,se),k=te,V=se)):fe(s.POLYGON_OFFSET_FILL)}function Ve(L){L?J(s.SCISSOR_TEST):fe(s.SCISSOR_TEST)}function Nt(L){L===void 0&&(L=s.TEXTURE0+q-1),ie!==L&&(s.activeTexture(L),ie=L)}function St(L,te,se){se===void 0&&(ie===null?se=s.TEXTURE0+q-1:se=ie);let de=le[se];de===void 0&&(de={type:void 0,texture:void 0},le[se]=de),(de.type!==L||de.texture!==te)&&(ie!==se&&(s.activeTexture(se),ie=se),s.bindTexture(L,te||Y[L]),de.type=L,de.texture=te)}function C(){let L=le[ie];L!==void 0&&L.type!==void 0&&(s.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function v(){try{s.compressedTexImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function O(){try{s.compressedTexImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function X(){try{s.texSubImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Z(){try{s.texSubImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function W(){try{s.compressedTexSubImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function _e(){try{s.compressedTexSubImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ne(){try{s.texStorage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function be(){try{s.texStorage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function xe(){try{s.texImage2D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ee(){try{s.texImage3D(...arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ce(L){at.equals(L)===!1&&(s.scissor(L.x,L.y,L.z,L.w),at.copy(L))}function Ie(L){ct.equals(L)===!1&&(s.viewport(L.x,L.y,L.z,L.w),ct.copy(L))}function ye(L,te){let se=c.get(te);se===void 0&&(se=new WeakMap,c.set(te,se));let de=se.get(L);de===void 0&&(de=s.getUniformBlockIndex(te,L.name),se.set(L,de))}function oe(L,te){let de=c.get(te).get(L);l.get(te)!==de&&(s.uniformBlockBinding(te,de,L.__bindingPointIndex),l.set(te,de))}function Ge(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},ie=null,le={},u={},d=new WeakMap,f=[],m=null,g=!1,A=null,p=null,x=null,y=null,b=null,M=null,T=null,E=new he(0,0,0),I=0,S=!1,_=null,P=null,U=null,k=null,V=null,at.set(0,0,s.canvas.width,s.canvas.height),ct.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:J,disable:fe,bindFramebuffer:Ue,drawBuffers:Se,useProgram:je,setBlending:bt,setMaterial:Be,setFlipSided:Pe,setCullFace:me,setLineWidth:xt,setPolygonOffset:ge,setScissorTest:Ve,activeTexture:Nt,bindTexture:St,unbindTexture:C,compressedTexImage2D:v,compressedTexImage3D:O,texImage2D:xe,texImage3D:ee,updateUBOMapping:ye,uniformBlockBinding:oe,texStorage2D:ne,texStorage3D:be,texSubImage2D:X,texSubImage3D:Z,compressedTexSubImage2D:W,compressedTexSubImage3D:_e,scissor:ce,viewport:Ie,reset:Ge}}function C0(s,e,t,n,i,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Te,h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(C,v){return f?new OffscreenCanvas(C,v):xs("canvas")}function g(C,v,O){let X=1,Z=St(C);if((Z.width>O||Z.height>O)&&(X=O/Math.max(Z.width,Z.height)),X<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let W=Math.floor(X*Z.width),_e=Math.floor(X*Z.height);u===void 0&&(u=m(W,_e));let ne=v?m(W,_e):u;return ne.width=W,ne.height=_e,ne.getContext("2d").drawImage(C,0,0,W,_e),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+W+"x"+_e+")."),ne}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),C;return C}function A(C){return C.generateMipmaps}function p(C){s.generateMipmap(C)}function x(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function y(C,v,O,X,Z=!1){if(C!==null){if(s[C]!==void 0)return s[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let W=v;if(v===s.RED&&(O===s.FLOAT&&(W=s.R32F),O===s.HALF_FLOAT&&(W=s.R16F),O===s.UNSIGNED_BYTE&&(W=s.R8)),v===s.RED_INTEGER&&(O===s.UNSIGNED_BYTE&&(W=s.R8UI),O===s.UNSIGNED_SHORT&&(W=s.R16UI),O===s.UNSIGNED_INT&&(W=s.R32UI),O===s.BYTE&&(W=s.R8I),O===s.SHORT&&(W=s.R16I),O===s.INT&&(W=s.R32I)),v===s.RG&&(O===s.FLOAT&&(W=s.RG32F),O===s.HALF_FLOAT&&(W=s.RG16F),O===s.UNSIGNED_BYTE&&(W=s.RG8)),v===s.RG_INTEGER&&(O===s.UNSIGNED_BYTE&&(W=s.RG8UI),O===s.UNSIGNED_SHORT&&(W=s.RG16UI),O===s.UNSIGNED_INT&&(W=s.RG32UI),O===s.BYTE&&(W=s.RG8I),O===s.SHORT&&(W=s.RG16I),O===s.INT&&(W=s.RG32I)),v===s.RGB_INTEGER&&(O===s.UNSIGNED_BYTE&&(W=s.RGB8UI),O===s.UNSIGNED_SHORT&&(W=s.RGB16UI),O===s.UNSIGNED_INT&&(W=s.RGB32UI),O===s.BYTE&&(W=s.RGB8I),O===s.SHORT&&(W=s.RGB16I),O===s.INT&&(W=s.RGB32I)),v===s.RGBA_INTEGER&&(O===s.UNSIGNED_BYTE&&(W=s.RGBA8UI),O===s.UNSIGNED_SHORT&&(W=s.RGBA16UI),O===s.UNSIGNED_INT&&(W=s.RGBA32UI),O===s.BYTE&&(W=s.RGBA8I),O===s.SHORT&&(W=s.RGBA16I),O===s.INT&&(W=s.RGBA32I)),v===s.RGB&&(O===s.UNSIGNED_INT_5_9_9_9_REV&&(W=s.RGB9_E5),O===s.UNSIGNED_INT_10F_11F_11F_REV&&(W=s.R11F_G11F_B10F)),v===s.RGBA){let _e=Z?sr:Ke.getTransfer(X);O===s.FLOAT&&(W=s.RGBA32F),O===s.HALF_FLOAT&&(W=s.RGBA16F),O===s.UNSIGNED_BYTE&&(W=_e===rt?s.SRGB8_ALPHA8:s.RGBA8),O===s.UNSIGNED_SHORT_4_4_4_4&&(W=s.RGBA4),O===s.UNSIGNED_SHORT_5_5_5_1&&(W=s.RGB5_A1)}return(W===s.R16F||W===s.R32F||W===s.RG16F||W===s.RG32F||W===s.RGBA16F||W===s.RGBA32F)&&e.get("EXT_color_buffer_float"),W}function b(C,v){let O;return C?v===null||v===yi||v===Fs?O=s.DEPTH24_STENCIL8:v===gn?O=s.DEPTH32F_STENCIL8:v===Is&&(O=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===yi||v===Fs?O=s.DEPTH_COMPONENT24:v===gn?O=s.DEPTH_COMPONENT32F:v===Is&&(O=s.DEPTH_COMPONENT16),O}function M(C,v){return A(C)===!0||C.isFramebufferTexture&&C.minFilter!==kt&&C.minFilter!==Jt?Math.log2(Math.max(v.width,v.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?v.mipmaps.length:1}function T(C){let v=C.target;v.removeEventListener("dispose",T),I(v),v.isVideoTexture&&h.delete(v)}function E(C){let v=C.target;v.removeEventListener("dispose",E),_(v)}function I(C){let v=n.get(C);if(v.__webglInit===void 0)return;let O=C.source,X=d.get(O);if(X){let Z=X[v.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&S(C),Object.keys(X).length===0&&d.delete(O)}n.remove(C)}function S(C){let v=n.get(C);s.deleteTexture(v.__webglTexture);let O=C.source,X=d.get(O);delete X[v.__cacheKey],o.memory.textures--}function _(C){let v=n.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),n.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let X=0;X<6;X++){if(Array.isArray(v.__webglFramebuffer[X]))for(let Z=0;Z<v.__webglFramebuffer[X].length;Z++)s.deleteFramebuffer(v.__webglFramebuffer[X][Z]);else s.deleteFramebuffer(v.__webglFramebuffer[X]);v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer[X])}else{if(Array.isArray(v.__webglFramebuffer))for(let X=0;X<v.__webglFramebuffer.length;X++)s.deleteFramebuffer(v.__webglFramebuffer[X]);else s.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&s.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let X=0;X<v.__webglColorRenderbuffer.length;X++)v.__webglColorRenderbuffer[X]&&s.deleteRenderbuffer(v.__webglColorRenderbuffer[X]);v.__webglDepthRenderbuffer&&s.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let O=C.textures;for(let X=0,Z=O.length;X<Z;X++){let W=n.get(O[X]);W.__webglTexture&&(s.deleteTexture(W.__webglTexture),o.memory.textures--),n.remove(O[X])}n.remove(C)}let P=0;function U(){P=0}function k(){let C=P;return C>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+i.maxTextures),P+=1,C}function V(C){let v=[];return v.push(C.wrapS),v.push(C.wrapT),v.push(C.wrapR||0),v.push(C.magFilter),v.push(C.minFilter),v.push(C.anisotropy),v.push(C.internalFormat),v.push(C.format),v.push(C.type),v.push(C.generateMipmaps),v.push(C.premultiplyAlpha),v.push(C.flipY),v.push(C.unpackAlignment),v.push(C.colorSpace),v.join()}function q(C,v){let O=n.get(C);if(C.isVideoTexture&&Ve(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&O.__version!==C.version){let X=C.image;if(X===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(X.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(O,C,v);return}}else C.isExternalTexture&&(O.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,O.__webglTexture,s.TEXTURE0+v)}function z(C,v){let O=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&O.__version!==C.version){Y(O,C,v);return}t.bindTexture(s.TEXTURE_2D_ARRAY,O.__webglTexture,s.TEXTURE0+v)}function $(C,v){let O=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&O.__version!==C.version){Y(O,C,v);return}t.bindTexture(s.TEXTURE_3D,O.__webglTexture,s.TEXTURE0+v)}function H(C,v){let O=n.get(C);if(C.version>0&&O.__version!==C.version){J(O,C,v);return}t.bindTexture(s.TEXTURE_CUBE_MAP,O.__webglTexture,s.TEXTURE0+v)}let ie={[mi]:s.REPEAT,[Ln]:s.CLAMP_TO_EDGE,[gi]:s.MIRRORED_REPEAT},le={[kt]:s.NEAREST,[$o]:s.NEAREST_MIPMAP_NEAREST,[Hi]:s.NEAREST_MIPMAP_LINEAR,[Jt]:s.LINEAR,[Rs]:s.LINEAR_MIPMAP_NEAREST,[En]:s.LINEAR_MIPMAP_LINEAR},ve={[Iu]:s.NEVER,[Nu]:s.ALWAYS,[Pu]:s.LESS,[Xc]:s.LEQUAL,[Fu]:s.EQUAL,[Du]:s.GEQUAL,[Lu]:s.GREATER,[Uu]:s.NOTEQUAL};function He(C,v){if(v.type===gn&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===Jt||v.magFilter===Rs||v.magFilter===Hi||v.magFilter===En||v.minFilter===Jt||v.minFilter===Rs||v.minFilter===Hi||v.minFilter===En)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(C,s.TEXTURE_WRAP_S,ie[v.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,ie[v.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,ie[v.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,le[v.magFilter]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,le[v.minFilter]),v.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,ve[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===kt||v.minFilter!==Hi&&v.minFilter!==En||v.type===gn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){let O=e.get("EXT_texture_filter_anisotropic");s.texParameterf(C,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,i.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function at(C,v){let O=!1;C.__webglInit===void 0&&(C.__webglInit=!0,v.addEventListener("dispose",T));let X=v.source,Z=d.get(X);Z===void 0&&(Z={},d.set(X,Z));let W=V(v);if(W!==C.__cacheKey){Z[W]===void 0&&(Z[W]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,O=!0),Z[W].usedTimes++;let _e=Z[C.__cacheKey];_e!==void 0&&(Z[C.__cacheKey].usedTimes--,_e.usedTimes===0&&S(v)),C.__cacheKey=W,C.__webglTexture=Z[W].texture}return O}function ct(C,v,O){return Math.floor(Math.floor(C/O)/v)}function nt(C,v,O,X){let W=C.updateRanges;if(W.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,v.width,v.height,O,X,v.data);else{W.sort((ee,ce)=>ee.start-ce.start);let _e=0;for(let ee=1;ee<W.length;ee++){let ce=W[_e],Ie=W[ee],ye=ce.start+ce.count,oe=ct(Ie.start,v.width,4),Ge=ct(ce.start,v.width,4);Ie.start<=ye+1&&oe===Ge&&ct(Ie.start+Ie.count-1,v.width,4)===oe?ce.count=Math.max(ce.count,Ie.start+Ie.count-ce.start):(++_e,W[_e]=Ie)}W.length=_e+1;let ne=s.getParameter(s.UNPACK_ROW_LENGTH),be=s.getParameter(s.UNPACK_SKIP_PIXELS),xe=s.getParameter(s.UNPACK_SKIP_ROWS);s.pixelStorei(s.UNPACK_ROW_LENGTH,v.width);for(let ee=0,ce=W.length;ee<ce;ee++){let Ie=W[ee],ye=Math.floor(Ie.start/4),oe=Math.ceil(Ie.count/4),Ge=ye%v.width,L=Math.floor(ye/v.width),te=oe,se=1;s.pixelStorei(s.UNPACK_SKIP_PIXELS,Ge),s.pixelStorei(s.UNPACK_SKIP_ROWS,L),t.texSubImage2D(s.TEXTURE_2D,0,Ge,L,te,se,O,X,v.data)}C.clearUpdateRanges(),s.pixelStorei(s.UNPACK_ROW_LENGTH,ne),s.pixelStorei(s.UNPACK_SKIP_PIXELS,be),s.pixelStorei(s.UNPACK_SKIP_ROWS,xe)}}function Y(C,v,O){let X=s.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(X=s.TEXTURE_2D_ARRAY),v.isData3DTexture&&(X=s.TEXTURE_3D);let Z=at(C,v),W=v.source;t.bindTexture(X,C.__webglTexture,s.TEXTURE0+O);let _e=n.get(W);if(W.version!==_e.__version||Z===!0){t.activeTexture(s.TEXTURE0+O);let ne=Ke.getPrimaries(Ke.workingColorSpace),be=v.colorSpace===ci?null:Ke.getPrimaries(v.colorSpace),xe=v.colorSpace===ci||ne===be?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,xe);let ee=g(v.image,!1,i.maxTextureSize);ee=Nt(v,ee);let ce=r.convert(v.format,v.colorSpace),Ie=r.convert(v.type),ye=y(v.internalFormat,ce,Ie,v.colorSpace,v.isVideoTexture);He(X,v);let oe,Ge=v.mipmaps,L=v.isVideoTexture!==!0,te=_e.__version===void 0||Z===!0,se=W.dataReady,de=M(v,ee);if(v.isDepthTexture)ye=b(v.format===Ls,v.type),te&&(L?t.texStorage2D(s.TEXTURE_2D,1,ye,ee.width,ee.height):t.texImage2D(s.TEXTURE_2D,0,ye,ee.width,ee.height,0,ce,Ie,null));else if(v.isDataTexture)if(Ge.length>0){L&&te&&t.texStorage2D(s.TEXTURE_2D,de,ye,Ge[0].width,Ge[0].height);for(let j=0,K=Ge.length;j<K;j++)oe=Ge[j],L?se&&t.texSubImage2D(s.TEXTURE_2D,j,0,0,oe.width,oe.height,ce,Ie,oe.data):t.texImage2D(s.TEXTURE_2D,j,ye,oe.width,oe.height,0,ce,Ie,oe.data);v.generateMipmaps=!1}else L?(te&&t.texStorage2D(s.TEXTURE_2D,de,ye,ee.width,ee.height),se&&nt(v,ee,ce,Ie)):t.texImage2D(s.TEXTURE_2D,0,ye,ee.width,ee.height,0,ce,Ie,ee.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){L&&te&&t.texStorage3D(s.TEXTURE_2D_ARRAY,de,ye,Ge[0].width,Ge[0].height,ee.depth);for(let j=0,K=Ge.length;j<K;j++)if(oe=Ge[j],v.format!==hn)if(ce!==null)if(L){if(se)if(v.layerUpdates.size>0){let Ae=$c(oe.width,oe.height,v.format,v.type);for(let Oe of v.layerUpdates){let ft=oe.data.subarray(Oe*Ae/oe.data.BYTES_PER_ELEMENT,(Oe+1)*Ae/oe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,j,0,0,Oe,oe.width,oe.height,1,ce,ft)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,j,0,0,0,oe.width,oe.height,ee.depth,ce,oe.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,j,ye,oe.width,oe.height,ee.depth,0,oe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else L?se&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,j,0,0,0,oe.width,oe.height,ee.depth,ce,Ie,oe.data):t.texImage3D(s.TEXTURE_2D_ARRAY,j,ye,oe.width,oe.height,ee.depth,0,ce,Ie,oe.data)}else{L&&te&&t.texStorage2D(s.TEXTURE_2D,de,ye,Ge[0].width,Ge[0].height);for(let j=0,K=Ge.length;j<K;j++)oe=Ge[j],v.format!==hn?ce!==null?L?se&&t.compressedTexSubImage2D(s.TEXTURE_2D,j,0,0,oe.width,oe.height,ce,oe.data):t.compressedTexImage2D(s.TEXTURE_2D,j,ye,oe.width,oe.height,0,oe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):L?se&&t.texSubImage2D(s.TEXTURE_2D,j,0,0,oe.width,oe.height,ce,Ie,oe.data):t.texImage2D(s.TEXTURE_2D,j,ye,oe.width,oe.height,0,ce,Ie,oe.data)}else if(v.isDataArrayTexture)if(L){if(te&&t.texStorage3D(s.TEXTURE_2D_ARRAY,de,ye,ee.width,ee.height,ee.depth),se)if(v.layerUpdates.size>0){let j=$c(ee.width,ee.height,v.format,v.type);for(let K of v.layerUpdates){let Ae=ee.data.subarray(K*j/ee.data.BYTES_PER_ELEMENT,(K+1)*j/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,K,ee.width,ee.height,1,ce,Ie,Ae)}v.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,ce,Ie,ee.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,ye,ee.width,ee.height,ee.depth,0,ce,Ie,ee.data);else if(v.isData3DTexture)L?(te&&t.texStorage3D(s.TEXTURE_3D,de,ye,ee.width,ee.height,ee.depth),se&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,ce,Ie,ee.data)):t.texImage3D(s.TEXTURE_3D,0,ye,ee.width,ee.height,ee.depth,0,ce,Ie,ee.data);else if(v.isFramebufferTexture){if(te)if(L)t.texStorage2D(s.TEXTURE_2D,de,ye,ee.width,ee.height);else{let j=ee.width,K=ee.height;for(let Ae=0;Ae<de;Ae++)t.texImage2D(s.TEXTURE_2D,Ae,ye,j,K,0,ce,Ie,null),j>>=1,K>>=1}}else if(Ge.length>0){if(L&&te){let j=St(Ge[0]);t.texStorage2D(s.TEXTURE_2D,de,ye,j.width,j.height)}for(let j=0,K=Ge.length;j<K;j++)oe=Ge[j],L?se&&t.texSubImage2D(s.TEXTURE_2D,j,0,0,ce,Ie,oe):t.texImage2D(s.TEXTURE_2D,j,ye,ce,Ie,oe);v.generateMipmaps=!1}else if(L){if(te){let j=St(ee);t.texStorage2D(s.TEXTURE_2D,de,ye,j.width,j.height)}se&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,ce,Ie,ee)}else t.texImage2D(s.TEXTURE_2D,0,ye,ce,Ie,ee);A(v)&&p(X),_e.__version=W.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function J(C,v,O){if(v.image.length!==6)return;let X=at(C,v),Z=v.source;t.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+O);let W=n.get(Z);if(Z.version!==W.__version||X===!0){t.activeTexture(s.TEXTURE0+O);let _e=Ke.getPrimaries(Ke.workingColorSpace),ne=v.colorSpace===ci?null:Ke.getPrimaries(v.colorSpace),be=v.colorSpace===ci||_e===ne?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,be);let xe=v.isCompressedTexture||v.image[0].isCompressedTexture,ee=v.image[0]&&v.image[0].isDataTexture,ce=[];for(let K=0;K<6;K++)!xe&&!ee?ce[K]=g(v.image[K],!0,i.maxCubemapSize):ce[K]=ee?v.image[K].image:v.image[K],ce[K]=Nt(v,ce[K]);let Ie=ce[0],ye=r.convert(v.format,v.colorSpace),oe=r.convert(v.type),Ge=y(v.internalFormat,ye,oe,v.colorSpace),L=v.isVideoTexture!==!0,te=W.__version===void 0||X===!0,se=Z.dataReady,de=M(v,Ie);He(s.TEXTURE_CUBE_MAP,v);let j;if(xe){L&&te&&t.texStorage2D(s.TEXTURE_CUBE_MAP,de,Ge,Ie.width,Ie.height);for(let K=0;K<6;K++){j=ce[K].mipmaps;for(let Ae=0;Ae<j.length;Ae++){let Oe=j[Ae];v.format!==hn?ye!==null?L?se&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ae,0,0,Oe.width,Oe.height,ye,Oe.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ae,Ge,Oe.width,Oe.height,0,Oe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):L?se&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ae,0,0,Oe.width,Oe.height,ye,oe,Oe.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ae,Ge,Oe.width,Oe.height,0,ye,oe,Oe.data)}}}else{if(j=v.mipmaps,L&&te){j.length>0&&de++;let K=St(ce[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,de,Ge,K.width,K.height)}for(let K=0;K<6;K++)if(ee){L?se&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,ce[K].width,ce[K].height,ye,oe,ce[K].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Ge,ce[K].width,ce[K].height,0,ye,oe,ce[K].data);for(let Ae=0;Ae<j.length;Ae++){let ft=j[Ae].image[K].image;L?se&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ae+1,0,0,ft.width,ft.height,ye,oe,ft.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ae+1,Ge,ft.width,ft.height,0,ye,oe,ft.data)}}else{L?se&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,ye,oe,ce[K]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Ge,ye,oe,ce[K]);for(let Ae=0;Ae<j.length;Ae++){let Oe=j[Ae];L?se&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ae+1,0,0,ye,oe,Oe.image[K]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ae+1,Ge,ye,oe,Oe.image[K])}}}A(v)&&p(s.TEXTURE_CUBE_MAP),W.__version=Z.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function fe(C,v,O,X,Z,W){let _e=r.convert(O.format,O.colorSpace),ne=r.convert(O.type),be=y(O.internalFormat,_e,ne,O.colorSpace),xe=n.get(v),ee=n.get(O);if(ee.__renderTarget=v,!xe.__hasExternalTextures){let ce=Math.max(1,v.width>>W),Ie=Math.max(1,v.height>>W);Z===s.TEXTURE_3D||Z===s.TEXTURE_2D_ARRAY?t.texImage3D(Z,W,be,ce,Ie,v.depth,0,_e,ne,null):t.texImage2D(Z,W,be,ce,Ie,0,_e,ne,null)}t.bindFramebuffer(s.FRAMEBUFFER,C),ge(v)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,X,Z,ee.__webglTexture,0,xt(v)):(Z===s.TEXTURE_2D||Z>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,X,Z,ee.__webglTexture,W),t.bindFramebuffer(s.FRAMEBUFFER,null)}function Ue(C,v,O){if(s.bindRenderbuffer(s.RENDERBUFFER,C),v.depthBuffer){let X=v.depthTexture,Z=X&&X.isDepthTexture?X.type:null,W=b(v.stencilBuffer,Z),_e=v.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ne=xt(v);ge(v)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ne,W,v.width,v.height):O?s.renderbufferStorageMultisample(s.RENDERBUFFER,ne,W,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,W,v.width,v.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,_e,s.RENDERBUFFER,C)}else{let X=v.textures;for(let Z=0;Z<X.length;Z++){let W=X[Z],_e=r.convert(W.format,W.colorSpace),ne=r.convert(W.type),be=y(W.internalFormat,_e,ne,W.colorSpace),xe=xt(v);O&&ge(v)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,xe,be,v.width,v.height):ge(v)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,xe,be,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,be,v.width,v.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Se(C,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(s.FRAMEBUFFER,C),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let X=n.get(v.depthTexture);X.__renderTarget=v,(!X.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),q(v.depthTexture,0);let Z=X.__webglTexture,W=xt(v);if(v.depthTexture.format===bs)ge(v)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,Z,0,W):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,Z,0);else if(v.depthTexture.format===Ls)ge(v)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,Z,0,W):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function je(C){let v=n.get(C),O=C.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==C.depthTexture){let X=C.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),X){let Z=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,X.removeEventListener("dispose",Z)};X.addEventListener("dispose",Z),v.__depthDisposeCallback=Z}v.__boundDepthTexture=X}if(C.depthTexture&&!v.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");let X=C.texture.mipmaps;X&&X.length>0?Se(v.__webglFramebuffer[0],C):Se(v.__webglFramebuffer,C)}else if(O){v.__webglDepthbuffer=[];for(let X=0;X<6;X++)if(t.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[X]),v.__webglDepthbuffer[X]===void 0)v.__webglDepthbuffer[X]=s.createRenderbuffer(),Ue(v.__webglDepthbuffer[X],C,!1);else{let Z=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,W=v.__webglDepthbuffer[X];s.bindRenderbuffer(s.RENDERBUFFER,W),s.framebufferRenderbuffer(s.FRAMEBUFFER,Z,s.RENDERBUFFER,W)}}else{let X=C.texture.mipmaps;if(X&&X.length>0?t.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=s.createRenderbuffer(),Ue(v.__webglDepthbuffer,C,!1);else{let Z=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,W=v.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,W),s.framebufferRenderbuffer(s.FRAMEBUFFER,Z,s.RENDERBUFFER,W)}}t.bindFramebuffer(s.FRAMEBUFFER,null)}function Vt(C,v,O){let X=n.get(C);v!==void 0&&fe(X.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),O!==void 0&&je(C)}function F(C){let v=C.texture,O=n.get(C),X=n.get(v);C.addEventListener("dispose",E);let Z=C.textures,W=C.isWebGLCubeRenderTarget===!0,_e=Z.length>1;if(_e||(X.__webglTexture===void 0&&(X.__webglTexture=s.createTexture()),X.__version=v.version,o.memory.textures++),W){O.__webglFramebuffer=[];for(let ne=0;ne<6;ne++)if(v.mipmaps&&v.mipmaps.length>0){O.__webglFramebuffer[ne]=[];for(let be=0;be<v.mipmaps.length;be++)O.__webglFramebuffer[ne][be]=s.createFramebuffer()}else O.__webglFramebuffer[ne]=s.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){O.__webglFramebuffer=[];for(let ne=0;ne<v.mipmaps.length;ne++)O.__webglFramebuffer[ne]=s.createFramebuffer()}else O.__webglFramebuffer=s.createFramebuffer();if(_e)for(let ne=0,be=Z.length;ne<be;ne++){let xe=n.get(Z[ne]);xe.__webglTexture===void 0&&(xe.__webglTexture=s.createTexture(),o.memory.textures++)}if(C.samples>0&&ge(C)===!1){O.__webglMultisampledFramebuffer=s.createFramebuffer(),O.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let ne=0;ne<Z.length;ne++){let be=Z[ne];O.__webglColorRenderbuffer[ne]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,O.__webglColorRenderbuffer[ne]);let xe=r.convert(be.format,be.colorSpace),ee=r.convert(be.type),ce=y(be.internalFormat,xe,ee,be.colorSpace,C.isXRRenderTarget===!0),Ie=xt(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,Ie,ce,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ne,s.RENDERBUFFER,O.__webglColorRenderbuffer[ne])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(O.__webglDepthRenderbuffer=s.createRenderbuffer(),Ue(O.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(W){t.bindTexture(s.TEXTURE_CUBE_MAP,X.__webglTexture),He(s.TEXTURE_CUBE_MAP,v);for(let ne=0;ne<6;ne++)if(v.mipmaps&&v.mipmaps.length>0)for(let be=0;be<v.mipmaps.length;be++)fe(O.__webglFramebuffer[ne][be],C,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ne,be);else fe(O.__webglFramebuffer[ne],C,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0);A(v)&&p(s.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(_e){for(let ne=0,be=Z.length;ne<be;ne++){let xe=Z[ne],ee=n.get(xe),ce=s.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ce=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(ce,ee.__webglTexture),He(ce,xe),fe(O.__webglFramebuffer,C,xe,s.COLOR_ATTACHMENT0+ne,ce,0),A(xe)&&p(ce)}t.unbindTexture()}else{let ne=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ne=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(ne,X.__webglTexture),He(ne,v),v.mipmaps&&v.mipmaps.length>0)for(let be=0;be<v.mipmaps.length;be++)fe(O.__webglFramebuffer[be],C,v,s.COLOR_ATTACHMENT0,ne,be);else fe(O.__webglFramebuffer,C,v,s.COLOR_ATTACHMENT0,ne,0);A(v)&&p(ne),t.unbindTexture()}C.depthBuffer&&je(C)}function bt(C){let v=C.textures;for(let O=0,X=v.length;O<X;O++){let Z=v[O];if(A(Z)){let W=x(C),_e=n.get(Z).__webglTexture;t.bindTexture(W,_e),p(W),t.unbindTexture()}}}let Be=[],Pe=[];function me(C){if(C.samples>0){if(ge(C)===!1){let v=C.textures,O=C.width,X=C.height,Z=s.COLOR_BUFFER_BIT,W=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,_e=n.get(C),ne=v.length>1;if(ne)for(let xe=0;xe<v.length;xe++)t.bindFramebuffer(s.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+xe,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,_e.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+xe,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,_e.__webglMultisampledFramebuffer);let be=C.texture.mipmaps;be&&be.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,_e.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,_e.__webglFramebuffer);for(let xe=0;xe<v.length;xe++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(Z|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(Z|=s.STENCIL_BUFFER_BIT)),ne){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,_e.__webglColorRenderbuffer[xe]);let ee=n.get(v[xe]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,ee,0)}s.blitFramebuffer(0,0,O,X,0,0,O,X,Z,s.NEAREST),l===!0&&(Be.length=0,Pe.length=0,Be.push(s.COLOR_ATTACHMENT0+xe),C.depthBuffer&&C.resolveDepthBuffer===!1&&(Be.push(W),Pe.push(W),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,Pe)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Be))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ne)for(let xe=0;xe<v.length;xe++){t.bindFramebuffer(s.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+xe,s.RENDERBUFFER,_e.__webglColorRenderbuffer[xe]);let ee=n.get(v[xe]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,_e.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+xe,s.TEXTURE_2D,ee,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,_e.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){let v=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[v])}}}function xt(C){return Math.min(i.maxSamples,C.samples)}function ge(C){let v=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function Ve(C){let v=o.render.frame;h.get(C)!==v&&(h.set(C,v),C.update())}function Nt(C,v){let O=C.colorSpace,X=C.format,Z=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||O!==Bt&&O!==ci&&(Ke.getTransfer(O)===rt?(X!==hn||Z!==Cn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),v}function St(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=k,this.resetTextureUnits=U,this.setTexture2D=q,this.setTexture2DArray=z,this.setTexture3D=$,this.setTextureCube=H,this.rebindTextures=Vt,this.setupRenderTarget=F,this.updateRenderTargetMipmap=bt,this.updateMultisampleRenderTarget=me,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=ge}function R0(s,e){function t(n,i=ci){let r,o=Ke.getTransfer(i);if(n===Cn)return s.UNSIGNED_BYTE;if(n===ta)return s.UNSIGNED_SHORT_4_4_4_4;if(n===na)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Gc)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Vc)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===kc)return s.BYTE;if(n===Bc)return s.SHORT;if(n===Is)return s.UNSIGNED_SHORT;if(n===ea)return s.INT;if(n===yi)return s.UNSIGNED_INT;if(n===gn)return s.FLOAT;if(n===Ps)return s.HALF_FLOAT;if(n===zc)return s.ALPHA;if(n===Hc)return s.RGB;if(n===hn)return s.RGBA;if(n===bs)return s.DEPTH_COMPONENT;if(n===Ls)return s.DEPTH_STENCIL;if(n===ia)return s.RED;if(n===sa)return s.RED_INTEGER;if(n===Wc)return s.RG;if(n===ra)return s.RG_INTEGER;if(n===oa)return s.RGBA_INTEGER;if(n===Ur||n===Dr||n===Nr||n===Or)if(o===rt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ur)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Nr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Or)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ur)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Dr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Nr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Or)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===aa||n===ca||n===la||n===ha)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===aa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ca)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===la)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ha)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ua||n===da||n===fa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ua||n===da)return o===rt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===fa)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===pa||n===Aa||n===ma||n===ga||n===ba||n===xa||n===ya||n===va||n===_a||n===Ma||n===Sa||n===wa||n===Ta||n===Ea)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===pa)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Aa)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ma)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ga)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ba)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===xa)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ya)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===va)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===_a)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ma)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Sa)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===wa)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ta)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ea)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ca||n===Ra||n===Ia)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ca)return o===rt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ra)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ia)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Pa||n===Fa||n===La||n===Ua)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Pa)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Fa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===La)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ua)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Fs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}var I0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,P0=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,dl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new vr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Pt({vertexShader:I0,fragmentShader:P0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ne(new Ft(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},fl=class extends $n{constructor(e,t){super();let n=this,i=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null,g=typeof XRWebGLBinding<"u",A=new dl,p={},x=t.getContextAttributes(),y=null,b=null,M=[],T=[],E=new Te,I=null,S=new Ct;S.viewport=new qe;let _=new Ct;_.viewport=new qe;let P=[S,_],U=new Vo,k=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let J=M[Y];return J===void 0&&(J=new _s,M[Y]=J),J.getTargetRaySpace()},this.getControllerGrip=function(Y){let J=M[Y];return J===void 0&&(J=new _s,M[Y]=J),J.getGripSpace()},this.getHand=function(Y){let J=M[Y];return J===void 0&&(J=new _s,M[Y]=J),J.getHandSpace()};function q(Y){let J=T.indexOf(Y.inputSource);if(J===-1)return;let fe=M[J];fe!==void 0&&(fe.update(Y.inputSource,Y.frame,c||o),fe.dispatchEvent({type:Y.type,data:Y.inputSource}))}function z(){i.removeEventListener("select",q),i.removeEventListener("selectstart",q),i.removeEventListener("selectend",q),i.removeEventListener("squeeze",q),i.removeEventListener("squeezestart",q),i.removeEventListener("squeezeend",q),i.removeEventListener("end",z),i.removeEventListener("inputsourceschange",$);for(let Y=0;Y<M.length;Y++){let J=T[Y];J!==null&&(T[Y]=null,M[Y].disconnect(J))}k=null,V=null,A.reset();for(let Y in p)delete p[Y];e.setRenderTarget(y),f=null,d=null,u=null,i=null,b=null,nt.stop(),n.isPresenting=!1,e.setPixelRatio(I),e.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&g&&(u=new XRWebGLBinding(i,t)),u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(Y){if(i=Y,i!==null){if(y=e.getRenderTarget(),i.addEventListener("select",q),i.addEventListener("selectstart",q),i.addEventListener("selectend",q),i.addEventListener("squeeze",q),i.addEventListener("squeezestart",q),i.addEventListener("squeezeend",q),i.addEventListener("end",z),i.addEventListener("inputsourceschange",$),x.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(E),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let fe=null,Ue=null,Se=null;x.depth&&(Se=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,fe=x.stencil?Ls:bs,Ue=x.stencil?Fs:yi);let je={colorFormat:t.RGBA8,depthFormat:Se,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(je),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new Dn(d.textureWidth,d.textureHeight,{format:hn,type:Cn,depthTexture:new yr(d.textureWidth,d.textureHeight,Ue,void 0,void 0,void 0,void 0,void 0,void 0,fe),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let fe={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,t,fe),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new Dn(f.framebufferWidth,f.framebufferHeight,{format:hn,type:Cn,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await i.requestReferenceSpace(a),nt.setContext(i),nt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return A.getDepthTexture()};function $(Y){for(let J=0;J<Y.removed.length;J++){let fe=Y.removed[J],Ue=T.indexOf(fe);Ue>=0&&(T[Ue]=null,M[Ue].disconnect(fe))}for(let J=0;J<Y.added.length;J++){let fe=Y.added[J],Ue=T.indexOf(fe);if(Ue===-1){for(let je=0;je<M.length;je++)if(je>=T.length){T.push(fe),Ue=je;break}else if(T[je]===null){T[je]=fe,Ue=je;break}if(Ue===-1)break}let Se=M[Ue];Se&&Se.connect(fe)}}let H=new R,ie=new R;function le(Y,J,fe){H.setFromMatrixPosition(J.matrixWorld),ie.setFromMatrixPosition(fe.matrixWorld);let Ue=H.distanceTo(ie),Se=J.projectionMatrix.elements,je=fe.projectionMatrix.elements,Vt=Se[14]/(Se[10]-1),F=Se[14]/(Se[10]+1),bt=(Se[9]+1)/Se[5],Be=(Se[9]-1)/Se[5],Pe=(Se[8]-1)/Se[0],me=(je[8]+1)/je[0],xt=Vt*Pe,ge=Vt*me,Ve=Ue/(-Pe+me),Nt=Ve*-Pe;if(J.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(Nt),Y.translateZ(Ve),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),Se[10]===-1)Y.projectionMatrix.copy(J.projectionMatrix),Y.projectionMatrixInverse.copy(J.projectionMatrixInverse);else{let St=Vt+Ve,C=F+Ve,v=xt-Nt,O=ge+(Ue-Nt),X=bt*F/C*St,Z=Be*F/C*St;Y.projectionMatrix.makePerspective(v,O,X,Z,St,C),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function ve(Y,J){J===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(J.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(i===null)return;let J=Y.near,fe=Y.far;A.texture!==null&&(A.depthNear>0&&(J=A.depthNear),A.depthFar>0&&(fe=A.depthFar)),U.near=_.near=S.near=J,U.far=_.far=S.far=fe,(k!==U.near||V!==U.far)&&(i.updateRenderState({depthNear:U.near,depthFar:U.far}),k=U.near,V=U.far),U.layers.mask=Y.layers.mask|6,S.layers.mask=U.layers.mask&3,_.layers.mask=U.layers.mask&5;let Ue=Y.parent,Se=U.cameras;ve(U,Ue);for(let je=0;je<Se.length;je++)ve(Se[je],Ue);Se.length===2?le(U,S,_):U.projectionMatrix.copy(S.projectionMatrix),He(Y,U,Ue)};function He(Y,J,fe){fe===null?Y.matrix.copy(J.matrixWorld):(Y.matrix.copy(fe.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(J.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(J.projectionMatrix),Y.projectionMatrixInverse.copy(J.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Li*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return A.texture!==null},this.getDepthSensingMesh=function(){return A.getMesh(U)},this.getCameraTexture=function(Y){return p[Y]};let at=null;function ct(Y,J){if(h=J.getViewerPose(c||o),m=J,h!==null){let fe=h.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let Ue=!1;fe.length!==U.cameras.length&&(U.cameras.length=0,Ue=!0);for(let F=0;F<fe.length;F++){let bt=fe[F],Be=null;if(f!==null)Be=f.getViewport(bt);else{let me=u.getViewSubImage(d,bt);Be=me.viewport,F===0&&(e.setRenderTargetTextures(b,me.colorTexture,me.depthStencilTexture),e.setRenderTarget(b))}let Pe=P[F];Pe===void 0&&(Pe=new Ct,Pe.layers.enable(F),Pe.viewport=new qe,P[F]=Pe),Pe.matrix.fromArray(bt.transform.matrix),Pe.matrix.decompose(Pe.position,Pe.quaternion,Pe.scale),Pe.projectionMatrix.fromArray(bt.projectionMatrix),Pe.projectionMatrixInverse.copy(Pe.projectionMatrix).invert(),Pe.viewport.set(Be.x,Be.y,Be.width,Be.height),F===0&&(U.matrix.copy(Pe.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),Ue===!0&&U.cameras.push(Pe)}let Se=i.enabledFeatures;if(Se&&Se.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&g){u=n.getBinding();let F=u.getDepthInformation(fe[0]);F&&F.isValid&&F.texture&&A.init(F,i.renderState)}if(Se&&Se.includes("camera-access")&&g){e.state.unbindTexture(),u=n.getBinding();for(let F=0;F<fe.length;F++){let bt=fe[F].camera;if(bt){let Be=p[bt];Be||(Be=new vr,p[bt]=Be);let Pe=u.getCameraImage(bt);Be.sourceTexture=Pe}}}}for(let fe=0;fe<M.length;fe++){let Ue=T[fe],Se=M[fe];Ue!==null&&Se!==void 0&&Se.update(Ue,J,c||o)}at&&at(Y,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),m=null}let nt=new fd;nt.setAnimationLoop(ct),this.setAnimationLoop=function(Y){at=Y},this.dispose=function(){}}},Xi=new pn,F0=new Le;function L0(s,e){function t(A,p){A.matrixAutoUpdate===!0&&A.updateMatrix(),p.value.copy(A.matrix)}function n(A,p){p.color.getRGB(A.fogColor.value,Jc(s)),p.isFog?(A.fogNear.value=p.near,A.fogFar.value=p.far):p.isFogExp2&&(A.fogDensity.value=p.density)}function i(A,p,x,y,b){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(A,p):p.isMeshToonMaterial?(r(A,p),u(A,p)):p.isMeshPhongMaterial?(r(A,p),h(A,p)):p.isMeshStandardMaterial?(r(A,p),d(A,p),p.isMeshPhysicalMaterial&&f(A,p,b)):p.isMeshMatcapMaterial?(r(A,p),m(A,p)):p.isMeshDepthMaterial?r(A,p):p.isMeshDistanceMaterial?(r(A,p),g(A,p)):p.isMeshNormalMaterial?r(A,p):p.isLineBasicMaterial?(o(A,p),p.isLineDashedMaterial&&a(A,p)):p.isPointsMaterial?l(A,p,x,y):p.isSpriteMaterial?c(A,p):p.isShadowMaterial?(A.color.value.copy(p.color),A.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(A,p){A.opacity.value=p.opacity,p.color&&A.diffuse.value.copy(p.color),p.emissive&&A.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(A.map.value=p.map,t(p.map,A.mapTransform)),p.alphaMap&&(A.alphaMap.value=p.alphaMap,t(p.alphaMap,A.alphaMapTransform)),p.bumpMap&&(A.bumpMap.value=p.bumpMap,t(p.bumpMap,A.bumpMapTransform),A.bumpScale.value=p.bumpScale,p.side===wt&&(A.bumpScale.value*=-1)),p.normalMap&&(A.normalMap.value=p.normalMap,t(p.normalMap,A.normalMapTransform),A.normalScale.value.copy(p.normalScale),p.side===wt&&A.normalScale.value.negate()),p.displacementMap&&(A.displacementMap.value=p.displacementMap,t(p.displacementMap,A.displacementMapTransform),A.displacementScale.value=p.displacementScale,A.displacementBias.value=p.displacementBias),p.emissiveMap&&(A.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,A.emissiveMapTransform)),p.specularMap&&(A.specularMap.value=p.specularMap,t(p.specularMap,A.specularMapTransform)),p.alphaTest>0&&(A.alphaTest.value=p.alphaTest);let x=e.get(p),y=x.envMap,b=x.envMapRotation;y&&(A.envMap.value=y,Xi.copy(b),Xi.x*=-1,Xi.y*=-1,Xi.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Xi.y*=-1,Xi.z*=-1),A.envMapRotation.value.setFromMatrix4(F0.makeRotationFromEuler(Xi)),A.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,A.reflectivity.value=p.reflectivity,A.ior.value=p.ior,A.refractionRatio.value=p.refractionRatio),p.lightMap&&(A.lightMap.value=p.lightMap,A.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,A.lightMapTransform)),p.aoMap&&(A.aoMap.value=p.aoMap,A.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,A.aoMapTransform))}function o(A,p){A.diffuse.value.copy(p.color),A.opacity.value=p.opacity,p.map&&(A.map.value=p.map,t(p.map,A.mapTransform))}function a(A,p){A.dashSize.value=p.dashSize,A.totalSize.value=p.dashSize+p.gapSize,A.scale.value=p.scale}function l(A,p,x,y){A.diffuse.value.copy(p.color),A.opacity.value=p.opacity,A.size.value=p.size*x,A.scale.value=y*.5,p.map&&(A.map.value=p.map,t(p.map,A.uvTransform)),p.alphaMap&&(A.alphaMap.value=p.alphaMap,t(p.alphaMap,A.alphaMapTransform)),p.alphaTest>0&&(A.alphaTest.value=p.alphaTest)}function c(A,p){A.diffuse.value.copy(p.color),A.opacity.value=p.opacity,A.rotation.value=p.rotation,p.map&&(A.map.value=p.map,t(p.map,A.mapTransform)),p.alphaMap&&(A.alphaMap.value=p.alphaMap,t(p.alphaMap,A.alphaMapTransform)),p.alphaTest>0&&(A.alphaTest.value=p.alphaTest)}function h(A,p){A.specular.value.copy(p.specular),A.shininess.value=Math.max(p.shininess,1e-4)}function u(A,p){p.gradientMap&&(A.gradientMap.value=p.gradientMap)}function d(A,p){A.metalness.value=p.metalness,p.metalnessMap&&(A.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,A.metalnessMapTransform)),A.roughness.value=p.roughness,p.roughnessMap&&(A.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,A.roughnessMapTransform)),p.envMap&&(A.envMapIntensity.value=p.envMapIntensity)}function f(A,p,x){A.ior.value=p.ior,p.sheen>0&&(A.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),A.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(A.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,A.sheenColorMapTransform)),p.sheenRoughnessMap&&(A.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,A.sheenRoughnessMapTransform))),p.clearcoat>0&&(A.clearcoat.value=p.clearcoat,A.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(A.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,A.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(A.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,A.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(A.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,A.clearcoatNormalMapTransform),A.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===wt&&A.clearcoatNormalScale.value.negate())),p.dispersion>0&&(A.dispersion.value=p.dispersion),p.iridescence>0&&(A.iridescence.value=p.iridescence,A.iridescenceIOR.value=p.iridescenceIOR,A.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],A.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(A.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,A.iridescenceMapTransform)),p.iridescenceThicknessMap&&(A.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,A.iridescenceThicknessMapTransform))),p.transmission>0&&(A.transmission.value=p.transmission,A.transmissionSamplerMap.value=x.texture,A.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(A.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,A.transmissionMapTransform)),A.thickness.value=p.thickness,p.thicknessMap&&(A.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,A.thicknessMapTransform)),A.attenuationDistance.value=p.attenuationDistance,A.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(A.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(A.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,A.anisotropyMapTransform))),A.specularIntensity.value=p.specularIntensity,A.specularColor.value.copy(p.specularColor),p.specularColorMap&&(A.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,A.specularColorMapTransform)),p.specularIntensityMap&&(A.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,A.specularIntensityMapTransform))}function m(A,p){p.matcap&&(A.matcap.value=p.matcap)}function g(A,p){let x=e.get(p).light;A.referencePosition.value.setFromMatrixPosition(x.matrixWorld),A.nearDistance.value=x.shadow.camera.near,A.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function U0(s,e,t,n){let i={},r={},o=[],a=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,y){let b=y.program;n.uniformBlockBinding(x,b)}function c(x,y){let b=i[x.id];b===void 0&&(m(x),b=h(x),i[x.id]=b,x.addEventListener("dispose",A));let M=y.program;n.updateUBOMapping(x,M);let T=e.render.frame;r[x.id]!==T&&(d(x),r[x.id]=T)}function h(x){let y=u();x.__bindingPointIndex=y;let b=s.createBuffer(),M=x.__size,T=x.usage;return s.bindBuffer(s.UNIFORM_BUFFER,b),s.bufferData(s.UNIFORM_BUFFER,M,T),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,y,b),b}function u(){for(let x=0;x<a;x++)if(o.indexOf(x)===-1)return o.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){let y=i[x.id],b=x.uniforms,M=x.__cache;s.bindBuffer(s.UNIFORM_BUFFER,y);for(let T=0,E=b.length;T<E;T++){let I=Array.isArray(b[T])?b[T]:[b[T]];for(let S=0,_=I.length;S<_;S++){let P=I[S];if(f(P,T,S,M)===!0){let U=P.__offset,k=Array.isArray(P.value)?P.value:[P.value],V=0;for(let q=0;q<k.length;q++){let z=k[q],$=g(z);typeof z=="number"||typeof z=="boolean"?(P.__data[0]=z,s.bufferSubData(s.UNIFORM_BUFFER,U+V,P.__data)):z.isMatrix3?(P.__data[0]=z.elements[0],P.__data[1]=z.elements[1],P.__data[2]=z.elements[2],P.__data[3]=0,P.__data[4]=z.elements[3],P.__data[5]=z.elements[4],P.__data[6]=z.elements[5],P.__data[7]=0,P.__data[8]=z.elements[6],P.__data[9]=z.elements[7],P.__data[10]=z.elements[8],P.__data[11]=0):(z.toArray(P.__data,V),V+=$.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,U,P.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(x,y,b,M){let T=x.value,E=y+"_"+b;if(M[E]===void 0)return typeof T=="number"||typeof T=="boolean"?M[E]=T:M[E]=T.clone(),!0;{let I=M[E];if(typeof T=="number"||typeof T=="boolean"){if(I!==T)return M[E]=T,!0}else if(I.equals(T)===!1)return I.copy(T),!0}return!1}function m(x){let y=x.uniforms,b=0,M=16;for(let E=0,I=y.length;E<I;E++){let S=Array.isArray(y[E])?y[E]:[y[E]];for(let _=0,P=S.length;_<P;_++){let U=S[_],k=Array.isArray(U.value)?U.value:[U.value];for(let V=0,q=k.length;V<q;V++){let z=k[V],$=g(z),H=b%M,ie=H%$.boundary,le=H+ie;b+=ie,le!==0&&M-le<$.storage&&(b+=M-le),U.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=b,b+=$.storage}}}let T=b%M;return T>0&&(b+=M-T),x.__size=b,x.__cache={},this}function g(x){let y={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(y.boundary=4,y.storage=4):x.isVector2?(y.boundary=8,y.storage=8):x.isVector3||x.isColor?(y.boundary=16,y.storage=12):x.isVector4?(y.boundary=16,y.storage=16):x.isMatrix3?(y.boundary=48,y.storage=48):x.isMatrix4?(y.boundary=64,y.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),y}function A(x){let y=x.target;y.removeEventListener("dispose",A);let b=o.indexOf(y.__bindingPointIndex);o.splice(b,1),s.deleteBuffer(i[y.id]),delete i[y.id],delete r[y.id]}function p(){for(let x in i)s.deleteBuffer(i[x]);o=[],i={},r={}}return{bind:l,update:c,dispose:p}}var Ba=class{constructor(e={}){let{canvas:t=Ou(),context:n=null,depth:i=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;let m=new Uint32Array(4),g=new Int32Array(4),A=null,p=null,x=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ai,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let b=this,M=!1;this._outputColorSpace=_t;let T=0,E=0,I=null,S=-1,_=null,P=new qe,U=new qe,k=null,V=new he(0),q=0,z=t.width,$=t.height,H=1,ie=null,le=null,ve=new qe(0,0,z,$),He=new qe(0,0,z,$),at=!1,ct=new ws,nt=!1,Y=!1,J=new Le,fe=new R,Ue=new qe,Se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},je=!1;function Vt(){return I===null?H:1}let F=n;function bt(w,D){return t.getContext(w,D)}try{let w={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",se,!1),t.addEventListener("webglcontextrestored",de,!1),t.addEventListener("webglcontextcreationerror",j,!1),F===null){let D="webgl2";if(F=bt(D,w),F===null)throw bt(D)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let Be,Pe,me,xt,ge,Ve,Nt,St,C,v,O,X,Z,W,_e,ne,be,xe,ee,ce,Ie,ye,oe,Ge;function L(){Be=new Qm(F),Be.init(),ye=new R0(F,Be),Pe=new qm(F,Be,e,ye),me=new E0(F,Be),Pe.reversedDepthBuffer&&d&&me.buffers.depth.setReversed(!0),xt=new tg(F),ge=new p0,Ve=new C0(F,Be,me,ge,Pe,ye,xt),Nt=new Ym(b),St=new jm(b),C=new ap(F),oe=new Hm(F,C),v=new $m(F,C,xt,oe),O=new ig(F,v,C,xt),ee=new ng(F,Pe,Ve),ne=new Xm(ge),X=new f0(b,Nt,St,Be,Pe,oe,ne),Z=new L0(b,ge),W=new m0,_e=new _0(Be),xe=new zm(b,Nt,St,me,O,f,l),be=new w0(b,O,Pe),Ge=new U0(F,xt,Pe,me),ce=new Wm(F,Be,xt),Ie=new eg(F,Be,xt),xt.programs=X.programs,b.capabilities=Pe,b.extensions=Be,b.properties=ge,b.renderLists=W,b.shadowMap=be,b.state=me,b.info=xt}L();let te=new fl(b,F);this.xr=te,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let w=Be.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=Be.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(w){w!==void 0&&(H=w,this.setSize(z,$,!1))},this.getSize=function(w){return w.set(z,$)},this.setSize=function(w,D,B=!0){if(te.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}z=w,$=D,t.width=Math.floor(w*H),t.height=Math.floor(D*H),B===!0&&(t.style.width=w+"px",t.style.height=D+"px"),this.setViewport(0,0,w,D)},this.getDrawingBufferSize=function(w){return w.set(z*H,$*H).floor()},this.setDrawingBufferSize=function(w,D,B){z=w,$=D,H=B,t.width=Math.floor(w*B),t.height=Math.floor(D*B),this.setViewport(0,0,w,D)},this.getCurrentViewport=function(w){return w.copy(P)},this.getViewport=function(w){return w.copy(ve)},this.setViewport=function(w,D,B,G){w.isVector4?ve.set(w.x,w.y,w.z,w.w):ve.set(w,D,B,G),me.viewport(P.copy(ve).multiplyScalar(H).round())},this.getScissor=function(w){return w.copy(He)},this.setScissor=function(w,D,B,G){w.isVector4?He.set(w.x,w.y,w.z,w.w):He.set(w,D,B,G),me.scissor(U.copy(He).multiplyScalar(H).round())},this.getScissorTest=function(){return at},this.setScissorTest=function(w){me.setScissorTest(at=w)},this.setOpaqueSort=function(w){ie=w},this.setTransparentSort=function(w){le=w},this.getClearColor=function(w){return w.copy(xe.getClearColor())},this.setClearColor=function(){xe.setClearColor(...arguments)},this.getClearAlpha=function(){return xe.getClearAlpha()},this.setClearAlpha=function(){xe.setClearAlpha(...arguments)},this.clear=function(w=!0,D=!0,B=!0){let G=0;if(w){let N=!1;if(I!==null){let Q=I.texture.format;N=Q===oa||Q===ra||Q===sa}if(N){let Q=I.texture.type,ae=Q===Cn||Q===yi||Q===Is||Q===Fs||Q===ta||Q===na,pe=xe.getClearColor(),ue=xe.getClearAlpha(),Re=pe.r,Fe=pe.g,we=pe.b;ae?(m[0]=Re,m[1]=Fe,m[2]=we,m[3]=ue,F.clearBufferuiv(F.COLOR,0,m)):(g[0]=Re,g[1]=Fe,g[2]=we,g[3]=ue,F.clearBufferiv(F.COLOR,0,g))}else G|=F.COLOR_BUFFER_BIT}D&&(G|=F.DEPTH_BUFFER_BIT),B&&(G|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",se,!1),t.removeEventListener("webglcontextrestored",de,!1),t.removeEventListener("webglcontextcreationerror",j,!1),xe.dispose(),W.dispose(),_e.dispose(),ge.dispose(),Nt.dispose(),St.dispose(),O.dispose(),oe.dispose(),Ge.dispose(),X.dispose(),te.dispose(),te.removeEventListener("sessionstart",In),te.removeEventListener("sessionend",sh),_i.stop()};function se(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),M=!0}function de(){console.log("THREE.WebGLRenderer: Context Restored."),M=!1;let w=xt.autoReset,D=be.enabled,B=be.autoUpdate,G=be.needsUpdate,N=be.type;L(),xt.autoReset=w,be.enabled=D,be.autoUpdate=B,be.needsUpdate=G,be.type=N}function j(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function K(w){let D=w.target;D.removeEventListener("dispose",K),Ae(D)}function Ae(w){Oe(w),ge.remove(w)}function Oe(w){let D=ge.get(w).programs;D!==void 0&&(D.forEach(function(B){X.releaseProgram(B)}),w.isShaderMaterial&&X.releaseShaderCache(w))}this.renderBufferDirect=function(w,D,B,G,N,Q){D===null&&(D=Se);let ae=N.isMesh&&N.matrixWorld.determinant()<0,pe=Yd(w,D,B,G,N);me.setMaterial(G,ae);let ue=B.index,Re=1;if(G.wireframe===!0){if(ue=v.getWireframeAttribute(B),ue===void 0)return;Re=2}let Fe=B.drawRange,we=B.attributes.position,Ye=Fe.start*Re,lt=(Fe.start+Fe.count)*Re;Q!==null&&(Ye=Math.max(Ye,Q.start*Re),lt=Math.min(lt,(Q.start+Q.count)*Re)),ue!==null?(Ye=Math.max(Ye,0),lt=Math.min(lt,ue.count)):we!=null&&(Ye=Math.max(Ye,0),lt=Math.min(lt,we.count));let Mt=lt-Ye;if(Mt<0||Mt===1/0)return;oe.setup(N,G,pe,B,ue);let mt,ut=ce;if(ue!==null&&(mt=C.get(ue),ut=Ie,ut.setIndex(mt)),N.isMesh)G.wireframe===!0?(me.setLineWidth(G.wireframeLinewidth*Vt()),ut.setMode(F.LINES)):ut.setMode(F.TRIANGLES);else if(N.isLine){let Ee=G.linewidth;Ee===void 0&&(Ee=1),me.setLineWidth(Ee*Vt()),N.isLineSegments?ut.setMode(F.LINES):N.isLineLoop?ut.setMode(F.LINE_LOOP):ut.setMode(F.LINE_STRIP)}else N.isPoints?ut.setMode(F.POINTS):N.isSprite&&ut.setMode(F.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)ys("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ut.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(Be.get("WEBGL_multi_draw"))ut.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{let Ee=N._multiDrawStarts,yt=N._multiDrawCounts,et=N._multiDrawCount,on=ue?C.get(ue).bytesPerElement:1,Qi=ge.get(G).currentProgram.getUniforms();for(let an=0;an<et;an++)Qi.setValue(F,"_gl_DrawID",an),ut.render(Ee[an]/on,yt[an])}else if(N.isInstancedMesh)ut.renderInstances(Ye,Mt,N.count);else if(B.isInstancedBufferGeometry){let Ee=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,yt=Math.min(B.instanceCount,Ee);ut.renderInstances(Ye,Mt,yt)}else ut.render(Ye,Mt)};function ft(w,D,B){w.transparent===!0&&w.side===Rt&&w.forceSinglePass===!1?(w.side=wt,w.needsUpdate=!0,Xr(w,D,B),w.side=Tn,w.needsUpdate=!0,Xr(w,D,B),w.side=Rt):Xr(w,D,B)}this.compile=function(w,D,B=null){B===null&&(B=w),p=_e.get(B),p.init(D),y.push(p),B.traverseVisible(function(N){N.isLight&&N.layers.test(D.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),w!==B&&w.traverseVisible(function(N){N.isLight&&N.layers.test(D.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();let G=new Set;return w.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;let Q=N.material;if(Q)if(Array.isArray(Q))for(let ae=0;ae<Q.length;ae++){let pe=Q[ae];ft(pe,B,N),G.add(pe)}else ft(Q,B,N),G.add(Q)}),p=y.pop(),G},this.compileAsync=function(w,D,B=null){let G=this.compile(w,D,B);return new Promise(N=>{function Q(){if(G.forEach(function(ae){ge.get(ae).currentProgram.isReady()&&G.delete(ae)}),G.size===0){N(w);return}setTimeout(Q,10)}Be.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let it=null;function Hn(w){it&&it(w)}function In(){_i.stop()}function sh(){_i.start()}let _i=new fd;_i.setAnimationLoop(Hn),typeof self<"u"&&_i.setContext(self),this.setAnimationLoop=function(w){it=w,te.setAnimationLoop(w),w===null?_i.stop():_i.start()},te.addEventListener("sessionstart",In),te.addEventListener("sessionend",sh),this.render=function(w,D){if(D!==void 0&&D.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(M===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),te.enabled===!0&&te.isPresenting===!0&&(te.cameraAutoUpdate===!0&&te.updateCamera(D),D=te.getCamera()),w.isScene===!0&&w.onBeforeRender(b,w,D,I),p=_e.get(w,y.length),p.init(D),y.push(p),J.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),ct.setFromProjectionMatrix(J,Sn,D.reversedDepth),Y=this.localClippingEnabled,nt=ne.init(this.clippingPlanes,Y),A=W.get(w,x.length),A.init(),x.push(A),te.enabled===!0&&te.isPresenting===!0){let Q=b.xr.getDepthSensingMesh();Q!==null&&Ya(Q,D,-1/0,b.sortObjects)}Ya(w,D,0,b.sortObjects),A.finish(),b.sortObjects===!0&&A.sort(ie,le),je=te.enabled===!1||te.isPresenting===!1||te.hasDepthSensing()===!1,je&&xe.addToRenderList(A,w),this.info.render.frame++,nt===!0&&ne.beginShadows();let B=p.state.shadowsArray;be.render(B,w,D),nt===!0&&ne.endShadows(),this.info.autoReset===!0&&this.info.reset();let G=A.opaque,N=A.transmissive;if(p.setupLights(),D.isArrayCamera){let Q=D.cameras;if(N.length>0)for(let ae=0,pe=Q.length;ae<pe;ae++){let ue=Q[ae];oh(G,N,w,ue)}je&&xe.render(w);for(let ae=0,pe=Q.length;ae<pe;ae++){let ue=Q[ae];rh(A,w,ue,ue.viewport)}}else N.length>0&&oh(G,N,w,D),je&&xe.render(w),rh(A,w,D);I!==null&&E===0&&(Ve.updateMultisampleRenderTarget(I),Ve.updateRenderTargetMipmap(I)),w.isScene===!0&&w.onAfterRender(b,w,D),oe.resetDefaultState(),S=-1,_=null,y.pop(),y.length>0?(p=y[y.length-1],nt===!0&&ne.setGlobalState(b.clippingPlanes,p.state.camera)):p=null,x.pop(),x.length>0?A=x[x.length-1]:A=null};function Ya(w,D,B,G){if(w.visible===!1)return;if(w.layers.test(D.layers)){if(w.isGroup)B=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(D);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||ct.intersectsSprite(w)){G&&Ue.setFromMatrixPosition(w.matrixWorld).applyMatrix4(J);let ae=O.update(w),pe=w.material;pe.visible&&A.push(w,ae,pe,B,Ue.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||ct.intersectsObject(w))){let ae=O.update(w),pe=w.material;if(G&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Ue.copy(w.boundingSphere.center)):(ae.boundingSphere===null&&ae.computeBoundingSphere(),Ue.copy(ae.boundingSphere.center)),Ue.applyMatrix4(w.matrixWorld).applyMatrix4(J)),Array.isArray(pe)){let ue=ae.groups;for(let Re=0,Fe=ue.length;Re<Fe;Re++){let we=ue[Re],Ye=pe[we.materialIndex];Ye&&Ye.visible&&A.push(w,ae,Ye,B,Ue.z,we)}}else pe.visible&&A.push(w,ae,pe,B,Ue.z,null)}}let Q=w.children;for(let ae=0,pe=Q.length;ae<pe;ae++)Ya(Q[ae],D,B,G)}function rh(w,D,B,G){let N=w.opaque,Q=w.transmissive,ae=w.transparent;p.setupLightsView(B),nt===!0&&ne.setGlobalState(b.clippingPlanes,B),G&&me.viewport(P.copy(G)),N.length>0&&qr(N,D,B),Q.length>0&&qr(Q,D,B),ae.length>0&&qr(ae,D,B),me.buffers.depth.setTest(!0),me.buffers.depth.setMask(!0),me.buffers.color.setMask(!0),me.setPolygonOffset(!1)}function oh(w,D,B,G){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[G.id]===void 0&&(p.state.transmissionRenderTarget[G.id]=new Dn(1,1,{generateMipmaps:!0,type:Be.has("EXT_color_buffer_half_float")||Be.has("EXT_color_buffer_float")?Ps:Cn,minFilter:En,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ke.workingColorSpace}));let Q=p.state.transmissionRenderTarget[G.id],ae=G.viewport||P;Q.setSize(ae.z*b.transmissionResolutionScale,ae.w*b.transmissionResolutionScale);let pe=b.getRenderTarget(),ue=b.getActiveCubeFace(),Re=b.getActiveMipmapLevel();b.setRenderTarget(Q),b.getClearColor(V),q=b.getClearAlpha(),q<1&&b.setClearColor(16777215,.5),b.clear(),je&&xe.render(B);let Fe=b.toneMapping;b.toneMapping=ai;let we=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),p.setupLightsView(G),nt===!0&&ne.setGlobalState(b.clippingPlanes,G),qr(w,B,G),Ve.updateMultisampleRenderTarget(Q),Ve.updateRenderTargetMipmap(Q),Be.has("WEBGL_multisampled_render_to_texture")===!1){let Ye=!1;for(let lt=0,Mt=D.length;lt<Mt;lt++){let mt=D[lt],ut=mt.object,Ee=mt.geometry,yt=mt.material,et=mt.group;if(yt.side===Rt&&ut.layers.test(G.layers)){let on=yt.side;yt.side=wt,yt.needsUpdate=!0,ah(ut,B,G,Ee,yt,et),yt.side=on,yt.needsUpdate=!0,Ye=!0}}Ye===!0&&(Ve.updateMultisampleRenderTarget(Q),Ve.updateRenderTargetMipmap(Q))}b.setRenderTarget(pe,ue,Re),b.setClearColor(V,q),we!==void 0&&(G.viewport=we),b.toneMapping=Fe}function qr(w,D,B){let G=D.isScene===!0?D.overrideMaterial:null;for(let N=0,Q=w.length;N<Q;N++){let ae=w[N],pe=ae.object,ue=ae.geometry,Re=ae.group,Fe=ae.material;Fe.allowOverride===!0&&G!==null&&(Fe=G),pe.layers.test(B.layers)&&ah(pe,D,B,ue,Fe,Re)}}function ah(w,D,B,G,N,Q){w.onBeforeRender(b,D,B,G,N,Q),w.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),N.onBeforeRender(b,D,B,G,w,Q),N.transparent===!0&&N.side===Rt&&N.forceSinglePass===!1?(N.side=wt,N.needsUpdate=!0,b.renderBufferDirect(B,D,G,N,w,Q),N.side=Tn,N.needsUpdate=!0,b.renderBufferDirect(B,D,G,N,w,Q),N.side=Rt):b.renderBufferDirect(B,D,G,N,w,Q),w.onAfterRender(b,D,B,G,N,Q)}function Xr(w,D,B){D.isScene!==!0&&(D=Se);let G=ge.get(w),N=p.state.lights,Q=p.state.shadowsArray,ae=N.state.version,pe=X.getParameters(w,N.state,Q,D,B),ue=X.getProgramCacheKey(pe),Re=G.programs;G.environment=w.isMeshStandardMaterial?D.environment:null,G.fog=D.fog,G.envMap=(w.isMeshStandardMaterial?St:Nt).get(w.envMap||G.environment),G.envMapRotation=G.environment!==null&&w.envMap===null?D.environmentRotation:w.envMapRotation,Re===void 0&&(w.addEventListener("dispose",K),Re=new Map,G.programs=Re);let Fe=Re.get(ue);if(Fe!==void 0){if(G.currentProgram===Fe&&G.lightsStateVersion===ae)return lh(w,pe),Fe}else pe.uniforms=X.getUniforms(w),w.onBeforeCompile(pe,b),Fe=X.acquireProgram(pe,ue),Re.set(ue,Fe),G.uniforms=pe.uniforms;let we=G.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(we.clippingPlanes=ne.uniform),lh(w,pe),G.needsLights=Zd(w),G.lightsStateVersion=ae,G.needsLights&&(we.ambientLightColor.value=N.state.ambient,we.lightProbe.value=N.state.probe,we.directionalLights.value=N.state.directional,we.directionalLightShadows.value=N.state.directionalShadow,we.spotLights.value=N.state.spot,we.spotLightShadows.value=N.state.spotShadow,we.rectAreaLights.value=N.state.rectArea,we.ltc_1.value=N.state.rectAreaLTC1,we.ltc_2.value=N.state.rectAreaLTC2,we.pointLights.value=N.state.point,we.pointLightShadows.value=N.state.pointShadow,we.hemisphereLights.value=N.state.hemi,we.directionalShadowMap.value=N.state.directionalShadowMap,we.directionalShadowMatrix.value=N.state.directionalShadowMatrix,we.spotShadowMap.value=N.state.spotShadowMap,we.spotLightMatrix.value=N.state.spotLightMatrix,we.spotLightMap.value=N.state.spotLightMap,we.pointShadowMap.value=N.state.pointShadowMap,we.pointShadowMatrix.value=N.state.pointShadowMatrix),G.currentProgram=Fe,G.uniformsList=null,Fe}function ch(w){if(w.uniformsList===null){let D=w.currentProgram.getUniforms();w.uniformsList=Os.seqWithValue(D.seq,w.uniforms)}return w.uniformsList}function lh(w,D){let B=ge.get(w);B.outputColorSpace=D.outputColorSpace,B.batching=D.batching,B.batchingColor=D.batchingColor,B.instancing=D.instancing,B.instancingColor=D.instancingColor,B.instancingMorph=D.instancingMorph,B.skinning=D.skinning,B.morphTargets=D.morphTargets,B.morphNormals=D.morphNormals,B.morphColors=D.morphColors,B.morphTargetsCount=D.morphTargetsCount,B.numClippingPlanes=D.numClippingPlanes,B.numIntersection=D.numClipIntersection,B.vertexAlphas=D.vertexAlphas,B.vertexTangents=D.vertexTangents,B.toneMapping=D.toneMapping}function Yd(w,D,B,G,N){D.isScene!==!0&&(D=Se),Ve.resetTextureUnits();let Q=D.fog,ae=G.isMeshStandardMaterial?D.environment:null,pe=I===null?b.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Bt,ue=(G.isMeshStandardMaterial?St:Nt).get(G.envMap||ae),Re=G.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,Fe=!!B.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),we=!!B.morphAttributes.position,Ye=!!B.morphAttributes.normal,lt=!!B.morphAttributes.color,Mt=ai;G.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(Mt=b.toneMapping);let mt=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,ut=mt!==void 0?mt.length:0,Ee=ge.get(G),yt=p.state.lights;if(nt===!0&&(Y===!0||w!==_)){let Kt=w===_&&G.id===S;ne.setState(G,w,Kt)}let et=!1;G.version===Ee.__version?(Ee.needsLights&&Ee.lightsStateVersion!==yt.state.version||Ee.outputColorSpace!==pe||N.isBatchedMesh&&Ee.batching===!1||!N.isBatchedMesh&&Ee.batching===!0||N.isBatchedMesh&&Ee.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Ee.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Ee.instancing===!1||!N.isInstancedMesh&&Ee.instancing===!0||N.isSkinnedMesh&&Ee.skinning===!1||!N.isSkinnedMesh&&Ee.skinning===!0||N.isInstancedMesh&&Ee.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Ee.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Ee.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Ee.instancingMorph===!1&&N.morphTexture!==null||Ee.envMap!==ue||G.fog===!0&&Ee.fog!==Q||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==ne.numPlanes||Ee.numIntersection!==ne.numIntersection)||Ee.vertexAlphas!==Re||Ee.vertexTangents!==Fe||Ee.morphTargets!==we||Ee.morphNormals!==Ye||Ee.morphColors!==lt||Ee.toneMapping!==Mt||Ee.morphTargetsCount!==ut)&&(et=!0):(et=!0,Ee.__version=G.version);let on=Ee.currentProgram;et===!0&&(on=Xr(G,D,N));let Qi=!1,an=!1,Ws=!1,vt=on.getUniforms(),un=Ee.uniforms;if(me.useProgram(on.program)&&(Qi=!0,an=!0,Ws=!0),G.id!==S&&(S=G.id,an=!0),Qi||_!==w){me.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),vt.setValue(F,"projectionMatrix",w.projectionMatrix),vt.setValue(F,"viewMatrix",w.matrixWorldInverse);let $t=vt.map.cameraPosition;$t!==void 0&&$t.setValue(F,fe.setFromMatrixPosition(w.matrixWorld)),Pe.logarithmicDepthBuffer&&vt.setValue(F,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&vt.setValue(F,"isOrthographic",w.isOrthographicCamera===!0),_!==w&&(_=w,an=!0,Ws=!0)}if(N.isSkinnedMesh){vt.setOptional(F,N,"bindMatrix"),vt.setOptional(F,N,"bindMatrixInverse");let Kt=N.skeleton;Kt&&(Kt.boneTexture===null&&Kt.computeBoneTexture(),vt.setValue(F,"boneTexture",Kt.boneTexture,Ve))}N.isBatchedMesh&&(vt.setOptional(F,N,"batchingTexture"),vt.setValue(F,"batchingTexture",N._matricesTexture,Ve),vt.setOptional(F,N,"batchingIdTexture"),vt.setValue(F,"batchingIdTexture",N._indirectTexture,Ve),vt.setOptional(F,N,"batchingColorTexture"),N._colorsTexture!==null&&vt.setValue(F,"batchingColorTexture",N._colorsTexture,Ve));let dn=B.morphAttributes;if((dn.position!==void 0||dn.normal!==void 0||dn.color!==void 0)&&ee.update(N,B,on),(an||Ee.receiveShadow!==N.receiveShadow)&&(Ee.receiveShadow=N.receiveShadow,vt.setValue(F,"receiveShadow",N.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(un.envMap.value=ue,un.flipEnvMap.value=ue.isCubeTexture&&ue.isRenderTargetTexture===!1?-1:1),G.isMeshStandardMaterial&&G.envMap===null&&D.environment!==null&&(un.envMapIntensity.value=D.environmentIntensity),an&&(vt.setValue(F,"toneMappingExposure",b.toneMappingExposure),Ee.needsLights&&Kd(un,Ws),Q&&G.fog===!0&&Z.refreshFogUniforms(un,Q),Z.refreshMaterialUniforms(un,G,H,$,p.state.transmissionRenderTarget[w.id]),Os.upload(F,ch(Ee),un,Ve)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Os.upload(F,ch(Ee),un,Ve),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&vt.setValue(F,"center",N.center),vt.setValue(F,"modelViewMatrix",N.modelViewMatrix),vt.setValue(F,"normalMatrix",N.normalMatrix),vt.setValue(F,"modelMatrix",N.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){let Kt=G.uniformsGroups;for(let $t=0,Ka=Kt.length;$t<Ka;$t++){let Mi=Kt[$t];Ge.update(Mi,on),Ge.bind(Mi,on)}}return on}function Kd(w,D){w.ambientLightColor.needsUpdate=D,w.lightProbe.needsUpdate=D,w.directionalLights.needsUpdate=D,w.directionalLightShadows.needsUpdate=D,w.pointLights.needsUpdate=D,w.pointLightShadows.needsUpdate=D,w.spotLights.needsUpdate=D,w.spotLightShadows.needsUpdate=D,w.rectAreaLights.needsUpdate=D,w.hemisphereLights.needsUpdate=D}function Zd(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(w,D,B){let G=ge.get(w);G.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),ge.get(w.texture).__webglTexture=D,ge.get(w.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:B,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,D){let B=ge.get(w);B.__webglFramebuffer=D,B.__useDefaultFramebuffer=D===void 0};let Jd=F.createFramebuffer();this.setRenderTarget=function(w,D=0,B=0){I=w,T=D,E=B;let G=!0,N=null,Q=!1,ae=!1;if(w){let ue=ge.get(w);if(ue.__useDefaultFramebuffer!==void 0)me.bindFramebuffer(F.FRAMEBUFFER,null),G=!1;else if(ue.__webglFramebuffer===void 0)Ve.setupRenderTarget(w);else if(ue.__hasExternalTextures)Ve.rebindTextures(w,ge.get(w.texture).__webglTexture,ge.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let we=w.depthTexture;if(ue.__boundDepthTexture!==we){if(we!==null&&ge.has(we)&&(w.width!==we.image.width||w.height!==we.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ve.setupDepthRenderbuffer(w)}}let Re=w.texture;(Re.isData3DTexture||Re.isDataArrayTexture||Re.isCompressedArrayTexture)&&(ae=!0);let Fe=ge.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Fe[D])?N=Fe[D][B]:N=Fe[D],Q=!0):w.samples>0&&Ve.useMultisampledRTT(w)===!1?N=ge.get(w).__webglMultisampledFramebuffer:Array.isArray(Fe)?N=Fe[B]:N=Fe,P.copy(w.viewport),U.copy(w.scissor),k=w.scissorTest}else P.copy(ve).multiplyScalar(H).floor(),U.copy(He).multiplyScalar(H).floor(),k=at;if(B!==0&&(N=Jd),me.bindFramebuffer(F.FRAMEBUFFER,N)&&G&&me.drawBuffers(w,N),me.viewport(P),me.scissor(U),me.setScissorTest(k),Q){let ue=ge.get(w.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,ue.__webglTexture,B)}else if(ae){let ue=D;for(let Re=0;Re<w.textures.length;Re++){let Fe=ge.get(w.textures[Re]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Re,Fe.__webglTexture,B,ue)}}else if(w!==null&&B!==0){let ue=ge.get(w.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ue.__webglTexture,B)}S=-1},this.readRenderTargetPixels=function(w,D,B,G,N,Q,ae,pe=0){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ue=ge.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ae!==void 0&&(ue=ue[ae]),ue){me.bindFramebuffer(F.FRAMEBUFFER,ue);try{let Re=w.textures[pe],Fe=Re.format,we=Re.type;if(!Pe.textureFormatReadable(Fe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Pe.textureTypeReadable(we)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=w.width-G&&B>=0&&B<=w.height-N&&(w.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+pe),F.readPixels(D,B,G,N,ye.convert(Fe),ye.convert(we),Q))}finally{let Re=I!==null?ge.get(I).__webglFramebuffer:null;me.bindFramebuffer(F.FRAMEBUFFER,Re)}}},this.readRenderTargetPixelsAsync=async function(w,D,B,G,N,Q,ae,pe=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ue=ge.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ae!==void 0&&(ue=ue[ae]),ue)if(D>=0&&D<=w.width-G&&B>=0&&B<=w.height-N){me.bindFramebuffer(F.FRAMEBUFFER,ue);let Re=w.textures[pe],Fe=Re.format,we=Re.type;if(!Pe.textureFormatReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Pe.textureTypeReadable(we))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ye=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Ye),F.bufferData(F.PIXEL_PACK_BUFFER,Q.byteLength,F.STREAM_READ),w.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+pe),F.readPixels(D,B,G,N,ye.convert(Fe),ye.convert(we),0);let lt=I!==null?ge.get(I).__webglFramebuffer:null;me.bindFramebuffer(F.FRAMEBUFFER,lt);let Mt=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await ku(F,Mt,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Ye),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,Q),F.deleteBuffer(Ye),F.deleteSync(Mt),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,D=null,B=0){let G=Math.pow(2,-B),N=Math.floor(w.image.width*G),Q=Math.floor(w.image.height*G),ae=D!==null?D.x:0,pe=D!==null?D.y:0;Ve.setTexture2D(w,0),F.copyTexSubImage2D(F.TEXTURE_2D,B,0,0,ae,pe,N,Q),me.unbindTexture()};let jd=F.createFramebuffer(),Qd=F.createFramebuffer();this.copyTextureToTexture=function(w,D,B=null,G=null,N=0,Q=null){Q===null&&(N!==0?(ys("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=N,N=0):Q=0);let ae,pe,ue,Re,Fe,we,Ye,lt,Mt,mt=w.isCompressedTexture?w.mipmaps[Q]:w.image;if(B!==null)ae=B.max.x-B.min.x,pe=B.max.y-B.min.y,ue=B.isBox3?B.max.z-B.min.z:1,Re=B.min.x,Fe=B.min.y,we=B.isBox3?B.min.z:0;else{let dn=Math.pow(2,-N);ae=Math.floor(mt.width*dn),pe=Math.floor(mt.height*dn),w.isDataArrayTexture?ue=mt.depth:w.isData3DTexture?ue=Math.floor(mt.depth*dn):ue=1,Re=0,Fe=0,we=0}G!==null?(Ye=G.x,lt=G.y,Mt=G.z):(Ye=0,lt=0,Mt=0);let ut=ye.convert(D.format),Ee=ye.convert(D.type),yt;D.isData3DTexture?(Ve.setTexture3D(D,0),yt=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Ve.setTexture2DArray(D,0),yt=F.TEXTURE_2D_ARRAY):(Ve.setTexture2D(D,0),yt=F.TEXTURE_2D),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let et=F.getParameter(F.UNPACK_ROW_LENGTH),on=F.getParameter(F.UNPACK_IMAGE_HEIGHT),Qi=F.getParameter(F.UNPACK_SKIP_PIXELS),an=F.getParameter(F.UNPACK_SKIP_ROWS),Ws=F.getParameter(F.UNPACK_SKIP_IMAGES);F.pixelStorei(F.UNPACK_ROW_LENGTH,mt.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,mt.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,Re),F.pixelStorei(F.UNPACK_SKIP_ROWS,Fe),F.pixelStorei(F.UNPACK_SKIP_IMAGES,we);let vt=w.isDataArrayTexture||w.isData3DTexture,un=D.isDataArrayTexture||D.isData3DTexture;if(w.isDepthTexture){let dn=ge.get(w),Kt=ge.get(D),$t=ge.get(dn.__renderTarget),Ka=ge.get(Kt.__renderTarget);me.bindFramebuffer(F.READ_FRAMEBUFFER,$t.__webglFramebuffer),me.bindFramebuffer(F.DRAW_FRAMEBUFFER,Ka.__webglFramebuffer);for(let Mi=0;Mi<ue;Mi++)vt&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ge.get(w).__webglTexture,N,we+Mi),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ge.get(D).__webglTexture,Q,Mt+Mi)),F.blitFramebuffer(Re,Fe,ae,pe,Ye,lt,ae,pe,F.DEPTH_BUFFER_BIT,F.NEAREST);me.bindFramebuffer(F.READ_FRAMEBUFFER,null),me.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(N!==0||w.isRenderTargetTexture||ge.has(w)){let dn=ge.get(w),Kt=ge.get(D);me.bindFramebuffer(F.READ_FRAMEBUFFER,jd),me.bindFramebuffer(F.DRAW_FRAMEBUFFER,Qd);for(let $t=0;$t<ue;$t++)vt?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,dn.__webglTexture,N,we+$t):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,dn.__webglTexture,N),un?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Kt.__webglTexture,Q,Mt+$t):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Kt.__webglTexture,Q),N!==0?F.blitFramebuffer(Re,Fe,ae,pe,Ye,lt,ae,pe,F.COLOR_BUFFER_BIT,F.NEAREST):un?F.copyTexSubImage3D(yt,Q,Ye,lt,Mt+$t,Re,Fe,ae,pe):F.copyTexSubImage2D(yt,Q,Ye,lt,Re,Fe,ae,pe);me.bindFramebuffer(F.READ_FRAMEBUFFER,null),me.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else un?w.isDataTexture||w.isData3DTexture?F.texSubImage3D(yt,Q,Ye,lt,Mt,ae,pe,ue,ut,Ee,mt.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(yt,Q,Ye,lt,Mt,ae,pe,ue,ut,mt.data):F.texSubImage3D(yt,Q,Ye,lt,Mt,ae,pe,ue,ut,Ee,mt):w.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,Q,Ye,lt,ae,pe,ut,Ee,mt.data):w.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,Q,Ye,lt,mt.width,mt.height,ut,mt.data):F.texSubImage2D(F.TEXTURE_2D,Q,Ye,lt,ae,pe,ut,Ee,mt);F.pixelStorei(F.UNPACK_ROW_LENGTH,et),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,on),F.pixelStorei(F.UNPACK_SKIP_PIXELS,Qi),F.pixelStorei(F.UNPACK_SKIP_ROWS,an),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Ws),Q===0&&D.generateMipmaps&&F.generateMipmap(yt),me.unbindTexture()},this.initRenderTarget=function(w){ge.get(w).__webglFramebuffer===void 0&&Ve.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Ve.setTextureCube(w,0):w.isData3DTexture?Ve.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Ve.setTexture2DArray(w,0):Ve.setTexture2D(w,0),me.unbindTexture()},this.resetState=function(){T=0,E=0,I=null,me.reset(),oe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Sn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ke._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ke._getUnpackColorSpace()}};var Gs=(s,e,t)=>Math.min(t,Math.max(e,s));function D0({shot:s,yaw:e,pitch:t,zoom:n},i){let r=s===1,o=r?1.18:s===2?1.44:.9+.58*Gs(n-1,0,1),a=r?1.45:Gs((s===2?2.18:4.18)/n,1.22,4.18),l=r?1.45*.33:s===2?Math.max(.74,.81/i):Math.max(1.49,1.29/i),c=Gs(360/Math.PI*Math.atan(l/(a*n)),13,88),h=r?-5.3:0,u=Gs(t,-.12,.88);return{fov:c,focus:o,z:h,x:a*Math.sin(e)*Math.cos(u),y:o+a*Math.sin(u),depth:h+a*Math.cos(e)*Math.cos(u)}}function bd(s,e,t){let n=f=>document.getElementById(f),i=[...document.querySelectorAll("nav button")],r={shot:0,yaw:0,pitch:.095,zoom:1},o=new Map,a=.58,l=3.4;function c(){let f=D0(r,e.aspect);e.position.set(f.x,f.y,f.depth),e.lookAt(0,f.focus,f.z),e.fov=f.fov,e.updateProjectionMatrix(),n("in").disabled=r.zoom>=l,n("out").disabled=r.zoom<=a,t()}function h(f){Object.assign(r,{shot:f,yaw:0,pitch:[.095,.018,.016][f],zoom:1}),i.forEach((m,g)=>m.setAttribute("aria-pressed",String(g===f))),c()}function u(f,m,g=1){n("hint").hidden=!0,r.yaw+=f,r.pitch=Gs(r.pitch+m,-.12,.88),r.zoom=Gs(r.zoom*g,a,l),c()}i.forEach((f,m)=>f.onclick=()=>h(m)),n("reset").onclick=()=>h(0),n("in").onclick=()=>u(0,0,1.24),n("out").onclick=()=>u(0,0,1/1.24),s.onkeydown=f=>{let m={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.065],ArrowDown:[0,-.065],"+":[0,0,1.24],"=":[0,0,1.24],"-":[0,0,.8064516129032259]}[f.key];!m&&f.key!=="Home"||(f.preventDefault(),m?u(...m):h(0))};function d(){let[f,m]=o.values();return Math.max(6,Math.hypot(f.clientX-m.clientX,f.clientY-m.clientY))}return s.onpointerdown=f=>{f.button===0&&(s.setPointerCapture(f.pointerId),o.set(f.pointerId,f))},s.onpointermove=f=>{let m=o.get(f.pointerId);if(!m)return;let g=o.size===2?d():0;o.set(f.pointerId,f),g?u(0,0,d()/g):u((m.clientX-f.clientX)*Math.PI*2/s.clientWidth,(f.clientY-m.clientY)*1.65/s.clientHeight)},s.onlostpointercapture=s.onpointercancel=s.onpointerup=f=>o.delete(f.pointerId),s.addEventListener("wheel",f=>{!f.ctrlKey&&!f.metaKey||(f.preventDefault(),u(0,0,Math.exp(-f.deltaY*.009)))},{passive:!1}),h(0),c}var Va=class extends Di{constructor(){super();let e=new nn;e.deleteAttribute("uv");let t=new pt({side:wt}),n=new pt,i=new mn(16777215,900,28,2);i.position.set(.418,16.199,.3),this.add(i);let r=new Ne(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new ei(e,n,6),a=new ot;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let l=new Ne(e,Vs(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new Ne(e,Vs(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new Ne(e,Vs(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new Ne(e,Vs(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new Ne(e,Vs(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new Ne(e,Vs(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Vs(s){return new Mr({color:0,emissive:16777215,emissiveIntensity:s})}function yd(s,e=!1){let t=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},o={},a=s[0].morphTargetsRelative,l=new ht,c=0;for(let h=0;h<s.length;++h){let u=s[h],d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[f]===void 0&&(o[f]=[]),o[f].push(u.morphAttributes[f])}if(e){let f;if(t)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(t){let h=0,u=[];for(let d=0;d<s.length;++d){let f=s[d].index;for(let m=0;m<f.count;++m)u.push(f.getX(m)+h);h+=s[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=xd(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let g=0;g<o[h].length;++g)f.push(o[h][g][d]);let m=xd(f);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(m)}}return l}function xd(s){let e,t,n,i=-1,r=0;for(let c=0;c<s.length;++c){let h=s[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new gt(o,t,n),l=0;for(let c=0;c<s.length;++c){let h=s[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let d=0,f=h.count;d<f;d++)for(let m=0;m<t;m++){let g=h.getComponent(d,m);a.setComponent(d+u,m,g)}}else o.set(h.array,l);l+=h.count*t}return i!==void 0&&(a.gpuType=i),a}function Al(s,e){if(e===qc)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===Us||e===kr){let t=s.getIndex();if(t===null){let o=[],a=s.getAttribute("position");if(a!==void 0){for(let l=0;l<a.count;l++)o.push(l);s.setIndex(o),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let n=t.count-2,i=[];if(e===Us)for(let o=1;o<=n;o++)i.push(t.getX(0)),i.push(t.getX(o)),i.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(i.push(t.getX(o)),i.push(t.getX(o+1)),i.push(t.getX(o+2))):(i.push(t.getX(o+2)),i.push(t.getX(o+1)),i.push(t.getX(o)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=s.clone();return r.setIndex(i),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}var za=class extends Bn{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new _l(t)}),this.register(function(t){return new Ml(t)}),this.register(function(t){return new Fl(t)}),this.register(function(t){return new Ll(t)}),this.register(function(t){return new Ul(t)}),this.register(function(t){return new wl(t)}),this.register(function(t){return new Tl(t)}),this.register(function(t){return new El(t)}),this.register(function(t){return new Cl(t)}),this.register(function(t){return new vl(t)}),this.register(function(t){return new Rl(t)}),this.register(function(t){return new Sl(t)}),this.register(function(t){return new Pl(t)}),this.register(function(t){return new Il(t)}),this.register(function(t){return new xl(t)}),this.register(function(t){return new Dl(t)}),this.register(function(t){return new Nl(t)})}load(e,t,n,i){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=ri.extractUrlBase(e);o=ri.resolveURL(c,this.path)}else o=ri.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){i?i(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Cs(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===wd){try{o[Xe.KHR_BINARY_GLTF]=new Ol(e)}catch(u){i&&i(u);return}r=JSON.parse(o[Xe.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Wl(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],d=r.extensionsRequired||[];switch(u){case Xe.KHR_MATERIALS_UNLIT:o[u]=new yl;break;case Xe.KHR_DRACO_MESH_COMPRESSION:o[u]=new kl(r,this.dracoLoader);break;case Xe.KHR_TEXTURE_TRANSFORM:o[u]=new Bl;break;case Xe.KHR_MESH_QUANTIZATION:o[u]=new Gl;break;default:d.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}};function N0(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}var Xe={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},xl=class{constructor(e){this.parser=e,this.name=Xe.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new he(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],Bt);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new xi(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new mn(h),c.distance=u;break;case"spot":c=new Rr(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),zn(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),i=Promise.resolve(c),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},yl=class{constructor(){this.name=Xe.KHR_MATERIALS_UNLIT}getMaterialType(){return Gt}extendParams(e,t,n){let i=[];e.color=new he(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],Bt),e.opacity=o[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,_t))}return Promise.all(i)}},vl=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=i.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},_l=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:sn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],o=i.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let a=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Te(a,a)}return Promise.all(r)}},Ml=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:sn}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=i.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},Sl=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:sn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],o=i.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},wl=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:sn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new he(0,0,0),t.sheenRoughness=0,t.sheen=1;let o=i.extensions[this.name];if(o.sheenColorFactor!==void 0){let a=o.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],Bt)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,_t)),o.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},Tl=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:sn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],o=i.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},El=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:sn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],o=i.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;let a=o.attenuationColor||[1,1,1];return t.attenuationColor=new he().setRGB(a[0],a[1],a[2],Bt),Promise.all(r)}},Cl=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:sn}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=i.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},Rl=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:sn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],o=i.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));let a=o.specularColorFactor||[1,1,1];return t.specularColor=new he().setRGB(a[0],a[1],a[2],Bt),o.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,_t)),Promise.all(r)}},Il=class{constructor(e){this.parser=e,this.name=Xe.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:sn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],o=i.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(r)}},Pl=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:sn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],o=i.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},Fl=class{constructor(e){this.parser=e,this.name=Xe.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let r=i.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Ll=class{constructor(e){this.parser=e,this.name=Xe.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=i.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},Ul=class{constructor(e){this.parser=e,this.name=Xe.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=i.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},Dl=class{constructor(e){this.name=Xe.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=i.byteOffset||0,c=i.byteLength||0,h=i.count,u=i.byteStride,d=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,d,i.mode,i.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(f),h,u,d,i.mode,i.filter),f})})}else return null}},Nl=class{constructor(e){this.name=Xe.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==bn.TRIANGLES&&c.mode!==bn.TRIANGLE_STRIP&&c.mode!==bn.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(h=>(l[c]=h,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let m of u){let g=new Le,A=new R,p=new en,x=new R(1,1,1),y=new ei(m.geometry,m.material,d);for(let b=0;b<d;b++)l.TRANSLATION&&A.fromBufferAttribute(l.TRANSLATION,b),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,b),l.SCALE&&x.fromBufferAttribute(l.SCALE,b),y.setMatrixAt(b,g.compose(A,p,x));for(let b in l)if(b==="_COLOR_0"){let M=l[b];y.instanceColor=new bi(M.array,M.itemSize,M.normalized)}else b!=="TRANSLATION"&&b!=="ROTATION"&&b!=="SCALE"&&m.geometry.setAttribute(b,l[b]);ot.prototype.copy.call(y,m),this.parser.assignFinalMaterial(y),f.push(y)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},wd="glTF",Gr=12,vd={JSON:1313821514,BIN:5130562},Ol=class{constructor(e){this.name=Xe.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Gr),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==wd)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-Gr,r=new DataView(e,Gr),o=0;for(;o<i;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===vd.JSON){let c=new Uint8Array(e,Gr+o,a);this.content=n.decode(c)}else if(l===vd.BIN){let c=Gr+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},kl=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Xe.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let h in o){let u=zl[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=zl[h]||h.toLowerCase();if(o[h]!==void 0){let d=n.accessors[e.attributes[h]],f=zs[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,d){i.decodeDracoFile(h,function(f){for(let m in f.attributes){let g=f.attributes[m],A=l[m];A!==void 0&&(g.normalized=A)}u(f)},a,c,Bt,d)})})}},Bl=class{constructor(){this.name=Xe.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},Gl=class{constructor(){this.name=Xe.KHR_MESH_QUANTIZATION}},Ha=class extends ni{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let o=0;o!==i;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,h=i-t,u=(n-t)/h,d=u*u,f=d*u,m=e*c,g=m-c,A=-2*f+3*d,p=f-d,x=1-A,y=p-d+u;for(let b=0;b!==a;b++){let M=o[g+b+a],T=o[g+b+l]*h,E=o[m+b+a],I=o[m+b]*h;r[b]=x*M+y*T+A*E+p*I}return r}},O0=new en,Vl=class extends Ha{interpolate_(e,t,n,i){let r=super.interpolate_(e,t,n,i);return O0.fromArray(r).normalize().toArray(r),r}},bn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},zs={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},_d={9728:kt,9729:Jt,9984:$o,9985:Rs,9986:Hi,9987:En},Md={33071:Ln,33648:gi,10497:mi},ml={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},zl={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},vi={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},k0={CUBICSPLINE:void 0,LINEAR:Fi,STEP:Pi},gl={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function B0(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new pt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Tn})),s.DefaultMaterial}function Zi(s,e,t){for(let n in t.extensions)s[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function zn(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function G0(s,e,t){let n=!1,i=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);let o=[],a=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):s.attributes.position;o.push(d)}if(i){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):s.attributes.normal;a.push(d)}if(r){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):s.attributes.color;l.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return n&&(s.morphAttributes.position=h),i&&(s.morphAttributes.normal=u),r&&(s.morphAttributes.color=d),s.morphTargetsRelative=!0,s})}function V0(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)s.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function z0(s){let e,t=s.extensions&&s.extensions[Xe.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+bl(t.attributes):e=s.indices+":"+bl(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)e+=":"+bl(s.targets[n]);return e}function bl(s){let e="",t=Object.keys(s).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+s[t[n]]+";";return e}function Hl(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function H0(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var W0=new Le,Wl=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new N0,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,r=!1,o=-1;if(typeof navigator<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);i=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&o<98?this.textureLoader=new Tr(this.options.manager):this.textureLoader=new Ir(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Cs(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][i.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:i.asset,parser:n,userData:{}};return Zi(r,a,i),zn(a,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){let o=t[i].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let i=0,r=e.length;i<r;i++){let o=e[i];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,h]of o.children.entries())r(h,a.children[c])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Xe.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(r,o){n.load(ri.resolveURL(t.uri,i.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let o=ml[i.type],a=zs[i.componentType],l=i.normalized===!0,c=new a(i.count*o);return Promise.resolve(new gt(c,o,l))}let r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=ml[i.type],c=zs[i.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=i.byteOffset||0,f=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,m=i.normalized===!0,g,A;if(f&&f!==u){let p=Math.floor(d/f),x="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count,y=t.cache.get(x);y||(g=new c(a,p*f,i.count*f/h),y=new Wn(g,f/h),t.cache.add(x,y)),A=new Pn(y,l,d%f/h,m)}else a===null?g=new c(i.count*l):g=new c(a,d,i.count*l),A=new gt(g,l,m);if(i.sparse!==void 0){let p=ml.SCALAR,x=zs[i.sparse.indices.componentType],y=i.sparse.indices.byteOffset||0,b=i.sparse.values.byteOffset||0,M=new x(o[1],y,i.sparse.count*p),T=new c(o[2],b,i.sparse.count*l);a!==null&&(A=new gt(A.array.slice(),A.itemSize,A.normalized)),A.normalized=!1;for(let E=0,I=M.length;E<I;E++){let S=M[E];if(A.setX(S,T[E*l]),l>=2&&A.setY(S,T[E*l+1]),l>=3&&A.setZ(S,T[E*l+2]),l>=4&&A.setW(S,T[E*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}A.normalized=m}return A})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let i=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let d=(r.samplers||{})[o.sampler]||{};return h.magFilter=_d[d.magFilter]||Jt,h.minFilter=_d[d.minFilter]||En,h.wrapS=Md[d.wrapS]||mi,h.wrapT=Md[d.wrapT]||mi,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==kt&&h.minFilter!==Jt,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let o=i.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1;if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(u){c=!0;let d=new Blob([u],{type:o.mimeType});return l=a.createObjectURL(d),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(l).then(function(u){return new Promise(function(d,f){let m=d;t.isImageBitmapLoader===!0&&(m=function(g){let A=new It(g);A.needsUpdate=!0,d(A)}),t.load(ri.resolveURL(u,r.path),m,void 0,f)})}).then(function(u){return c===!0&&a.revokeObjectURL(l),zn(u,o),u.userData.mimeType=o.mimeType||H0(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[Xe.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[Xe.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[Xe.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return i!==void 0&&(o.colorSpace=i),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Es,qt.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Ts,qt.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(i||r||o){let a="ClonedMaterial:"+n.uuid+":";i&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return pt}loadMaterial(e){let t=this,n=this.json,i=this.extensions,r=n.materials[e],o,a={},l=r.extensions||{},c=[];if(l[Xe.KHR_MATERIALS_UNLIT]){let u=i[Xe.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),c.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new he(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],Bt),a.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",u.baseColorTexture,_t)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=Rt);let h=r.alphaMode||gl.OPAQUE;if(h===gl.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===gl.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Gt&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Te(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==Gt&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Gt){let u=r.emissiveFactor;a.emissive=new he().setRGB(u[0],u[1],u[2],Bt)}return r.emissiveTexture!==void 0&&o!==Gt&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,_t)),Promise.all(c).then(function(){let u=new o(a);return r.name&&(u.name=r.name),zn(u,r),t.associations.set(u,{materials:e}),r.extensions&&Zi(i,u,r),u})}createUniqueName(e){let t=dt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function r(a){return n[Xe.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return Sd(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],h=z0(c),u=i[h];if(u)o.push(u.promise);else{let d;c.extensions&&c.extensions[Xe.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=Sd(new ht,c,t),i[h]={primitive:c,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,i=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let h=o[l].material===void 0?B0(this.cache):this.getDependency("material",o[l].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,m=h.length;f<m;f++){let g=h[f],A=o[f],p,x=c[f];if(A.mode===bn.TRIANGLES||A.mode===bn.TRIANGLE_STRIP||A.mode===bn.TRIANGLE_FAN||A.mode===void 0)p=r.isSkinnedMesh===!0?new pr(g,x):new Ne(g,x),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),A.mode===bn.TRIANGLE_STRIP?p.geometry=Al(p.geometry,kr):A.mode===bn.TRIANGLE_FAN&&(p.geometry=Al(p.geometry,Us));else if(A.mode===bn.LINES)p=new gr(g,x);else if(A.mode===bn.LINE_STRIP)p=new Ni(g,x);else if(A.mode===bn.LINE_LOOP)p=new br(g,x);else if(A.mode===bn.POINTS)p=new xr(g,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+A.mode);Object.keys(p.geometry.morphAttributes).length>0&&V0(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),zn(p,r),A.extensions&&Zi(i,p,A),t.assignFinalMaterial(p),u.push(p)}for(let f=0,m=u.length;f<m;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&Zi(i,u[0],r),u[0];let d=new Ze;r.extensions&&Zi(i,d,r),t.associations.set(d,{meshes:e});for(let f=0,m=u.length;f<m;f++)d.add(u[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Ct(Tt.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new Gi(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),zn(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let r=i.pop(),o=i,a=[],l=[];for(let c=0,h=o.length;c<h;c++){let u=o[c];if(u){a.push(u);let d=new Le;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new mr(a,l)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,o=[],a=[],l=[],c=[],h=[];for(let u=0,d=i.channels.length;u<d;u++){let f=i.channels[u],m=i.samplers[f.sampler],g=f.target,A=g.node,p=i.parameters!==void 0?i.parameters[m.input]:m.input,x=i.parameters!==void 0?i.parameters[m.output]:m.output;g.node!==void 0&&(o.push(this.getDependency("node",A)),a.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",x)),c.push(m),h.push(g))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],m=u[2],g=u[3],A=u[4],p=[];for(let y=0,b=d.length;y<b;y++){let M=d[y],T=f[y],E=m[y],I=g[y],S=A[y];if(M===void 0)continue;M.updateMatrix&&M.updateMatrix();let _=n._createAnimationTracks(M,T,E,I,S);if(_)for(let P=0;P<_.length;P++)p.push(_[P])}let x=new wr(r,void 0,p);return zn(x,i),x})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=i.weights.length;l<c;l++)a.morphTargetInfluences[l]=i.weights[l]}),o})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=i.children||[];for(let c=0,h=a.length;c<h;c++)o.push(n.getDependency("node",a[c]));let l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,W0)});for(let f=0,m=u.length;f<m;f++)h.add(u[f]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?i.createUniqueName(r.name):"",a=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(i.getDependency("camera",r.camera).then(function(c){return i._getNodeRef(i.cameraCache,r.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let h;if(r.isBone===!0?h=new Ss:c.length>1?h=new Ze:c.length===1?h=c[0]:h=new ot,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=o),zn(h,r),r.extensions&&Zi(n,h,r),r.matrix!==void 0){let u=new Le;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(r.mesh!==void 0&&i.meshCache.refs[r.mesh]>1){let u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,r=new Ze;n.name&&(r.name=i.createUniqueName(n.name)),zn(r,n),n.extensions&&Zi(t,r,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(i.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let h=0,u=l.length;h<u;h++)r.add(l[h]);let c=h=>{let u=new Map;for(let[d,f]of i.associations)(d instanceof qt||d instanceof It)&&u.set(d,f);return h.traverse(d=>{let f=i.associations.get(d);f!=null&&u.set(d,f)}),u};return i.associations=c(r),r})}_createAnimationTracks(e,t,n,i,r){let o=[],a=e.name?e.name:e.uuid,l=[];vi[r.path]===vi.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(a);let c;switch(vi[r.path]){case vi.weights:c=Nn;break;case vi.rotation:c=On;break;case vi.translation:case vi.scale:c=kn;break;default:switch(n.itemSize){case 1:c=Nn;break;case 2:case 3:default:c=kn;break}break}let h=i.interpolation!==void 0?k0[i.interpolation]:Fi,u=this._getArrayFromAccessor(n);for(let d=0,f=l.length;d<f;d++){let m=new c(l[d]+"."+vi[r.path],t.array,u,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(m),o.push(m)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Hl(t.constructor),i=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof On?Vl:Ha;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function q0(s,e,t){let n=e.attributes,i=new Wt;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(i.set(new R(l[0],l[1],l[2]),new R(c[0],c[1],c[2])),a.normalized){let h=Hl(zs[a.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new R,l=new R;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,m=d.max;if(f!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(m[2]))),d.normalized){let g=Hl(zs[d.componentType]);l.multiplyScalar(g)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(a)}s.boundingBox=i;let o=new tn;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=o}function Sd(s,e,t){let n=e.attributes,i=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){s.setAttribute(a,l)})}for(let o in n){let a=zl[o]||o.toLowerCase();a in s.attributes||i.push(r(n[o],a))}if(e.indices!==void 0&&!s.index){let o=t.getDependency("accessor",e.indices).then(function(a){s.setIndex(a)});i.push(o)}return Ke.workingColorSpace!==Bt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ke.workingColorSpace}" not supported.`),zn(s,e),q0(s,e,t),Promise.all(i).then(function(){return e.targets!==void 0?G0(s,e.targets,t):s})}var Td=(function(){var s="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q:Odkr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq;w8Wqdbk;esezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9Uc;WFbGgocjdaocjd6EhDaicefhocbhqdnindndndnaeaq9nmbaDaeaq9RaqaDfae6Egkcsfglcl4cifcd4hxalc9WGgmTmecbhPawcjdfhsaohzinaraz9Rax6mvarazaxfgo9RcK6mvczhlcbhHinalgic9WfgOawcj;cbffhldndndndndnazaOco4fRbbaHcoG4ciGPlbedibkal9cb83ibalcwf9cb83ibxikalaoRblaoRbbgOco4gAaAciSgAE86bbawcj;cbfaifglcGfaoclfaAfgARbbaOcl4ciGgCaCciSgCE86bbalcVfaAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc7faAaCfgARbbaOciGgOaOciSgOE86bbalctfaAaOfgARbbaoRbegOco4gCaCciSgCE86bbalc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbalc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc93faAaCfgARbbaOciGgOaOciSgOE86bbalc94faAaOfgARbbaoRbdgOco4gCaCciSgCE86bbalc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbalc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc97faAaCfgARbbaOciGgOaOciSgOE86bbalc98faAaOfgORbbaoRbigoco4gAaAciSgAE86bbalc99faOaAfgORbbaocl4ciGgAaAciSgAE86bbalc9:faOaAfgORbbaocd4ciGgAaAciSgAE86bbalcufaOaAfglRbbaociGgoaociSgoE86bbalaofhoxdkalaoRbwaoRbbgOcl4gAaAcsSgAE86bbawcj;cbfaifglcGfaocwfaAfgARbbaOcsGgOaOcsSgOE86bbalcVfaAaOfgORbbaoRbegAcl4gCaCcsSgCE86bbalc7faOaCfgORbbaAcsGgAaAcsSgAE86bbalctfaOaAfgORbbaoRbdgAcl4gCaCcsSgCE86bbalc91faOaCfgORbbaAcsGgAaAcsSgAE86bbalc4faOaAfgORbbaoRbigAcl4gCaCcsSgCE86bbalc93faOaCfgORbbaAcsGgAaAcsSgAE86bbalc94faOaAfgORbbaoRblgAcl4gCaCcsSgCE86bbalc95faOaCfgORbbaAcsGgAaAcsSgAE86bbalc96faOaAfgORbbaoRbvgAcl4gCaCcsSgCE86bbalc97faOaCfgORbbaAcsGgAaAcsSgAE86bbalc98faOaAfgORbbaoRbogAcl4gCaCcsSgCE86bbalc99faOaCfgORbbaAcsGgAaAcsSgAE86bbalc9:faOaAfgORbbaoRbrgocl4gAaAcsSgAE86bbalcufaOaAfglRbbaocsGgoaocsSgoE86bbalaofhoxekalao8Pbb83bbalcwfaocwf8Pbb83bbaoczfhokdnaiam9pmbaHcdfhHaiczfhlarao9RcL0mekkaiam6mvaoTmvdnakTmbawaPfRbbhHawcj;cbfhlashiakhOinaialRbbgzce4cbazceG9R7aHfgH86bbaiadfhialcefhlaOcufgOmbkkascefhsaohzaPcefgPad9hmbxikkcbc99arao9Radcaadca0ESEhoxlkaoaxad2fhCdnakmbadhlinaoTmlarao9Rax6mlaoaxfhoalcufglmbkaChoxekcbhmawcjdfhAinarao9Rax6miawamfRbbhHawcj;cbfhlaAhiakhOinaialRbbgzce4cbazceG9R7aHfgH86bbaiadfhialcefhlaOcufgOmbkaAcefhAaoaxfhoamcefgmad9hmbkaChokabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqaombkc9:hoxekc9:hokavcj;ebf8Kjjjjbaok;cseHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhDaicefgqarfhidnaeTmbcmcsawceSEhkcbhxcbhmcbhPcbhwcbhlindnaiaD9nmbc9:hoxikdndnaqRbbgoc;Ve0mbavc;abfalaocu7gscl4fcsGcitfgzydlhrazydbhzdnaocsGgHak9pmbavawasfcsGcdtfydbaxaHEhoaHThsdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkaxasfhxcdhHavawcdtfaoBdbawasfhwcehsalhOxdkdndnaHcsSmbaHc987aHamffcefhoxekaicefhoai8SbbgHcFeGhsdndnaHcu9mmbaohixekaicvfhiascFbGhscrhHdninao8SbbgOcFbGaHtasVhsaOcu9kmeaocefhoaHcrfgHc8J9hmbxdkkaocefhikasce4cbasceG9R7amfhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhHavawcdtfaoBdbcehsawcefhwalhOaohmxekdnaocpe0mbaxcefgHavawaDaocsGfRbbgocl49RcsGcdtfydbaocz6gzEhravawao9RcsGcdtfydbaHazfgAaocsGgHEhoaHThCdndnadcd9hmbabaPcetfgHax87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHaxBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfaxBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgOaxBdlaOarBdbavawazfgwcsGcdtfaoBdbalcefcsGhOawaCfhwaxhzaAaCfhxxekaxcbaiRbbgOEgzaoc;:eSgHfhraOcsGhCaOcl4hAdndnaOcs0mbarcefhoxekarhoavawaA9RcsGcdtfydbhrkdndnaCmbaocefhxxekaohxavawaO9RcsGcdtfydbhokdndnaHTmbaicefhHxekaicdfhHai8SbegscFeGhzdnascu9kmbaicofhXazcFbGhzcrhidninaH8SbbgscFbGaitazVhzascu9kmeaHcefhHaicrfgic8J9hmbkaXhHxekaHcefhHkazce4cbazceG9R7amfgmhzkdndnaAcsSmbaHhsxekaHcefhsaH8SbbgicFeGhrdnaicu9kmbaHcvfhXarcFbGhrcrhidninas8SbbgHcFbGaitarVhraHcu9kmeascefhsaicrfgic8J9hmbkaXhsxekascefhskarce4cbarceG9R7amfgmhrkdndnaCcsSmbashixekascefhias8SbbgocFeGhHdnaocu9kmbascvfhXaHcFbGhHcrhodninai8SbbgscFbGaotaHVhHascu9kmeaicefhiaocrfgoc8J9hmbkaXhixekaicefhikaHce4cbaHceG9R7amfgmhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfazBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgXazBdlaXarBdbavawaOcz6aAcsSVfgwcsGcdtfaoBdbawaCTaCcsSVfhwalcefcsGhOkaqcefhqavc;abfaOcitfgOarBdlaOaoBdbavc;abfalasfcsGcitfgraoBdlarazBdbawcsGhwalaHfcsGhlaPcifgPae6mbkkcbc99aiaDSEhokavc;aef8Kjjjjbaok:flevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;oiliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabaiavcefciGfcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:OhDxekcjjjj94hDkabaiavciGfgkcd7cetfaD87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:OhDxekcjjjj94hDkabaiavcufciGfcetfaD87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohvxekcjjjj94hvkabakcetfav87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklzNbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q:6dkr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq:p9sqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk:N8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhlaicefhodnaeTmbadTmbalc;WFbGglcjdalcjd6EhwcbhDinawaeaD9RaDawfae6Egqcsfglc9WGgkci2hxakcethmalcl4cifcd4hPabaDad2fhsakc;ab6hzcbhHincbhOaohAdndninaraA9RaP6meavcj;cbfaOak2fhCaAaPfhocbhidnazmbarao9Rc;Gb6mbcbhlinaCalfhidndndndndnaAalco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklbaoczfhokdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklzaoczfhokdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklaaoczfhokdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WaoclfaYpQbfaXc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WaocwfaYpQbfaXc:q:yjjbfRbbfhoxekaiaopbbbpkl8Waoczfhokalc;abfhialcjefak0meaihlarao9Rc;Fb0mbkkdnaiak9pmbaici4hlinarao9RcK6miaCaifhXdndndndndnaAaico4fRbbalcoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpkbbxikaXaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkbbaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaXaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkbbaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaXaopbbbpkbbaoczfhokalcdfhlaiczfgiak6mbkkaoTmeaohAaOcefgOclSmdxbkkc9:hoxlkdnakTmbavcjdfaHfhiavaHfpbdbhYcbhXinaiavcj;cbfaXfglpblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLalakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEalamfpblbg3cep9Ta3aQp9op9Hp9rg3alaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfhiaXczfgXak6mbkkaHclfgHad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfgDae6mbkkcbc99arao9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk::seHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhDaicefgqarfhidnaeTmbcmcsawceSEhkcbhxcbhmcbhPcbhwcbhlindnaiaD9nmbc9:hoxikdndnaqRbbgoc;Ve0mbavc;abfalaocu7gscl4fcsGcitfgzydlhrazydbhzdnaocsGgHak9pmbavawasfcsGcdtfydbaxaHEhoaHThsdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkaxasfhxcdhHavawcdtfaoBdbawasfhwcehsalhOxdkdndnaHcsSmbaHc987aHamffcefhoxekaicefhoai8SbbgHcFeGhsdndnaHcu9mmbaohixekaicvfhiascFbGhscrhHdninao8SbbgOcFbGaHtasVhsaOcu9kmeaocefhoaHcrfgHc8J9hmbxdkkaocefhikasce4cbasceG9R7amfhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhHavawcdtfaoBdbcehsawcefhwalhOaohmxekdnaocpe0mbaxcefgHavawaDaocsGfRbbgocl49RcsGcdtfydbaocz6gzEhravawao9RcsGcdtfydbaHazfgAaocsGgHEhoaHThCdndnadcd9hmbabaPcetfgHax87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHaxBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfaxBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgOaxBdlaOarBdbavawazfgwcsGcdtfaoBdbalcefcsGhOawaCfhwaxhzaAaCfhxxekaxcbaiRbbgOEgzaoc;:eSgHfhraOcsGhCaOcl4hAdndnaOcs0mbarcefhoxekarhoavawaA9RcsGcdtfydbhrkdndnaCmbaocefhxxekaohxavawaO9RcsGcdtfydbhokdndnaHTmbaicefhHxekaicdfhHai8SbegscFeGhzdnascu9kmbaicofhXazcFbGhzcrhidninaH8SbbgscFbGaitazVhzascu9kmeaHcefhHaicrfgic8J9hmbkaXhHxekaHcefhHkazce4cbazceG9R7amfgmhzkdndnaAcsSmbaHhsxekaHcefhsaH8SbbgicFeGhrdnaicu9kmbaHcvfhXarcFbGhrcrhidninas8SbbgHcFbGaitarVhraHcu9kmeascefhsaicrfgic8J9hmbkaXhsxekascefhskarce4cbarceG9R7amfgmhrkdndnaCcsSmbashixekascefhias8SbbgocFeGhHdnaocu9kmbascvfhXaHcFbGhHcrhodninai8SbbgscFbGaotaHVhHascu9kmeaicefhiaocrfgoc8J9hmbkaXhixekaicefhikaHce4cbaHceG9R7amfgmhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfazBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgXazBdlaXarBdbavawaOcz6aAcsSVfgwcsGcdtfaoBdbawaCTaCcsSVfhwalcefcsGhOkaqcefhqavc;abfaOcitfgOarBdlaOaoBdbavc;abfalasfcsGcitfgraoBdlarazBdbawcsGhwalaHfcsGhlaPcifgPae6mbkkcbc99aiaDSEhokavc;aef8Kjjjjbaok:flevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:wPliuo97eue978Jjjjjbca9Rhiaec98Ghldndnadcl9hmbdnalTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalaeSmeaipxbbbbbbbbbbbbbbbbgqpklbaiabalcdtfgdaeciGglcdtgv;8qbbdnalTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDaqp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkadaiav;8qbbskdnalTmbcbhvabhdinadczfgxaxpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;Meawaqawamp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oaoarpmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgval6mbkkalaeSmbaiaeciGgvcitgdfcbcaad9R;8kbaiabalcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;Meawaqawamp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oaoarpmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaDakp;Mearp;Keamp9oaqakp;Mearp;Keczp:Rep9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalaeSmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaDakp;Mearp;Keamp9oaqakp;Mearp;Keczp:Rep9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbheabhdinadadpbbbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbadczfhdaeclfgeav6mbkkdnavalSmbaialciGgecdtgdVcbc;abad9R;8kbaiabavcdtfgvad;8qbbdnaeTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepklbkavaiad;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz:Dbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var i=WebAssembly.validate(t)?a(e):a(s),r,o=WebAssembly.instantiate(i,{}).then(function(p){r=p.instance,r.exports.__wasm_call_ctors()});function a(p){for(var x=new Uint8Array(p.length),y=0;y<p.length;++y){var b=p.charCodeAt(y);x[y]=b>96?b-97:b>64?b-39:b+4}for(var M=0,y=0;y<p.length;++y)x[M++]=x[y]<60?n[x[y]]:(x[y]-60)*64+x[++y];return x.buffer.slice(0,M)}function l(p,x,y,b,M,T,E){var I=p.exports.sbrk,S=b+3&-4,_=I(S*M),P=I(T.length),U=new Uint8Array(p.exports.memory.buffer);U.set(T,P);var k=x(_,b,M,P,T.length);if(k==0&&E&&E(_,S,M),y.set(U.subarray(_,_+b*M)),I(_-I(0)),k!=0)throw new Error("Malformed buffer data: "+k)}var c={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},u=[],d=0;function f(p){var x={object:new Worker(p),pending:0,requests:{}};return x.object.onmessage=function(y){var b=y.data;x.pending-=b.count,x.requests[b.id][b.action](b.value),delete x.requests[b.id]},x}function m(p){for(var x="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(i)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+A.name+";"+l.toString()+A.toString(),y=new Blob([x],{type:"text/javascript"}),b=URL.createObjectURL(y),M=u.length;M<p;++M)u[M]=f(b);for(var M=p;M<u.length;++M)u[M].object.postMessage({});u.length=p,URL.revokeObjectURL(b)}function g(p,x,y,b,M){for(var T=u[0],E=1;E<u.length;++E)u[E].pending<T.pending&&(T=u[E]);return new Promise(function(I,S){var _=new Uint8Array(y),P=++d;T.pending+=p,T.requests[P]={resolve:I,reject:S},T.object.postMessage({id:P,count:p,size:x,source:_,mode:b,filter:M},[_.buffer])})}function A(p){var x=p.data;if(!x.id)return self.close();self.ready.then(function(y){try{var b=new Uint8Array(x.count*x.size);l(y,y.exports[x.mode],b,x.count,x.size,x.source,y.exports[x.filter]),self.postMessage({id:x.id,count:x.count,action:"resolve",value:b},[b.buffer])}catch(M){self.postMessage({id:x.id,count:x.count,action:"reject",value:M})}})}return{ready:o,supported:!0,useWorkers:function(p){m(p)},decodeVertexBuffer:function(p,x,y,b,M){l(r,r.exports.meshopt_decodeVertexBuffer,p,x,y,b,r.exports[c[M]])},decodeIndexBuffer:function(p,x,y,b){l(r,r.exports.meshopt_decodeIndexBuffer,p,x,y,b)},decodeIndexSequence:function(p,x,y,b){l(r,r.exports.meshopt_decodeIndexSequence,p,x,y,b)},decodeGltfBuffer:function(p,x,y,b,M,T){l(r,r.exports[h[M]],p,x,y,b,r.exports[c[T]])},decodeGltfBufferAsync:function(p,x,y,b,M){return u.length>0?g(p,x,y,h[b],c[M]):o.then(function(){var T=new Uint8Array(p*x);return l(r,r.exports[h[b]],T,p,x,y,r.exports[c[M]]),T})}}})();function Ce(s,e){let t=Math.imul(s,374761393)+Math.imul(e,668265263);return t=Math.imul(t^t>>>13,1274126177),((t^t>>>16)>>>0)/4294967296}function jt(s,e){let t=Math.floor(s),n=Math.floor(e),i=s-t,r=e-n;return i=i*i*(3-2*i),r=r*r*(3-2*r),Tt.lerp(Tt.lerp(Ce(t,n),Ce(t+1,n),i),Tt.lerp(Ce(t,n+1),Ce(t+1,n+1),i),r)}var ql=new Map;function tt(s,e={}){let t=JSON.stringify([s,e]);return ql.has(t)||ql.set(t,new pt({color:s,roughness:.85,...e})),ql.get(t)}var Xl=new Map;function At(s){if(Xl.has(s))return Xl.get(s);let e=document.createElement("canvas");e.width=e.height=512;let t=e.getContext("2d"),n=t.createImageData(512,512),i=s==="oak"||s==="cedar",o={oak:[143,102,68],cedar:[139,114,88],slate:[80,79,76],travertine:[169,148,122],cloth:[196,174,138],earth:[238,238,229]}[s];for(let c=0;c<512;c++)for(let h=0;h<512;h++){let u=h/512,d=c/512,f;if(i){let g=jt(u*3.2,d*6)*3+jt(u*7,d*3)*1.6,A=jt(u*4,d*110+g*3),p=Math.pow(jt(u*17,d*210+g),3);f=.77+.29*A+.18*jt(u*2,d*12+g)-.17*p+.034*Math.sin((d*58+g)*Math.PI*2)}else if(s==="earth")f=.48+.2*jt(u*7,d*7)+.2*jt(u*43,d*43)+.25*Ce(h,c);else if(s==="cloth")f=.86+.065*Math.sin(h*.9)*Math.sin(c*.94)+.1*jt(u*65,d*65);else{let g=jt(u*4,d*5)+.46*jt(u*14,d*12)+.2*jt(u*49,d*46),A=Math.pow(Math.max(0,1-Math.abs(Math.sin(d*11+u*2.1+g*3.7))*12),2);f=.69+.32*g+.05*jt(h,c)+(s==="slate"?.14:-.11)*A}let m=(h+c*512)*4;for(let g=0;g<3;g++)n.data[m+g]=o[g]*f;n.data[m+3]=255}t.putImageData(n,0,0);let a=new ti(e);a.wrapS=a.wrapT=gi,a.colorSpace=_t,a.anisotropy=4;let l=new pt({map:a,bumpMap:a,bumpScale:i?.003:.008,roughness:s==="travertine"?.57:i?.69:.88});return Xl.set(s,l),l}function Je(s,e,t,n=0,i=0,r=0){let o=new Ne(e,t);return o.position.set(n,i,r),o.receiveShadow=o.castShadow=!0,s.add(o),o}function Me(s,e,t,n,i,r,o,a){return Je(s,new nn(i,r,o),a,e,t,n)}function Dt(s,e,t,n,i,r=10){let o=new R(...e),a=new R(...t),l=Je(s,new Xt(n,n,o.distanceTo(a),r),i);return l.position.copy(o).lerp(a,.5),l.quaternion.setFromUnitVectors(new R(0,1,0),a.sub(o).normalize()),l}function Yl(s){s.updateMatrixWorld(!0);let e=new Map,t=[];s.traverse(i=>{if(!i.isMesh||i.material.isShaderMaterial||i.isInstancedMesh||i.material.transparent||i.geometry.attributes.position.count>24e3)return;e.has(i.material)||e.set(i.material,[]);let r=i.geometry.index?i.geometry.toNonIndexed():i.geometry.clone();r.applyMatrix4(i.matrixWorld);for(let o of Object.keys(r.attributes))["position","normal","uv","color"].includes(o)||r.deleteAttribute(o);i.material.vertexColors||r.deleteAttribute("color"),r.attributes.uv||r.setAttribute("uv",new ke(new Float32Array(r.attributes.position.count*2),2)),r.attributes.normal||r.computeVertexNormals(),e.get(i.material).push(r),t.push(i)});let n=new Set(t.map(i=>i.geometry));for(let i of t)i.removeFromParent();for(let i of n)i.dispose();for(let[i,r]of e){let o=yd(r);for(let a of r)a.dispose();Je(s,o,i)}return s}function X0(s){let e=document.createElement("canvas");e.width=384,e.height=700;let t=e.getContext("2d"),n=s,i=()=>Ce(++n,s);t.strokeStyle="#4f4837",t.lineWidth=3.2,t.beginPath(),t.moveTo(191,696),t.lineTo(192,16),t.stroke();for(let o=0;o<126;o++){let a=o/126,l=27+570*a+i()*9,c=o%2?-1:1,h=(5+Math.pow(a,.78)*158)*(.55+i()*.56),u=5+36*a*(.45+i()),d=i()*5;for(let f=0;f<h;f+=1.65){let m=f/h,g=192+c*f,A=l+m*u+(1-Math.cos(m*Math.PI))*4+Math.sin(m*8+d)*4*m,p=(1-m*.69)*(5+22*a)*(.58+i()*.95),x=34+i()*20+(c<0?10:0)+14*Math.sin(d+m*4);t.strokeStyle="rgb("+[x*.81,x*1.08,x*.92].map(Math.round)+")",t.lineWidth=1+p*.13,t.beginPath(),t.moveTo(g,A-p*.21),t.quadraticCurveTo(g+c*p*.48,A+p*.7,g+c*(p*.5+i()*3),A+p*(.87+i()*.75)),t.stroke(),t.strokeStyle="rgba(140,151,121,.36)",t.lineWidth=.85,t.beginPath(),t.moveTo(g,A+.2),t.lineTo(g+c*3.2,A+3),t.stroke()}}let r=new ti(e);return r.colorSpace=_t,r.anisotropy=4,r}function Ed(s,e=!1){let t=[[3.45,-4.05,3.24],[4.61,-4.98,4.03],[3.25,-6.54,2.54],[2.19,-6.64,2.8],[2.55,-5.94,1.78],[2.92,-6.08,2.13],[5.32,-6.56,4.95],[-4.18,-6.57,4.25],[-3.52,-7.5,3.22]];if(e){t.length=0;for(let n=0;n<180;n++){let i=-.15+3.47*Ce(n,74),r=12+Ce(n,75)*15;t.push([Math.cos(i)*r,Math.sin(i)*r,5+Ce(n,76)*9])}for(let n=0;n<42;n++){let i=n%2?-1:1;t.push([i*(7.1+Ce(n,40)*7),-6.2+Ce(n,41)*10,4+Ce(n,42)*6])}}for(let n=0;n<74;n++){let i=-.52+4.12*Ce(n,31),r=13+12*Ce(n,43);(!e||Math.sin(i)*r>-3)&&t.push([Math.cos(i)*r,Math.sin(i)*r,3.6+5.7*Ce(n,51)])}for(let n=0;n<2;n++){let i=X0(n+12),r=new Gt({map:i,side:Rt,alphaTest:.32,toneMapped:!1}),o=t.filter((h,u)=>u%2===n),a=new ei(new Ft(1,1),r,o.length*2),l=new ot,c=0;for(let[h,u,d]of o)for(let f of[.05,1.16])l.position.set(h,-.38+d*.5,u),l.rotation.y=f,l.scale.set(d*.53,d,1),l.updateMatrix(),a.setMatrixAt(c++,l.matrix);s.add(a)}}var Cd=`
  const vec3 sun=vec3(.263,.117,-.957);
  float random2(vec2 p){
    vec3 a=fract(p.xyx*vec3(.103,.113,.137));
    a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
  }
  float noise2(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(random2(i),random2(i+vec2(1,0)),f.x),
      mix(random2(i+vec2(0,1)),random2(i+1.),f.x),f.y);
  }
  float cloud(vec2 p){
    float c=0.,a=.5;
    for(int j=0;j<5;j++){
      c+=a*noise2(p);p=mat2(1.7,1.17,-1.17,1.7)*p+vec2(7.1,1.3);a*=.5;
    }
    return c;
  }`;function Rd(s){let e=`varying vec3 world;
    void main(){
      vec4 w=modelMatrix*vec4(position,1.);world=w.xyz;
      gl_Position=projectionMatrix*viewMatrix*w;
    }`,t=new Pt({vertexShader:e,side:wt,depthWrite:!1,fragmentShader:Cd+`
    varying vec3 world;
    void main(){
      vec3 ray=normalize(world-cameraPosition);
      float h=max(0.,ray.y),d=length(ray-sun);
      float warm=exp(-d*2.8);
      vec3 dusk=mix(vec3(.61,.38,.30),vec3(1.,.48,.17),warm);
      vec3 col=mix(dusk,vec3(.075,.18,.34),smoothstep(-.03,.51,h));
      vec2 p=ray.xz/(h+.085)*vec2(1.35,2.58);
      float c=cloud(p+1.7*cloud(.85*p));
      vec3 edge=mix(vec3(.94,.58,.37),vec3(.18,.19,.27),smoothstep(.49,.79,c));
      col=mix(col,edge,smoothstep(.37,.65,c)*smoothstep(.015,.14,h)*.84);
      col+=vec3(1.,.53,.16)*(.75*exp(-d*6.)+2.6*exp(-d*40.));
      col+=vec3(2.,2.,1.2)*(1.-smoothstep(.016,.019,d));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`});Je(s,new An(91,48,30),t).castShadow=!1;let n=new Pt({vertexShader:e,transparent:!0,depthWrite:!1,fragmentShader:Cd+`
    varying vec3 world;
    void main(){
      vec3 ray=normalize(world-cameraPosition);
      vec2 p=world.xz;
      vec2 q=p*vec2(2.4,18.);
      float n=noise2(q+.95*noise2(q*.44))-.5;
      float wave=n+.4*(noise2(q*2.27)-.5);
      float sunLine=abs(ray.x-sun.x+wave*.23);
      float reflection=smoothstep(.6,1.,-ray.z)*exp(-sunLine*12.);
      float glint=pow(max(0.,1.-sunLine*11.),6.)*smoothstep(.12,.34,wave+.18);
      vec3 col=mix(vec3(.027,.09,.105),vec3(.43,.29,.245),smoothstep(0.,42.,-p.y));
      col+=vec3(.06,.075,.09)*wave;
      col+=vec3(1.,.46,.15)*reflection*(.3+.43*wave+glint*1.8);
      gl_FragColor=vec4(col,.61+.27*reflection+.21*wave);
      #include <colorspace_fragment>
    }`}),i=Je(s,new Ft(158,82),n,0,-.81,-32);i.rotation.x=-Math.PI/2,i.castShadow=!1}function Y0(){let s=document.createElement("canvas");s.width=s.height=96;let e=s.getContext("2d"),t=e.createRadialGradient(48,48,0,48,48,48);for(let[n,i]of[[0,1],[.12,.57],[.29,.21],[.55,.075],[1,0]])t.addColorStop(n,"rgba(255,255,255,"+i+")");return e.fillStyle=t,e.fillRect(0,0,96,96),new ti(s)}function Id(s){let e=tt("#29221c"),t=At("oak"),n=tt("#343438",{metalness:.35}),i=tt("#ffe7af",{emissive:"#ffc064",emissiveIntensity:4}),r=new Ms({map:Y0(),color:"#ff963e",transparent:!0,depthWrite:!1,blending:Fr});function o(A,p,x,y){let b=new fr(r);b.scale.setScalar(y),b.position.set(A,p,x),s.add(b)}for(let A of[-3.6,3.6])Dt(s,[A,-.12,-2.47],[A,3.19,-2.47],.037,t);let a=A=>[A,2.61+.042*A*A,-2.47];for(let A=0;A<24;A++){let p=-3.6+A*.3;if(Dt(s,a(p),a(p+.3),.006,e,5),A%2){let[,x,y]=a(p);Dt(s,[p,x,y],[p,x-.078,y],.014,e),Je(s,new An(.033,12,10),i,p,x-.102,y),o(p,x-.102,y,.48)}}o(1.17,.16,.44,.68);for(let[A,p,x]of[[2.05,-.83,-.42],[-2.19,-1.25,.54]]){let y=new Ze;y.position.set(A,0,p),y.rotation.y=x,s.add(y);for(let T of[-1,1]){let E=.307*T;Dt(y,[E,.02,.39],[E,.62,-.25],.029,n),Dt(y,[E,.02,-.43],[E,.62,.27],.029,n),Dt(y,[E,.33,-.26],[E,1.04,-.49],.024,n),Me(y,E,.62,0,.089,.032,.68,t),Je(y,new An(.032,12,8),n,E,.33,0)}for(let T=0;T<8;T++)Me(y,0,.369+T*.011,-.245+T*.081,.58,.036,.074,t).rotation.x=-.13,Me(y,0,.421+T*.083,-.27-T*.028,.59,.076,.036,t).rotation.x=-.32;let b=At("cloth").clone();b.color.set(A>0?"#9daea3":"#b86638");let M=Je(y,new An(1,20,16),b,0,.62,-.19);M.scale.set(.275,.199,.109),M.rotation.x=-.3}let l=new Gt({color:"#1a0f0a",transparent:!0,map:r.map,opacity:.76,depthWrite:!1});for(let[A,p,x,y]of[[-.39,.11,1.05,.83],[.35,-.12,1.05,.83],[1.12,.35,.72,.72],[2.05,-.83,1.7,1.35],[-2.19,-1.25,1.7,1.35]]){let b=Je(s,new Ft(x,y),l,A,.002,p);b.rotation.x=-Math.PI/2,b.castShadow=!1}let c=new Ze;s.add(c),c.position.set(-3,-.08,11),c.rotation.y=-.24;let h=tt("#774738"),u=tt("#333737");Me(c,0,1.31,0,5.95,2.64,4.14,h);for(let A=-19;A<=19;A++)Me(c,A*.15,1.32,-2.09,.029,2.62,.034,h);for(let A of[-1,1]){Me(c,0,3.03,A*1.18,6.52,.15,2.75,u).rotation.x=A*.446;for(let p of[A*1.84,A*1.31])for(let x of[1.15,1.79])Me(c,p,x,-2.13,.58,.71,.11,e),Me(c,p,x,-2.191,.47,.59,.018,i)}let d=tt("#314035");Me(c,0,1.15,-2.16,1.15,2.3,.13,d);for(let A=0;A<9;A++)Me(c,.11*(A-4),.51,-2.24,.096,.92,.04,d);Me(c,.38,1,-2.28,.14,.036,.085,n);for(let A=0;A<3;A++)Me(c,0,.045-A*.05,-2.42-A*.33,2+A*.24,.16,.38,t);for(let A of[-1,1])Me(c,A*2.88,1.31,-2.14,.14,2.62,.13,t),Me(c,A*1.59,.75,-2.2,1.38,.08,.27,t),Me(c,A*1.59,1.48,-2.24,1.17,.037,.045,e),Me(c,A*1.59,1.48,-2.24,.042,1.37,.045,e),o(-3+A*1.58+.52,1.43,8.64+A*.36,2.1);Me(c,0,2.52,-2.2,6.5,.14,.32,e),Me(c,0,1.59,-2.24,.61,.6,.03,i),Me(c,2,3.58,.37,.44,1.8,.44,u);let f=[],m=[];for(let A=0;A<7300;A++){let p=Ce(A,124)*27-13.5,x=Ce(A,130)*18-4;if(Math.abs(p)<4.6&&x<2.57||Math.abs(p+x*.33)<1.15||x<0&&p>0)continue;let y=.5+Ce(A,75)*.6,b=.07+Ce(A,66)*.28;for(let M=0;M<3;M++){let T=6.28*Ce(A,M),E=.015*Math.cos(T),I=.015*Math.sin(T);f.push(p-E,-.08,x-I,p+E,-.08,x+I,p+I*8,b-.08,x+E*8),m.push(.033,.036,.016,.038,.041,.024,.37*y,.31*y,.099*y)}}let g=new ht;g.setAttribute("position",new ke(f,3)),g.setAttribute("color",new ke(m,3)),g.computeVertexNormals(),Je(s,g,new pt({vertexColors:!0,side:Rt,roughness:.99}));for(let A=0;A<82;A++){let p=Ce(A,4)*Math.PI,x=6+Ce(A,5)*8,y=Math.cos(p)*x,b=Math.sin(p)*x;if(Math.abs(y+b*.29)<3.8)continue;Je(s,new Oi(.32,1),At("slate"),y,-.14,b).scale.set(1+Ce(A,3),.84+Ce(A,6),1)}}var Pd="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";function K0(s,e,t){let r=Uint8Array.from(atob(Pd),x=>x.charCodeAt(0)),o=new Ft(1,1,264,204),a=o.attributes.position,l=[],c=new he,h=new R,u=new he("#283b32"),d=new he("#5c5d5c"),f=new he("#d8dedf"),m=new he("#99a6ae");for(let x=0;x<205;x++)for(let y=0;y<265;y++){let b=x*265+y,M=8*r[b],T=(y/264-.5)*16800*.0045,E=-9-x/204*14200*.0045,I=t?Tt.smoothstep(x,0,10):1;a.setXYZ(b,T,e+(M===0?-.24:M*.0045)*I-.24*(1-I),E)}o.computeVertexNormals();for(let x=0;x<205;x++)for(let y=0;y<265;y++){let b=x*265+y,M=a.getX(b),T=a.getZ(b),E=8*r[b];h.fromBufferAttribute(o.attributes.normal,b).negate();let I=jt(M*2,T*2),S=Math.max(0,h.x*.61+h.y*.48+h.z*.62),_=1;for(let U=1;U<=24&&!(x+U>=205||y+U>=265);U+=2)if((r[(x+U)*265+y+U]-r[b])*8>U*37){_=.51;break}let P=1-h.y;c.copy(u).lerp(d,Tt.smoothstep(E+340*P+I*85,480,900)),c.lerp(f,Tt.smoothstep(E+I*110-260*P,895,1060)),c.multiplyScalar((.48+1.15*S*_)*(.82+.33*I)).lerp(m,.08+.46*x/205),l.push(c.r,c.g,c.b)}o.setAttribute("color",new ke(l,3));let g=new Gt({vertexColors:!0,side:Rt,toneMapped:!1});t&&g.color.setRGB(.63,.62,.78),g.onBeforeCompile=x=>{x.vertexShader=`varying vec3 landscapePos;
`+x.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 landscapePos=position;`),x.fragmentShader=`varying vec3 landscapePos;
`+x.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec2 p=landscapePos.xz;float band=sin(p.x*13.7+p.y*9.3+2.5*sin(p.x*2.73)+4.*landscapePos.y);
      float grainVariation=sin(p.y*12.24)*sin(p.x*8.3+sin(p.y*3.7))+sin(p.x*4.31+p.y*1.9);
      float stripe=pow(max(0.,band),8.);float fade=1.-smoothstep(.08,.5,fwidth(band));
      diffuseColor.rgb*=1.+(.093*grainVariation-.16*stripe)*fade;
    `)};let A=[];for(let x=0;x<o.index.count;x+=3){let y=o.index.getX(x),b=o.index.getX(x+1),M=o.index.getX(x+2);r[y]+r[b]+r[M]>0&&A.push(y,b,M)}o.setIndex(A),Je(s,o,g).castShadow=!1;let p=Je(s,o,g);p.castShadow=!1,p.scale.y=-1,p.position.y=2*e}function Z0(s){let e=new An(87,32,20),t=new Pt({side:wt,depthWrite:!1,vertexShader:"varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 ray;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
    float n(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
    void main(){vec3 r=normalize(ray);float h=max(0.,r.y);vec3 sky=mix(vec3(.83,.72,.60),vec3(.22,.44,.61),smoothstep(-.02,.57,h));vec2 p=r.xz/(.13+h)*3.;float cloud=.55*n(p)+.30*n(p*2.3)+.15*n(p*5.7);sky=mix(sky,vec3(.86,.83,.79),smoothstep(.52,.82,cloud)*.51);gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
    }`});Je(s,e,t).castShadow=!1}function J0(s,e){let t=new Ft(135,68),n=new Pt({transparent:!0,depthWrite:!1,uniforms:{},vertexShader:"varying vec3 pos;void main(){vec4 w=modelMatrix*vec4(position,1.);pos=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",fragmentShader:`varying vec3 pos;
    void main(){vec2 p=pos.xz;float l=sin(p.y*11.+sin(p.x*2.1)+sin(p.x*.63+p.y*.78))*.5+.5;
    float detail=1.-smoothstep(.07,.56,fwidth(p.y*11.));float rip=pow(l,8.)*detail;
    float d=smoothstep(4.,40.,-p.y);vec3 c=mix(vec3(.09,.18,.20),vec3(.35,.45,.47),d)+.059*rip;
    gl_FragColor=vec4(c,.65+.32*rip-.20*d);
    #include <colorspace_fragment>
    }`}),i=Je(s,t,n,0,e,-23);i.rotation.x=-Math.PI/2,i.castShadow=!1}function j0(s,e){let t=new Ze;t.position.set(e.x,-.16,e.z),t.rotation.y=.22,s.add(t);let n=At("cloth").clone();n.side=Rt;let i=tt("#513f2e"),r=tt("#a59578");function o(h,u,d,f,m){let g=new Ft(1,1,28,24),A=g.attributes.position,p=new R(...h),x=new R(...u),y=new R(...d),b=new R(...f),M=new R,T=new R;for(let E=0;E<=24;E++)for(let I=0;I<=28;I++){let S=I/28,_=E/24;M.lerpVectors(p,x,S),T.lerpVectors(y,b,S),M.lerp(T,_),M.y-=m*Math.sin(_*Math.PI)*(.3+.7*Math.sin(S*Math.PI)),M.z+=.018*Math.sin(S*14*Math.PI+_)*Math.sin(_*Math.PI),A.setXYZ(E*29+I,M.x,M.y,M.z)}g.computeVertexNormals(),Je(t,g,n)}let a=.6,l=-2.7;for(let h of[-1,1]){o([0,2.43,a],[h*1.48,1.53,a],[0,2.43,l],[h*1.48,1.53,l],.12),o([h*1.43,1.53,a],[h*1.43,.05,a],[h*1.43,1.53,l],[h*1.43,.05,l],.07),o([h*.04,2.38,a],[h*1.43,1.49,a],[h*1.15,1.03,a+.08],[h*1.4,.1,a+.06],.045);for(let u of[a,l])Dt(t,[h*1.43,0,u],[h*1.43,1.55,u],.026,i),Dt(t,[h*1.43,1.48,u],[h*2.07,0,u+.27],.006,r,6)}Dt(t,[0,0,a],[0,2.47,a],.038,i),Dt(t,[0,2.42,a],[0,2.42,l],.035,i);let c=new ht;c.setAttribute("position",new ke([-1.42,1.53,l,1.42,1.53,l,0,2.43,l],3)),c.setAttribute("uv",new ke([0,0,1,0,.5,1],2)),c.computeVertexNormals(),Je(t,c,n),Me(t,-.38,.2,-1.54,1.65,.25,1.63,At("oak")),Me(t,-.38,.39,-1.54,1.64,.15,1.62,At("cloth")),Me(t,-.38,.476,-1.1,1.65,.045,.55,tt("#595f53"));for(let h of[-.8,.03])Me(t,h,.5,-2.09,.64,.13,.31,At("cloth"));o([-1.42,.06,l],[1.42,.06,l],[-1.42,1.53,l],[1.42,1.53,l],0)}function Q0(s){for(let o of[-1,1]){let a=new Ft(6,7,36,32);a.rotateX(-Math.PI/2);let l=a.attributes.position;for(let c=0;c<l.count;c++){let h=l.getX(c),u=l.getZ(c),d=(h/3)**2+(u/3.5)**2;l.setY(c,-1.13+1.07*Math.max(0,1-d)**.48+.13*jt(h*2,u*3))}a.computeVertexNormals(),Je(s,a,At("slate"),o*4.13,0,-5.24)}let e=At("slate"),t=At("travertine"),n=tt("#77775b",{side:Rt});for(let o=0;o<32;o++){let a=o%3?-1:1,l=a*(3.7+Ce(o,2)*3),c=-2.4-Ce(o,3)*3.8,h=Je(s,new Oi(.43,2),o%4?e:t,l,-.43,c);h.rotation.set(Ce(o,7)*1.6,Ce(o,8)*4,Ce(o,13)*.4),h.scale.set(1+Ce(o,9),.38+Ce(o,10)*.62,1)}let i=[];for(let o=0;o<660;o++){let a=o%2?-1:1,l=a*(2.35+Ce(o,21)*3.3),c=-2.55-Ce(o,22)*2.3,h=-.2+Ce(o,24)*.1,u=.15+Ce(o,23)*.34;for(let d=0;d<3;d++){let f=Ce(o,d)*6.28;i.push(l-.008,h,c,l+.008,h,c,l+Math.sin(f)*u*.42,h+u,c+Math.cos(f)*u*.4)}}let r=new ht;r.setAttribute("position",new ke(i,3)),r.computeVertexNormals(),Je(s,r,n)}function Fd(s,e,t=!1){t?Rd(s):(Z0(s),J0(s,-.81)),K0(s,-.83,t),j0(s,e),Q0(s),Ed(s,t)}var Vr=new R;function xn(s,e,t,n,i,r){let o=2*Math.PI*i/4,a=Math.max(r-2*i,0),l=Math.PI/4;Vr.copy(e),Vr[n]=0,Vr.normalize();let c=.5*o/(o+a),h=1-Vr.angleTo(s)/l;return Math.sign(Vr[t])===1?h*c:a/(o+a)+c+c*(1-h)}var Ji=class s extends nn{constructor(e=1,t=1,n=1,i=2,r=.1){let o=i*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:i,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let l=new R,c=new R,h=new R(e,t,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,m=u.length/6,g=new R,A=.5/o;for(let p=0,x=0;p<u.length;p+=3,x+=2)switch(l.fromArray(u,p),c.copy(l),c.x-=Math.sign(c.x)*A,c.y-=Math.sign(c.y)*A,c.z-=Math.sign(c.z)*A,c.normalize(),u[p+0]=h.x*Math.sign(l.x)+c.x*r,u[p+1]=h.y*Math.sign(l.y)+c.y*r,u[p+2]=h.z*Math.sign(l.z)+c.z*r,d[p+0]=c.x,d[p+1]=c.y,d[p+2]=c.z,Math.floor(p/m)){case 0:g.set(1,0,0),f[x+0]=xn(g,c,"z","y",r,n),f[x+1]=1-xn(g,c,"y","z",r,t);break;case 1:g.set(-1,0,0),f[x+0]=1-xn(g,c,"z","y",r,n),f[x+1]=1-xn(g,c,"y","z",r,t);break;case 2:g.set(0,1,0),f[x+0]=1-xn(g,c,"x","z",r,e),f[x+1]=xn(g,c,"z","x",r,n);break;case 3:g.set(0,-1,0),f[x+0]=1-xn(g,c,"x","z",r,e),f[x+1]=1-xn(g,c,"z","x",r,n);break;case 4:g.set(0,0,1),f[x+0]=1-xn(g,c,"x","y",r,e),f[x+1]=1-xn(g,c,"y","x",r,t);break;case 5:g.set(0,0,-1),f[x+0]=xn(g,c,"x","y",r,e),f[x+1]=1-xn(g,c,"y","x",r,t);break}}static fromJSON(e){return new s(e.width,e.height,e.depth,e.segments,e.radius)}};function $0(s,e,t,n){let i=new Ft(1.04,.32),r=new Pt({transparent:!0,depthWrite:!1,uniforms:{moment:{value:0}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 v;uniform float moment;float h(float x){return fract(sin(x*91.41)*47453.21);}
    void main(){float f=0.;for(int i=0;i<13;i++){float s=float(i);float pace=moment*(1.7+h(s)*1.4)+s*9.;float ht=.16+.7*h(s+11.)+.09*sin(pace);float t=v.y/max(.025,ht);float u=v.x-(s+.33+.34*h(s))/13.;u+=t*(.041*sin(2.3*t+pace)+.018*sin(6.7*t-pace*.42));float w=.052*(1.-smoothstep(0.,1.,t))*(.75+.25*sin(t*9.+pace));float a=exp(-2.7*pow(u/max(.0002,w),2.));f=max(f,a*(1.-smoothstep(.46,1.,t)));}float base=exp(-v.y*12.)*smoothstep(0.,.07,v.x)*smoothstep(0.,.07,1.-v.x);gl_FragColor=vec4(mix(vec3(1.,.14,.014),vec3(1.,.76,.33),max(f*.74,base)),smoothstep(.012,.58,max(base,f))*.94);
    #include <colorspace_fragment>
    }`}),o=Je(s,i,r,e,t,n);o.castShadow=!1,s.userData.setTime=a=>{r.uniforms.moment.value=a}}function eb(s){let e=At("oak"),t=tt("#3a2b20");Me(s,-3.16,1.7,-3.41,6.6,3.6,.14,t);for(let n=0;n<88;n++){let i=-6.42+n*.076,o=Me(s,i,1.68,-3.306,.055,3.52,.056,e).geometry.attributes.uv;for(let a=0;a<o.count;a++){let l=o.getX(a),c=o.getY(a);o.setXY(a,c*1.74+Ce(n,3)*.7,l*.19+Ce(n,6)*2)}}}function Ld(s){let e=At("oak"),t=At("travertine"),n=At("slate"),i=tt("#826444",{metalness:.8,roughness:.3}),r=tt("#d0a06a",{metalness:.85,roughness:.27}),o=tt("#191a19"),a=At("cloth"),l=tt("#6a4430"),c=tt("#c6b7a1"),h=tt("#fbd3a0",{emissive:"#ffd393",emissiveIntensity:1.4});Me(s,0,-.069,-1.5,13,.08,12,tt("#776a5b"));for(let y=0;y<9;y++)for(let b=0;b<8;b++){let T=Me(s,(b-4)*1.84+y%2*.92,-.023,3.4-y*1.12,1.837,.044,1.117,t).geometry.attributes.uv;for(let E=0;E<T.count;E++)T.setXY(E,T.getX(E)*1.15+Ce(y,b),T.getY(E)*.7+Ce(b,y))}eb(s);let u=1.55,d=2.38,f=-3.09,m=.36,g=1.05;Me(s,u,1.85,-3.52,d,3.7,.16,n),Me(s,u,.17,f,d,.38,.67,t),Me(s,u,2.24,f,d,2.38,.67,t);for(let y of[-1,1])Me(s,u+y*(d/2-.095),.71,f,.19,.7,.67,t);Me(s,u,.364,-3.14,d-.36,.026,.65,o),Me(s,u,1.049,-3.14,d-.36,.028,.62,o),Me(s,u,g-.028,-2.76,d-.36,.043,.018,i);for(let y=0;y<28;y++)Je(s,new Xt(.042,.058,.22+Ce(y,4)*.22,9),tt(y%3?"#32302a":"#59412e"),u+(Ce(y,9)-.5)*1.3,m+.055+Ce(y,11)*.043,-3.13+(Ce(y,12)-.5)*.25).rotation.set(1.3,Ce(y,13),Ce(y,14)*2);let A=new mn("#ff963a",1.8,2.2,2);A.position.set(u,.58,-3.01),s.add(A),$0(s,u,.56,-2.97),Me(s,4.32,1.7,-3.38,3.3,3.6,.22,tt("#8b8476")),Me(s,u,.18,-2.52,3.05,.1,.57,t),Me(s,-2.12,.19,-2.41,2.47,.3,.65,e);for(let y=0;y<2;y++){Je(s,new Ji(1.32,.2,.85,3,.076),a,-2.78+y*1.35,.405,-2.35);let b=Je(s,new Ji(1.31,.45,.22,3,.085),a,-2.78+y*1.35,.69,-2.68);b.rotation.x=-.12}for(let[y,b,M]of[[-.95,1.62,.13],[-1.26,1.94,.16]]){Dt(s,[y,b,-2.44],[y,3.53,-2.44],.0045,i,7),Je(s,new Xt(.031,.045,.1,18),r,y,b+M,-2.44);let T=Je(s,new An(M,32,20),h,y,b,-2.44);T.castShadow=!1}let p=-1.16,x=-1.42;Je(s,new Xt(.122,.162,.4,40),t,p,.2,x),Je(s,new Xt(.32,.305,.046,52),t,p,.423,x);for(let y=0;y<2;y++){let b=new Ze;b.position.set(p-.02,.455+y*.031,x),b.rotation.y=.18+y*.25,s.add(b),Me(b,0,0,0,.23,.006,.16,l),Me(b,0,.013,0,.22,.02,.15,c),Me(b,0,.026,0,.23,.005,.16,l)}Me(s,0,3.53,-.9,13,.2,7.6,e)}function Ud(s,e,t=!1){let n=new Ze;n.position.set(e?5.8:3.6,-.04,e?6.6:3.8),n.rotation.y=-.52,s.add(n);let i=tt("#d9d7c8",{metalness:.18,roughness:.39}),r=tt("#343d3f",{metalness:.35}),o=t?tt("#574534",{emissive:"#ffac52",emissiveIntensity:.53,roughness:.2}):tt("#344f58",{metalness:.47,roughness:.19}),a=tt("#242628"),l=tt("#949492",{metalness:.73,roughness:.36}),c=new Ze;n.add(c);let h=(m,g,A,p,x,y,b,M)=>Je(c,new Ji(m,g,A,3,p),x,y,b,M);h(2.04,1.98,4.52,.27,i,0,1.39,0),h(1.86,.29,4.34,.12,r,0,.5,0),h(.74,.11,.61,.045,i,.2,2.4,-.36);for(let m of[-1,1]){for(let p of[-1.21,.21])if(h(.04,.69,1.04,.019,r,m*1.015,1.62,p),h(.04,.59,.94,.018,o,m*1.036,1.62,p),t){Me(c,m*1.058,1.62,p,.018,.62,.034,r);for(let x of[-1,1])for(let y=0;y<4;y++)Me(c,m*(1.061+.007*(y%2)),1.62,p+x*(.45-.028*y),.012,.58,.032,At("cloth"))}h(.035,1.65,.62,.015,r,m*1.011,1.3,1.33),h(.035,1.57,.55,.015,i,m*1.029,1.3,1.33),h(.035,.48,.36,.014,o,m*1.048,1.67,1.33),Me(c,m*1.053,1.13,1.51,.024,.045,.083,r),Me(c,m*1.021,1.06,-.46,.016,.038,2.88,l),Me(c,m*1.018,1,-.65,.016,.026,2.5,r);let g=Je(c,new Xt(.33,.33,.16,28),a,m*.99,.33,-.28);g.rotation.z=Math.PI/2;let A=Je(c,new Xt(.19,.19,.018,24),l,m*1.08,.33,-.28);A.rotation.z=Math.PI/2,Dt(c,[m*.75,.48,-1.95],[0,.4,-3.05],.047,l),Me(c,m*.77,.67,2.2,.22,.12,.09,tt("#833e31"))}h(1.37,.71,.065,.03,r,0,1.63,-2.24),h(1.28,.62,.07,.03,o,0,1.63,-2.26);let u=Me(c,-1.86,1.97,0,1.72,.034,3.35,At("cloth"));u.rotation.z=.11;for(let m of[-1.58,1.58])Dt(c,[-2.7,.02,m],[-2.7,1.88,m],.023,l),Dt(c,[-2.7,1.88,m],[-1.02,2.07,m],.018,l);let d=At("cedar"),f=new Ze;f.position.set(-1.95,0,.14),f.rotation.y=.12,n.add(f);for(let m=0;m<5;m++)Me(f,(m-2)*.146,.74,0,.139,.046,1.53,d);for(let m of[-1,1]){Me(f,m*.59,.43,0,.27,.048,1.53,d);for(let g of[-.53,.53])Dt(f,[m*.55,0,g],[-m*.14,.72,g],.04,d,4)}}function tb(){let s=new Ze,e=new nn(9,.08,.18);for(let a=0;a<28;a++){let l=e.clone(),c=l.attributes.uv;for(let u=0;u<c.count;u++)c.setXY(u,c.getX(u)*4.8+a*.23,c.getY(u)*.38+a*.31);let h=new Ne(l,At("cedar"));h.position.set(0,-.041,2.45-a*.184),h.receiveShadow=!0,s.add(h)}e.dispose();let t=new pt({color:"#252a27",metalness:.65,roughness:.39}),n=new pt({color:"#ffdf94",emissive:"#ffb348",emissiveIntensity:1.8}),i=new Ze;i.position.set(.58,0,-.55),s.add(i);function r(a,l,c,h,u){let d=new Ne(new Xt(a,l,c,24),u);return d.position.y=h,d.castShadow=!0,i.add(d),d}r(.093,.105,.04,.02,t),r(.067,.077,.19,.135,n),r(.049,.102,.055,.258,t);for(let a of[-.077,.077])r(.006,.006,.2,.138,t).position.x=a;let o=new Ne(new ki(.072,.005,8,28,Math.PI),t);return o.position.y=.27,i.add(o),s}function Dd(s,{orbit:e=!1,waterfront:t=!1}={}){if(s==="camp"){let n=tb();if(t){n.children.at(-1).position.set(1.12,0,.35);let f=new pt({color:"#345650",roughness:.32}),m=new pt({color:"#2b1710"}),g=new pt({color:"#efeada"});for(let[A,p]of[[.92,.5],[1.25,.68]]){let x=new Ze;x.position.set(A,.05,p);let y=new Ne(new Xt(.05,.048,.098,24),f),b=new Ne(new ki(.048,.003,8,32),g);b.rotation.x=Math.PI/2,b.position.y=.05;let M=new Ne(new _r(.046,24),m);M.rotation.x=-Math.PI/2,M.position.y=.05;let T=new Ne(new ki(.029,.006,8,20),f);T.position.x=.049,x.add(y,b,M,T),n.add(x)}}let i=t?{x:-4.59,z:-5.54}:e?{x:-5.6,z:-7.3}:{x:-2.45,z:-3.05},r=Me(n,i.x,-.26,i.z-.48,4.35,.2,4.25,At("cedar"));r.rotation.y=.22;let o=new Ft(56,42,76,54);o.rotateX(-Math.PI/2);let a=o.attributes.position,l=[],c=new he,h=new he("#9b9686");for(let f=0;f<a.count;f++){let m=a.getX(f),g=a.getZ(f)+17,A=Math.sin(m*2.1+g*.8)*Math.cos(g*1.7)+.5*Math.cos(3.4*m-g),p=Math.exp(-Math.pow((m-3.5+.3*g)/4,4)-Math.pow((g-4)/4,4));c.set("#67714e").lerp(h,p).multiplyScalar(.88+.1*A),l.push(c.r,c.g,c.b);let y=Tt.smoothstep(Math.hypot(m,g),20,37)*(2.4+1.5*Math.sin(m*.22)+1.9*Math.cos(g*.31+m*.09)),b=t?-2.42-5.4*Tt.smoothstep(m,1.45,3.1):-1.6;a.setXYZ(f,m,-.065+.012*A-.6*Math.max(0,b-g)+y,g),o.attributes.uv.setXY(f,m*.72,g*.72)}o.setAttribute("color",new ke(l,3)),o.computeVertexNormals();let u=At("earth").clone();u.vertexColors=!0,u.roughness=1;let d=new Ne(o,u);if(d.receiveShadow=!0,n.add(d),Ud(n,e,t),t){let f=n.children.at(-1);f.position.set(5.1,-.046,-4.9),f.rotation.y=.88,Id(n)}return Fd(n,i,t),Yl(n)}if(s==="lodge"){let n=new Ze;return Ld(n),Yl(n)}throw new Error("Ukjent studiomilj\xF8: "+s)}var nb={liten:115,middels:119,stor:123,storre:136},ib=[["liten","Liten",155,165,"46944403849464"],["middels","Middels",165,175,"46944403882232"],["stor","Stor",175,185,"46944403915000"],["storre","St\xF8rre",185,1/0,"48249962135800"]];function Nd(s){return ib.map(([e,t,n,i,r])=>{let{plaggmaal_cm:o,muffehoyde_langs_som_cm:a,fyll_g:l}=s[e],c={width:o.A1*2,cord:nb[e],arm:o.A3,full:o.A5,parka:o.A6,hood:o.B5,bottom:o.B9*2,muff:a,fill:l};if(Object.values(c).some(u=>!Number.isFinite(u)||u<=0))throw Error("Mangler m\xE5l for "+t);let h=(e==="storre"?s.stor.plaggmaal_cm.A1:o.A1)*2;return{code:e,name:t,min:n,max:i,muffWidth:h,guide:Number.isFinite(i)?n+"\u2013"+i:n+"+",...c,link:"https://utekos.no/produkter/utekos-techdown?variant="+r}})}function Wa(s,e,t,n){let i=e.arm/s.arm,r=e.hood/s.hood,o=1.745-e[t]/100,a=1.745+(1.045-1.745)*i,l=(a-o)/(1.045-n),c=e.width/s.width,h=e.bottom/s.bottom;function u(f){return f>=1.745?1.745+(f-1.745)*r:f>=1.045?1.745+(f-1.745)*i:a+(f-1.045)*l}function d(f){let m=Math.max(0,Math.min(1,(1.045-f)/(1.045-n)));return(1-m)*c+m*h}return{y:u,width:d,cuff:a,end:o,chest:c,shoulder:i,hood:r,below:l}}function qa(s){if(/^07 \||^Badge sewn edge/.test(s))return"badge";let e=s.match(/zipper (?:pull(?: cord)?|slider) (-?1)\b/i),t=s.match(/^Chest pocket (-?1)\b/);return e?t?"chest"+t[1]:"neck"+e[1]:null}function Kl(s,e){let[t,n,i]=s,r=e.width(n)-1;return[t*r,e.y(n)-n,i*r]}var Od=s=>/^05 \| insulated hand muff|^Muff /.test(s);var sb=[["chest","Bryst",68,155,96],["waist","Midje",54,155,82],["hips","Hofter",70,165,100]];function kd(s){return Object.fromEntries(sb.map(([e,,,,t])=>[e,Math.round(t*s)]))}function zr(s,e){let t=s/100/(Math.PI*(3*(1+e)-Math.sqrt((3+e)*(1+3*e))));return[t,t*e]}var Hr={woman:{name:"Eira",projection:5,height:168,chest:91,waist:76,hips:98,hipRatio:.71},man:{name:"Ask",projection:1,height:182,chest:102,waist:88,hips:102,hipRatio:.77}};function Bd({height:s,chest:e,waist:t,hips:n,gender:i,projection:r=0}){let o=s/100-.266,a=Hr[i],l=r/10;return[{key:"chest",y:o*(.845-.018*l),offset:.008+.028*l,radii:zr(e,.75+.21*l)},{key:"waist",y:o*.69,offset:.007,radii:zr(t,.8)},{key:"hips",y:o*.55,offset:-.009,radii:zr(n,a?.hipRatio??.73)}]}var rb=/^Havdyp \| (?:reference-derived (?:body|sleeve) cloth PBR|blue nylon PBR|rear pocket cloth \| reference panel)(?:\.\d+)?$/;var ob=`
  varying vec3 vCloth;
  float clothHash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float clothNoise(vec3 x){
    vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(mix(clothHash(i),clothHash(i+vec3(1,0,0)),f.x),mix(clothHash(i+vec3(0,1,0)),clothHash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(clothHash(i+vec3(0,0,1)),clothHash(i+vec3(1,0,1)),f.x),mix(clothHash(i+vec3(0,1,1)),clothHash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  float clothSeam(float y){
    float near=1.;
    for(int i=0;i<CLOTH_SEAMS;i++)near=min(near,abs(y-clothSeams[i]));
    return exp(-near*near/.0011);
  }
  float clothCreases(vec3 p){
    vec3 q=p+.016*(vec3(clothNoise(p*11.),clothNoise(p*9.+7.),clothNoise(p*10.+3.))-.5);
    // Gathers leave the stitching square to it and die out on the filled chamber.
    float gathers=clothNoise(q*vec3(74.,9.,74.))+.45*clothNoise(q*vec3(135.,17.,135.)+9.);
    // A few long slack folds cross the chambers at a slant.
    vec3 slant=vec3(q.x+.55*q.y,q.y,q.z-.4*q.y);
    float slack=clothNoise(slant*vec3(30.,11.,30.)+21.)*smoothstep(.35,.8,clothNoise(p*vec3(9.,7.,9.)+5.));
    return .0031*gathers*(.10+.90*clothSeam(p.y))+.0036*slack;
  }
`,ab=[.225,.305,.46,.62,.78,.948,1.12,1.269,1.417,1.557,1.685,1.79],cb=[1.147,1.23,1.331,1.437,1.564],lb=[.227,.486];function hb(s){let e=/rear pocket/.test(s.name)?lb:/sleeve/.test(s.name)?cb:ab,t=`const int CLOTH_SEAMS=${e.length};
  const float clothSeams[CLOTH_SEAMS]=float[](${e.map(r=>r.toFixed(3)).join()});
`,n=s.onBeforeCompile,i=s.customProgramCacheKey.bind(s);s.onBeforeCompile=function(r,o){n.call(this,r,o),r.vertexShader=`varying vec3 vCloth;
`+r.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vCloth=position;`),r.fragmentShader=t+ob+r.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        {
          vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
          vec3 r1=cross(dy,normal),r2=cross(normal,dx);
          float det=dot(dx,r1);
          float here=clothCreases(vCloth);
          float gx=clothCreases(vCloth+dFdx(vCloth))-here,gy=clothCreases(vCloth+dFdy(vCloth))-here;
          normal=normalize(max(abs(det),1.e-12)*normal-sign(det)*(gx*r1+gy*r2));
        }
      `)},s.customProgramCacheKey=()=>i()+"-cloth-creases-"+e.length}function Xa(s){let e=new Set;s.traverse(t=>{if(t.isMesh)for(let n of[t.material].flat())!rb.test(n.name)||e.has(n)||(e.add(n),hb(n))})}function Zl(s,e,t=48,n=0){let i=[],r=[];s.forEach(([a,l,c,h,u=0],d)=>{for(let f=0;f<t;f++){let m=2*Math.PI*f/t,g=n&&f%2?n:0,A=(c-h)/2;i.push(u+(l+g)*Math.sin(m),a,(c+h)/2+(A+g)*Math.cos(m));let p=d*t+f,x=d*t+(f+1)%t;d&&r.push(p-t,x-t,p,p,x-t,x)}});let o=new ht;return o.setAttribute("position",new ke(i,3)),o.setIndex(r),o.computeVertexNormals(),new Ne(o,e)}function Jl(s){let e=s.attributes.position,t=s.index?.array??Uint32Array.from({length:e.count},(i,r)=>r),n=[];for(let i=0;i<t.length;i+=3){let r=t[i],o=t[i+1],a=t[i+2];Math.max(e.getY(r),e.getY(o),e.getY(a))<1.77&&n.push(r,o,a)}s.setIndex(n)}var Gd=s=>new pt({color:s,roughness:.86});function jl(){let s=new Ze,e=new Ze,t=Gd("#423930"),n=Gd("#1a1a18"),i=new Ze;i.add(Zl([[0,.001,.02,.019],[.002,.057,.142,-.105],[.014,.061,.153,-.11],[.025,.06,.153,-.11],[.027,.058,.149,-.107]],n)),i.add(Zl([[.024,.059,.15,-.108],[.043,.058,.146,-.108],[.065,.057,.123,-.105],[.072,.055,.079,-.103],[.098,.053,.029,-.097],[.144,.05,.012,-.095],[.15,.049,.012,-.094],[.15,.042,.006,-.089],[.13,.042,.004,-.09]],t)),i.add(Zl([[.126,.05,.012,-.095],[.129,.053,.015,-.098],[.145,.053,.015,-.098],[.15,.05,.012,-.095]],n,72,8e-4));let r=i.clone();s.add(i,r);let o,a;function l({portrait:c,tone:h,gender:u}){if(c){if(o!==c){a?.dispose(),e.clear();let d=c.clone();for(let m of["Outfit","Hands","Boots"])d.getObjectByName(m).removeFromParent();d.position.y=-Hr[u].height/100,d.position.z=-.014,d.position.y+=.008;let f=d.getObjectByName("Skin");a=f.material=f.material.clone(),e.add(d),o=c}a.color.set(h).multiply(new he(1.55,2.25,3.25))}}return{cap:e,boots:s,dressHead:l,place(c,h,u,d){e.position.y=c,s.visible=d>.045,s.children.forEach((f,m)=>{let g=m?1:-1;f.position.x=g*.106*h,f.rotation.y=g*.11,f.scale.set(h,u,h)})},dispose(){i.children.forEach(c=>c.geometry.dispose()),a?.dispose(),n.dispose(),t.dispose()}}}var Wr=[[.2,.167,.151],[.3,.168,.152],[.4,.176,.163],[.5,.181,.166],[.6,.19,.171],[.7,.2,.176],[.8,.194,.171],[.86,.208,.172]],Ql=(s,e,t)=>Math.min(t,Math.max(e,s)),$l=(s,e,t)=>s+(e-s)*t;function ub(s){let e=Wr.findIndex(([c])=>s<=c);if(e<0)return Wr.at(-1).slice(1);if(e===0)return Wr[0].slice(1);let[t,n,i]=Wr[e-1],[r,o,a]=Wr[e],l=(s-t)/(r-t);return[$l(n,o,l),$l(i,a,l)]}function db(s,e,t,{key:n,y:i,radii:r,offset:o}){let a=(t-i)*83/s.arm,l=s.width*2,c=$l(l,s.cord,Ql((a-.26)/(.8-.26),0,1)),h=c-e[n],[u,d]=ub(a).map(S=>S*l/108),f=Math.tanh(Math.max(0,h)/27),m=1-f,g=.008*f,A=.006+.016*Math.tanh(Math.max(0,h)/17),p=Math.min(1,c/e[n]),[x,y]=r.map(S=>S*p),[b,M]=zr(c,d/u),T=Math.max(x+A,b*(.94+.06*m)),E=Math.max(y+A,M*(.93+.07*m)),I=o*(.3+.7*m);return{key:n,y:i,capacity:c,ease:h,fold:g,center:I,x:T,z:E,rx:u,rz:d,bx:x,bz:y,offset:o,scaleX:T/u,scaleZ:E/d,arm:T-u,status:h<=0?"Kan bli for trang":h<10?"Tettsittende":h<20?"Litt rom":"Romslig"}}function Vd(s,e){let t=e.height/100-.266,n=Bd(e).map(a=>db(s,e,t,a)),i={y:t-.06,z:.082,rz:.082,center:0},r=0,o=0;for(let a of n){let l=i.y-a.y,c=Math.hypot(l,a.rz-i.rz),h=u=>Math.hypot(l,a.z-i.z+u*(a.center-i.center))-c;r=Ql(r+h(1),-.006,.035),o=Ql(o+h(-1),-.006,.035),a.front=r,a.back=o,i=a}return n}function fb(s){let e=s.geometry.clone();for(let t of["position","normal","tangent"]){let n=e.getAttribute(t);if(!n)continue;let i=new gt(new Float32Array(n.count*n.itemSize),n.itemSize);for(let r=0;r<n.count;r++)i.setXYZ(r,n.getX(r),n.getY(r),n.getZ(r)),n.itemSize===4&&i.setW(r,n.getW(r));e.setAttribute(t,i)}return e.applyMatrix4(s.matrixWorld),e.computeBoundingBox(),e}function zd(s){let e=[],t=new Map,n,i,r;if(Xa(s.scene),s.scene.updateMatrixWorld(!0),s.scene.traverse(o=>{if(!o.isMesh)return;let a=o.parent.userData.name||o.userData.name;if(!a)throw Error("Modellen mangler delnavn.");let l=fb(o),c=l.boundingBox;if(a.startsWith("Mannekeng")){n=l;return}a.startsWith("01 | continuous quilted body")&&(i=c.min.y),a.startsWith("05 | insulated hand muff")&&(r=c);let h=qa(a);h&&/oval sleeve badge|Zipper slider/i.test(a)&&t.set(h,c.getCenter(new R).toArray()),e.push({geometry:l,name:a,material:o.material,rigid:h})}),!n||!i||!r||t.size!==5||e.some(o=>o.rigid&&!t.has(o.rigid)))throw Error("Kontroller figur, rygg, muffe, armmerke og de fire hempene i masteren.");return{parts:e,figure:n,pivots:t,hem:i,muff:r}}function pb(s,e,t,n){let{geometry:i,rigid:r,name:o,material:a}=s;if(r){let A=new Ne(i,a);return A.position.fromArray(Kl(e.pivots.get(r),n)),A}let l=i.clone(),{position:c,normal:h,tangent:u}=l.attributes,d=Od(o),f=(e.muff.min.y+e.muff.max.y)/2,m=t.muff/100/(e.muff.max.y-e.muff.min.y),g=new R;for(let A=0;A<c.count;A++){let p=c.getX(A),x=c.getY(A),y=c.getZ(A),b=d?n.muffWidth:n.width(x),M=d?m:x>=1.745?n.hood:x>=1.045?n.shoulder:n.below,T=d?n.y(f)+(x-f)*M:n.y(x),E=d?.009*Math.max(0,1-(x-e.muff.min.y)/.07):0;c.setXYZ(A,p*b,T,y*n.width(x)+E),h&&(g.set(h.getX(A)/b,h.getY(A)/M,h.getZ(A)/b).normalize(),h.setXYZ(A,g.x,g.y,g.z)),u&&(g.set(u.getX(A)*b,u.getY(A)*M,u.getZ(A)*b).normalize(),u.setXYZ(A,g.x,g.y,g.z))}return l.computeBoundingSphere(),l.computeBoundingBox(),new Ne(l,a)}function Hd(s,e,t,n){let i=Wa(e,t,n,s.hem);i.muffWidth=t.muffWidth/e.width;let r=new Ze,o=new Ze,a=[],l=new Map;for(let[M,T]of s.pivots)l.set(M,new R(...T).add(new R(...Kl(T,i))));for(let M of s.parts){let T=pb(M,s,t,i);M.rigid||a.push(T.geometry),T.name=M.name,o.add(T)}let c=s.figure.clone();Jl(c);let h=s.figure.attributes.position,u=new gt(new Float32Array(h.count*3),3);c.setAttribute("color",u);let d=new pt({vertexColors:!0,roughness:.78}),f=new Ne(c,d),m=jl();r.add(o,f,m.boots,m.cap);let g=s.figure.boundingBox.min.y,A=s.figure.boundingBox.max.y-g,p=new he("#34393b"),x=new he("#282b2a"),y=new Wt().setFromObject(o).max.y;function b(M){let{height:T,tone:E,shape:I}=M,S=Vd(t,{...kd(1),...M});I=Tt.clamp(I,.84,1.18);let _=new he(E),P=T/100-(A+g-1.745),U=P/(1.745-g);o.position.y=P-1.745,m.dressHead(M),m.place(T/100,I,U,P+i.end-1.745);let k=c.attributes.position;for(let V=0;V<h.count;V++){let q=h.getX(V),z=h.getY(V),$=h.getZ(V),H=Math.abs(q)>.157&&z>.81&&z<1.22,ie=z>1.7,le=z<.9?Math.min(1,Math.max(0,(z-g-.08)/.08)):0,ve=H?q*i.chest+Math.sign(q)*S[2].arm:ie?q:(q+(q-Math.sign(q)*.103)*.15*le)*I,He=H?P+i.y(z)-1.745:ie?P+(z-1.745):U*(z-g),at=H?$*i.chest:ie?$:$*I;k.setXYZ(V,ve,He,at);let ct=ie||H?_:z<g+.12?x:p;u.setXYZ(V,ct.r,ct.g,ct.b)}return k.needsUpdate=u.needsUpdate=!0,c.computeBoundingSphere(),{rings:S,top:P+y-1.745,bottom:Math.min(0,P+i.end-1.745),head:P+A+g-1.745}}return{group:r,garment:o,anchors:l,fit:b,size:t,mode:n,dispose(){a.forEach(M=>M.dispose()),c.dispose(),d.dispose(),m.dispose()}}}var Ab=345/24,$_=400/24,eM=520/24;var tM=346/24,nM=392/24;var lM=new R;var ji=.001,MM=new R(0,4.5*ji,3.4*ji),SM=25.2*ji,wM=18.3*ji,TM=17*ji;var EM=1.5*ji,mb=14;var CM=2*mb+1;var th=s=>s.flatMap((e,t)=>{let n=s[t+1];if(!n)return[e];let i=Math.ceil((n[0]-e[0])/1.5);return Array.from({length:i},(r,o)=>e.map((a,l)=>a+(n[l]-a)*o/i))}),RM=th([[8,2.7,.6],[13,2.4,.6],[18,3.3,.6],[22,3.4,.9],[25.2,2.9,2.6],[27.4,2.9,2.4]]),IM=th([[3,2.9,1.7],[6,2,1],[9,1.9,.95],[12,1.9,.95],[15,1.8,.95],[18.3,1.8,1.2]]),PM=th([[1.5,2,1.5],[4,2.9,1.55],[7,3.9,1.55],[10,4.6,1.55],[13,4.8,1.55],[15.5,3.9,1.55],[16.8,2.2,1]]),FM=.55*ji;var qM=new R(0,1,0),XM=new R(1,1,1);function gb(s,e,t){let n=Wa(s,e,"full",t.hem),i=Tt.lerp(e.full,e.parka,t.lift),r=(n.cuff-1.745+i/100)/(1.045-t.hem),o=[n.chest,e.bottom/s.bottom,n.hood,n.shoulder];if(![...o,r].every(a=>Number.isFinite(a)&&a>0))throw Error("Ugyldig m\xE5l i omstillingen.");return{widths:o,below:r,length:i}}var bb=`
uniform mat3 roomRotation;
uniform vec3 roomOrigin;
uniform vec4 roomSize;
uniform vec2 roomHeight;
uniform vec3 roomY, bodyChest, bodyWaist, bodyHip;
uniform vec4 roomChest, roomWaist, roomHip;
uniform vec3 roomLiftC, roomLiftW, roomLiftH;
uniform float roomNeck, roomHips;
uniform vec3 roomPivot;
uniform vec3 badgeOffset;
vec3 roomGrade(vec3 p){
  float width=mix(roomSize.x,roomSize.y,clamp((1.045-p.y)/(1.045-roomHeight.x),0.,1.));
  p.xz*=width;
  p.y=roomNeck+max(p.y-1.745,0.)*roomSize.z
    +clamp(p.y-1.745,-.7,0.)*roomSize.w+min(p.y-1.045,0.)*roomHeight.y;
  return p;
}
vec3 roomSleeve(vec3 p){
  float drop=(roomNeck-p.y)/roomSize.w;
  float shift=mix(roomLiftC.z,roomLiftW.z,smoothstep(.24,.45,drop));
  shift=mix(shift,roomLiftH.z,smoothstep(.45,.64,drop));
  p.x+=sign(p.x)*shift*smoothstep(.05,.22,drop);
  return p;
}
vec3 roomProfile(vec3 p){
  float waist=smoothstep(roomY.z,roomY.y,p.y);
  float chest=smoothstep(roomY.y,roomY.x,p.y);
  float weight=1.-smoothstep(roomY.x,roomNeck-.04,p.y);
  vec4 shape=mix(mix(roomHip,roomWaist,waist),roomChest,chest);
  vec3 lift=mix(mix(roomLiftH,roomLiftW,waist),roomLiftC,chest);
  float blend=weight*smoothstep(roomY.z-.44,roomY.z-.04,p.y);
  // Broad vertical folds fade near the fastenings and under tension.
  float phi=atan(p.x,p.z+.00001);
  float fold=shape.w*sin(8.*phi+.8*sin(p.y*9.))*smoothstep(.03,.14,abs(p.x));
  vec2 normal=p.xz/max(length(p.xz),.001);
  p.y+=weight*mix(lift.y,lift.x,smoothstep(-.14,.14,p.z));
  vec2 spread=p.xz*(shape.xy-1.)+vec2(0.,shape.z)+normal*fold;
  // The shoulder cap joins the sleeve outside the torso cross section.
  float cap=smoothstep(.155,.23,abs(p.x))*(1.-smoothstep(.17,.26,roomNeck-p.y));
  spread.x=mix(spread.x,sign(p.x)*roomLiftC.z,cap);
  p.xz+=blend*spread;
  return p;
}
vec3 roomPerson(vec3 p){
  // Shape the visible base layer in rest space so the animated bend and
  // hand positions don't get magnified with the torso.
  vec3 shape=mix(bodyHip,bodyWaist,smoothstep(1.13,1.32,position.y));
  shape=mix(shape,bodyChest,smoothstep(1.32,1.53,position.y));
  shape=mix(vec3(roomHips,roomHips,0.),shape,smoothstep(.91,1.13,position.y));
  shape=mix(shape,vec3(1.,1.,0.),smoothstep(1.53,1.68,position.y));
  vec3 torso=vec3(p.x,(p.y-.380124)*roomNeck/1.364876,p.z);
  torso.xz+=position.xz*(shape.xy-1.)+vec2(0.,shape.z);
  return mix(torso,vec3(p.x,roomNeck+p.y-1.745,p.z),smoothstep(1.55,1.71,position.y));
}
`;function Wd(){let s={roomOrigin:{value:new R},roomRotation:{value:new De},roomSize:{value:new qe},roomHeight:{value:new Te},bodyChest:{value:new R},bodyWaist:{value:new R},bodyHip:{value:new R},badgeOffset:{value:new R},roomNeck:{value:0},roomY:{value:new R},roomHips:{value:1},roomChest:{value:new qe},roomWaist:{value:new qe},roomHip:{value:new qe},roomLiftC:{value:new R},roomLiftW:{value:new R},roomLiftH:{value:new R}},e=new Map,t=new WeakSet;function n(a,l){let c=new Map;a.traverse(h=>{if(!h.isMesh||t.has(h.material))return;let u=l?h.userData.name:h.name,d=qa(u||""),f=u?.startsWith("Mannekeng"),m=/^(02 |03 |Sleeve stitch)/.test(u),g=f?"body":d||(m?"sleeve":"cloth"),A=h.material.uuid+"-"+g;if(c.has(A)){h.material=c.get(A);return}let p=h.material.clone();c.set(A,p),h.material=p,d&&!e.has(d)&&e.set(d,{value:new R});let x=l?"roomGrade(p)":"p",y=m||d==="badge"?"roomSleeve":"roomProfile",b=y+"("+x+")";d&&(b="p-roomPivot+"+y+"("+(l?"roomGrade(roomPivot)":"roomPivot")+")"),l&&d==="badge"&&(b="p-roomPivot+roomSleeve(roomGrade(roomPivot+badgeOffset))"),f&&(b=`(abs(position.x)>.157 && position.y>.81 && position.y<1.22)
       ? roomSleeve(roomGrade(p)) : roomPerson(p)`),p.onBeforeCompile=M=>{if(Object.assign(M.uniforms,s),M.uniforms.roomPivot=e.get(d)||{value:new R},M.vertexShader=bb+M.vertexShader.replace("#include <project_vertex>",`
          vec3 p=transpose(roomRotation)*((modelMatrix*vec4(transformed,1.)).xyz-roomOrigin);
          vec3 dressed=${b};
          vec4 mvPosition=viewMatrix*vec4(roomRotation*dressed+roomOrigin,1.);
          gl_Position=projectionMatrix*mvPosition;
        `),g==="cloth"){let T=`varying vec3 beforeFit;
`;M.vertexShader=T+M.vertexShader.replace("vec3 dressed=","beforeFit=mat3(viewMatrix)*roomRotation*p; vec3 dressed="),M.fragmentShader=T+M.fragmentShader.replace("#include <normal_fragment_maps>",`
            #include <normal_fragment_maps>
            vec3 oldFace=cross(dFdx(beforeFit),dFdy(beforeFit));
            vec3 newFace=cross(dFdx(vViewPosition),dFdy(vViewPosition));
            if(min(dot(oldFace,oldFace),dot(newFace,newFace))>1.e-18){
              normal=normalize(normal+0.8*(normalize(newFace)-normalize(oldFace)));
            }
          `)}},p.customProgramCacheKey=()=>String(l)+b,t.add(p)}),Xa(a)}let i=new Le;function r(a,l,c,h,u,d){let{neck:f}=h,{hips:m}=a;s.roomRotation.value.setFromMatrix4(i.makeRotationY(u)),s.roomOrigin.value.copy(c.group.position),s.roomNeck.value=f,s.roomHips.value=Tt.clamp(m/100,.84,1.18);let[g,A,p]=h.rings;s.bodyChest.value.set(g.bx/.11,g.bz/.1,g.offset),s.bodyWaist.value.set(A.bx/.125,A.bz/.095,A.offset),s.bodyHip.value.set(p.bx/.15,p.bz/.11,p.offset),s.roomY.value.set(g.y,A.y,p.y),s.roomSize.value.w=c.size.arm/l.arm;function x(y,b,M){b.value.set(y.scaleX,y.scaleZ,y.center,y.fold),M.value.set(y.front,y.back,y.arm)}if(x(g,s.roomChest,s.roomLiftC),x(A,s.roomWaist,s.roomLiftW),x(p,s.roomHip,s.roomLiftH),d){let{widths:y,below:b,length:M}=gb(l,c.size,d);return s.roomSize.value.fromArray(y),s.roomHeight.value.set(d.hem,b),M}else for(let[y,b]of c.anchors)e.get(y)?.value.copy(b).addScaledVector(o,f-1.745)}let o=new R(0,1,0);return{prepare:n,select:r,pivots:e,badgeOffset:s.badgeOffset.value}}var Hs=document.querySelector("canvas"),ih=document.querySelector("#status"),qd=document.querySelector("#tools"),nh=Nd($e);async function xb(){let s=new Ba({canvas:Hs,antialias:!0,powerPreference:"low-power"});s.setPixelRatio(Math.min(devicePixelRatio,2)),s.toneMapping=Jo,s.toneMappingExposure=.84,s.shadowMap.enabled=!0,s.shadowMap.type=Pr,s.shadowMap.autoUpdate=!1;let e=new Di,t=new Ct(34,1,.035,180),n=new ks(s),i=new Va;e.environment=n.fromScene(i,.06).texture,e.environmentIntensity=.58,i.dispose(),n.dispose(),e.fog=new dr("#c59483",.031);let r=new za().setMeshoptDecoder(Td),o=new xi("#ffb569",4.2);o.position.set(2.8,3.45,-8),o.castShadow=!0,Object.assign(o.shadow.camera,{left:-6,right:6,bottom:-4,top:4,near:.2,far:19}),o.shadow.camera.updateProjectionMatrix(),o.shadow.mapSize.set(2048,2048),o.shadow.normalBias=.006,o.shadow.bias=-2e-4;let a=new xi("#ffdcbb",1.48);a.position.set(-1,.55,2);let l=new mn("#ffad5a",2,2);l.position.set(1.12,.27,.35);let c=new mn("#ff9942",19,5);c.position.set(-4.55,1,-5.72),e.add(new Er("#d5e3ff","#bfa680",1.05),o,a,l,c,Dd("camp",{waterfront:!0}));let[h,u,d]=await Promise.all(Qe.map(T=>r.loadAsync("./"+T))),f=zd(h),m=u.scene.getObjectByName("Hair").geometry,g=m.attributes.position;for(let T=0;T<g.count;T++){let E=g.getZ(T),I=Tt.smoothstep(-E,.008,.085);g.setZ(T,E*(1-.23*I)),g.setX(T,g.getX(T)*(1-.14*I))}m.computeVertexNormals();function A(T,E,I,S,_,P){let U={...Hr[T],gender:T,portrait:E.scene,shape:1,tone:"#bc8260"},k=Hd(f,nh[0],nh[I],"parka"),V=Wd();V.prepare(k.garment,!1);let q=k.fit(U);k.group.position.set(S,0,_),k.group.rotation.y=P,V.select(U,nh[0],k,{...q,neck:k.garment.position.y+1.745},P),k.group.traverse(z=>{z.isMesh&&(z.castShadow=!0)}),e.add(k.group)}A("woman",u,1,-.39,.11,.42),A("man",d,2,.35,-.12,-.58),s.shadowMap.needsUpdate=!0;let p=0,x=()=>{p=0,s.render(e,t)},b=bd(Hs,t,()=>{p||=requestAnimationFrame(x)});function M(){let T=Hs.clientWidth,E=Hs.clientHeight;!T||!E||(s.setSize(T,E,!1),t.aspect=T/E,b())}M(),cancelAnimationFrame(p),x(),new ResizeObserver(M).observe(Hs),qd.hidden=!1,ih.hidden=!0,document.body.classList.add("ready")}function Xd(s){console.error(s),document.body.classList.remove("ready"),qd.hidden=!0,ih.hidden=!1,ih.textContent="Kunne ikke vise campingplassen i 3D. Last siden p\xE5 nytt eller \xE5pne pr\xF8verommet."}Hs.addEventListener("webglcontextlost",Xd);xb().catch(Xd);
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/

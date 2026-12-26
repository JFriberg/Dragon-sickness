(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const o of s.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(i){if(i.ep)return;i.ep=!0;const s=e(i);fetch(i.href,s)}})();/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const wf="188",rg=0,ad=1,og=2,Ac=1,ag=2,Wa=3,ho=0,hi=1,Vi=2,ia=0,Ka=1,ld=2,cd=3,hd=4,lg=5,Ko=100,cg=101,hg=102,ug=103,fg=104,dg=200,pg=201,mg=202,gg=203,Rp=204,kp=205,vg=206,xg=207,_g=208,Mg=209,yg=210,wg=211,bg=212,Sg=213,Ag=214,Au=0,Eu=1,Tu=2,al=3,Ru=4,ku=5,Cu=6,Lu=7,Cp=0,Eg=1,Tg=2,ar=0,Lp=1,Pp=2,Dp=3,Ip=4,Np=5,Up=6,Fp=7,zp=300,Nr=301,uo=302,Ec=303,Tc=304,Pu=1e3,bs=1001,Du=1002,wn=1003,bh=1004,ud=1005,ni=1006,Rg=1007,ma=1008,Pi=1009,Op=1010,Bp=1011,ll=1012,bf=1013,Cs=1014,Di=1015,Ls=1016,Sf=1017,Af=1018,ga=1020,Gp=35902,Hp=35899,Vp=1021,Wp=1022,Ss=1023,dr=1026,nr=1027,ch=1028,Ef=1029,fo=1030,Tf=1031,Rf=1033,Rc=33776,kc=33777,Cc=33778,Lc=33779,Iu=35840,Nu=35841,Uu=35842,Fu=35843,zu=36196,Ou=37492,Bu=37496,Gu=37488,Hu=37489,Wc=37490,Vu=37491,Wu=37808,Xu=37809,qu=37810,Yu=37811,$u=37812,Ku=37813,Zu=37814,Ju=37815,Qu=37816,ju=37817,tf=37818,ef=37819,nf=37820,sf=37821,rf=36492,of=36494,af=36495,lf=36283,cf=36284,Xc=36285,hf=36286,kg=3200,fd=0,Cg=1,Cr="",Bi="srgb",qc="srgb-linear",Yc="linear",Ze="srgb",Sh=7680,Lg=519,Pg=512,Dg=513,Ig=514,Xp=515,Ng=516,Ug=517,qp=518,Yp=519,Fg=35044,$c=35048,Ur="300 es",as=2e3,Kc=2001;function zg(r){for(let t=r.length-1;t>=0;--t)if(r[t]>=65535)return!0;return!1}function Zc(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function Og(){const r=Zc("canvas");return r.style.display="block",r}const dd={};function pd(...r){const t="THREE."+r.shift();console.log(t,...r)}function $p(r){const t=r[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=r[1];e&&e.isStackTrace?r[0]+=" "+e.getLocation():r[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return r}function ue(...r){r=$p(r);const t="THREE."+r.shift();{const e=r[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...r)}}function Ve(...r){r=$p(r);const t="THREE."+r.shift();{const e=r[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...r)}}function or(...r){const t=r.join(" ");t in dd||(dd[t]=!0,ue(...r))}function Bg(r,t,e){return new Promise(function(n,i){function s(){switch(r.clientWaitSync(t,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:i();break;case r.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:n()}}setTimeout(s,e)})}const Gg={[Au]:Au,[Tu]:Cu,[Ru]:Ru,[al]:ku,[Eu]:Eu,[Cu]:Tu,[Lu]:Lu,[ku]:al};class vo{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let s=0,o=i.length;s<o;s++)i[s].call(this,t);t.target=null}}}const Jn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let md=1234567;const Za=Math.PI/180,cl=180/Math.PI;function Aa(){const r=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Jn[r&255]+Jn[r>>8&255]+Jn[r>>16&255]+Jn[r>>24&255]+"-"+Jn[t&255]+Jn[t>>8&255]+"-"+Jn[t>>16&15|64]+Jn[t>>24&255]+"-"+Jn[e&63|128]+Jn[e>>8&255]+"-"+Jn[e>>16&255]+Jn[e>>24&255]+Jn[n&255]+Jn[n>>8&255]+Jn[n>>16&255]+Jn[n>>24&255]).toLowerCase()}function Ae(r,t,e){return Math.max(t,Math.min(e,r))}function kf(r,t){return(r%t+t)%t}function Hg(r,t,e,n,i){return n+(r-t)*(i-n)/(e-t)}function Vg(r,t,e){return r!==t?(e-r)/(t-r):0}function Ja(r,t,e){return(1-e)*r+e*t}function Wg(r,t,e,n){return Ja(r,t,1-Math.exp(-e*n))}function Xg(r,t=1){return t-Math.abs(kf(r,t*2)-t)}function qg(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*(3-2*r))}function Yg(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*r*(r*(r*6-15)+10))}function $g(r,t){return r+Math.floor(Math.random()*(t-r+1))}function Kg(r,t){return r+Math.random()*(t-r)}function Zg(r){return r*(.5-Math.random())}function Jg(r){r!==void 0&&(md=r);let t=md+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Qg(r){return r*Za}function jg(r){return r*cl}function t1(r){return r>0&&Number.isInteger(r)&&2**Math.round(Math.log2(r))===r}function e1(r){return Math.pow(2,Math.ceil(Math.log2(r)))}function Jc(r){return Math.pow(2,Math.floor(Math.log2(r)))}function n1(r,t,e,n,i){const s=Math.cos,o=Math.sin,a=s(e/2),l=o(e/2),c=s((t+n)/2),h=o((t+n)/2),u=s((t-n)/2),f=o((t-n)/2),d=s((n-t)/2),p=o((n-t)/2);switch(i){case"XYX":r.set(a*h,l*u,l*f,a*c);break;case"YZY":r.set(l*f,a*h,l*u,a*c);break;case"ZXZ":r.set(l*u,l*f,a*h,a*c);break;case"XZX":r.set(a*h,l*p,l*d,a*c);break;case"YXY":r.set(l*d,a*h,l*p,a*c);break;case"ZYZ":r.set(l*p,l*d,a*h,a*c);break;default:ue("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Cf(r){switch(r.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Kp(r,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return r;const e=Cf(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(r/e,-1)}function Zp(r,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return r;const e=Cf(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(r*e)}const Pc={DEG2RAD:Za,RAD2DEG:cl,generateUUID:Aa,clamp:Ae,euclideanModulo:kf,mapLinear:Hg,inverseLerp:Vg,lerp:Ja,damp:Wg,pingpong:Xg,smoothstep:qg,smootherstep:Yg,randInt:$g,randFloat:Kg,randFloatSpread:Zg,seededRandom:Jg,degToRad:Qg,radToDeg:jg,isPowerOfTwo:t1,ceilPowerOfTwo:e1,floorPowerOfTwo:Jc,setQuaternionFromProperEuler:n1,normalize:Zp,denormalize:Kp};class de{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Ae(this.x,t.x,e.x),this.y=Ae(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Ae(this.x,t,e),this.y=Ae(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,o=this.y-t.y;return this.x=s*n-o*i+t.x,this.y=s*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class xo{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,o,a){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],f=s[o+0],d=s[o+1],p=s[o+2],g=s[o+3];if(u!==g||l!==f||c!==d||h!==p){let m=l*f+c*d+h*p+u*g;m<0&&(f=-f,d=-d,p=-p,g=-g,m=-m);let v=1-a;if(m<.9995){const _=Math.acos(m),y=Math.sin(_);v=Math.sin(v*_)/y,a=Math.sin(a*_)/y,l=l*v+f*a,c=c*v+d*a,h=h*v+p*a,u=u*v+g*a}else{l=l*v+f*a,c=c*v+d*a,h=h*v+p*a,u=u*v+g*a;const _=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=_,c*=_,h*=_,u*=_}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,s,o){const a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=s[o],f=s[o+1],d=s[o+2],p=s[o+3];return t[e]=a*p+h*u+l*d-c*f,t[e+1]=l*p+h*f+c*u-a*d,t[e+2]=c*p+h*d+a*f-l*u,t[e+3]=h*p-a*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,s=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),u=a(s/2),f=l(n/2),d=l(i/2),p=l(s/2);switch(o){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:ue("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],s=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(s-c)*d,this._z=(o-i)*d}else if(n>a&&n>u){const d=2*Math.sqrt(1+n-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+o)/d,this._z=(s+c)/d}else if(a>u){const d=2*Math.sqrt(1+a-n-u);this._w=(s-c)/d,this._x=(i+o)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+u-n-a);this._w=(o-i)/d,this._x=(s+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ae(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,s=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+i*c-s*l,this._y=i*h+o*l+s*a-n*c,this._z=s*h+o*c+n*l-i*a,this._w=o*h-n*a-i*l-s*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,s=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,i=-i,s=-s,o=-o,a=-a);let l=1-e;if(a<.9995){const c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+s*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+s*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class B{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(gd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(gd.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,s=t.elements,o=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*o,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*o,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,s=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*i-a*n),h=2*(a*e-s*i),u=2*(s*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-s*u,this.z=i+l*u+s*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Ae(this.x,t.x,e.x),this.y=Ae(this.y,t.y,e.y),this.z=Ae(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Ae(this.x,t,e),this.y=Ae(this.y,t,e),this.z=Ae(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,s=t.z,o=e.x,a=e.y,l=e.z;return this.x=i*l-s*a,this.y=s*o-n*l,this.z=n*a-i*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ah.copy(this).projectOnVector(t),this.sub(Ah)}reflect(t){return this.sub(Ah.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ah=new B,gd=new xo;class xe{static{this.prototype.isMatrix3=!0}constructor(t,e,n,i,s,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,o,a,l,c)}set(t,e,n,i,s,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=s,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,s=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],g=i[0],m=i[3],v=i[6],_=i[1],y=i[4],b=i[7],w=i[2],M=i[5],x=i[8];return s[0]=o*g+a*_+l*w,s[3]=o*m+a*y+l*M,s[6]=o*v+a*b+l*x,s[1]=c*g+h*_+u*w,s[4]=c*m+h*y+u*M,s[7]=c*v+h*b+u*x,s[2]=f*g+d*_+p*w,s[5]=f*m+d*y+p*M,s[8]=f*v+d*b+p*x,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*s*h+n*a*l+i*s*c-i*o*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,f=a*l-h*s,d=c*s-o*l,p=e*u+n*f+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/p;return t[0]=u*g,t[1]=(i*c-h*n)*g,t[2]=(a*n-i*o)*g,t[3]=f*g,t[4]=(h*e-i*l)*g,t[5]=(i*s-a*e)*g,t[6]=d*g,t[7]=(n*l-c*e)*g,t[8]=(o*e-n*s)*g,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,o,a){const l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-i*c,i*l,-i*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return or("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Eh.makeScale(t,e)),this}rotate(t){return or("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Eh.makeRotation(-t)),this}translate(t,e){return or("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Eh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Eh=new xe,vd=new xe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),xd=new xe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function i1(){const r={enabled:!0,workingColorSpace:qc,spaces:{},convert:function(i,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===Ze&&(i.r=lr(i.r),i.g=lr(i.g),i.b=lr(i.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ze&&(i.r=sa(i.r),i.g=sa(i.g),i.b=sa(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Cr?Yc:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,o){return i.copy(this.spaces[o].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[qc]:{primaries:t,whitePoint:n,transfer:Yc,toXYZ:vd,fromXYZ:xd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Bi},outputColorSpaceConfig:{drawingBufferColorSpace:Bi}},[Bi]:{primaries:t,whitePoint:n,transfer:Ze,toXYZ:vd,fromXYZ:xd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Bi}}}),r}const Ie=i1();function lr(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function sa(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}let So;class s1{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{So===void 0&&(So=Zc("canvas")),So.width=t.width,So.height=t.height;const i=So.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=So}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Zc("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let o=0;o<s.length;o++)s[o]=lr(s[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(lr(e[n]/255)*255):e[n]=lr(e[n]);return{data:e,width:t.width,height:t.height}}else return ue("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let r1=0;class Lf{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:r1++}),this.uuid=Aa(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?s.push(Th(i[o].image)):s.push(Th(i[o]))}else s=Th(i);n.url=s}return e||(t.images[this.uuid]=n),n}}function Th(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?s1.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(ue("Texture: Unable to serialize Texture."),{})}let o1=0;const Rh=new B;class ui extends vo{constructor(t=ui.DEFAULT_IMAGE,e=ui.DEFAULT_MAPPING,n=bs,i=bs,s=ni,o=ma,a=Ss,l=Pi,c=ui.DEFAULT_ANISOTROPY,h=Cr){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:o1++}),this.uuid=Aa(),this.name="",this.source=new Lf(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new de(0,0),this.repeat=new de(1,1),this.center=new de(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new xe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Rh).x}get height(){return this.source.getSize(Rh).y}get depth(){return this.source.getSize(Rh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){ue(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){ue(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==zp)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Pu:t.x=t.x-Math.floor(t.x);break;case bs:t.x=t.x<0?0:1;break;case Du:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Pu:t.y=t.y-Math.floor(t.y);break;case bs:t.y=t.y<0?0:1;break;case Du:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}ui.DEFAULT_IMAGE=null;ui.DEFAULT_MAPPING=zp;ui.DEFAULT_ANISOTROPY=1;class dn{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,s=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i+o[12]*s,this.y=o[1]*e+o[5]*n+o[9]*i+o[13]*s,this.z=o[2]*e+o[6]*n+o[10]*i+o[14]*s,this.w=o[3]*e+o[7]*n+o[11]*i+o[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){const e=Ae(t.w,-1,1);this.w=2*Math.acos(e);const n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s;const l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],g=l[2],m=l[6],v=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-g)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+g)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+v-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const y=(c+1)/2,b=(d+1)/2,w=(v+1)/2,M=(h+f)/4,x=(u+g)/4,S=(p+m)/4;return y>b&&y>w?y<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(y),i=M/n,s=x/n):b>w?b<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(b),n=M/i,s=S/i):w<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(w),n=x/s,i=S/s),this.set(n,i,s,e),this}let _=Math.sqrt((m-p)*(m-p)+(u-g)*(u-g)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(m-p)/_,this.y=(u-g)/_,this.z=(f-h)/_,this.w=Math.acos((c+d+v-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Ae(this.x,t.x,e.x),this.y=Ae(this.y,t.y,e.y),this.z=Ae(this.z,t.z,e.z),this.w=Ae(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Ae(this.x,t,e),this.y=Ae(this.y,t,e),this.z=Ae(this.z,t,e),this.w=Ae(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class a1 extends vo{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ni,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new dn(0,0,t,e),this.scissorTest=!1,this.viewport=new dn(0,0,t,e),this.textures=[];const i=n.count;for(let s=0;s<i;s++)this.textures[s]=new ui({width:t,height:e,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:ni,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,o=this.textures.length;s<o;s++){const a=this.textures[s],l=a.images?a.images[0]:a.image;l.width=t,l.height=e,l.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}const i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=t,i.image.height=e,i.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new Lf(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Rs extends a1{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Jp extends ui{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=wn,this.minFilter=wn,this.wrapR=bs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Qp extends ui{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=wn,this.minFilter=wn,this.wrapR=bs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}class Xe{static{this.prototype.isMatrix4=!0}constructor(t,e,n,i,s,o,a,l,c,h,u,f,d,p,g,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,o,a,l,c,h,u,f,d,p,g,m)}set(t,e,n,i,s,o,a,l,c,h,u,f,d,p,g,m){const v=this.elements;return v[0]=t,v[4]=e,v[8]=n,v[12]=i,v[1]=s,v[5]=o,v[9]=a,v[13]=l,v[2]=c,v[6]=h,v[10]=u,v[14]=f,v[3]=d,v[7]=p,v[11]=g,v[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Xe().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,n=t.elements,i=1/Ao.setFromMatrixColumn(t,0).length(),s=1/Ao.setFromMatrixColumn(t,1).length(),o=1/Ao.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,s=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){const f=o*h,d=o*u,p=a*h,g=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+p*c,e[5]=f-g*c,e[9]=-a*l,e[2]=g-f*c,e[6]=p+d*c,e[10]=o*l}else if(t.order==="YXZ"){const f=l*h,d=l*u,p=c*h,g=c*u;e[0]=f+g*a,e[4]=p*a-d,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-p,e[6]=g+f*a,e[10]=o*l}else if(t.order==="ZXY"){const f=l*h,d=l*u,p=c*h,g=c*u;e[0]=f-g*a,e[4]=-o*u,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*h,e[9]=g-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const f=o*h,d=o*u,p=a*h,g=a*u;e[0]=l*h,e[4]=p*c-d,e[8]=f*c+g,e[1]=l*u,e[5]=g*c+f,e[9]=d*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const f=o*l,d=o*c,p=a*l,g=a*c;e[0]=l*h,e[4]=g-f*u,e[8]=p*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=d*u+p,e[10]=f-g*u}else if(t.order==="XZY"){const f=o*l,d=o*c,p=a*l,g=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+g,e[5]=o*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=a*h,e[10]=g*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(l1,t,c1)}lookAt(t,e,n){const i=this.elements;return wi.subVectors(t,e),wi.lengthSq()===0&&(wi.z=1),wi.normalize(),Mr.crossVectors(n,wi),Mr.lengthSq()===0&&(Math.abs(n.z)===1?wi.x+=1e-4:wi.z+=1e-4,wi.normalize(),Mr.crossVectors(n,wi)),Mr.normalize(),Ml.crossVectors(wi,Mr),i[0]=Mr.x,i[4]=Ml.x,i[8]=wi.x,i[1]=Mr.y,i[5]=Ml.y,i[9]=wi.y,i[2]=Mr.z,i[6]=Ml.z,i[10]=wi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,s=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],g=n[6],m=n[10],v=n[14],_=n[3],y=n[7],b=n[11],w=n[15],M=i[0],x=i[4],S=i[8],R=i[12],E=i[1],C=i[5],L=i[9],P=i[13],U=i[2],N=i[6],X=i[10],I=i[14],q=i[3],Y=i[7],J=i[11],dt=i[15];return s[0]=o*M+a*E+l*U+c*q,s[4]=o*x+a*C+l*N+c*Y,s[8]=o*S+a*L+l*X+c*J,s[12]=o*R+a*P+l*I+c*dt,s[1]=h*M+u*E+f*U+d*q,s[5]=h*x+u*C+f*N+d*Y,s[9]=h*S+u*L+f*X+d*J,s[13]=h*R+u*P+f*I+d*dt,s[2]=p*M+g*E+m*U+v*q,s[6]=p*x+g*C+m*N+v*Y,s[10]=p*S+g*L+m*X+v*J,s[14]=p*R+g*P+m*I+v*dt,s[3]=_*M+y*E+b*U+w*q,s[7]=_*x+y*C+b*N+w*Y,s[11]=_*S+y*L+b*X+w*J,s[15]=_*R+y*P+b*I+w*dt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],g=t[7],m=t[11],v=t[15],_=l*d-c*f,y=a*d-c*u,b=a*f-l*u,w=o*d-c*h,M=o*f-l*h,x=o*u-a*h;return e*(g*_-m*y+v*b)-n*(p*_-m*w+v*M)+i*(p*y-g*w+v*x)-s*(p*b-g*M+m*x)}determinantAffine(){const t=this.elements,e=t[0],n=t[4],i=t[8],s=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-n*(s*h-a*l)+i*(s*c-o*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],g=t[13],m=t[14],v=t[15],_=e*a-n*o,y=e*l-i*o,b=e*c-s*o,w=n*l-i*a,M=n*c-s*a,x=i*c-s*l,S=h*g-u*p,R=h*m-f*p,E=h*v-d*p,C=u*m-f*g,L=u*v-d*g,P=f*v-d*m,U=_*P-y*L+b*C+w*E-M*R+x*S;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const N=1/U;return t[0]=(a*P-l*L+c*C)*N,t[1]=(i*L-n*P-s*C)*N,t[2]=(g*x-m*M+v*w)*N,t[3]=(f*M-u*x-d*w)*N,t[4]=(l*E-o*P-c*R)*N,t[5]=(e*P-i*E+s*R)*N,t[6]=(m*b-p*x-v*y)*N,t[7]=(h*x-f*b+d*y)*N,t[8]=(o*L-a*E+c*S)*N,t[9]=(n*E-e*L-s*S)*N,t[10]=(p*M-g*b+v*_)*N,t[11]=(u*b-h*M-d*_)*N,t[12]=(a*R-o*C-l*S)*N,t[13]=(e*C-n*R+i*S)*N,t[14]=(g*y-p*w-m*_)*N,t[15]=(h*w-u*y+f*_)*N,this}scale(t){const e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),s=1-n,o=t.x,a=t.y,l=t.z,c=s*o,h=s*a;return this.set(c*o+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*o,0,c*l-i*a,h*l+i*o,s*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,o){return this.set(1,n,s,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,s=e._x,o=e._y,a=e._z,l=e._w,c=s+s,h=o+o,u=a+a,f=s*c,d=s*h,p=s*u,g=o*h,m=o*u,v=a*u,_=l*c,y=l*h,b=l*u,w=n.x,M=n.y,x=n.z;return i[0]=(1-(g+v))*w,i[1]=(d+b)*w,i[2]=(p-y)*w,i[3]=0,i[4]=(d-b)*M,i[5]=(1-(f+v))*M,i[6]=(m+_)*M,i[7]=0,i[8]=(p+y)*x,i[9]=(m-_)*x,i[10]=(1-(f+g))*x,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];const s=this.determinantAffine();if(s===0)return n.set(1,1,1),e.identity(),this;let o=Ao.set(i[0],i[1],i[2]).length();const a=Ao.set(i[4],i[5],i[6]).length(),l=Ao.set(i[8],i[9],i[10]).length();s<0&&(o=-o),Qi.copy(this);const c=1/o,h=1/a,u=1/l;return Qi.elements[0]*=c,Qi.elements[1]*=c,Qi.elements[2]*=c,Qi.elements[4]*=h,Qi.elements[5]*=h,Qi.elements[6]*=h,Qi.elements[8]*=u,Qi.elements[9]*=u,Qi.elements[10]*=u,e.setFromRotationMatrix(Qi),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,i,s,o,a=as,l=!1){const c=this.elements,h=2*s/(e-t),u=2*s/(n-i),f=(e+t)/(e-t),d=(n+i)/(n-i);let p,g;if(l)p=s/(o-s),g=o*s/(o-s);else if(a===as)p=-(o+s)/(o-s),g=-2*o*s/(o-s);else if(a===Kc)p=-o/(o-s),g=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,s,o,a=as,l=!1){const c=this.elements,h=2/(e-t),u=2/(n-i),f=-(e+t)/(e-t),d=-(n+i)/(n-i);let p,g;if(l)p=1/(o-s),g=o/(o-s);else if(a===as)p=-2/(o-s),g=-(o+s)/(o-s);else if(a===Kc)p=-1/(o-s),g=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Ao=new B,Qi=new Xe,l1=new B(0,0,0),c1=new B(1,1,1),Mr=new B,Ml=new B,wi=new B,_d=new Xe,Md=new xo;class pr{constructor(t=0,e=0,n=0,i=pr.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,s=i[0],o=i[4],a=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(Ae(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ae(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Ae(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Ae(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Ae(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-Ae(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:ue("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return _d.makeRotationFromQuaternion(t),this.setFromRotationMatrix(_d,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Md.setFromEuler(this),this.setFromQuaternion(Md,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}pr.DEFAULT_ORDER="XYZ";class jp{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let h1=0;const yd=new B,Eo=new xo,Fs=new Xe,yl=new B,La=new B,u1=new B,f1=new xo,wd=new B(1,0,0),bd=new B(0,1,0),Sd=new B(0,0,1),Ad={type:"added"},d1={type:"removed"},To={type:"childadded",child:null},kh={type:"childremoved",child:null};let Ch=!0,Lh=!0;class vr extends vo{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:h1++}),this.uuid=Aa(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=vr.DEFAULT_UP.clone();const t=new B,e=new pr,n=new xo,i=new B(1,1,1);function s(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Xe},normalMatrix:{value:new xe}}),this.matrix=new Xe,this.matrixWorld=new Xe,this.matrixAutoUpdate=Ch,this.matrixWorldAutoUpdate=Lh,this.matrixWorldNeedsUpdate=!1,this.layers=new jp,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Eo.setFromAxisAngle(t,e),this.quaternion.multiply(Eo),this}rotateOnWorldAxis(t,e){return Eo.setFromAxisAngle(t,e),this.quaternion.premultiply(Eo),this}rotateX(t){return this.rotateOnAxis(wd,t)}rotateY(t){return this.rotateOnAxis(bd,t)}rotateZ(t){return this.rotateOnAxis(Sd,t)}translateOnAxis(t,e){return yd.copy(t).applyQuaternion(this.quaternion),this.position.add(yd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(wd,t)}translateY(t){return this.translateOnAxis(bd,t)}translateZ(t){return this.translateOnAxis(Sd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Fs.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?yl.copy(t):yl.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),La.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Fs.lookAt(La,yl,this.up):Fs.lookAt(yl,La,this.up),this.quaternion.setFromRotationMatrix(Fs),i&&(Fs.extractRotation(i.matrixWorld),Eo.setFromRotationMatrix(Fs),this.quaternion.premultiply(Eo.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ve("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ad),To.child=t,this.dispatchEvent(To),To.child=null):Ve("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(d1),kh.child=t,this.dispatchEvent(kh),kh.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Fs.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Fs.multiply(t.parent.matrixWorld)),t.applyMatrix4(Fs),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ad),To.child=t,this.dispatchEvent(To),To.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(La,t,u1),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(La,f1,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,n=t.y,i=t.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*n-s[8]*i,s[13]+=n-s[1]*e-s[5]*n-s[9]*i,s[14]+=i-s[2]*e-s[6]*n-s[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){const s=this.children;for(let o=0,a=s.length;o<a;o++)s[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];s(t.shapes,u)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(t.materials,this.material[l]));i.material=a}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];i.animations.push(s(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return or('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ch}static set DEFAULT_MATRIX_AUTO_UPDATE(t){or('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ch=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return or('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Lh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){or('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Lh=t}}vr.DEFAULT_UP=new B(0,1,0);class ao extends vr{constructor(){super(),this.isGroup=!0,this.type="Group"}}const p1={type:"move"};class Ph{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ao,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ao,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ao,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,s=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const g of t.hand.values()){const m=e.getJointPose(g,n),v=this._getHandJoint(c,g);m!==null&&(v.matrix.fromArray(m.transform.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale),v.matrixWorldNeedsUpdate=!0,v.jointRadius=m.radius),v.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(p1)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ao;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const tm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ji={h:0,s:0,l:0},Vr={h:0,s:0,l:0};function Dh(r,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?r+(t-r)*6*e:e<1/2?t:e<2/3?r+(t-r)*6*(2/3-e):r}class ee{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Bi){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ie.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=Ie.workingColorSpace){return this.r=t,this.g=e,this.b=n,Ie.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=Ie.workingColorSpace){if(t=kf(t,1),e=Ae(e,0,1),n=Ae(n,0,1),e===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+e):n+e-n*e,o=2*n-s;this.r=Dh(o,s,t+1/3),this.g=Dh(o,s,t),this.b=Dh(o,s,t-1/3)}return Ie.colorSpaceToWorking(this,i),this}setStyle(t,e=Bi){function n(s){s!==void 0&&parseFloat(s)<1&&ue("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,e);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:ue("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=i[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(s,16),e);ue("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Bi){const n=tm[t.toLowerCase()];return n!==void 0?this.setHex(n,e):ue("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=lr(t.r),this.g=lr(t.g),this.b=lr(t.b),this}copyLinearToSRGB(t){return this.r=sa(t.r),this.g=sa(t.g),this.b=sa(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Bi){return Ie.workingToColorSpace(Qn.copy(this),t),Math.round(Ae(Qn.r*255,0,255))*65536+Math.round(Ae(Qn.g*255,0,255))*256+Math.round(Ae(Qn.b*255,0,255))}getHexString(t=Bi){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ie.workingColorSpace){Ie.workingToColorSpace(Qn.copy(this),e);const n=Qn.r,i=Qn.g,s=Qn.b,o=Math.max(n,i,s),a=Math.min(n,i,s);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(i-s)/u+(i<s?6:0);break;case i:l=(s-n)/u+2;break;case s:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Ie.workingColorSpace){return Ie.workingToColorSpace(Qn.copy(this),e),t.r=Qn.r,t.g=Qn.g,t.b=Qn.b,t}getStyle(t=Bi){Ie.workingToColorSpace(Qn.copy(this),t);const e=Qn.r,n=Qn.g,i=Qn.b;return t!==Bi?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ji),this.setHSL(ji.h+t,ji.s+e,ji.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ji),t.getHSL(Vr),ji.s===0&&(ji.h=Vr.h),Vr.s===0&&(Vr.h=ji.h);const n=Ja(ji.h,Vr.h,e),i=Ja(ji.s,Vr.s,e),s=Ja(ji.l,Vr.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Qn=new ee;ee.NAMES=tm;class m1 extends vr{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new pr,this.environmentIntensity=1,this.environmentRotation=new pr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const ts=new B,zs=new B,Ih=new B,Os=new B,Ro=new B,ko=new B,Ed=new B,Nh=new B,Uh=new B,Fh=new B,zh=new dn,Oh=new dn,Bh=new dn;class Lr{constructor(t=new B,e=new B,n=new B){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),ts.subVectors(t,e),i.cross(ts);const s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(t,e,n,i,s){ts.subVectors(i,e),zs.subVectors(n,e),Ih.subVectors(t,e);const o=ts.dot(ts),a=ts.dot(zs),l=ts.dot(Ih),c=zs.dot(zs),h=zs.dot(Ih),u=o*c-a*a;if(u===0)return s.set(0,0,0),null;const f=1/u,d=(c*l-a*h)*f,p=(o*h-a*l)*f;return s.set(1-d-p,p,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Os)===null?!1:Os.x>=0&&Os.y>=0&&Os.x+Os.y<=1}static getInterpolation(t,e,n,i,s,o,a,l){return this.getBarycoord(t,e,n,i,Os)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Os.x),l.addScaledVector(o,Os.y),l.addScaledVector(a,Os.z),l)}static getInterpolatedAttribute(t,e,n,i,s,o){return zh.setScalar(0),Oh.setScalar(0),Bh.setScalar(0),zh.fromBufferAttribute(t,e),Oh.fromBufferAttribute(t,n),Bh.fromBufferAttribute(t,i),o.setScalar(0),o.addScaledVector(zh,s.x),o.addScaledVector(Oh,s.y),o.addScaledVector(Bh,s.z),o}static isFrontFacing(t,e,n,i){return ts.subVectors(n,e),zs.subVectors(t,e),ts.cross(zs).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ts.subVectors(this.c,this.b),zs.subVectors(this.a,this.b),ts.cross(zs).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Lr.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Lr.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return Lr.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return Lr.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Lr.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,s=this.c;let o,a;Ro.subVectors(i,n),ko.subVectors(s,n),Nh.subVectors(t,n);const l=Ro.dot(Nh),c=ko.dot(Nh);if(l<=0&&c<=0)return e.copy(n);Uh.subVectors(t,i);const h=Ro.dot(Uh),u=ko.dot(Uh);if(h>=0&&u<=h)return e.copy(i);const f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(n).addScaledVector(Ro,o);Fh.subVectors(t,s);const d=Ro.dot(Fh),p=ko.dot(Fh);if(p>=0&&d<=p)return e.copy(s);const g=d*c-l*p;if(g<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector(ko,a);const m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return Ed.subVectors(s,i),a=(u-h)/(u-h+(d-p)),e.copy(i).addScaledVector(Ed,a);const v=1/(m+g+f);return o=g*v,a=f*v,e.copy(n).addScaledVector(Ro,o).addScaledVector(ko,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class _o{constructor(t=new B(1/0,1/0,1/0),e=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(es.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(es.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=es.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=s.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,es):es.fromBufferAttribute(s,o),es.applyMatrix4(t.matrixWorld),this.expandByPoint(es);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),wl.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),wl.copy(n.boundingBox)),wl.applyMatrix4(t.matrixWorld),this.union(wl)}const i=t.children;for(let s=0,o=i.length;s<o;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,es),es.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Pa),bl.subVectors(this.max,Pa),Co.subVectors(t.a,Pa),Lo.subVectors(t.b,Pa),Po.subVectors(t.c,Pa),!Gh(g1,Co,Lo,Po,bl)))return!1;yr.subVectors(Lo,Co),wr.subVectors(Po,Lo),Wr.subVectors(Co,Po);let e=[0,-yr.z,yr.y,0,-wr.z,wr.y,0,-Wr.z,Wr.y,yr.z,0,-yr.x,wr.z,0,-wr.x,Wr.z,0,-Wr.x,-yr.y,yr.x,0,-wr.y,wr.x,0,-Wr.y,Wr.x,0];return Gh(e,Co,Lo,Po,bl)?(Sl.crossVectors(yr,wr),e=[Sl.x,Sl.y,Sl.z],Gh(e,Co,Lo,Po,bl)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,es).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(es).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Bs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Bs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Bs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Bs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Bs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Bs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Bs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Bs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Bs),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Bs=[new B,new B,new B,new B,new B,new B,new B,new B],es=new B,wl=new _o,Co=new B,Lo=new B,Po=new B,yr=new B,wr=new B,Wr=new B,Pa=new B,bl=new B,Sl=new B,Xr=new B,g1=[1,0,0,0,1,0,0,0,1];function Gh(r,t,e,n,i){for(let s=0,o=r.length-3;s<=o;s+=3){Xr.fromArray(r,s);const a=i.x*Math.abs(Xr.x)+i.y*Math.abs(Xr.y)+i.z*Math.abs(Xr.z),l=t.dot(Xr),c=e.dot(Xr),h=n.dot(Xr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const En=new B,Al=new de;let v1=0;class Fe extends vo{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:v1++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Fg,this.updateRanges=[],this.gpuType=Di,this.version=0,this._normalizationScale=t!==void 0?Cf(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Al.fromBufferAttribute(this,e),Al.applyMatrix3(t),this.setXY(e,Al.x,Al.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)En.fromBufferAttribute(this,e),En.applyMatrix3(t),this.setXYZ(e,En.x,En.y,En.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)En.fromBufferAttribute(this,e),En.applyMatrix4(t),this.setXYZ(e,En.x,En.y,En.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)En.fromBufferAttribute(this,e),En.applyNormalMatrix(t),this.setXYZ(e,En.x,En.y,En.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)En.fromBufferAttribute(this,e),En.transformDirection(t),this.setXYZ(e,En.x,En.y,En.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Kp(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):Zp(t,this.array)}}class em extends Fe{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class nm extends Fe{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class we extends Fe{constructor(t,e,n){super(new Float32Array(t),e,n)}}const x1=new _o,Da=new B,Hh=new B;class zr{constructor(t=new B,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):x1.setFromPoints(t).getCenter(n);let i=0;for(let s=0,o=t.length;s<o;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Da.subVectors(t,this.center);const e=Da.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Da,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Hh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Da.copy(t.center).add(Hh)),this.expandByPoint(Da.copy(t.center).sub(Hh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let _1=0;const Ui=new Xe,Vh=new vr,Do=new B,bi=new _o,Ia=new _o,us=new B,El=new B,Tl=new B;class tn extends vo{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_1++}),this.uuid=Aa(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(zg(t)?nm:em)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new xe().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Ui.makeRotationFromQuaternion(t),this.applyMatrix4(Ui),this}rotateX(t){return Ui.makeRotationX(t),this.applyMatrix4(Ui),this}rotateY(t){return Ui.makeRotationY(t),this.applyMatrix4(Ui),this}rotateZ(t){return Ui.makeRotationZ(t),this.applyMatrix4(Ui),this}translate(t,e,n){return Ui.makeTranslation(t,e,n),this.applyMatrix4(Ui),this}scale(t,e,n){return Ui.makeScale(t,e,n),this.applyMatrix4(Ui),this}lookAt(t){return Vh.lookAt(t),Vh.updateMatrix(),this.applyMatrix4(Vh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Do).negate(),this.translate(Do.x,Do.y,Do.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,s=t.length;i<s;i++){const o=t[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new we(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&ue("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _o);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ve("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const s=e[n];bi.setFromBufferAttribute(s),this.morphTargetsRelative?(El.addVectors(this.boundingBox.min,bi.min),Tl.addVectors(this.boundingBox.max,bi.max),this.boundingBox.expandByPoint(El),this.boundingBox.expandByPoint(Tl)):(this.boundingBox.expandByPoint(bi.min),this.boundingBox.expandByPoint(bi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ve('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new zr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ve("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){const n=this.boundingSphere.center;if(bi.setFromBufferAttribute(t),e)for(let s=0,o=e.length;s<o;s++){const a=e[s];Ia.setFromBufferAttribute(a),this.morphTargetsRelative?(El.addVectors(bi.min,Ia.min),Tl.addVectors(bi.max,Ia.max),bi.expandByPoint(El),bi.expandByPoint(Tl)):(bi.expandByPoint(Ia.min),bi.expandByPoint(Ia.max))}bi.getCenter(n);let i=0;for(let s=0,o=t.count;s<o;s++)us.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(us));if(e)for(let s=0,o=e.length;s<o;s++){const a=e[s],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)us.fromBufferAttribute(a,c),l&&(Do.fromBufferAttribute(t,c),us.add(Do)),i=Math.max(i,n.distanceToSquared(us))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Ve('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ve("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,s=e.uv;let o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Fe(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));const a=[],l=[],c=new Uint8Array(n.count);for(let R=0;R<n.count;R++)a[R]=new B,l[R]=new B;const h=new B,u=new B,f=new B,d=new de,p=new de,g=new de,m=new B,v=new B;function _(R,E,C){c[R]=c[E]=c[C]=1,h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,E),f.fromBufferAttribute(n,C),d.fromBufferAttribute(s,R),p.fromBufferAttribute(s,E),g.fromBufferAttribute(s,C),u.sub(h),f.sub(h),p.sub(d),g.sub(d);const L=1/(p.x*g.y-g.x*p.y);isFinite(L)&&(m.copy(u).multiplyScalar(g.y).addScaledVector(f,-p.y).multiplyScalar(L),v.copy(f).multiplyScalar(p.x).addScaledVector(u,-g.x).multiplyScalar(L),a[R].add(m),a[E].add(m),a[C].add(m),l[R].add(v),l[E].add(v),l[C].add(v))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let R=0,E=y.length;R<E;++R){const C=y[R],L=C.start,P=C.count;for(let U=L,N=Math.min(t.count,L+P);U<N;U+=3)_(t.getX(U+0),t.getX(U+1),t.getX(U+2))}const b=new B,w=new B,M=new B,x=new B;function S(R){M.fromBufferAttribute(i,R),x.copy(M);const E=a[R];b.copy(E),b.sub(M.multiplyScalar(M.dot(E))).normalize(),b.lengthSq()===0&&(Math.abs(x.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(x,b).normalize()),w.crossVectors(x,E);const L=w.dot(l[R])<0?-1:1;o.setXYZW(R,b.x,b.y,b.z,L)}for(let R=0,E=n.count;R<E;++R)c[R]&&S(R);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Fe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);const i=new B,s=new B,o=new B,a=new B,l=new B,c=new B,h=new B,u=new B;if(t)for(let f=0,d=t.count;f<d;f+=3){const p=t.getX(f+0),g=t.getX(f+1),m=t.getX(f+2);i.fromBufferAttribute(e,p),s.fromBufferAttribute(e,g),o.fromBufferAttribute(e,m),h.subVectors(o,s),u.subVectors(i,s),h.cross(u),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)i.fromBufferAttribute(e,f+0),s.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,s),u.subVectors(i,s),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)us.fromBufferAttribute(t,e),us.normalize(),t.setXYZ(e,us.x,us.y,us.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h);let d=0,p=0;for(let g=0,m=l.length;g<m;g++){a.isInterleavedBufferAttribute?d=l[g]*a.data.stride+a.offset:d=l[g]*h;for(let v=0;v<h;v++)f[p++]=c[d++]}return new Fe(f,h,u)}if(this.index===null)return ue("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new tn,n=this.index.array,i=this.attributes;for(const a in i){const l=i[a],c=t(l,n);e.setAttribute(a,c)}const s=this.morphAttributes;for(const a in s){const l=[],c=s[a];for(let h=0,u=c.length;h<u;h++){const f=c[h],d=t(f,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){const d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(i[l]=h,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const s=t.morphAttributes;for(const c in s){const h=[],u=s[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Wh=new B,M1=new B,y1=new xe;class Ar{constructor(t=new B(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=Wh.subVectors(n,e).cross(M1.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){const i=t.delta(Wh),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/s;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(i,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||y1.getNormalMatrix(t),i=this.coplanarPoint(Wh).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let w1=0;class hh extends vo{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:w1++}),this.uuid=Aa(),this.name="",this.type="Material",this.blending=Ka,this.side=ho,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Rp,this.blendDst=kp,this.blendEquation=Ko,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ee(0,0,0),this.blendAlpha=0,this.depthFunc=al,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Lg,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Sh,this.stencilZFail=Sh,this.stencilZPass=Sh,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){ue(`Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){ue(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){const o=[];for(const a in s){const l=s[a];delete l.metadata,o.push(l)}return o}if(e){const s=i(t.textures),o=i(t.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ee().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Ar().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new de().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new de().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}const Gs=new B,Xh=new B,Rl=new B,kl=new B;class b1{constructor(t=new B,e=new B(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Gs)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Gs.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Gs.copy(this.origin).addScaledVector(this.direction,e),Gs.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Xh.copy(t).add(e).multiplyScalar(.5),Rl.copy(e).sub(t).normalize(),kl.copy(this.origin).sub(Xh);const s=t.distanceTo(e)*.5,o=-this.direction.dot(Rl),a=kl.dot(this.direction),l=-kl.dot(Rl),c=kl.lengthSq(),h=Math.abs(1-o*o);let u,f,d,p;if(h>0)if(u=o*l-a,f=o*a-l,p=s*h,u>=0)if(f>=-p)if(f<=p){const g=1/h;u*=g,f*=g,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=s,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-s,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-o*s+a)),f=u>0?-s:Math.min(Math.max(-s,-l),s),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-s,-l),s),d=f*(f+2*l)+c):(u=Math.max(0,-(o*s+a)),f=u>0?s:Math.min(Math.max(-s,-l),s),d=-u*u+f*(f+2*l)+c);else f=o>0?-s:s,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Xh).addScaledVector(Rl,f),d}intersectSphere(t,e){if(t.radius<0)return null;Gs.subVectors(t.center,this.origin);const n=Gs.dot(this.direction),i=Gs.dot(Gs)-n*n,s=t.radius*t.radius;if(i>s)return null;const o=Math.sqrt(s-i),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,i=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,i=(t.min.x-f.x)*c),h>=0?(s=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(s=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||s>i||((s>n||isNaN(n))&&(n=s),(o<i||isNaN(i))&&(i=o),u>=0?(a=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Gs)!==null}intersectTriangle(t,e,n,i,s){const o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=t.x-o.x,f=t.y-o.y,d=t.z-o.z,p=e.x-o.x,g=e.y-o.y,m=e.z-o.z,v=n.x-o.x,_=n.y-o.y,y=n.z-o.z,b=Math.abs(l),w=Math.abs(c),M=Math.abs(h);let x,S,R,E,C,L,P,U,N,X,I,q;if(b>=w&&b>=M?(R=l,L=u,N=p,q=v,l>=0?(x=c,S=h,E=f,C=d,P=g,U=m,X=_,I=y):(x=h,S=c,E=d,C=f,P=m,U=g,X=y,I=_)):w>=M?(R=c,L=f,N=g,q=_,c>=0?(x=h,S=l,E=d,C=u,P=m,U=p,X=y,I=v):(x=l,S=h,E=u,C=d,P=p,U=m,X=v,I=y)):(R=h,L=d,N=m,q=y,h>=0?(x=l,S=c,E=u,C=f,P=p,U=g,X=v,I=_):(x=c,S=l,E=f,C=u,P=g,U=p,X=_,I=v)),R===0)return null;const Y=x/R,J=S/R,dt=1/R,it=E-Y*L,Mt=C-J*L,K=P-Y*N,ot=U-J*N,H=X-Y*q,pt=I-J*q,at=H*ot-pt*K,Et=it*pt-Mt*H,re=K*Mt-ot*it;if(i){if(at<0||Et<0||re<0)return null}else if((at<0||Et<0||re<0)&&(at>0||Et>0||re>0))return null;const kt=at+Et+re;if(kt===0)return null;const Bt=dt*(at*L+Et*N+re*q);return(kt>0?Bt<0:Bt>0)?null:this.at(Bt/kt,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class S1 extends hh{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ee(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pr,this.combine=Cp,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Td=new Xe,qr=new b1,Cl=new zr,Rd=new B,Ll=new B,Pl=new B,Dl=new B,kd=new B,Cd=new B,Ld=new B,Il=new de,Nl=new de,Ul=new de,qh=new dn,Fl=new dn,Pd=new B,zl=new B;class Gn extends vr{constructor(t=new tn,e=new S1){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){const i=this.geometry,s=i.attributes[t],o=i.morphAttributes[t],a=i.morphTargetsRelative;n.fromBufferAttribute(s,e);const l=this.morphTargetInfluences;if(o&&l){Fl.setScalar(0);for(let c=0,h=o.length;c<h;c++){const u=l[c];u!==0&&(qh.fromBufferAttribute(o[c],e),a?Fl.addScaledVector(qh,u):Fl.addScaledVector(qh.sub(n),u))}n.add(Fl)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Cl.copy(n.boundingSphere),Cl.applyMatrix4(s),qr.copy(t.ray).recast(t.near),!(Cl.containsPoint(qr.origin)===!1&&(qr.intersectSphere(Cl,Rd)===null||qr.origin.distanceToSquared(Rd)>(t.far-t.near)**2))&&(Td.copy(s).invert(),qr.copy(t.ray).applyMatrix4(Td),!(n.boundingBox!==null&&qr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,qr)))}_computeIntersections(t,e,n){let i;const s=this.geometry,o=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,f=s.groups,d=s.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,g=f.length;p<g;p++){const m=f[p],v=o[m.materialIndex],_=Math.max(m.start,d.start),y=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let b=_,w=y;b<w;b+=3){const M=a.getX(b),x=a.getX(b+1),S=a.getX(b+2);i=Ol(this,v,t,n,c,h,u,M,x,S),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const p=Math.max(0,d.start),g=Math.min(a.count,d.start+d.count);for(let m=p,v=g;m<v;m+=3){const _=a.getX(m),y=a.getX(m+1),b=a.getX(m+2);i=Ol(this,o,t,n,c,h,u,_,y,b),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,g=f.length;p<g;p++){const m=f[p],v=o[m.materialIndex],_=Math.max(m.start,d.start),y=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let b=_,w=y;b<w;b+=3){const M=b,x=b+1,S=b+2;i=Ol(this,v,t,n,c,h,u,M,x,S),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const p=Math.max(0,d.start),g=Math.min(l.count,d.start+d.count);for(let m=p,v=g;m<v;m+=3){const _=m,y=m+1,b=m+2;i=Ol(this,o,t,n,c,h,u,_,y,b),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}}function A1(r,t,e,n,i,s,o,a){let l;if(t.side===hi?l=n.intersectTriangle(o,s,i,!0,a):l=n.intersectTriangle(i,s,o,t.side===ho,a),l===null)return null;zl.copy(a),zl.applyMatrix4(r.matrixWorld);const c=e.ray.origin.distanceTo(zl);return c<e.near||c>e.far?null:{distance:c,point:zl.clone(),object:r}}function Ol(r,t,e,n,i,s,o,a,l,c){r.getVertexAttribute("position",a,Ll),r.getVertexAttribute("position",l,Pl),r.getVertexAttribute("position",c,Dl);const h=A1(r,t,e,n,Ll,Pl,Dl,Pd);if(h){const u=new B;Lr.getBarycoord(Pd,Ll,Pl,Dl,u),i&&(r.getVertexAttribute("uv",a,Il),r.getVertexAttribute("uv",l,Nl),r.getVertexAttribute("uv",c,Ul),h.uv=new de().addScaledVector(Il,u.x).addScaledVector(Nl,u.y).addScaledVector(Ul,u.z)),s&&(r.getVertexAttribute("uv1",a,Il),r.getVertexAttribute("uv1",l,Nl),r.getVertexAttribute("uv1",c,Ul),h.uv1=new de().addScaledVector(Il,u.x).addScaledVector(Nl,u.y).addScaledVector(Ul,u.z)),o&&(r.getVertexAttribute("normal",a,kd),r.getVertexAttribute("normal",l,Cd),r.getVertexAttribute("normal",c,Ld),h.normal=new B().addScaledVector(kd,u.x).addScaledVector(Cd,u.y).addScaledVector(Ld,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const f={a,b:l,c,normal:new B,materialIndex:0};Lr.getNormal(Ll,Pl,Dl,f.normal),h.face=f,h.barycoord=u}return h}class im extends ui{constructor(t=null,e=1,n=1,i,s,o,a,l,c=wn,h=wn,u,f){super(null,o,a,l,c,h,i,s,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class po extends Fe{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Io=new Xe,Dd=new Xe,Bl=[],Id=new _o,E1=new Xe,Na=new Gn,Ua=new zr;class Pf extends Gn{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new po(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,E1)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new _o),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Io),Id.copy(t.boundingBox).applyMatrix4(Io),this.boundingBox.union(Id)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new zr),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Io),Ua.copy(t.boundingSphere).applyMatrix4(Io),this.boundingSphere.union(Ua)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,o=t*s+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(Na.geometry=this.geometry,Na.material=this.material,Na.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ua.copy(this.boundingSphere),Ua.applyMatrix4(n),t.ray.intersectsSphere(Ua)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,Io),Dd.multiplyMatrices(n,Io),Na.matrixWorld=Dd,Na.raycast(t,Bl);for(let o=0,a=Bl.length;o<a;o++){const l=Bl[o];l.instanceId=s,l.object=this,e.push(l)}Bl.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new po(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new im(new Float32Array(i*this.count),i,this.count,ch,Di));const s=this.morphTexture.source.data.data;let o=0;for(let c=0;c<n.length;c++)o+=n[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=i*t;return s[l]=a,s.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Yr=new zr,T1=new de(.5,.5),Gl=new B;class Qc{constructor(t=new Ar,e=new Ar,n=new Ar,i=new Ar,s=new Ar,o=new Ar){this.planes=[t,e,n,i,s,o]}set(t,e,n,i,s,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(s),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=as,n=!1){const i=this.planes,s=t.elements,o=s[0],a=s[1],l=s[2],c=s[3],h=s[4],u=s[5],f=s[6],d=s[7],p=s[8],g=s[9],m=s[10],v=s[11],_=s[12],y=s[13],b=s[14],w=s[15];if(i[0].setComponents(c-o,d-h,v-p,w-_).normalize(),i[1].setComponents(c+o,d+h,v+p,w+_).normalize(),i[2].setComponents(c+a,d+u,v+g,w+y).normalize(),i[3].setComponents(c-a,d-u,v-g,w-y).normalize(),n)i[4].setComponents(l,f,m,b).normalize(),i[5].setComponents(c-l,d-f,v-m,w-b).normalize();else if(i[4].setComponents(c-l,d-f,v-m,w-b).normalize(),e===as)i[5].setComponents(c+l,d+f,v+m,w+b).normalize();else if(e===Kc)i[5].setComponents(l,f,m,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Yr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Yr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Yr)}intersectsSprite(t){Yr.center.set(0,0,0);const e=T1.distanceTo(t.center);return Yr.radius=.7071067811865476+e,Yr.applyMatrix4(t.matrixWorld),this.intersectsSphere(Yr)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(Gl.x=i.normal.x>0?t.max.x:t.min.x,Gl.y=i.normal.y>0?t.max.y:t.min.y,Gl.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Gl)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Nd=new Xe;class Df{constructor(){this.coordinateSystem=as,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){const s=e[i];Nd.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[i]===void 0&&(n[i]=new Qc),n[i].setFromProjectionMatrix(Nd,s.coordinateSystem,s.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new Qc),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new Df().copy(this)}}class sm extends ui{constructor(t=[],e=Nr,n,i,s,o,a,l,c,h){super(t,e,n,i,s,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class va extends ui{constructor(t,e,n=Cs,i,s,o,a=wn,l=wn,c,h=dr,u=1){if(h!==dr&&h!==nr)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const f={width:t,height:e,depth:u};super(f,i,s,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Lf(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class rm extends va{constructor(t,e=Cs,n=Nr,i,s,o=wn,a=wn,l,c=dr){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,i,s,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class om extends ui{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Mo extends tn{constructor(t=1,e=1,n=1,i=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:s,depthSegments:o};const a=this;i=Math.floor(i),s=Math.floor(s),o=Math.floor(o);const l=[],c=[],h=[],u=[];let f=0,d=0;p("z","y","x",-1,-1,n,e,t,o,s,0),p("z","y","x",1,-1,n,e,-t,o,s,1),p("x","z","y",1,1,t,n,e,i,o,2),p("x","z","y",1,-1,t,n,-e,i,o,3),p("x","y","z",1,-1,t,e,n,i,s,4),p("x","y","z",-1,-1,t,e,-n,i,s,5),this.setIndex(l),this.setAttribute("position",new we(c,3)),this.setAttribute("normal",new we(h,3)),this.setAttribute("uv",new we(u,2));function p(g,m,v,_,y,b,w,M,x,S,R){const E=b/x,C=w/S,L=b/2,P=w/2,U=M/2,N=x+1,X=S+1;let I=0,q=0;const Y=new B;for(let J=0;J<X;J++){const dt=J*C-P;for(let it=0;it<N;it++){const Mt=it*E-L;Y[g]=Mt*_,Y[m]=dt*y,Y[v]=U,c.push(Y.x,Y.y,Y.z),Y[g]=0,Y[m]=0,Y[v]=M>0?1:-1,h.push(Y.x,Y.y,Y.z),u.push(it/x),u.push(1-J/S),I+=1}}for(let J=0;J<S;J++)for(let dt=0;dt<x;dt++){const it=f+dt+N*J,Mt=f+dt+N*(J+1),K=f+(dt+1)+N*(J+1),ot=f+(dt+1)+N*J;l.push(it,Mt,ot),l.push(Mt,K,ot),q+=6}a.addGroup(d,q,R),d+=q,f+=I}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Mo(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class jc extends tn{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const s=[],o=[],a=[],l=[],c=new B,h=new de;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){const d=n+u/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[f]/t+1)/2,h.y=(o[f+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new we(o,3)),this.setAttribute("normal",new we(a,3)),this.setAttribute("uv",new we(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new jc(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Ea extends tn{constructor(t=1,e=1,n=1,i=32,s=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:l};const c=this;i=Math.floor(i),s=Math.floor(s);const h=[],u=[],f=[],d=[];let p=0;const g=[],m=n/2;let v=0;_(),o===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new we(u,3)),this.setAttribute("normal",new we(f,3)),this.setAttribute("uv",new we(d,2));function _(){const b=new B,w=new B;let M=0;const x=(e-t)/n;for(let S=0;S<=s;S++){const R=[],E=S/s,C=E*(e-t)+t;for(let L=0;L<=i;L++){const P=L/i,U=P*l+a,N=Math.sin(U),X=Math.cos(U);w.x=C*N,w.y=-E*n+m,w.z=C*X,u.push(w.x,w.y,w.z),b.set(N,x,X).normalize(),f.push(b.x,b.y,b.z),d.push(P,1-E),R.push(p++)}g.push(R)}for(let S=0;S<i;S++)for(let R=0;R<s;R++){const E=g[R][S],C=g[R+1][S],L=g[R+1][S+1],P=g[R][S+1];(t>0||R!==0)&&(h.push(E,C,P),M+=3),(e>0||R!==s-1)&&(h.push(C,L,P),M+=3)}c.addGroup(v,M,0),v+=M}function y(b){const w=p,M=new de,x=new B;let S=0;const R=b===!0?t:e,E=b===!0?1:-1;for(let L=1;L<=i;L++)u.push(0,m*E,0),f.push(0,E,0),d.push(.5,.5),p++;const C=p;for(let L=0;L<=i;L++){const U=L/i*l+a,N=Math.cos(U),X=Math.sin(U);x.x=R*X,x.y=m*E,x.z=R*N,u.push(x.x,x.y,x.z),f.push(0,E,0),M.x=N*.5+.5,M.y=X*.5*E+.5,d.push(M.x,M.y),p++}for(let L=0;L<i;L++){const P=w+L,U=C+L;b===!0?h.push(U,U+1,P):h.push(U+1,U,P),S+=3}c.addGroup(v,S,b===!0?1:2),v+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ea(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class xa extends Ea{constructor(t=1,e=1,n=32,i=1,s=!1,o=0,a=Math.PI*2){super(0,t,e,n,i,s,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:s,thetaStart:o,thetaLength:a}}static fromJSON(t){return new xa(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class uh extends tn{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const s=[],o=[];a(i),c(n),h(),this.setAttribute("position",new we(s,3)),this.setAttribute("normal",new we(s.slice(),3)),this.setAttribute("uv",new we(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(_){const y=new B,b=new B,w=new B;for(let M=0;M<e.length;M+=3)d(e[M+0],y),d(e[M+1],b),d(e[M+2],w),l(y,b,w,_)}function l(_,y,b,w){const M=w+1,x=[];for(let S=0;S<=M;S++){x[S]=[];const R=_.clone().lerp(b,S/M),E=y.clone().lerp(b,S/M),C=M-S;for(let L=0;L<=C;L++)L===0&&S===M?x[S][L]=R:x[S][L]=R.clone().lerp(E,L/C)}for(let S=0;S<M;S++)for(let R=0;R<2*(M-S)-1;R++){const E=Math.floor(R/2);R%2===0?(f(x[S][E+1]),f(x[S+1][E]),f(x[S][E])):(f(x[S][E+1]),f(x[S+1][E+1]),f(x[S+1][E]))}}function c(_){const y=new B;for(let b=0;b<s.length;b+=3)y.x=s[b+0],y.y=s[b+1],y.z=s[b+2],y.normalize().multiplyScalar(_),s[b+0]=y.x,s[b+1]=y.y,s[b+2]=y.z}function h(){const _=new B;for(let y=0;y<s.length;y+=3){_.x=s[y+0],_.y=s[y+1],_.z=s[y+2];const b=m(_)/2/Math.PI+.5,w=v(_)/Math.PI+.5;o.push(b,1-w)}p(),u()}function u(){for(let _=0;_<o.length;_+=6){const y=o[_+0],b=o[_+2],w=o[_+4],M=Math.max(y,b,w),x=Math.min(y,b,w);M>.9&&x<.1&&(y<.2&&(o[_+0]+=1),b<.2&&(o[_+2]+=1),w<.2&&(o[_+4]+=1))}}function f(_){s.push(_.x,_.y,_.z)}function d(_,y){const b=_*3;y.x=t[b+0],y.y=t[b+1],y.z=t[b+2]}function p(){const _=new B,y=new B,b=new B,w=new B,M=new de,x=new de,S=new de;for(let R=0,E=0;R<s.length;R+=9,E+=6){_.set(s[R+0],s[R+1],s[R+2]),y.set(s[R+3],s[R+4],s[R+5]),b.set(s[R+6],s[R+7],s[R+8]),M.set(o[E+0],o[E+1]),x.set(o[E+2],o[E+3]),S.set(o[E+4],o[E+5]),w.copy(_).add(y).add(b).divideScalar(3);const C=m(w);g(M,E+0,_,C),g(x,E+2,y,C),g(S,E+4,b,C)}}function g(_,y,b,w){w<0&&_.x===1&&(o[y]=_.x-1),b.x===0&&b.z===0&&(o[y]=w/2/Math.PI+.5)}function m(_){return Math.atan2(_.z,-_.x)}function v(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new uh(t.vertices,t.indices,t.radius,t.detail)}}class R1{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ue("Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),s=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),s+=n.distanceTo(i),e.push(s),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const s=n.length;let o;e?o=e:o=t*n[s-1];let a=0,l=s-1,c;for(;a<=l;)if(i=Math.floor(a+(l-a)/2),c=n[i]-o,c<0)a=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===o)return i/(s-1);const h=n[i],f=n[i+1]-h,d=(o-h)/f;return(i+d)/(s-1)}getTangent(t,e){let i=t-1e-4,s=t+1e-4;i<0&&(i=0),s>1&&(s=1);const o=this.getPoint(i),a=this.getPoint(s),l=e||(o.isVector2?new de:new B);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new B,i=[],s=[],o=[],a=new B,l=new Xe;for(let d=0;d<=t;d++){const p=d/t;i[d]=this.getTangentAt(p,new B)}s[0]=new B,o[0]=new B;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],a),o[0].crossVectors(i[0],s[0]);for(let d=1;d<=t;d++){if(s[d]=s[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(i[d-1],i[d]),a.length()>Number.EPSILON){a.normalize();const p=Math.acos(Ae(i[d-1].dot(i[d]),-1,1));s[d].applyMatrix4(l.makeRotationAxis(a,p))}o[d].crossVectors(i[d],s[d])}if(e===!0){let d=Math.acos(Ae(s[0].dot(s[t]),-1,1));d/=t,i[0].dot(a.crossVectors(s[0],s[t]))>0&&(d=-d);for(let p=1;p<=t;p++)s[p].applyMatrix4(l.makeRotationAxis(i[p],d*p)),o[p].crossVectors(i[p],s[p])}return{tangents:i,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}function If(){let r=0,t=0,e=0,n=0;function i(s,o,a,l){r=s,t=a,e=-3*s+3*o-2*a-l,n=2*s-2*o+a+l}return{initCatmullRom:function(s,o,a,l,c){i(o,a,c*(a-s),c*(l-o))},initNonuniformCatmullRom:function(s,o,a,l,c,h,u){let f=(o-s)/c-(a-s)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,d*=h,i(o,a,f,d)},calc:function(s){const o=s*s,a=o*s;return r+t*s+e*o+n*a}}}const Ud=new B,Fd=new B,Yh=new If,$h=new If,Kh=new If;class k1 extends R1{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new B){const n=e,i=this.points,s=i.length,o=(s-(this.closed?0:1))*t;let a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:l===0&&a===s-1&&(a=s-2,l=1);let c,h;this.closed||a>0?c=i[(a-1)%s]:(Fd.subVectors(i[0],i[1]).add(i[0]),c=Fd);const u=i[a%s],f=i[(a+1)%s];if(this.closed||a+2<s?h=i[(a+2)%s]:(Ud.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=Ud),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);g<1e-4&&(g=1),p<1e-4&&(p=g),m<1e-4&&(m=g),Yh.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,g,m),$h.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,g,m),Kh.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,g,m)}else this.curveType==="catmullrom"&&(Yh.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),$h.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Kh.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Yh.calc(l),$h.calc(l),Kh.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new B().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}class _a extends uh{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,s,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new _a(t.radius,t.detail)}}class Nf extends tn{constructor(t=[new de(0,-.5),new de(.5,0),new de(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=Ae(i,0,Math.PI*2);const s=[],o=[],a=[],l=[],c=[],h=1/e,u=new B,f=new de,d=new B,p=new B,g=new B;let m=0,v=0;for(let _=0;_<=t.length-1;_++)switch(_){case 0:m=t[_+1].x-t[_].x,v=t[_+1].y-t[_].y,d.x=v*1,d.y=-m,d.z=v*0,g.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:g.normalize(),l.push(g.x,g.y,g.z);break;default:m=t[_+1].x-t[_].x,v=t[_+1].y-t[_].y,d.x=v*1,d.y=-m,d.z=v*0,p.copy(d),d.x+=g.x,d.y+=g.y,d.z+=g.z,d.normalize(),l.push(d.x,d.y,d.z),g.copy(p)}for(let _=0;_<=e;_++){const y=n+_*h*i,b=Math.sin(y),w=Math.cos(y);for(let M=0;M<=t.length-1;M++){u.x=t[M].x*b,u.y=t[M].y,u.z=t[M].x*w,o.push(u.x,u.y,u.z),f.x=_/e,f.y=M/(t.length-1),a.push(f.x,f.y);const x=l[3*M+0]*b,S=l[3*M+1],R=l[3*M+0]*w;c.push(x,S,R)}}for(let _=0;_<e;_++)for(let y=0;y<t.length-1;y++){const b=y+_*t.length,w=b,M=b+t.length,x=b+t.length+1,S=b+1;s.push(w,M,S),s.push(x,S,M)}this.setIndex(s),this.setAttribute("position",new we(o,3)),this.setAttribute("uv",new we(a,2)),this.setAttribute("normal",new we(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Nf(t.points,t.segments,t.phiStart,t.phiLength)}}class th extends uh{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new th(t.radius,t.detail)}}class fh extends tn{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const s=t/2,o=e/2,a=Math.floor(n),l=Math.floor(i),c=a+1,h=l+1,u=t/a,f=e/l,d=[],p=[],g=[],m=[];for(let v=0;v<h;v++){const _=v*f-o;for(let y=0;y<c;y++){const b=y*u-s;p.push(b,-_,0),g.push(0,0,1),m.push(y/a),m.push(1-v/l)}}for(let v=0;v<l;v++)for(let _=0;_<a;_++){const y=_+c*v,b=_+c*(v+1),w=_+1+c*(v+1),M=_+1+c*v;d.push(y,b,M),d.push(b,w,M)}this.setIndex(d),this.setAttribute("position",new we(p,3)),this.setAttribute("normal",new we(g,3)),this.setAttribute("uv",new we(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new fh(t.width,t.height,t.widthSegments,t.heightSegments)}}class Uf extends tn{constructor(t=.5,e=1,n=32,i=1,s=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:s,thetaLength:o},n=Math.max(3,n),i=Math.max(1,i);const a=[],l=[],c=[],h=[];let u=t;const f=(e-t)/i,d=new B,p=new de;for(let g=0;g<=i;g++){for(let m=0;m<=n;m++){const v=s+m/n*o;d.x=u*Math.cos(v),d.y=u*Math.sin(v),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/e+1)/2,p.y=(d.y/e+1)/2,h.push(p.x,p.y)}u+=f}for(let g=0;g<i;g++){const m=g*(n+1);for(let v=0;v<n;v++){const _=v+m,y=_,b=_+n+1,w=_+n+2,M=_+1;a.push(y,b,M),a.push(b,w,M)}}this.setIndex(a),this.setAttribute("position",new we(l,3)),this.setAttribute("normal",new we(c,3)),this.setAttribute("uv",new we(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Uf(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class dh extends tn{constructor(t=1,e=32,n=16,i=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:s,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const h=[],u=new B,f=new B,d=[],p=[],g=[],m=[];for(let v=0;v<=n;v++){const _=[],y=v/n,b=o+y*a,w=t*Math.cos(b),M=Math.sqrt(t*t-w*w);let x=0;v===0&&o===0?x=.5/e:v===n&&l===Math.PI&&(x=-.5/e);for(let S=0;S<=e;S++){const R=S/e,E=i+R*s;u.x=-M*Math.cos(E),u.y=w,u.z=M*Math.sin(E),p.push(u.x,u.y,u.z),f.copy(u).normalize(),g.push(f.x,f.y,f.z),m.push(R+x,1-y),_.push(c++)}h.push(_)}for(let v=0;v<n;v++)for(let _=0;_<e;_++){const y=h[v][_+1],b=h[v][_],w=h[v+1][_],M=h[v+1][_+1];(v!==0||o>0)&&d.push(y,b,M),(v!==n-1||l<Math.PI)&&d.push(b,w,M)}this.setIndex(d),this.setAttribute("position",new we(p,3)),this.setAttribute("normal",new we(g,3)),this.setAttribute("uv",new we(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new dh(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Ff extends tn{constructor(t=1,e=.4,n=12,i=48,s=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:s,thetaStart:o,thetaLength:a},n=Math.floor(n),i=Math.floor(i);const l=[],c=[],h=[],u=[],f=new B,d=new B,p=new B;for(let g=0;g<=n;g++){const m=o+g/n*a;for(let v=0;v<=i;v++){const _=v/i*s;d.x=(t+e*Math.cos(m))*Math.cos(_),d.y=(t+e*Math.cos(m))*Math.sin(_),d.z=e*Math.sin(m),c.push(d.x,d.y,d.z),f.x=t*Math.cos(_),f.y=t*Math.sin(_),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(v/i),u.push(g/n)}}for(let g=1;g<=n;g++)for(let m=1;m<=i;m++){const v=(i+1)*g+m-1,_=(i+1)*(g-1)+m-1,y=(i+1)*(g-1)+m,b=(i+1)*g+m;l.push(v,_,b),l.push(_,y,b)}this.setIndex(l),this.setAttribute("position",new we(c,3)),this.setAttribute("normal",new we(h,3)),this.setAttribute("uv",new we(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ff(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}function Ma(r){const t={};for(const e in r){t[e]={};for(const n in r[e]){const i=r[e][n];if(zd(i))i.isRenderTargetTexture?(ue("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(zd(i[0])){const s=[];for(let o=0,a=i.length;o<a;o++)s[o]=i[o].clone();t[e][n]=s}else t[e][n]=i.slice();else t[e][n]=i}}return t}function si(r){const t={};for(let e=0;e<r.length;e++){const n=Ma(r[e]);for(const i in n)t[i]=n[i]}return t}function zd(r){return r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)}function C1(r){const t=[];for(let e=0;e<r.length;e++)t.push(r[e].clone());return t}function am(r){const t=r.getRenderTarget();return t===null?r.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ie.workingColorSpace}const L1={clone:Ma,merge:si};var P1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,D1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class mo extends hh{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=P1,this.fragmentShader=D1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ma(t.uniforms),this.uniformsGroups=C1(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const o=this.uniforms[i].value;o&&o.isTexture?e.uniforms[i]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[i]={type:"m4",value:o.toArray()}:e.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const n in t.uniforms){const i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new ee().setHex(i.value);break;case"v2":this.uniforms[n].value=new de().fromArray(i.value);break;case"v3":this.uniforms[n].value=new B().fromArray(i.value);break;case"v4":this.uniforms[n].value=new dn().fromArray(i.value);break;case"m3":this.uniforms[n].value=new xe().fromArray(i.value);break;case"m4":this.uniforms[n].value=new Xe().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class yo extends mo{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class I1 extends hh{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=kg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class N1 extends hh{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Hl=new B,Vl=new xo,fs=new B;class lm extends vr{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Xe,this.projectionMatrix=new Xe,this.projectionMatrixInverse=new Xe,this.coordinateSystem=as,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Hl,Vl,fs),fs.x===1&&fs.y===1&&fs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Hl,Vl,fs.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){const i=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Hl,Vl,fs),fs.x===1&&fs.y===1&&fs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Hl,Vl,fs.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}}const br=new B,Od=new de,Bd=new de;class is extends lm{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=cl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Za*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return cl*2*Math.atan(Math.tan(Za*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){br.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(br.x,br.y).multiplyScalar(-t/br.z),br.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(br.x,br.y).multiplyScalar(-t/br.z)}getViewSize(t,e){return this.getViewBounds(t,Od,Bd),e.subVectors(Bd,Od)}setViewOffset(t,e,n,i,s,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Za*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-.5*i;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;s+=o.offsetX*i/l,e-=o.offsetY*n/c,i*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class U1 extends lm{constructor(t=-1,e=1,n=1,i=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let s=n-t,o=n+t,a=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,o=s+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const No=-90,Uo=1;class zf extends vr{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new is(No,Uo,t,e);i.layers=this.layers,this.add(i);const s=new is(No,Uo,t,e);s.layers=this.layers,this.add(s);const o=new is(No,Uo,t,e);o.layers=this.layers,this.add(o);const a=new is(No,Uo,t,e);a.layers=this.layers,this.add(a);const l=new is(No,Uo,t,e);l.layers=this.layers,this.add(l);const c=new is(No,Uo,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,s,o,a,l]=e;for(const c of e)this.remove(c);if(t===as)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Kc)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,o,a,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const g=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,s),t.setRenderTarget(n,1,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=g,t.setRenderTarget(n,5,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class F1 extends is{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}function Gd(r,t,e,n){const i=z1(n);switch(e){case Vp:return r*t;case ch:return r*t/i.components*i.byteLength;case Ef:return r*t/i.components*i.byteLength;case fo:return r*t*2/i.components*i.byteLength;case Tf:return r*t*2/i.components*i.byteLength;case Wp:return r*t*3/i.components*i.byteLength;case Ss:return r*t*4/i.components*i.byteLength;case Rf:return r*t*4/i.components*i.byteLength;case Rc:case kc:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case Cc:case Lc:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case Nu:case Fu:return Math.max(r,16)*Math.max(t,8)/4;case Iu:case Uu:return Math.max(r,8)*Math.max(t,8)/2;case zu:case Ou:case Gu:case Hu:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case Bu:case Wc:case Vu:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case Wu:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case Xu:return Math.floor((r+4)/5)*Math.floor((t+3)/4)*16;case qu:return Math.floor((r+4)/5)*Math.floor((t+4)/5)*16;case Yu:return Math.floor((r+5)/6)*Math.floor((t+4)/5)*16;case $u:return Math.floor((r+5)/6)*Math.floor((t+5)/6)*16;case Ku:return Math.floor((r+7)/8)*Math.floor((t+4)/5)*16;case Zu:return Math.floor((r+7)/8)*Math.floor((t+5)/6)*16;case Ju:return Math.floor((r+7)/8)*Math.floor((t+7)/8)*16;case Qu:return Math.floor((r+9)/10)*Math.floor((t+4)/5)*16;case ju:return Math.floor((r+9)/10)*Math.floor((t+5)/6)*16;case tf:return Math.floor((r+9)/10)*Math.floor((t+7)/8)*16;case ef:return Math.floor((r+9)/10)*Math.floor((t+9)/10)*16;case nf:return Math.floor((r+11)/12)*Math.floor((t+9)/10)*16;case sf:return Math.floor((r+11)/12)*Math.floor((t+11)/12)*16;case rf:case of:case af:return Math.ceil(r/4)*Math.ceil(t/4)*16;case lf:case cf:return Math.ceil(r/4)*Math.ceil(t/4)*8;case Xc:case hf:return Math.ceil(r/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function z1(r){switch(r){case Pi:case Op:return{byteLength:1,components:1};case ll:case Bp:case Ls:return{byteLength:2,components:1};case Sf:case Af:return{byteLength:2,components:4};case Cs:case bf:case Di:return{byteLength:4,components:1};case Gp:case Hp:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${r}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:wf}}));typeof window<"u"&&(window.__THREE__?ue("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=wf);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function cm(){let r=null,t=!1,e=null,n=null;function i(s,o){n=r.requestAnimationFrame(i),e(s,o)}return{start:function(){t!==!0&&e!==null&&r!==null&&(n=r.requestAnimationFrame(i),t=!0)},stop:function(){r!==null&&r.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){r=s}}}function O1(r){const t=new WeakMap;function e(l,c){const h=l.array,u=l.usage,f=h.byteLength,d=r.createBuffer();r.bindBuffer(c,d),r.bufferData(c,h,u),l.onUploadCallback();let p;if(h instanceof Float32Array)p=r.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=r.HALF_FLOAT;else if(h instanceof Uint16Array)p=r.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=r.SHORT;else if(h instanceof Uint32Array)p=r.UNSIGNED_INT;else if(h instanceof Int32Array)p=r.INT;else if(h instanceof Int8Array)p=r.BYTE;else if(h instanceof Uint8Array)p=r.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:f}}function n(l,c,h){const u=c.array,f=c.updateRanges;if(r.bindBuffer(h,l),f.length===0)r.bufferSubData(h,0,u);else{f.sort(i);let d=0;for(let p=1;p<f.length;p++){const g=f[d],m=f[p];m.start<=g.start+g.count+1?g.count=Math.max(g.count,m.start+m.count-g.start):(++d,f[d]=m)}f.length=d+1;for(let p=0,g=f.length;p<g;p++){const m=f[p];r.bufferSubData(h,m.start*u.BYTES_PER_ELEMENT,u,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(l,c){return l.start-c.start}function s(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=t.get(l);c&&(r.deleteBuffer(c.buffer),t.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:s,remove:o,update:a}}var B1=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,G1=`#ifdef USE_ALPHAHASH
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
#endif`,H1=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,V1=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,W1=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,X1=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,q1=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Y1=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,$1=`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,K1=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Z1=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,J1=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Q1=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,j1=`#ifdef USE_IRIDESCENCE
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
#endif`,tv=`#ifdef USE_BUMPMAP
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
#endif`,ev=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,nv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,iv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,sv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,rv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ov=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,av=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,lv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,cv=`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,hv=`vec3 transformedNormal = objectNormal;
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
#endif`,uv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,fv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,dv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,pv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,mv="gl_FragColor = linearToOutputTexel( gl_FragColor );",gv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,vv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,xv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,_v=`#ifdef USE_ENVMAP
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
#endif`,Mv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,yv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,wv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,bv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Sv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Av=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ev=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Tv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Rv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,kv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Cv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Lv=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Pv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Dv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Iv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Nv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Uv=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,Fv=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,zv=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ov=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Bv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Gv=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Hv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Vv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,qv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Yv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,$v=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Kv=`#if defined( USE_POINTS_UV )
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
#endif`,Zv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Jv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Qv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,jv=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,tx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ex=`#ifdef USE_MORPHTARGETS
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
#endif`,nx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ix=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,sx=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,rx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ox=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ax=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,lx=`#ifdef USE_NORMALMAP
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
#endif`,cx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,hx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ux=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,fx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,dx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,px=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,mx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,gx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,vx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,xx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,_x=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Mx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,yx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,wx=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,bx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,Sx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,Ax=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ex=`#ifdef USE_SKINNING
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
#endif`,Tx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Rx=`#ifdef USE_SKINNING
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
#endif`,kx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Cx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Lx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Px=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Dx=`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Ix=`#ifdef USE_TRANSMISSION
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
#endif`,Nx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,Ux=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,Fx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,zx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ox=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Bx=`uniform sampler2D t2D;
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
}`,Gx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Hx=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Wx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xx=`#include <common>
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
}`,qx=`#if DEPTH_PACKING == 3200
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
}`,Yx=`#define DISTANCE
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
}`,$x=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Kx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Zx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jx=`uniform float scale;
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
}`,Qx=`uniform vec3 diffuse;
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
}`,jx=`#include <common>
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
}`,t_=`uniform vec3 diffuse;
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
}`,e_=`#define LAMBERT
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
}`,n_=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,i_=`#define MATCAP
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
}`,s_=`#define MATCAP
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
}`,r_=`#define NORMAL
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
}`,o_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,a_=`#define PHONG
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
}`,l_=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,c_=`#define STANDARD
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
}`,h_=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,u_=`#define TOON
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
}`,f_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,d_=`uniform float size;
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
}`,p_=`uniform vec3 diffuse;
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
}`,m_=`#include <common>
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
}`,g_=`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,v_=`uniform float rotation;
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
}`,x_=`uniform vec3 diffuse;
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
}`,Se={alphahash_fragment:B1,alphahash_pars_fragment:G1,alphamap_fragment:H1,alphamap_pars_fragment:V1,alphatest_fragment:W1,alphatest_pars_fragment:X1,aomap_fragment:q1,aomap_pars_fragment:Y1,batching_pars_vertex:$1,batching_vertex:K1,begin_vertex:Z1,beginnormal_vertex:J1,bsdfs:Q1,iridescence_fragment:j1,bumpmap_pars_fragment:tv,clipping_planes_fragment:ev,clipping_planes_pars_fragment:nv,clipping_planes_pars_vertex:iv,clipping_planes_vertex:sv,color_fragment:rv,color_pars_fragment:ov,color_pars_vertex:av,color_vertex:lv,common:cv,defaultnormal_vertex:hv,displacementmap_pars_vertex:uv,displacementmap_vertex:fv,emissivemap_fragment:dv,emissivemap_pars_fragment:pv,colorspace_fragment:mv,colorspace_pars_fragment:gv,envmap_fragment:vv,envmap_common_pars_fragment:xv,envmap_pars_fragment:_v,envmap_pars_vertex:Mv,envmap_physical_pars_fragment:Lv,envmap_vertex:yv,fog_vertex:wv,fog_pars_vertex:bv,fog_fragment:Sv,fog_pars_fragment:Av,gradientmap_pars_fragment:Ev,lightmap_pars_fragment:Tv,lights_lambert_fragment:Rv,lights_lambert_pars_fragment:kv,lights_pars_begin:Cv,lights_toon_fragment:Pv,lights_toon_pars_fragment:Dv,lights_phong_fragment:Iv,lights_phong_pars_fragment:Nv,lights_physical_fragment:Uv,lights_physical_pars_fragment:Fv,lights_fragment_begin:zv,lights_fragment_maps:Ov,lights_fragment_end:Bv,lightprobes_pars_fragment:Gv,logdepthbuf_fragment:Hv,logdepthbuf_pars_fragment:Vv,logdepthbuf_pars_vertex:Wv,logdepthbuf_vertex:Xv,map_fragment:qv,map_pars_fragment:Yv,map_particle_fragment:$v,map_particle_pars_fragment:Kv,metalnessmap_fragment:Zv,metalnessmap_pars_fragment:Jv,morphinstance_vertex:Qv,morphcolor_vertex:jv,morphnormal_vertex:tx,morphtarget_pars_vertex:ex,morphtarget_vertex:nx,normal_fragment_begin:ix,normal_fragment_maps:sx,normal_pars_fragment:rx,normal_pars_vertex:ox,normal_vertex:ax,normalmap_pars_fragment:lx,clearcoat_normal_fragment_begin:cx,clearcoat_normal_fragment_maps:hx,clearcoat_pars_fragment:ux,iridescence_pars_fragment:fx,opaque_fragment:dx,packing:px,premultiplied_alpha_fragment:mx,project_vertex:gx,dithering_fragment:vx,dithering_pars_fragment:xx,roughnessmap_fragment:_x,roughnessmap_pars_fragment:Mx,shadowmap_pars_fragment:yx,shadowmap_pars_vertex:wx,shadowmap_vertex:bx,shadowmask_pars_fragment:Sx,skinbase_vertex:Ax,skinning_pars_vertex:Ex,skinning_vertex:Tx,skinnormal_vertex:Rx,specularmap_fragment:kx,specularmap_pars_fragment:Cx,tonemapping_fragment:Lx,tonemapping_pars_fragment:Px,transmission_fragment:Dx,transmission_pars_fragment:Ix,uv_pars_fragment:Nx,uv_pars_vertex:Ux,uv_vertex:Fx,worldpos_vertex:zx,background_vert:Ox,background_frag:Bx,backgroundCube_vert:Gx,backgroundCube_frag:Hx,cube_vert:Vx,cube_frag:Wx,depth_vert:Xx,depth_frag:qx,distance_vert:Yx,distance_frag:$x,equirect_vert:Kx,equirect_frag:Zx,linedashed_vert:Jx,linedashed_frag:Qx,meshbasic_vert:jx,meshbasic_frag:t_,meshlambert_vert:e_,meshlambert_frag:n_,meshmatcap_vert:i_,meshmatcap_frag:s_,meshnormal_vert:r_,meshnormal_frag:o_,meshphong_vert:a_,meshphong_frag:l_,meshphysical_vert:c_,meshphysical_frag:h_,meshtoon_vert:u_,meshtoon_frag:f_,points_vert:d_,points_frag:p_,shadow_vert:m_,shadow_frag:g_,sprite_vert:v_,sprite_frag:x_};class Of extends Rs{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new sm(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Mo(5,5,5),s=new mo({name:"CubemapFromEquirect",uniforms:Ma(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:hi,blending:ia});s.uniforms.tEquirect.value=e;const o=new Gn(i,s),a=e.minFilter;return e.minFilter===ma&&(e.minFilter=ni),new zf(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){const s=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,i);t.setRenderTarget(s)}}class hm{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new zf(1,10,null),this._boxMesh=new Gn(new Mo(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Nr||t.mapping===uo?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vd(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Hd(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){const i=this._boxMesh,s=this._cubeCamera;i.material=n,s.renderTarget=t,s.activeMipmapLevel=e;const o=t.width>>e;t.viewport.set(0,0,o,o),s.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vd(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Hd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function eh(r,t,e){return new Of(r,{minFilter:ma,generateMipmaps:t,type:Ls,colorSpace:qc,depthBuffer:e})}function Ta(r,t,e){return new mo({name:r,uniforms:t,vertexShader:Se.cube_vert,fragmentShader:e,side:hi,blending:ia,depthTest:!1,depthWrite:!1})}function Hd(r){return Ta(r+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Vd(r){return Ta(r+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const __=256,Wd=256,M_=512;class y_{constructor(t){this._cubeMapGenerator=new hm(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){const i=e*9-1,s=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,o=Math.min(Math.max(Jc(6/s),16),__),a=Math.min(2*o,Wd),l=2/a,c=2/o,h=Math.max(Math.sqrt(Math.max(s*s-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=eh(o,!1,!1),n.texture.minFilter=ni);const u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=w_());const f=this._blurMaterial.uniforms;return f.envMap.value=u.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(u.width/a),f.sourceSize.value=a,f.radius.value=o>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){const e=t.image,i=t.mapping===Nr||t.mapping===uo?e[0].width||e[0].image.width:e.width/8,s=Math.min(Math.max(Jc(i),Wd),M_);return this._sourceTarget!==null&&this._sourceTarget.width!==s&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=eh(s,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}}function w_(){return Ta("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}const It={common:{diffuse:{value:new ee(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new xe},alphaMap:{value:null},alphaMapTransform:{value:new xe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new xe}},envmap:{envMap:{value:null},envMapRotation:{value:new xe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new xe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new xe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new xe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new xe},normalScale:{value:new de(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new xe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new xe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new xe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new xe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ee(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ee(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new xe},alphaTest:{value:0},uvTransform:{value:new xe}},sprite:{diffuse:{value:new ee(16777215)},opacity:{value:1},center:{value:new de(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new xe},alphaMap:{value:null},alphaMapTransform:{value:new xe},alphaTest:{value:0}}},Ms={basic:{uniforms:si([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.fog]),vertexShader:Se.meshbasic_vert,fragmentShader:Se.meshbasic_frag},lambert:{uniforms:si([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.fog,It.lights,{emissive:{value:new ee(0)},envMapIntensity:{value:1}}]),vertexShader:Se.meshlambert_vert,fragmentShader:Se.meshlambert_frag},phong:{uniforms:si([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.fog,It.lights,{emissive:{value:new ee(0)},specular:{value:new ee(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Se.meshphong_vert,fragmentShader:Se.meshphong_frag},standard:{uniforms:si([It.common,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.roughnessmap,It.metalnessmap,It.fog,It.lights,{emissive:{value:new ee(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Se.meshphysical_vert,fragmentShader:Se.meshphysical_frag},toon:{uniforms:si([It.common,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.gradientmap,It.fog,It.lights,{emissive:{value:new ee(0)}}]),vertexShader:Se.meshtoon_vert,fragmentShader:Se.meshtoon_frag},matcap:{uniforms:si([It.common,It.bumpmap,It.normalmap,It.displacementmap,It.fog,{matcap:{value:null}}]),vertexShader:Se.meshmatcap_vert,fragmentShader:Se.meshmatcap_frag},points:{uniforms:si([It.points,It.fog]),vertexShader:Se.points_vert,fragmentShader:Se.points_frag},dashed:{uniforms:si([It.common,It.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Se.linedashed_vert,fragmentShader:Se.linedashed_frag},depth:{uniforms:si([It.common,It.displacementmap]),vertexShader:Se.depth_vert,fragmentShader:Se.depth_frag},normal:{uniforms:si([It.common,It.bumpmap,It.normalmap,It.displacementmap,{opacity:{value:1}}]),vertexShader:Se.meshnormal_vert,fragmentShader:Se.meshnormal_frag},sprite:{uniforms:si([It.sprite,It.fog]),vertexShader:Se.sprite_vert,fragmentShader:Se.sprite_frag},background:{uniforms:{uvTransform:{value:new xe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Se.background_vert,fragmentShader:Se.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new xe}},vertexShader:Se.backgroundCube_vert,fragmentShader:Se.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Se.cube_vert,fragmentShader:Se.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Se.equirect_vert,fragmentShader:Se.equirect_frag},distance:{uniforms:si([It.common,It.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Se.distance_vert,fragmentShader:Se.distance_frag},shadow:{uniforms:si([It.lights,It.fog,{color:{value:new ee(0)},opacity:{value:1}}]),vertexShader:Se.shadow_vert,fragmentShader:Se.shadow_frag}};Ms.physical={uniforms:si([Ms.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new xe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new xe},clearcoatNormalScale:{value:new de(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new xe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new xe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new xe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new xe},sheen:{value:0},sheenColor:{value:new ee(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new xe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new xe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new xe},transmissionSamplerSize:{value:new de},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new xe},attenuationDistance:{value:0},attenuationColor:{value:new ee(0)},specularColor:{value:new ee(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new xe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new xe},anisotropyVector:{value:new de},anisotropyMap:{value:null},anisotropyMapTransform:{value:new xe}}]),vertexShader:Se.meshphysical_vert,fragmentShader:Se.meshphysical_frag};const Wl={r:0,b:0,g:0},b_=new Xe,um=new xe;um.set(-1,0,0,0,1,0,0,0,1);function S_(r,t,e,n,i,s){const o=new ee(0);let a=i===!0?0:1,l,c,h=null,u=0,f=null,d=new WeakMap,p=null;function g(w){let M=w.isScene===!0?w.background:null;if(M&&M.isTexture){const x=M.mapping;(x===Nr||x===uo||x===Ec||x===Tc)&&w.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=m(w):M=t.get(M)}return M}function m(w){const M=w.background;let x=d.get(w);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},d.set(w,x));const S=w.backgroundBlurriness;if(x.texture!==M||x.version!==M.pmremVersion||x.blurriness!==S){const R=M.image;if(!(R&&(M.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;p===null&&(p=new y_(r)),x.renderTarget=p.fromTexture(M,S,x.renderTarget),x.texture!==M&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),M.addEventListener("dispose",x.onTextureDispose),x.texture=M),x.version=M.pmremVersion,x.blurriness=S}return x.renderTarget.texture}function v(w){let M=!1;const x=g(w);x===null?y(o,a):x&&x.isColor&&(y(x,1),M=!0);const S=r.xr.getEnvironmentBlendMode();S==="additive"?e.buffers.color.setClear(0,0,0,1,s):S==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,s),(r.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function _(w,M){const x=g(M);x&&x.isCubeTexture?(c===void 0&&(c=new Gn(new Mo(1,1,1),new mo({name:"BackgroundCubeMaterial",uniforms:Ma(Ms.backgroundCube.uniforms),vertexShader:Ms.backgroundCube.vertexShader,fragmentShader:Ms.backgroundCube.fragmentShader,side:hi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,R,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(b_.makeRotationFromEuler(M.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(um),c.material.toneMapped=Ie.getTransfer(x.colorSpace)!==Ze,(h!==x||u!==x.version||f!==r.toneMapping)&&(c.material.needsUpdate=!0,h=x,u=x.version,f=r.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Gn(new fh(2,2),new mo({name:"BackgroundMaterial",uniforms:Ma(Ms.background.uniforms),vertexShader:Ms.background.vertexShader,fragmentShader:Ms.background.fragmentShader,side:ho,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Ie.getTransfer(x.colorSpace)!==Ze,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||f!==r.toneMapping)&&(l.material.needsUpdate=!0,h=x,u=x.version,f=r.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function y(w,M){w.getRGB(Wl,am(r)),e.buffers.color.setClear(Wl.r,Wl.g,Wl.b,M,s)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return o},setClearColor:function(w,M=1){o.set(w),a=M,y(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(w){a=w,y(o,a)},render:v,addToRenderList:_,dispose:b}}function A_(r,t){const e=r.getParameter(r.MAX_VERTEX_ATTRIBS),n={},i=f(null);let s=i,o=!1;function a(C,L,P,U,N){let X=!1;const I=u(C,U,P,L);s!==I&&(s=I,c(s.object)),X=d(C,U,P,N),X&&p(C,U,P,N),N!==null&&t.update(N,r.ELEMENT_ARRAY_BUFFER),(X||o)&&(o=!1,b(C,L,P,U),N!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function l(){return r.createVertexArray()}function c(C){return r.bindVertexArray(C)}function h(C){return r.deleteVertexArray(C)}function u(C,L,P,U){const N=U.wireframe===!0;let X=n[L.id];X===void 0&&(X={},n[L.id]=X);const I=C.isInstancedMesh===!0?C.id:0;let q=X[I];q===void 0&&(q={},X[I]=q);let Y=q[P.id];Y===void 0&&(Y={},q[P.id]=Y);let J=Y[N];return J===void 0&&(J=f(l()),Y[N]=J),J}function f(C){const L=[],P=[],U=[];for(let N=0;N<e;N++)L[N]=0,P[N]=0,U[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:P,attributeDivisors:U,object:C,attributes:{},index:null}}function d(C,L,P,U){const N=s.attributes,X=L.attributes;let I=0;const q=P.getAttributes();for(const Y in q)if(q[Y].location>=0){const dt=N[Y];let it=X[Y];if(it===void 0&&(Y==="instanceMatrix"&&C.instanceMatrix&&(it=C.instanceMatrix),Y==="instanceColor"&&C.instanceColor&&(it=C.instanceColor)),dt===void 0||dt.attribute!==it||it&&dt.data!==it.data)return!0;I++}return s.attributesNum!==I||s.index!==U}function p(C,L,P,U){const N={},X=L.attributes;let I=0;const q=P.getAttributes();for(const Y in q)if(q[Y].location>=0){let dt=X[Y];dt===void 0&&(Y==="instanceMatrix"&&C.instanceMatrix&&(dt=C.instanceMatrix),Y==="instanceColor"&&C.instanceColor&&(dt=C.instanceColor));const it={};it.attribute=dt,dt&&dt.data&&(it.data=dt.data),N[Y]=it,I++}s.attributes=N,s.attributesNum=I,s.index=U}function g(){const C=s.newAttributes;for(let L=0,P=C.length;L<P;L++)C[L]=0}function m(C){v(C,0)}function v(C,L){const P=s.newAttributes,U=s.enabledAttributes,N=s.attributeDivisors;P[C]=1,U[C]===0&&(r.enableVertexAttribArray(C),U[C]=1),N[C]!==L&&(r.vertexAttribDivisor(C,L),N[C]=L)}function _(){const C=s.newAttributes,L=s.enabledAttributes;for(let P=0,U=L.length;P<U;P++)L[P]!==C[P]&&(r.disableVertexAttribArray(P),L[P]=0)}function y(C,L,P,U,N,X,I){I===!0?r.vertexAttribIPointer(C,L,P,N,X):r.vertexAttribPointer(C,L,P,U,N,X)}function b(C,L,P,U){g();const N=U.attributes,X=P.getAttributes(),I=L.defaultAttributeValues;for(const q in X){const Y=X[q];if(Y.location>=0){let J=N[q];if(J===void 0&&(q==="instanceMatrix"&&C.instanceMatrix&&(J=C.instanceMatrix),q==="instanceColor"&&C.instanceColor&&(J=C.instanceColor)),J!==void 0){const dt=J.normalized,it=J.itemSize,Mt=t.get(J);if(Mt===void 0)continue;const K=Mt.buffer,ot=Mt.type,H=Mt.bytesPerElement,pt=ot===r.INT||ot===r.UNSIGNED_INT||J.gpuType===bf;if(J.isInterleavedBufferAttribute){const at=J.data,Et=at.isInterleavedBuffer===!0?at.stride:at.itemSize,re=J.offset;if(at.isInstancedInterleavedBuffer||at.isInstancedBufferAttribute){for(let kt=0;kt<Y.locationSize;kt++)v(Y.location+kt,at.meshPerAttribute);C.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let kt=0;kt<Y.locationSize;kt++)m(Y.location+kt);r.bindBuffer(r.ARRAY_BUFFER,K);for(let kt=0;kt<Y.locationSize;kt++)y(Y.location+kt,it/Y.locationSize,ot,dt,Et*H,(re+it/Y.locationSize*kt)*H,pt)}else{if(J.isInstancedBufferAttribute){for(let at=0;at<Y.locationSize;at++)v(Y.location+at,J.meshPerAttribute);C.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let at=0;at<Y.locationSize;at++)m(Y.location+at);r.bindBuffer(r.ARRAY_BUFFER,K);for(let at=0;at<Y.locationSize;at++)y(Y.location+at,it/Y.locationSize,ot,dt,it*H,it/Y.locationSize*at*H,pt)}}else if(I!==void 0){const dt=I[q];if(dt!==void 0)switch(dt.length){case 2:r.vertexAttrib2fv(Y.location,dt);break;case 3:r.vertexAttrib3fv(Y.location,dt);break;case 4:r.vertexAttrib4fv(Y.location,dt);break;default:r.vertexAttrib1fv(Y.location,dt)}}}}_()}function w(){R();for(const C in n){const L=n[C];for(const P in L){const U=L[P];for(const N in U){const X=U[N];for(const I in X)h(X[I].object),delete X[I];delete U[N]}}delete n[C]}}function M(C){if(n[C.id]===void 0)return;const L=n[C.id];for(const P in L){const U=L[P];for(const N in U){const X=U[N];for(const I in X)h(X[I].object),delete X[I];delete U[N]}}delete n[C.id]}function x(C){for(const L in n){const P=n[L];for(const U in P){const N=P[U];if(N[C.id]===void 0)continue;const X=N[C.id];for(const I in X)h(X[I].object),delete X[I];delete N[C.id]}}}function S(C){for(const L in n){const P=n[L],U=C.isInstancedMesh===!0?C.id:0,N=P[U];if(N!==void 0){for(const X in N){const I=N[X];for(const q in I)h(I[q].object),delete I[q];delete N[X]}delete P[U],Object.keys(P).length===0&&delete n[L]}}}function R(){E(),o=!0,s!==i&&(s=i,c(s.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:R,resetDefaultState:E,dispose:w,releaseStatesOfGeometry:M,releaseStatesOfObject:S,releaseStatesOfProgram:x,initAttributes:g,enableAttribute:m,disableUnusedAttributes:_}}function E_(r,t,e){let n;function i(l){n=l}function s(l,c){r.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,h){h!==0&&(r.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];e.update(f,n,1)}this.setMode=i,this.render=s,this.renderInstances=o,this.renderMultiDraw=a}function T_(r,t,e,n){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const x=t.get("EXT_texture_filter_anisotropic");i=r.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(x){return!(x!==Ss&&n.convert(x)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(x){const S=x===Ls&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==Pi&&x!==Di&&!S&&n.convert(x)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(ue("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&ue("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&ue("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const d=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),p=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=r.getParameter(r.MAX_TEXTURE_SIZE),m=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),v=r.getParameter(r.MAX_VERTEX_ATTRIBS),_=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),y=r.getParameter(r.MAX_VARYING_VECTORS),b=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),w=r.getParameter(r.MAX_SAMPLES),M=r.getParameter(r.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:g,maxCubemapSize:m,maxAttributes:v,maxVertexUniforms:_,maxVaryings:y,maxFragmentUniforms:b,maxSamples:w,samples:M}}function R_(r){const t=this;let e=null,n=0,i=!1,s=!1;const o=new Ar,a=new xe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const d=u.length!==0||f||n!==0||i;return i=f,n=u.length,d},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){const p=u.clippingPlanes,g=u.clipIntersection,m=u.clipShadows,v=r.get(u);if(!i||p===null||p.length===0||s&&!m)s?h(null):c();else{const _=s?0:n,y=_*4;let b=v.clippingState||null;l.value=b,b=h(p,f,y,d);for(let w=0;w!==y;++w)b[w]=e[w];v.clippingState=b,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,p){const g=u!==null?u.length:0;let m=null;if(g!==0){if(m=l.value,p!==!0||m===null){const v=d+g*4,_=f.matrixWorldInverse;a.getNormalMatrix(_),(m===null||m.length<v)&&(m=new Float32Array(v));for(let y=0,b=d;y!==g;++y,b+=4)o.copy(u[y]).applyMatrix4(_,a),o.normal.toArray(m,b),m[b+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}const Xd=256,k_=3,C_=20,fm=256,dm=16,L_=3,P_=new B,D_=new ee;class nh{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new hm(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,s={}){const{size:o=256,position:a=P_}=s,l=this._renderer;this._setSize(o);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,g=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,g===null&&(t.background=l.getClearColor(D_));const m=new zf(n,i,h);return m.position.copy(a),m.update(l,t),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=p,t.background=g,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Xd,Jc(t))}_fromTexture(t,e){t.mapping===Nr||t.mapping===uo?this._setSize(t.image.length===0?Xd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const t=this._cubeSize,e=eh(t,!1,!1),n=Math.log2(t)-k_;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=eh(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=I_(),this._integrationMaterial=N_());const e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;const s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(e/dm);for(let o=0;o<=n;o++){const a=nh.lodToRoughness(o,n);if(o>n-L_)s.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{const l=a>0?Math.log2(e)+.5*Math.log2(6/(fm*Math.pow(a,4)))+.5:0;i.roughness.value=a,i.lodBias.value=l,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=U_());const n=this._blurMaterial,i=n.uniforms,s=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=s.texture,this._cubeMapGenerator.render(t,0,n),i.envMap.value=t.texture,this._cubeMapGenerator.render(s,0,n)}}function I_(){return Ta("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${fm}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function N_(){return Ta("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:dm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function U_(){return Ta("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${C_}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function F_(r){let t=new WeakMap,e=new WeakMap,n=null;function i(f,d=!1){return f==null?null:d?o(f):s(f)}function s(f){if(f&&f.isTexture){const d=f.mapping;if(d===Ec||d===Tc)if(t.has(f)){const p=t.get(f).texture;return a(p,f.mapping)}else{const p=f.image;if(p&&p.height>0){const g=new Of(p.height);return g.fromEquirectangularTexture(r,f),t.set(f,g),f.addEventListener("dispose",c),a(g.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){const d=f.mapping,p=d===Ec||d===Tc,g=d===Nr||d===uo;if(p||g){let m=e.get(f);const v=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==v)return n===null&&(n=new nh(r)),m=p?n.fromEquirectangular(f,m):n.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{const _=f.image;return p&&_&&_.height>0||g&&_&&l(_)?(n===null&&(n=new nh(r)),m=p?n.fromEquirectangular(f):n.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function a(f,d){return d===Ec?f.mapping=Nr:d===Tc&&(f.mapping=uo),f}function l(f){let d=0;const p=6;for(let g=0;g<p;g++)f[g]!==void 0&&d++;return d===p}function c(f){const d=f.target;d.removeEventListener("dispose",c);const p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){const d=f.target;d.removeEventListener("dispose",h);const p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function z_(r){const t={};function e(n){if(t[n]!==void 0)return t[n];const i=r.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&or("WebGLRenderer: "+n+" extension not supported."),i}}}function O_(r,t,e,n){const i={},s=new WeakMap,o=new FinalizationRegistry(p=>delete i[p]);function a(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete i[p.id],o.unregister(p);const g=s.get(p);g&&(t.remove(g),s.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,g){return i[g.id]!==void 0||(g.addEventListener("dispose",a),i[g.id]=new WeakRef(g),o.register(g,g.id,g),e.memory.geometries++),g}function h(p){const g=p.attributes;for(const m in g)t.update(g[m],r.ARRAY_BUFFER)}function u(p){const g=p.index,m=p.attributes.position;let v=0;if(m===void 0)return;const _=g!==null?g.count:m.count-1,y=m.count>=65535?nm:em,b=new y(Math.ceil(_/3)*6,1),w=b.array;if(g!==null){const x=g.array;v=g.version;for(let S=0,R=0;S<_;S+=3){const E=x[S+0],C=x[S+1],L=x[S+2];w[R++]=E,w[R++]=C,w[R++]=C,w[R++]=L,w[R++]=L,w[R++]=E}}else{v=m.version;for(let x=0,S=0;x<_;x+=3){const R=x+0,E=x+1,C=x+2;w[S++]=R,w[S++]=E,w[S++]=E,w[S++]=C,w[S++]=C,w[S++]=R}}b.version=v;const M=s.get(p);M&&t.remove(M),s.set(p,b)}function f(p){const g=s.get(p);if(g){const m=p.index;m!==null&&g.version<m.version&&u(p)}else u(p);return s.get(p)}function d(){for(const p in i){const g=i[p].deref();g!==void 0&&l(g)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function B_(r,t,e){let n;function i(u){n=u}let s,o;function a(u){s=u.type,o=u.bytesPerElement}function l(u,f){r.drawElements(n,f,s,u*o),e.update(f,n,1)}function c(u,f,d){d!==0&&(r.drawElementsInstanced(n,f,s,u*o,d),e.update(f,n,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,s,u,0,d);let g=0;for(let m=0;m<d;m++)g+=f[m];e.update(g,n,1)}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function G_(r){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,o,a){switch(e.calls++,o){case r.TRIANGLES:e.triangles+=a*(s/3);break;case r.LINES:e.lines+=a*(s/2);break;case r.LINE_STRIP:e.lines+=a*(s-1);break;case r.LINE_LOOP:e.lines+=a*s;break;case r.POINTS:e.points+=a*s;break;default:Ve("WebGLInfo: Unknown draw mode:",o);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function H_(r,t,e){const n=new WeakMap,i=new dn;function s(o,a,l){const c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let f=n.get(a);if(f===void 0||f.count!==u){let E=function(){S.dispose(),n.delete(a),a.removeEventListener("dispose",E)};var d=E;f!==void 0&&f.texture.dispose();const p=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,v=a.morphAttributes.position||[],_=a.morphAttributes.normal||[],y=a.morphAttributes.color||[];let b=0;p===!0&&(b=1),g===!0&&(b=2),m===!0&&(b=3);let w=a.attributes.position.count*b,M=1;w>t.maxTextureSize&&(M=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);const x=new Float32Array(w*M*4*u),S=new Jp(x,w,M,u);S.type=Di,S.needsUpdate=!0;const R=b*4;for(let C=0;C<u;C++){const L=v[C],P=_[C],U=y[C],N=w*M*4*C;for(let X=0;X<L.count;X++){const I=X*R;p===!0&&(i.fromBufferAttribute(L,X),x[N+I+0]=i.x,x[N+I+1]=i.y,x[N+I+2]=i.z,x[N+I+3]=0),g===!0&&(i.fromBufferAttribute(P,X),x[N+I+4]=i.x,x[N+I+5]=i.y,x[N+I+6]=i.z,x[N+I+7]=0),m===!0&&(i.fromBufferAttribute(U,X),x[N+I+8]=i.x,x[N+I+9]=i.y,x[N+I+10]=i.z,x[N+I+11]=U.itemSize===4?i.w:1)}}f={count:u,texture:S,size:new de(w,M)},n.set(a,f),a.addEventListener("dispose",E)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(r,"morphTexture",o.morphTexture,e);else{let p=0;for(let m=0;m<c.length;m++)p+=c[m];const g=a.morphTargetsRelative?1:1-p;l.getUniforms().setValue(r,"morphTargetBaseInfluence",g),l.getUniforms().setValue(r,"morphTargetInfluences",c)}l.getUniforms().setValue(r,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(r,"morphTargetsTextureSize",f.size)}return{update:s}}function V_(r,t,e,n,i){let s=new WeakMap;function o(c){const h=i.render.frame,u=c.geometry,f=t.get(c,u);if(s.get(f)!==h&&(t.update(f),s.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==h&&(e.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,r.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){const d=c.skeleton;s.get(d)!==h&&(d.update(),s.set(d,h))}return f}function a(){s=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}const W_={[Lp]:"LINEAR_TONE_MAPPING",[Pp]:"REINHARD_TONE_MAPPING",[Dp]:"CINEON_TONE_MAPPING",[Ip]:"ACES_FILMIC_TONE_MAPPING",[Up]:"AGX_TONE_MAPPING",[Fp]:"NEUTRAL_TONE_MAPPING",[Np]:"CUSTOM_TONE_MAPPING"};function X_(r,t,e,n,i,s){const o=new Rs(t,e,{type:r,depthBuffer:i,stencilBuffer:s,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let a=null,l=null,c=null;const h=new tn;h.setAttribute("position",new we([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new we([0,2,0,0,2,0],2));const u=new yo({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Gn(h,u),d=new U1(-1,1,1,-1,0,1);let p=null,g=null,m=!1,v,_=null,y=[],b=!1,w=performance.now();this.setSize=function(M,x){o.setSize(M,x),a!==null&&a.setSize(M,x),l!==null&&l.setSize(M,x);for(let S=0;S<y.length;S++){const R=y[S];R.setSize&&R.setSize(M,x)}},this.setEffects=function(M){y=M,b=y.length>0&&y[0].isRenderPass===!0;const x=o.width,S=o.height;y.length>0&&a===null&&(a=new Rs(x,S,{type:Ls,depthBuffer:!1,stencilBuffer:!1}),l=new Rs(x,S,{type:Ls,depthBuffer:!1,stencilBuffer:!1}));const R=i===!0&&y.some(E=>E.needsDepthTexture===!0);R!==(o.depthTexture!==null)&&(R===!0&&c===null&&(c=new va(x,S),s===!0&&(c.format=nr,c.type=ga)),o.dispose(),o.depthTexture=R?c:null,o.resolveDepthBuffer=R,o.storeMultisampledDepthBuffer=R);for(let E=0;E<y.length;E++){const C=y[E];C.setSize&&C.setSize(x,S),R&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(M,x){if(m||M.toneMapping===ar&&y.length===0)return!1;if(_=x,x!==null){const S=x.width,R=x.height;(o.width!==S||o.height!==R)&&this.setSize(S,R)}return b===!1&&M.setRenderTarget(o),v=M.toneMapping,M.toneMapping=ar,!0},this.hasRenderPass=function(){return b},this.end=function(M){M.toneMapping=v,m=!0;const x=performance.now(),S=(x-w)/1e3;w=x;let R=o,E=a;for(let C=0;C<y.length;C++){const L=y[C];L.enabled!==!1&&(L.render(M,E,R,S),L.needsSwap!==!1&&(R=E,E=E===a?l:a))}if(p!==M.outputColorSpace||g!==M.toneMapping){p=M.outputColorSpace,g=M.toneMapping,u.defines={},Ie.getTransfer(p)===Ze&&(u.defines.SRGB_TRANSFER="");const C=W_[g];C&&(u.defines[C]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=R.texture,M.setRenderTarget(_),M.render(f,d),_=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}const pm=new ui,mm=new va(1,1),gm=new rm(1),vm=new Jp,xm=new Qp,_m=new sm,qd=[],Yd=[],$d=new Float32Array(16),Kd=new Float32Array(9),Zd=new Float32Array(4);function Ra(r,t,e){const n=r[0];if(n<=0||n>0)return r;const i=t*e;let s=qd[i];if(s===void 0&&(s=new Float32Array(i),qd[i]=s),t!==0){n.toArray(s,0);for(let o=1,a=0;o!==t;++o)a+=e,r[o].toArray(s,a)}return s}function Pn(r,t){if(r.length!==t.length)return!1;for(let e=0,n=r.length;e<n;e++)if(r[e]!==t[e])return!1;return!0}function Dn(r,t){for(let e=0,n=t.length;e<n;e++)r[e]=t[e]}function ph(r,t){let e=Yd[t];e===void 0&&(e=new Int32Array(t),Yd[t]=e);for(let n=0;n!==t;++n)e[n]=r.allocateTextureUnit();return e}function q_(r,t){const e=this.cache;e[0]!==t&&(r.uniform1f(this.addr,t),e[0]=t)}function Y_(r,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pn(e,t))return;r.uniform2fv(this.addr,t),Dn(e,t)}}function $_(r,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(r.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Pn(e,t))return;r.uniform3fv(this.addr,t),Dn(e,t)}}function K_(r,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pn(e,t))return;r.uniform4fv(this.addr,t),Dn(e,t)}}function Z_(r,t){const e=this.cache,n=t.elements;if(n===void 0){if(Pn(e,t))return;r.uniformMatrix2fv(this.addr,!1,t),Dn(e,t)}else{if(Pn(e,n))return;Zd.set(n),r.uniformMatrix2fv(this.addr,!1,Zd),Dn(e,n)}}function J_(r,t){const e=this.cache,n=t.elements;if(n===void 0){if(Pn(e,t))return;r.uniformMatrix3fv(this.addr,!1,t),Dn(e,t)}else{if(Pn(e,n))return;Kd.set(n),r.uniformMatrix3fv(this.addr,!1,Kd),Dn(e,n)}}function Q_(r,t){const e=this.cache,n=t.elements;if(n===void 0){if(Pn(e,t))return;r.uniformMatrix4fv(this.addr,!1,t),Dn(e,t)}else{if(Pn(e,n))return;$d.set(n),r.uniformMatrix4fv(this.addr,!1,$d),Dn(e,n)}}function j_(r,t){const e=this.cache;t=Number(t),e[0]!==t&&(r.uniform1i(this.addr,t),e[0]=t)}function tM(r,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pn(e,t))return;r.uniform2iv(this.addr,t),Dn(e,t)}}function eM(r,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Pn(e,t))return;r.uniform3iv(this.addr,t),Dn(e,t)}}function nM(r,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pn(e,t))return;r.uniform4iv(this.addr,t),Dn(e,t)}}function iM(r,t){const e=this.cache;e[0]!==t&&(r.uniform1ui(this.addr,t),e[0]=t)}function sM(r,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pn(e,t))return;r.uniform2uiv(this.addr,t),Dn(e,t)}}function rM(r,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Pn(e,t))return;r.uniform3uiv(this.addr,t),Dn(e,t)}}function oM(r,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pn(e,t))return;r.uniform4uiv(this.addr,t),Dn(e,t)}}function mh(r){return r.version===0&&(r.compareFunction=Yp,r.needsUpdate=!0),r}function aM(r,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s;this.type===r.SAMPLER_2D_SHADOW?s=mh(mm):s=pm,e.setTexture2D(t||s,i)}function lM(r,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||xm,i)}function cM(r,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s;this.type===r.SAMPLER_CUBE_SHADOW?s=mh(gm):s=_m,e.setTextureCube(t||s,i)}function hM(r,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||vm,i)}function uM(r){switch(r){case 5126:return q_;case 35664:return Y_;case 35665:return $_;case 35666:return K_;case 35674:return Z_;case 35675:return J_;case 35676:return Q_;case 5124:case 35670:return j_;case 35667:case 35671:return tM;case 35668:case 35672:return eM;case 35669:case 35673:return nM;case 5125:return iM;case 36294:return sM;case 36295:return rM;case 36296:return oM;case 35678:case 36198:case 36298:case 36306:case 35682:return aM;case 35679:case 36299:case 36307:return lM;case 35680:case 36300:case 36308:case 36293:return cM;case 36289:case 36303:case 36311:case 36292:return hM}}function fM(r,t){r.uniform1fv(this.addr,t)}function dM(r,t){const e=Ra(t,this.size,2);r.uniform2fv(this.addr,e)}function pM(r,t){const e=Ra(t,this.size,3);r.uniform3fv(this.addr,e)}function mM(r,t){const e=Ra(t,this.size,4);r.uniform4fv(this.addr,e)}function gM(r,t){const e=Ra(t,this.size,4);r.uniformMatrix2fv(this.addr,!1,e)}function vM(r,t){const e=Ra(t,this.size,9);r.uniformMatrix3fv(this.addr,!1,e)}function xM(r,t){const e=Ra(t,this.size,16);r.uniformMatrix4fv(this.addr,!1,e)}function _M(r,t){r.uniform1iv(this.addr,t)}function MM(r,t){r.uniform2iv(this.addr,t)}function yM(r,t){r.uniform3iv(this.addr,t)}function wM(r,t){r.uniform4iv(this.addr,t)}function bM(r,t){r.uniform1uiv(this.addr,t)}function SM(r,t){r.uniform2uiv(this.addr,t)}function AM(r,t){r.uniform3uiv(this.addr,t)}function EM(r,t){r.uniform4uiv(this.addr,t)}function TM(r,t,e){const n=this.cache,i=t.length,s=ph(e,i);Pn(n,s)||(r.uniform1iv(this.addr,s),Dn(n,s));let o;this.type===r.SAMPLER_2D_SHADOW?o=mh(mm):o=pm;for(let a=0;a!==i;++a)e.setTexture2D(t[a]||o,s[a])}function RM(r,t,e){const n=this.cache,i=t.length,s=ph(e,i);Pn(n,s)||(r.uniform1iv(this.addr,s),Dn(n,s));for(let o=0;o!==i;++o)e.setTexture3D(t[o]||xm,s[o])}function kM(r,t,e){const n=this.cache,i=t.length,s=ph(e,i);Pn(n,s)||(r.uniform1iv(this.addr,s),Dn(n,s));let o;this.type===r.SAMPLER_CUBE_SHADOW?o=mh(gm):o=_m;for(let a=0;a!==i;++a)e.setTextureCube(t[a]||o,s[a])}function CM(r,t,e){const n=this.cache,i=t.length,s=ph(e,i);Pn(n,s)||(r.uniform1iv(this.addr,s),Dn(n,s));for(let o=0;o!==i;++o)e.setTexture2DArray(t[o]||vm,s[o])}function LM(r){switch(r){case 5126:return fM;case 35664:return dM;case 35665:return pM;case 35666:return mM;case 35674:return gM;case 35675:return vM;case 35676:return xM;case 5124:case 35670:return _M;case 35667:case 35671:return MM;case 35668:case 35672:return yM;case 35669:case 35673:return wM;case 5125:return bM;case 36294:return SM;case 36295:return AM;case 36296:return EM;case 35678:case 36198:case 36298:case 36306:case 35682:return TM;case 35679:case 36299:case 36307:return RM;case 35680:case 36300:case 36308:case 36293:return kM;case 36289:case 36303:case 36311:case 36292:return CM}}class PM{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=uM(e.type)}}class DM{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=LM(e.type)}}class IM{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let s=0,o=i.length;s!==o;++s){const a=i[s];a.setValue(t,e[a.id],n)}}}const Zh=/(\w+)(\])?(\[|\.)?/g;function Jd(r,t){r.seq.push(t),r.map[t.id]=t}function NM(r,t,e){const n=r.name,i=n.length;for(Zh.lastIndex=0;;){const s=Zh.exec(n),o=Zh.lastIndex;let a=s[1];const l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===i){Jd(e,c===void 0?new PM(a,r,t):new DM(a,r,t));break}else{let u=e.map[a];u===void 0&&(u=new IM(a),Jd(e,u)),e=u}}}class Dc{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){const a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);NM(a,l,this)}const i=[],s=[];for(const o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(o):s.push(o);i.length>0&&(this.seq=i.concat(s))}setValue(t,e,n,i){const s=this.map[e];s!==void 0&&s.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let s=0,o=e.length;s!==o;++s){const a=e[s],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,s=t.length;i!==s;++i){const o=t[i];o.id in e&&n.push(o)}return n}}function Qd(r,t,e){const n=r.createShader(t);return r.shaderSource(n,e),r.compileShader(n),n}const UM=37297;let FM=0;function zM(r,t){const e=r.split(`
`),n=[],i=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let o=i;o<s;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const jd=new xe;function OM(r){Ie._getMatrix(jd,Ie.workingColorSpace,r);const t=`mat3( ${jd.elements.map(e=>e.toFixed(4))} )`;switch(Ie.getTransfer(r)){case Yc:return[t,"LinearTransferOETF"];case Ze:return[t,"sRGBTransferOETF"];default:return ue("WebGLProgram: Unsupported color space: ",r),[t,"LinearTransferOETF"]}}function t0(r,t,e){const n=r.getShaderParameter(t,r.COMPILE_STATUS),s=(r.getShaderInfoLog(t)||"").trim();if(n&&s==="")return"";const o=/ERROR: 0:(\d+)/.exec(s);if(o){const a=parseInt(o[1]);return e.toUpperCase()+`

`+s+`

`+zM(r.getShaderSource(t),a)}else return s}function BM(r,t){const e=OM(t);return[`vec4 ${r}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const GM={[Lp]:"Linear",[Pp]:"Reinhard",[Dp]:"Cineon",[Ip]:"ACESFilmic",[Up]:"AgX",[Fp]:"Neutral",[Np]:"Custom"};function HM(r,t){const e=GM[t];return e===void 0?(ue("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+r+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+r+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Xl=new B;function VM(){Ie.getLuminanceCoefficients(Xl);const r=Xl.x.toFixed(4),t=Xl.y.toFixed(4),e=Xl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${r}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function WM(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Xa).join(`
`)}function XM(r){const t=[];for(const e in r){const n=r[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function qM(r,t){const e={},n=r.getProgramParameter(t,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const s=r.getActiveAttrib(t,i),o=s.name;let a=1;s.type===r.FLOAT_MAT2&&(a=2),s.type===r.FLOAT_MAT3&&(a=3),s.type===r.FLOAT_MAT4&&(a=4),e[o]={type:s.type,location:r.getAttribLocation(t,o),locationSize:a}}return e}function Xa(r){return r!==""}function e0(r,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return r.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function n0(r,t){return r.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const YM=/^[ \t]*#include +<([\w\d./]+)>/gm;function uf(r){return r.replace(YM,$M)}function $M(r,t){const e=Se[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return uf(e)}const KM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function i0(r){return r.replace(KM,ZM)}function ZM(r,t,e,n){let i="";for(let s=parseInt(t);s<parseInt(e);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function s0(r){let t=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?t+=`
#define HIGH_PRECISION`:r.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const JM={[Ac]:"SHADOWMAP_TYPE_PCF",[Wa]:"SHADOWMAP_TYPE_VSM"};function QM(r){return JM[r.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const jM={[uo]:"ENVMAP_MODE_REFRACTION"};function ty(r){return r.envMap===!1?"ENVMAP_MODE_REFLECTION":jM[r.envMapMode]||"ENVMAP_MODE_REFLECTION"}const ey={[Cp]:"ENVMAP_BLENDING_MULTIPLY",[Eg]:"ENVMAP_BLENDING_MIX",[Tg]:"ENVMAP_BLENDING_ADD"};function ny(r){return r.envMap===!1?"ENVMAP_BLENDING_NONE":ey[r.combine]||"ENVMAP_BLENDING_NONE"}function iy(r,t,e,n){const i=r.getContext(),s=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=QM(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=ty(e),u=ny(e),f=WM(e),d=XM(s),p=i.createProgram();let g,m,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Xa).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Xa).join(`
`),m.length>0&&(m+=`
`)):(g=[s0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Xa).join(`
`),m=[s0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ar?"#define TONE_MAPPING":"",e.toneMapping!==ar?Se.tonemapping_pars_fragment:"",e.toneMapping!==ar?HM("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Se.colorspace_pars_fragment,BM("linearToOutputTexel",e.outputColorSpace),VM(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Xa).join(`
`)),o=uf(o),o=e0(o,e),o=n0(o,e),a=uf(a),a=e0(a,e),a=n0(a,e),o=i0(o),a=i0(a),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===Ur?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ur?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const _=v+g+o,y=v+m+a,b=Qd(i,i.VERTEX_SHADER,_),w=Qd(i,i.FRAGMENT_SHADER,y);i.attachShader(p,b),i.attachShader(p,w),e.index0AttributeName!==void 0?i.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function M(E){if(r.debug.checkShaderErrors){const C=i.getProgramInfoLog(p)||"",L=i.getShaderInfoLog(b)||"",P=i.getShaderInfoLog(w)||"",U=C.trim(),N=L.trim(),X=P.trim();let I=!0,q=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(I=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,p,b,w);else{const Y=t0(i,b,"vertex"),J=t0(i,w,"fragment");Ve("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+U+`
`+Y+`
`+J)}else U!==""?ue("WebGLProgram: Program Info Log:",U):(N===""||X==="")&&(q=!1);q&&(E.diagnostics={runnable:I,programLog:U,vertexShader:{log:N,prefix:g},fragmentShader:{log:X,prefix:m}})}i.deleteShader(b),i.deleteShader(w),x=new Dc(i,p),S=qM(i,p)}let x;this.getUniforms=function(){return x===void 0&&M(this),x};let S;this.getAttributes=function(){return S===void 0&&M(this),S};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=i.getProgramParameter(p,UM)),R},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=FM++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=b,this.fragmentShader=w,this}let sy=0;class ry{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){const i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new oy(t),e.set(t,n)),n}}class oy{constructor(t){this.id=sy++,this.code=t,this.usedTimes=0}}function ay(r){return r===fo||r===Wc||r===Xc}function ly(r,t,e,n,i,s){const o=new jp,a=new ry,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,S,R,E,C,L){const P=E.fog,U=C.geometry,N=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?E.environment:null,X=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,I=t.get(x.envMap||N,X),q=f[x.type];let Y=n.precision;x.precision!==null&&(Y=n.getMaxPrecision(x.precision),Y!==x.precision&&ue("WebGLProgram.getParameters:",x.precision,"not supported, using",Y,"instead."));const J=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,dt=J!==void 0?J.length:0;let it=0;U.morphAttributes.position!==void 0&&(it=1),U.morphAttributes.normal!==void 0&&(it=2),U.morphAttributes.color!==void 0&&(it=3);let Mt,K,ot,H;if(q){const Pt=Ms[q];Mt=Pt.vertexShader,K=Pt.fragmentShader}else{Mt=x.vertexShader,K=x.fragmentShader;const Pt=a.getVertexShaderStage(x),be=a.getFragmentShaderStage(x);a.update(x,Pt,be),ot=Pt.id,H=be.id}const pt=r.getRenderTarget(),at=r.state.buffers.depth.getReversed(),Et=C.isInstancedMesh===!0,re=C.isBatchedMesh===!0,kt=!!x.map,Bt=!!x.matcap,Ot=!!I,zt=Ot&&I.isPMREMTexture===!0,ce=!!x.aoMap,le=!!x.lightMap,Be=!!x.bumpMap&&x.wireframe===!1,Te=!!x.normalMap,qe=!!x.displacementMap,Ye=!!x.emissiveMap,an=!!x.metalnessMap,un=!!x.roughnessMap,Qe=x.anisotropy>0,O=x.clearcoat>0,mn=x.diffuseRoughness>0,ke=x.dispersion>0,De=x.retroreflectivity>0,vt=x.iridescence>0,$e=x.sheen>0,$t=x.transmission>0,Kt=Qe&&!!x.anisotropyMap,k=O&&!!x.clearcoatMap,A=O&&!!x.clearcoatNormalMap,G=O&&!!x.clearcoatRoughnessMap,ht=mn&&!!x.diffuseRoughnessMap,W=vt&&!!x.iridescenceMap,ct=vt&&!!x.iridescenceThicknessMap,yt=$e&&!!x.sheenColorMap,j=$e&&!!x.sheenRoughnessMap,nt=!!x.specularMap,xt=!!x.specularColorMap,Nt=!!x.specularIntensityMap,D=$t&&!!x.transmissionMap,tt=$t&&!!x.thicknessMap,ut=!!x.gradientMap,gt=!!x.alphaMap,St=x.alphaTest>0,Ct=!!x.alphaHash,oe=!!x.extensions;let ft=ar;x.toneMapped&&(pt===null||pt.isXRRenderTarget===!0)&&(ft=r.toneMapping);const pe=zt?I.isCompressedCubeTexture?I.image[0].mipmaps:I.mipmaps:null,Ht={shaderID:q,shaderType:x.type,shaderName:x.name,vertexShader:Mt,fragmentShader:K,defines:x.defines,customVertexShaderID:ot,customFragmentShaderID:H,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:Y,batching:re,batchingColor:re&&C._colorsTexture!==null,instancing:Et,instancingColor:Et&&C.instanceColor!==null,instancingMorph:Et&&C.morphTexture!==null,outputColorSpace:pt===null?r.outputColorSpace:pt.isXRRenderTarget===!0?pt.texture.colorSpace:Ie.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:kt,matcap:Bt,envMap:Ot,envMapMode:Ot&&I.mapping,envMapPMREM:zt,envMapMaxLod:zt?pe.length-1:null,envMapSize:zt?pe[0].width:null,aoMap:ce,lightMap:le,bumpMap:Be,normalMap:Te,displacementMap:qe,emissiveMap:Ye,normalMapObjectSpace:Te&&x.normalMapType===Cg,normalMapTangentSpace:Te&&x.normalMapType===fd,packedNormalMap:Te&&x.normalMapType===fd&&ay(x.normalMap.format),metalnessMap:an,roughnessMap:un,anisotropy:Qe,anisotropyMap:Kt,clearcoat:O,clearcoatMap:k,clearcoatNormalMap:A,clearcoatRoughnessMap:G,diffuseRoughness:mn,diffuseRoughnessMap:ht,dispersion:ke,retroreflection:De,iridescence:vt,iridescenceMap:W,iridescenceThicknessMap:ct,sheen:$e,sheenColorMap:yt,sheenRoughnessMap:j,specularMap:nt,specularColorMap:xt,specularIntensityMap:Nt,transmission:$t,transmissionMap:D,thicknessMap:tt,gradientMap:ut,opaque:x.transparent===!1&&x.blending===Ka&&x.alphaToCoverage===!1,alphaMap:gt,alphaTest:St,alphaHash:Ct,combine:x.combine,mapUv:kt&&d(x.map.channel),aoMapUv:ce&&d(x.aoMap.channel),lightMapUv:le&&d(x.lightMap.channel),bumpMapUv:Be&&d(x.bumpMap.channel),normalMapUv:Te&&d(x.normalMap.channel),displacementMapUv:qe&&d(x.displacementMap.channel),emissiveMapUv:Ye&&d(x.emissiveMap.channel),metalnessMapUv:an&&d(x.metalnessMap.channel),roughnessMapUv:un&&d(x.roughnessMap.channel),anisotropyMapUv:Kt&&d(x.anisotropyMap.channel),clearcoatMapUv:k&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:A&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ht&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:W&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:ct&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:yt&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:j&&d(x.sheenRoughnessMap.channel),specularMapUv:nt&&d(x.specularMap.channel),specularColorMapUv:xt&&d(x.specularColorMap.channel),specularIntensityMapUv:Nt&&d(x.specularIntensityMap.channel),transmissionMapUv:D&&d(x.transmissionMap.channel),thicknessMapUv:tt&&d(x.thicknessMap.channel),alphaMapUv:gt&&d(x.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(Te||Qe),vertexNormals:!!U.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!U.attributes.uv&&(kt||gt),fog:!!P,useFog:x.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||U.attributes.normal===void 0&&Te===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:at,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:dt,morphTextureStride:it,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:L.filter(Pt=>Pt.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:x.dithering,shadowMapEnabled:r.shadowMap.enabled&&R.length>0,shadowMapType:r.shadowMap.type,toneMapping:ft,decodeVideoTexture:kt&&x.map.isVideoTexture===!0&&Ie.getTransfer(x.map.colorSpace)===Ze,decodeVideoTextureEmissive:Ye&&x.emissiveMap.isVideoTexture===!0&&Ie.getTransfer(x.emissiveMap.colorSpace)===Ze,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Vi,flipSided:x.side===hi,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:oe&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(oe&&x.extensions.multiDraw===!0||re)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Ht.vertexUv1s=l.has(1),Ht.vertexUv2s=l.has(2),Ht.vertexUv3s=l.has(3),l.clear(),Ht}function g(x){const S=[];if(x.shaderID?S.push(x.shaderID):(S.push(x.customVertexShaderID),S.push(x.customFragmentShaderID)),x.defines!==void 0)for(const R in x.defines)S.push(R),S.push(x.defines[R]);return x.isRawShaderMaterial===!1&&(m(S,x),v(S,x)),S.push(x.customProgramCacheKey),S.join()}function m(x,S){x.push(S.precision),x.push(S.outputColorSpace),x.push(S.envMapMode),x.push(S.envMapPMREM),x.push(S.envMapMaxLod),x.push(S.envMapSize),x.push(S.mapUv),x.push(S.alphaMapUv),x.push(S.lightMapUv),x.push(S.aoMapUv),x.push(S.bumpMapUv),x.push(S.normalMapUv),x.push(S.displacementMapUv),x.push(S.emissiveMapUv),x.push(S.metalnessMapUv),x.push(S.roughnessMapUv),x.push(S.anisotropyMapUv),x.push(S.clearcoatMapUv),x.push(S.clearcoatNormalMapUv),x.push(S.clearcoatRoughnessMapUv),x.push(S.diffuseRoughnessMapUv),x.push(S.iridescenceMapUv),x.push(S.iridescenceThicknessMapUv),x.push(S.sheenColorMapUv),x.push(S.sheenRoughnessMapUv),x.push(S.specularMapUv),x.push(S.specularColorMapUv),x.push(S.specularIntensityMapUv),x.push(S.transmissionMapUv),x.push(S.thicknessMapUv),x.push(S.combine),x.push(S.fogExp2),x.push(S.sizeAttenuation),x.push(S.morphTargetsCount),x.push(S.numSunLights),x.push(S.numDirLights),x.push(S.numPointLights),x.push(S.numSpotLights),x.push(S.numSpotLightMaps),x.push(S.numHemiLights),x.push(S.numRectAreaLights),x.push(S.numSunLightShadows),x.push(S.numDirLightShadows),x.push(S.numPointLightShadows),x.push(S.numSpotLightShadows),x.push(S.numSpotLightShadowsWithMaps),x.push(S.numLightProbeGrids),x.push(S.shadowMapType),x.push(S.toneMapping),x.push(S.numClippingPlanes),x.push(S.numClipIntersection),x.push(S.depthPacking)}function v(x,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),x.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),x.push(o.mask)}function _(x){const S=f[x.type];let R;if(S){const E=Ms[S];R=L1.clone(E.uniforms)}else R=x.uniforms;return R}function y(x,S){let R=h.get(S);return R!==void 0?++R.usedTimes:(R=new iy(r,S,x,i),c.push(R),h.set(S,R)),R}function b(x){if(--x.usedTimes===0){const S=c.indexOf(x);c[S]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function w(x){a.remove(x)}function M(){a.dispose()}return{getParameters:p,getProgramCacheKey:g,getUniforms:_,acquireProgram:y,releaseProgram:b,releaseShaderCache:w,programs:c,dispose:M}}function cy(){let r=new WeakMap;function t(o){return r.has(o)}function e(o){let a=r.get(o);return a===void 0&&(a={},r.set(o,a)),a}function n(o){r.delete(o)}function i(o,a,l){r.get(o)[a]=l}function s(){r=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:s}}function hy(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.material.id!==t.material.id?r.material.id-t.material.id:r.materialVariant!==t.materialVariant?r.materialVariant-t.materialVariant:r.z!==t.z?r.z-t.z:r.id-t.id}function r0(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.z!==t.z?t.z-r.z:r.id-t.id}function o0(){const r=[];let t=0;const e=[],n=[],i=[];function s(){t=0,e.length=0,n.length=0,i.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,p,g,m,v){let _=r[t];return _===void 0?(_={id:f.id,object:f,geometry:d,material:p,materialVariant:o(f),groupOrder:g,renderOrder:f.renderOrder,z:m,group:v},r[t]=_):(_.id=f.id,_.object=f,_.geometry=d,_.material=p,_.materialVariant=o(f),_.groupOrder=g,_.renderOrder=f.renderOrder,_.z=m,_.group=v),t++,_}function l(f,d,p,g,m,v,_){_.reversedDepth===!0&&(m=-m);const y=a(f,d,p,g,m,v);p.transmission>0?n.push(y):p.transparent===!0?i.push(y):e.push(y)}function c(f,d,p,g,m,v){const _=a(f,d,p,g,m,v);p.transmission>0?n.unshift(_):p.transparent===!0?i.unshift(_):e.unshift(_)}function h(f,d){e.length>1&&e.sort(f||hy),n.length>1&&n.sort(d||r0),i.length>1&&i.sort(d||r0)}function u(){for(let f=t,d=r.length;f<d;f++){const p=r[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:s,push:l,unshift:c,finish:u,sort:h}}function uy(){let r=new WeakMap;function t(n,i){const s=r.get(n);let o;return s===void 0?(o=new o0,r.set(n,[o])):i>=s.length?(o=new o0,s.push(o)):o=s[i],o}function e(){r=new WeakMap}return{get:t,dispose:e}}function fy(){const r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new B,color:new ee};break;case"SpotLight":e={position:new B,direction:new B,color:new ee,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new B,color:new ee,distance:0,decay:0};break;case"HemisphereLight":e={direction:new B,skyColor:new ee,groundColor:new ee};break;case"RectAreaLight":e={color:new ee,position:new B,halfWidth:new B,halfHeight:new B};break}return r[t.id]=e,e}}}function dy(){const r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new de};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new de};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new de,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[t.id]=e,e}}}let py=0;function my(r,t){return(t.castShadow?2:0)-(r.castShadow?2:0)+(t.map?1:0)-(r.map?1:0)}function gy(r){const t=new fy,e=dy(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new B,s=new Xe,o=new Xe;function a(c){let h=0,u=0,f=0,d=0,p=0,g=0,m=0,v=0,_=0,y=0,b=0,w=0,M=0,x=0,S=0,R=0;c.sort(my);for(let C=0,L=c.length;C<L;C++){const P=c[C],U=P.color,N=P.intensity,X=P.distance;let I=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===fo?I=P.shadow.map.texture:I=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=U.r*N,u+=U.g*N,f+=U.b*N;else if(P.isSunLight){const q=t.get(P);if(q.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Y=P.shadow,J=e.get(P);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),n.sunShadow[p]=J,n.sunShadowMap[p]=I;const dt=Y.getViewportCount();for(let it=0;it<dt;it++)n.sunShadowMatrix[g+it]=Y.getMatrix(it),n.sunShadowCascade[g+it]=Y._cascadeData[it];g+=dt,p++}n.sun[d]=q,d++}else if(P.isDirectionalLight){const q=t.get(P);if(q.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Y=P.shadow,J=e.get(P);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize=Y.mapSize,n.directionalShadow[m]=J,n.directionalShadowMap[m]=I,n.directionalShadowMatrix[m]=P.shadow.matrix,w++}n.directional[m]=q,m++}else if(P.isSpotLight){const q=t.get(P);q.position.setFromMatrixPosition(P.matrixWorld),q.color.copy(U).multiplyScalar(N),q.distance=X,q.coneCos=Math.cos(P.angle),q.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),q.decay=P.decay,n.spot[_]=q;const Y=P.shadow;if(P.map&&(n.spotLightMap[S]=P.map,S++,Y.updateMatrices(P),P.castShadow&&R++),n.spotLightMatrix[_]=Y.matrix,P.castShadow){const J=e.get(P);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize=Y.mapSize,n.spotShadow[_]=J,n.spotShadowMap[_]=I,x++}_++}else if(P.isRectAreaLight){const q=t.get(P);q.color.copy(U).multiplyScalar(N),q.halfWidth.set(P.width*.5,0,0),q.halfHeight.set(0,P.height*.5,0),n.rectArea[y]=q,y++}else if(P.isPointLight){const q=t.get(P);if(q.color.copy(P.color).multiplyScalar(P.intensity),q.distance=P.distance,q.decay=P.decay,P.castShadow){const Y=P.shadow,J=e.get(P);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize=Y.mapSize,J.shadowCameraNear=Y.camera.near,J.shadowCameraFar=Y.camera.far,n.pointShadow[v]=J,n.pointShadowMap[v]=I,n.pointShadowMatrix[v]=P.shadow.matrix,M++}n.point[v]=q,v++}else if(P.isHemisphereLight){const q=t.get(P);q.skyColor.copy(P.color).multiplyScalar(N),q.groundColor.copy(P.groundColor).multiplyScalar(N),n.hemi[b]=q,b++}}y>0&&(r.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=It.LTC_FLOAT_1,n.rectAreaLTC2=It.LTC_FLOAT_2):(n.rectAreaLTC1=It.LTC_HALF_1,n.rectAreaLTC2=It.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;const E=n.hash;(E.sunLength!==d||E.directionalLength!==m||E.pointLength!==v||E.spotLength!==_||E.rectAreaLength!==y||E.hemiLength!==b||E.numSunShadows!==p||E.numDirectionalShadows!==w||E.numPointShadows!==M||E.numSpotShadows!==x||E.numSpotMaps!==S)&&(n.sun.length=d,n.directional.length=m,n.spot.length=_,n.rectArea.length=y,n.point.length=v,n.hemi.length=b,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=g,n.sunShadowCascade.length=g,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+S-R,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=R,E.sunLength=d,E.directionalLength=m,E.pointLength=v,E.spotLength=_,E.rectAreaLength=y,E.hemiLength=b,E.numSunShadows=p,E.numDirectionalShadows=w,E.numPointShadows=M,E.numSpotShadows=x,E.numSpotMaps=S,n.version=py++)}function l(c,h){let u=0,f=0,d=0,p=0,g=0,m=0;const v=h.matrixWorldInverse;for(let _=0,y=c.length;_<y;_++){const b=c[_];if(b.isSunLight){const w=n.sun[u];w.direction.setFromMatrixPosition(b.matrixWorld),w.direction.transformDirection(v),u++}else if(b.isDirectionalLight){const w=n.directional[f];w.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),w.direction.sub(i),w.direction.transformDirection(v),f++}else if(b.isSpotLight){const w=n.spot[p];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(v),w.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),w.direction.sub(i),w.direction.transformDirection(v),p++}else if(b.isRectAreaLight){const w=n.rectArea[g];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(v),o.identity(),s.copy(b.matrixWorld),s.premultiply(v),o.extractRotation(s),w.halfWidth.set(b.width*.5,0,0),w.halfHeight.set(0,b.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),g++}else if(b.isPointLight){const w=n.point[d];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(v),d++}else if(b.isHemisphereLight){const w=n.hemi[m];w.direction.setFromMatrixPosition(b.matrixWorld),w.direction.transformDirection(v),m++}}}return{setup:a,setupView:l,state:n}}function a0(r){const t=new gy(r),e=[],n=[],i=[];function s(u){h.camera=u,e.length=0,n.length=0,i.length=0}function o(u){u.isLightProbeGrid?i.push(u):e.push(u)}function a(u){n.push(u)}function l(){t.setup(e),i.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){t.setupView(e,u)}const h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function vy(r){let t=new WeakMap;function e(i,s=0){const o=t.get(i);let a;return o===void 0?(a=new a0(r),t.set(i,[a])):s>=o.length?(a=new a0(r),o.push(a)):a=o[s],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const xy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,_y=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,My=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],yy=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],l0=new Xe,Fa=new B,Jh=new B;function wy(r,t,e){let n=new Qc;const i=new de,s=new de,o=new dn,a=new I1,l=new N1,c={},h=e.maxTextureSize,u={[ho]:hi,[hi]:ho,[Vi]:Vi},f=new mo({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new de},radius:{value:4}},vertexShader:xy,fragmentShader:_y}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const p=new tn;p.setAttribute("position",new Fe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new Gn(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ac;let v=this.type;this.render=function(M,x,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;this.type===ag&&(ue("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ac);const R=r.getRenderTarget(),E=r.getActiveCubeFace(),C=r.getActiveMipmapLevel(),L=r.state;L.setBlending(ia),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);const P=v!==this.type;P&&x.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(N=>N.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,N=M.length;U<N;U++){const X=M[U],I=X.shadow;if(I===void 0){ue("WebGLShadowMap:",X,"has no shadow.");continue}if(I.autoUpdate===!1&&I.needsUpdate===!1)continue;i.copy(I.mapSize);const q=I.getFrameExtents();i.multiply(q),s.copy(I.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/q.x),i.x=s.x*q.x,I.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/q.y),i.y=s.y*q.y,I.mapSize.y=s.y));const Y=r.state.buffers.depth.getReversed();if(I.camera._reversedDepth=Y,I.map===null||P===!0){if(I.map!==null&&(I.map.depthTexture!==null&&(I.map.depthTexture.dispose(),I.map.depthTexture=null),I.map.dispose()),this.type===Wa){if(X.isPointLight){ue("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}I.map=new Rs(i.x,i.y,{format:fo,type:Ls,minFilter:ni,magFilter:ni,generateMipmaps:!1}),I.map.texture.name=X.name+".shadowMap",I.map.depthTexture=new va(i.x,i.y,Di),I.map.depthTexture.name=X.name+".shadowMapDepth",I.map.depthTexture.format=dr,I.map.depthTexture.compareFunction=null,I.map.depthTexture.minFilter=wn,I.map.depthTexture.magFilter=wn}else X.isPointLight?(I.map=new Of(i.x),I.map.depthTexture=new rm(i.x,Cs)):(I.map=new Rs(i.x,i.y),I.map.depthTexture=new va(i.x,i.y,Cs)),I.map.depthTexture.name=X.name+".shadowMap",I.map.depthTexture.format=dr,this.type===Ac?(I.map.depthTexture.compareFunction=Y?qp:Xp,I.map.depthTexture.minFilter=ni,I.map.depthTexture.magFilter=ni):(I.map.depthTexture.compareFunction=null,I.map.depthTexture.minFilter=wn,I.map.depthTexture.magFilter=wn);I.camera.updateProjectionMatrix()}I.map.isWebGLCubeRenderTarget!==!0&&(I.map.width!==i.x||I.map.height!==i.y)&&I.map.setSize(i.x,i.y);const J=I.map.isWebGLCubeRenderTarget?6:I.getViewportCount();X.isPointLight!==!0&&I.updateMatrices(X,S);const dt=I.camera.layers.mask&4294967294?I.camera.layers:S.layers;for(let it=0;it<J;it++){const Mt=I.getCamera(it);if(X.isPointLight){const K=I.camera,ot=I.matrix,H=X.distance||K.far;H!==K.far&&(K.far=H,K.updateProjectionMatrix()),Fa.setFromMatrixPosition(X.matrixWorld),K.position.copy(Fa),Jh.copy(K.position),Jh.add(My[it]),K.up.copy(yy[it]),K.lookAt(Jh),K.updateMatrixWorld(),ot.makeTranslation(-Fa.x,-Fa.y,-Fa.z),l0.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),I._frustum.setFromProjectionMatrix(l0,K.coordinateSystem,K.reversedDepth)}if(I.map.isWebGLCubeRenderTarget)r.setRenderTarget(I.map,it),r.clear();else{it===0&&(r.setRenderTarget(I.map),r.clear());const K=I.getViewport(it);o.set(s.x*K.x,s.y*K.y,s.x*K.z,s.y*K.w),L.viewport(o)}n=I.getFrustum(it),b(x,S,Mt,X,dt,this.type)}I.isPointLightShadow!==!0&&this.type===Wa&&_(I,S),I.needsUpdate=!1}v=this.type,m.needsUpdate=!1,r.setRenderTarget(R,E,C)};function _(M,x){const S=t.update(g);f.defines.VSM_SAMPLES!==M.blurSamples&&(f.defines.VSM_SAMPLES=M.blurSamples,d.defines.VSM_SAMPLES=M.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),M.mapPass===null?M.mapPass=new Rs(i.x,i.y,{format:fo,type:Ls}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),f.uniforms.shadow_pass.value=M.map.depthTexture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,r.setRenderTarget(M.mapPass),r.clear(),r.renderBufferDirect(x,null,S,f,g,null),d.uniforms.shadow_pass.value=M.mapPass.texture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,r.setRenderTarget(M.map),r.clear(),r.renderBufferDirect(x,null,S,d,g,null)}function y(M,x,S,R){let E=null;const C=S.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(C!==void 0)E=C;else if(E=S.isPointLight===!0?l:a,r.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){const L=E.uuid,P=x.uuid;let U=c[L];U===void 0&&(U={},c[L]=U);let N=U[P];N===void 0&&(N=E.clone(),U[P]=N,x.addEventListener("dispose",w)),E=N}if(E.visible=x.visible,E.wireframe=x.wireframe,R===Wa?E.side=x.shadowSide!==null?x.shadowSide:x.side:E.side=x.shadowSide!==null?x.shadowSide:u[x.side],E.alphaMap=x.alphaMap,E.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,E.map=x.map,E.clipShadows=x.clipShadows,E.clippingPlanes=x.clippingPlanes,E.clipIntersection=x.clipIntersection,E.displacementMap=x.displacementMap,E.displacementScale=x.displacementScale,E.displacementBias=x.displacementBias,E.wireframeLinewidth=x.wireframeLinewidth,E.linewidth=x.linewidth,S.isPointLight===!0&&E.isMeshDistanceMaterial===!0){const L=r.properties.get(E);L.light=S}return E}function b(M,x,S,R,E,C){if(M.visible===!1)return;if(M.layers.test(E)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&C===Wa)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,M.matrixWorld);const U=t.update(M),N=M.material;if(Array.isArray(N)){const X=U.groups;for(let I=0,q=X.length;I<q;I++){const Y=X[I],J=N[Y.materialIndex];if(J&&J.visible){const dt=y(M,J,R,C);M.onBeforeShadow(r,M,x,S,U,dt,Y),r.renderBufferDirect(S,null,U,dt,M,Y),M.onAfterShadow(r,M,x,S,U,dt,Y)}}}else if(N.visible){const X=y(M,N,R,C);M.onBeforeShadow(r,M,x,S,U,X,null),r.renderBufferDirect(S,null,U,X,M,null),M.onAfterShadow(r,M,x,S,U,X,null)}}const P=M.children;for(let U=0,N=P.length;U<N;U++)b(P[U],x,S,R,E,C)}function w(M){M.target.removeEventListener("dispose",w);for(const S in c){const R=c[S],E=M.target.uuid;E in R&&(R[E].dispose(),delete R[E])}}}function by(r,t){function e(){let D=!1;const tt=new dn;let ut=null;const gt=new dn(0,0,0,0);return{setMask:function(St){ut!==St&&!D&&(r.colorMask(St,St,St,St),ut=St)},setLocked:function(St){D=St},setClear:function(St,Ct,oe,ft,pe){pe===!0&&(St*=ft,Ct*=ft,oe*=ft),tt.set(St,Ct,oe,ft),gt.equals(tt)===!1&&(r.clearColor(St,Ct,oe,ft),gt.copy(tt))},reset:function(){D=!1,ut=null,gt.set(-1,0,0,0)}}}function n(){let D=!1,tt=!1,ut=null,gt=null,St=null;return{setReversed:function(Ct){if(tt!==Ct){const oe=t.get("EXT_clip_control");Ct?oe.clipControlEXT(oe.LOWER_LEFT_EXT,oe.ZERO_TO_ONE_EXT):oe.clipControlEXT(oe.LOWER_LEFT_EXT,oe.NEGATIVE_ONE_TO_ONE_EXT),tt=Ct;const ft=St;St=null,this.setClear(ft)}},getReversed:function(){return tt},setTest:function(Ct){Ct?at(r.DEPTH_TEST):Et(r.DEPTH_TEST)},setMask:function(Ct){ut!==Ct&&!D&&(r.depthMask(Ct),ut=Ct)},setFunc:function(Ct){if(tt&&(Ct=Gg[Ct]),gt!==Ct){switch(Ct){case Au:r.depthFunc(r.NEVER);break;case Eu:r.depthFunc(r.ALWAYS);break;case Tu:r.depthFunc(r.LESS);break;case al:r.depthFunc(r.LEQUAL);break;case Ru:r.depthFunc(r.EQUAL);break;case ku:r.depthFunc(r.GEQUAL);break;case Cu:r.depthFunc(r.GREATER);break;case Lu:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}gt=Ct}},setLocked:function(Ct){D=Ct},setClear:function(Ct){St!==Ct&&(St=Ct,tt&&(Ct=1-Ct),r.clearDepth(Ct))},reset:function(){D=!1,ut=null,gt=null,St=null,tt=!1}}}function i(){let D=!1,tt=null,ut=null,gt=null,St=null,Ct=null,oe=null,ft=null,pe=null;return{setTest:function(Ht){D||(Ht?at(r.STENCIL_TEST):Et(r.STENCIL_TEST))},setMask:function(Ht){tt!==Ht&&!D&&(r.stencilMask(Ht),tt=Ht)},setFunc:function(Ht,Pt,be){(ut!==Ht||gt!==Pt||St!==be)&&(r.stencilFunc(Ht,Pt,be),ut=Ht,gt=Pt,St=be)},setOp:function(Ht,Pt,be){(Ct!==Ht||oe!==Pt||ft!==be)&&(r.stencilOp(Ht,Pt,be),Ct=Ht,oe=Pt,ft=be)},setLocked:function(Ht){D=Ht},setClear:function(Ht){pe!==Ht&&(r.clearStencil(Ht),pe=Ht)},reset:function(){D=!1,tt=null,ut=null,gt=null,St=null,Ct=null,oe=null,ft=null,pe=null}}}const s=new e,o=new n,a=new i;let l={};const c=new WeakMap;let h={},u={},f={},d=new WeakMap,p=[],g=null,m=!1,v=null,_=null,y=null,b=null,w=null,M=null,x=null,S=new ee(0,0,0),R=0,E=!1,C=null,L=null,P=null,U=null,N=null;const X=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let I=!1,q=0;const Y=r.getParameter(r.VERSION);Y.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(Y)[1]),I=q>=1):Y.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),I=q>=2);let J=null,dt={};const it=r.getParameter(r.SCISSOR_BOX),Mt=r.getParameter(r.VIEWPORT),K=new dn().fromArray(it),ot=new dn().fromArray(Mt);function H(D,tt,ut,gt){const St=new Uint8Array(4),Ct=r.createTexture();r.bindTexture(D,Ct),r.texParameteri(D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(D,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let oe=0;oe<ut;oe++)D===r.TEXTURE_3D||D===r.TEXTURE_2D_ARRAY?r.texImage3D(tt,0,r.RGBA,1,1,gt,0,r.RGBA,r.UNSIGNED_BYTE,St):r.texImage2D(tt+oe,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,St);return Ct}const pt={};pt[r.TEXTURE_2D]=H(r.TEXTURE_2D,r.TEXTURE_2D,1),pt[r.TEXTURE_CUBE_MAP]=H(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),pt[r.TEXTURE_2D_ARRAY]=H(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),pt[r.TEXTURE_3D]=H(r.TEXTURE_3D,r.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),at(r.DEPTH_TEST),o.setFunc(al),Te(!1),qe(ad),at(r.CULL_FACE),le(ia);function at(D){h[D]!==!0&&(r.enable(D),h[D]=!0)}function Et(D){h[D]!==!1&&(r.disable(D),h[D]=!1)}function re(D,tt){return D===r.FRAMEBUFFER?f[r.DRAW_FRAMEBUFFER]===tt&&f[r.READ_FRAMEBUFFER]===tt?!1:(r.bindFramebuffer(r.FRAMEBUFFER,tt),f[r.DRAW_FRAMEBUFFER]=tt,f[r.READ_FRAMEBUFFER]=tt,!0):f[D]===tt?!1:(r.bindFramebuffer(D,tt),f[D]=tt,!0)}function kt(D){return D===r.FRAMEBUFFER&&(D=r.DRAW_FRAMEBUFFER),f[D]||null}function Bt(D,tt){let ut=p,gt=!1;if(D){ut=d.get(tt),ut===void 0&&(ut=[],d.set(tt,ut));const St=D.textures;if(ut.length!==St.length||ut[0]!==r.COLOR_ATTACHMENT0){for(let Ct=0,oe=St.length;Ct<oe;Ct++)ut[Ct]=r.COLOR_ATTACHMENT0+Ct;ut.length=St.length,gt=!0}}else ut[0]!==r.BACK&&(ut[0]=r.BACK,gt=!0);gt&&r.drawBuffers(ut)}function Ot(D){return g!==D?(r.useProgram(D),g=D,!0):!1}const zt={[Ko]:r.FUNC_ADD,[cg]:r.FUNC_SUBTRACT,[hg]:r.FUNC_REVERSE_SUBTRACT};zt[ug]=r.MIN,zt[fg]=r.MAX;const ce={[dg]:r.ZERO,[pg]:r.ONE,[mg]:r.SRC_COLOR,[Rp]:r.SRC_ALPHA,[yg]:r.SRC_ALPHA_SATURATE,[_g]:r.DST_COLOR,[vg]:r.DST_ALPHA,[gg]:r.ONE_MINUS_SRC_COLOR,[kp]:r.ONE_MINUS_SRC_ALPHA,[Mg]:r.ONE_MINUS_DST_COLOR,[xg]:r.ONE_MINUS_DST_ALPHA,[wg]:r.CONSTANT_COLOR,[bg]:r.ONE_MINUS_CONSTANT_COLOR,[Sg]:r.CONSTANT_ALPHA,[Ag]:r.ONE_MINUS_CONSTANT_ALPHA};function le(D,tt,ut,gt,St,Ct,oe,ft,pe,Ht){if(D===ia){m===!0&&(Et(r.BLEND),m=!1);return}if(m===!1&&(at(r.BLEND),m=!0),D!==lg){if(D!==v||Ht!==E){if((_!==Ko||w!==Ko)&&(r.blendEquation(r.FUNC_ADD),_=Ko,w=Ko),Ht)switch(D){case Ka:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case ld:r.blendFunc(r.ONE,r.ONE);break;case cd:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case hd:r.blendFuncSeparate(r.DST_COLOR,r.ONE_MINUS_SRC_ALPHA,r.ZERO,r.ONE);break;default:Ve("WebGLState: Invalid blending: ",D);break}else switch(D){case Ka:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case ld:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE,r.ONE,r.ONE);break;case cd:Ve("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case hd:Ve("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ve("WebGLState: Invalid blending: ",D);break}y=null,b=null,M=null,x=null,S.set(0,0,0),R=0,v=D,E=Ht}return}St=St||tt,Ct=Ct||ut,oe=oe||gt,(tt!==_||St!==w)&&(r.blendEquationSeparate(zt[tt],zt[St]),_=tt,w=St),(ut!==y||gt!==b||Ct!==M||oe!==x)&&(r.blendFuncSeparate(ce[ut],ce[gt],ce[Ct],ce[oe]),y=ut,b=gt,M=Ct,x=oe),(ft.equals(S)===!1||pe!==R)&&(r.blendColor(ft.r,ft.g,ft.b,pe),S.copy(ft),R=pe),v=D,E=!1}function Be(D,tt){D.side===Vi?Et(r.CULL_FACE):at(r.CULL_FACE);let ut=D.side===hi;tt&&(ut=!ut),Te(ut),D.blending===Ka&&D.transparent===!1?le(ia):le(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),o.setFunc(D.depthFunc),o.setTest(D.depthTest),o.setMask(D.depthWrite),s.setMask(D.colorWrite);const gt=D.stencilWrite;a.setTest(gt),gt&&(a.setMask(D.stencilWriteMask),a.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),a.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),an(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?at(r.SAMPLE_ALPHA_TO_COVERAGE):Et(r.SAMPLE_ALPHA_TO_COVERAGE)}function Te(D){C!==D&&(D?r.frontFace(r.CW):r.frontFace(r.CCW),C=D)}function qe(D){D!==rg?(at(r.CULL_FACE),D!==L&&(D===ad?r.cullFace(r.BACK):D===og?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Et(r.CULL_FACE),L=D}function Ye(D){D!==P&&(I&&r.lineWidth(D),P=D)}function an(D,tt,ut){D?(at(r.POLYGON_OFFSET_FILL),(U!==tt||N!==ut)&&(U=tt,N=ut,o.getReversed()&&(tt=-tt,ut=-ut),r.polygonOffset(tt,ut))):Et(r.POLYGON_OFFSET_FILL)}function un(D){D?at(r.SCISSOR_TEST):Et(r.SCISSOR_TEST)}function Qe(D){D===void 0&&(D=r.TEXTURE0+X-1),J!==D&&(r.activeTexture(D),J=D)}function O(D,tt,ut){ut===void 0&&(J===null?ut=r.TEXTURE0+X-1:ut=J);let gt=dt[ut];gt===void 0&&(gt={type:void 0,texture:void 0},dt[ut]=gt),(gt.type!==D||gt.texture!==tt)&&(J!==ut&&(r.activeTexture(ut),J=ut),r.bindTexture(D,tt||pt[D]),gt.type=D,gt.texture=tt)}function mn(){const D=dt[J];D!==void 0&&D.type!==void 0&&(r.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function ke(){try{r.compressedTexImage2D(...arguments)}catch(D){Ve("WebGLState:",D)}}function De(){try{r.compressedTexImage3D(...arguments)}catch(D){Ve("WebGLState:",D)}}function vt(){try{r.texSubImage2D(...arguments)}catch(D){Ve("WebGLState:",D)}}function $e(){try{r.texSubImage3D(...arguments)}catch(D){Ve("WebGLState:",D)}}function $t(){try{r.compressedTexSubImage2D(...arguments)}catch(D){Ve("WebGLState:",D)}}function Kt(){try{r.compressedTexSubImage3D(...arguments)}catch(D){Ve("WebGLState:",D)}}function k(){try{r.texStorage2D(...arguments)}catch(D){Ve("WebGLState:",D)}}function A(){try{r.texStorage3D(...arguments)}catch(D){Ve("WebGLState:",D)}}function G(){try{r.texImage2D(...arguments)}catch(D){Ve("WebGLState:",D)}}function ht(){try{r.texImage3D(...arguments)}catch(D){Ve("WebGLState:",D)}}function W(D){return u[D]!==void 0?u[D]:r.getParameter(D)}function ct(D,tt){u[D]!==tt&&(r.pixelStorei(D,tt),u[D]=tt)}function yt(D){K.equals(D)===!1&&(r.scissor(D.x,D.y,D.z,D.w),K.copy(D))}function j(D){ot.equals(D)===!1&&(r.viewport(D.x,D.y,D.z,D.w),ot.copy(D))}function nt(D,tt){let ut=c.get(tt);ut===void 0&&(ut=new WeakMap,c.set(tt,ut));let gt=ut.get(D);gt===void 0&&(gt=r.getUniformBlockIndex(tt,D.name),r.uniformBlockBinding(tt,gt,gt),ut.set(D,gt))}function xt(D,tt,ut){const St=c.get(tt).get(D);l[St]!==ut&&(r.bindBufferBase(r.UNIFORM_BUFFER,St,ut),l[St]=ut)}function Nt(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),o.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),r.pixelStorei(r.PACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.pixelStorei(r.PACK_ROW_LENGTH,0),r.pixelStorei(r.PACK_SKIP_PIXELS,0),r.pixelStorei(r.PACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_ROW_LENGTH,0),r.pixelStorei(r.UNPACK_IMAGE_HEIGHT,0),r.pixelStorei(r.UNPACK_SKIP_PIXELS,0),r.pixelStorei(r.UNPACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_SKIP_IMAGES,0),h={},u={},J=null,dt={},f={},l={},d=new WeakMap,p=[],g=null,m=!1,v=null,_=null,y=null,b=null,w=null,M=null,x=null,S=new ee(0,0,0),R=0,E=!1,C=null,L=null,P=null,U=null,N=null,K.set(0,0,r.canvas.width,r.canvas.height),ot.set(0,0,r.canvas.width,r.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:at,disable:Et,bindFramebuffer:re,getBoundFramebuffer:kt,drawBuffers:Bt,useProgram:Ot,setBlending:le,setMaterial:Be,setFlipSided:Te,setCullFace:qe,setLineWidth:Ye,setPolygonOffset:an,setScissorTest:un,activeTexture:Qe,bindTexture:O,unbindTexture:mn,compressedTexImage2D:ke,compressedTexImage3D:De,texImage2D:G,texImage3D:ht,pixelStorei:ct,getParameter:W,updateUBOMapping:nt,uniformBlockBinding:xt,texStorage2D:k,texStorage3D:A,texSubImage2D:vt,texSubImage3D:$e,compressedTexSubImage2D:$t,compressedTexSubImage3D:Kt,scissor:yt,viewport:j,reset:Nt}}function Sy(r,t,e,n,i,s,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new de,h=new WeakMap,u=new Set;let f;const d=new WeakMap,p=new Set,g=new FinalizationRegistry(k=>p.delete(k));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(k,A){return m?new OffscreenCanvas(k,A):Zc("canvas")}function _(k,A,G){let ht=1;const W=Kt(k);if((W.width>G||W.height>G)&&(ht=G/Math.max(W.width,W.height)),ht<1)if(typeof HTMLImageElement<"u"&&k instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&k instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&k instanceof ImageBitmap||typeof VideoFrame<"u"&&k instanceof VideoFrame){const ct=Math.floor(ht*W.width),yt=Math.floor(ht*W.height);f===void 0&&(f=v(ct,yt));const j=A?v(ct,yt):f;return j.width=ct,j.height=yt,j.getContext("2d").drawImage(k,0,0,ct,yt),ue("WebGLRenderer: Texture has been resized from ("+W.width+"x"+W.height+") to ("+ct+"x"+yt+")."),j}else return"data"in k&&ue("WebGLRenderer: Image in DataTexture is too big ("+W.width+"x"+W.height+")."),k;return k}function y(k){return k.type===Di&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:k.generateMipmaps}function b(k){r.generateMipmap(k)}function w(k){return k.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:k.isWebGL3DRenderTarget?r.TEXTURE_3D:k.isWebGLArrayRenderTarget||k.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function M(k,A,G,ht,W,ct=!1){if(k!==null){if(r[k]!==void 0)return r[k];ue("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+k+"'")}let yt;ht&&(yt=t.get("EXT_texture_norm16"),yt||ue("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=A;if(A===r.RED&&(G===r.FLOAT&&(j=r.R32F),G===r.HALF_FLOAT&&(j=r.R16F),G===r.UNSIGNED_BYTE&&(j=r.R8),G===r.UNSIGNED_SHORT&&yt&&(j=yt.R16_EXT),G===r.SHORT&&yt&&(j=yt.R16_SNORM_EXT)),A===r.RED_INTEGER&&(G===r.UNSIGNED_BYTE&&(j=r.R8UI),G===r.UNSIGNED_SHORT&&(j=r.R16UI),G===r.UNSIGNED_INT&&(j=r.R32UI),G===r.BYTE&&(j=r.R8I),G===r.SHORT&&(j=r.R16I),G===r.INT&&(j=r.R32I)),A===r.RG&&(G===r.FLOAT&&(j=r.RG32F),G===r.HALF_FLOAT&&(j=r.RG16F),G===r.UNSIGNED_BYTE&&(j=r.RG8),G===r.UNSIGNED_SHORT&&yt&&(j=yt.RG16_EXT),G===r.SHORT&&yt&&(j=yt.RG16_SNORM_EXT)),A===r.RG_INTEGER&&(G===r.UNSIGNED_BYTE&&(j=r.RG8UI),G===r.UNSIGNED_SHORT&&(j=r.RG16UI),G===r.UNSIGNED_INT&&(j=r.RG32UI),G===r.BYTE&&(j=r.RG8I),G===r.SHORT&&(j=r.RG16I),G===r.INT&&(j=r.RG32I)),A===r.RGB_INTEGER&&(G===r.UNSIGNED_BYTE&&(j=r.RGB8UI),G===r.UNSIGNED_SHORT&&(j=r.RGB16UI),G===r.UNSIGNED_INT&&(j=r.RGB32UI),G===r.BYTE&&(j=r.RGB8I),G===r.SHORT&&(j=r.RGB16I),G===r.INT&&(j=r.RGB32I)),A===r.RGBA_INTEGER&&(G===r.UNSIGNED_BYTE&&(j=r.RGBA8UI),G===r.UNSIGNED_SHORT&&(j=r.RGBA16UI),G===r.UNSIGNED_INT&&(j=r.RGBA32UI),G===r.BYTE&&(j=r.RGBA8I),G===r.SHORT&&(j=r.RGBA16I),G===r.INT&&(j=r.RGBA32I)),A===r.RGB&&(G===r.UNSIGNED_SHORT&&yt&&(j=yt.RGB16_EXT),G===r.SHORT&&yt&&(j=yt.RGB16_SNORM_EXT),G===r.UNSIGNED_INT_5_9_9_9_REV&&(j=r.RGB9_E5),G===r.UNSIGNED_INT_10F_11F_11F_REV&&(j=r.R11F_G11F_B10F)),A===r.RGBA){const nt=ct?Yc:Ie.getTransfer(W);G===r.FLOAT&&(j=r.RGBA32F),G===r.HALF_FLOAT&&(j=r.RGBA16F),G===r.UNSIGNED_BYTE&&(j=nt===Ze?r.SRGB8_ALPHA8:r.RGBA8),G===r.UNSIGNED_SHORT&&yt&&(j=yt.RGBA16_EXT),G===r.SHORT&&yt&&(j=yt.RGBA16_SNORM_EXT),G===r.UNSIGNED_SHORT_4_4_4_4&&(j=r.RGBA4),G===r.UNSIGNED_SHORT_5_5_5_1&&(j=r.RGB5_A1)}return(j===r.R16F||j===r.R32F||j===r.RG16F||j===r.RG32F||j===r.RGBA16F||j===r.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function x(k,A){let G;return k?A===null||A===Cs||A===ga?G=r.DEPTH24_STENCIL8:A===Di?G=r.DEPTH32F_STENCIL8:A===ll&&(G=r.DEPTH24_STENCIL8,ue("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===Cs||A===ga?G=r.DEPTH_COMPONENT24:A===Di?G=r.DEPTH_COMPONENT32F:A===ll&&(G=r.DEPTH_COMPONENT16),G}function S(k,A){return y(k)===!0||k.isFramebufferTexture&&k.minFilter!==wn&&k.minFilter!==ni?Math.log2(Math.max(A.width,A.height))+1:k.mipmaps.length>0?k.mipmaps.length:k.isCompressedTexture&&Array.isArray(k.image)?A.mipmaps.length:1}function R(k){const A=new WeakRef(k);n.get(k).__ref=A,p.add(A),g.register(k,A,A)}function E(k){const A=n.get(k).__ref;A!==void 0&&(p.delete(A),g.unregister(A))}function C(k){P(k.target)}function L(k){U(k.target)}function P(k){k.removeEventListener("dispose",C),E(k),X(k),k.isVideoTexture&&h.delete(k),k.isHTMLTexture&&u.delete(k)}function U(k){k.removeEventListener("dispose",L),E(k),q(k)}function N(){for(const k of p){const A=k.deref();A!==void 0&&(A.isRenderTarget===!0?U(A):P(A))}p.clear(),u.clear()}function X(k){const A=n.get(k);if(A.__webglInit===void 0)return;const G=k.source,ht=d.get(G);if(ht){const W=ht[A.__cacheKey];W.usedTimes--,W.usedTimes===0&&I(k),Object.keys(ht).length===0&&d.delete(G)}n.remove(k)}function I(k){const A=n.get(k);r.deleteTexture(A.__webglTexture);const G=k.source,ht=d.get(G);delete ht[A.__cacheKey],o.memory.textures--}function q(k){const A=n.get(k);A.__depthDisposeCallback&&A.__depthDisposeCallback();const G=k.depthTexture;if(G&&G.renderTarget===k&&P(G),k.isWebGLCubeRenderTarget)for(let W=0;W<6;W++){if(Array.isArray(A.__webglFramebuffer[W]))for(let ct=0;ct<A.__webglFramebuffer[W].length;ct++)r.deleteFramebuffer(A.__webglFramebuffer[W][ct]);else r.deleteFramebuffer(A.__webglFramebuffer[W]);A.__webglDepthbuffer&&r.deleteRenderbuffer(A.__webglDepthbuffer[W])}else{if(Array.isArray(A.__webglFramebuffer))for(let W=0;W<A.__webglFramebuffer.length;W++)r.deleteFramebuffer(A.__webglFramebuffer[W]);else r.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&r.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&r.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let W=0;W<A.__webglColorRenderbuffer.length;W++)A.__webglColorRenderbuffer[W]&&r.deleteRenderbuffer(A.__webglColorRenderbuffer[W]);A.__webglDepthRenderbuffer&&r.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const ht=k.textures;for(let W=0,ct=ht.length;W<ct;W++){const yt=n.get(ht[W]);yt.__webglTexture&&(r.deleteTexture(yt.__webglTexture),o.memory.textures--),n.remove(ht[W])}n.remove(k)}let Y=0;function J(){Y=0}function dt(){return Y}function it(k){Y=k}function Mt(){const k=Y;return k>=i.maxTextures&&ue("WebGLTextures: Trying to use "+(k+1)+" texture units while this GPU supports only "+i.maxTextures),Y+=1,k}function K(k){const A=[];return A.push(k.wrapS),A.push(k.wrapT),A.push(k.wrapR||0),A.push(k.magFilter),A.push(k.minFilter),A.push(k.anisotropy),A.push(k.internalFormat),A.push(k.format),A.push(k.type),A.push(k.generateMipmaps),A.push(k.mipmapsAutoUpdate),A.push(k.premultiplyAlpha),A.push(k.flipY),A.push(k.unpackAlignment),A.push(k.colorSpace),A.join()}function ot(k,A){const G=n.get(k);if(k.isVideoTexture&&$e(k),k.isRenderTargetTexture===!1&&k.isExternalTexture!==!0&&k.version>0&&G.__version!==k.version){const ht=k.image;if(ht===null)ue("WebGLRenderer: Texture marked for update but no image data found.");else if(ht.complete===!1)ue("WebGLRenderer: Texture marked for update but image is incomplete");else{le(G,k,A);return}}else k.isExternalTexture&&(G.__webglTexture=k.sourceTexture?k.sourceTexture:null);e.bindTexture(r.TEXTURE_2D,G.__webglTexture,r.TEXTURE0+A)}function H(k,A){const G=n.get(k);if(k.isRenderTargetTexture===!1&&k.version>0&&G.__version!==k.version){le(G,k,A);return}else k.isExternalTexture&&(G.__webglTexture=k.sourceTexture?k.sourceTexture:null);e.bindTexture(r.TEXTURE_2D_ARRAY,G.__webglTexture,r.TEXTURE0+A)}function pt(k,A){const G=n.get(k);if(k.isRenderTargetTexture===!1&&k.version>0&&G.__version!==k.version){le(G,k,A);return}e.bindTexture(r.TEXTURE_3D,G.__webglTexture,r.TEXTURE0+A)}function at(k,A){const G=n.get(k);if(k.version>0&&G.__version!==k.version){Be(G,k,A);return}e.bindTexture(r.TEXTURE_CUBE_MAP,G.__webglTexture,r.TEXTURE0+A)}const Et={[Pu]:r.REPEAT,[bs]:r.CLAMP_TO_EDGE,[Du]:r.MIRRORED_REPEAT},re={[wn]:r.NEAREST,[bh]:r.NEAREST_MIPMAP_NEAREST,[ud]:r.NEAREST_MIPMAP_LINEAR,[ni]:r.LINEAR,[Rg]:r.LINEAR_MIPMAP_NEAREST,[ma]:r.LINEAR_MIPMAP_LINEAR},kt={[Pg]:r.NEVER,[Yp]:r.ALWAYS,[Dg]:r.LESS,[Xp]:r.LEQUAL,[Ig]:r.EQUAL,[qp]:r.GEQUAL,[Ng]:r.GREATER,[Ug]:r.NOTEQUAL};function Bt(k,A){let G=A.magFilter,ht=A.minFilter;if(A.type===Di&&A.format!==dr&&A.format!==nr&&t.has("OES_texture_float_linear")===!1&&((G!==wn||ht!==wn&&ht!==bh)&&or("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=wn,ht=ht!==wn&&ht!==ni&&A.mipmaps.length>0?bh:wn),r.texParameteri(k,r.TEXTURE_WRAP_S,Et[A.wrapS]),r.texParameteri(k,r.TEXTURE_WRAP_T,Et[A.wrapT]),(k===r.TEXTURE_3D||k===r.TEXTURE_2D_ARRAY)&&r.texParameteri(k,r.TEXTURE_WRAP_R,Et[A.wrapR]),r.texParameteri(k,r.TEXTURE_MAG_FILTER,re[G]),r.texParameteri(k,r.TEXTURE_MIN_FILTER,re[ht]),A.compareFunction&&(r.texParameteri(k,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(k,r.TEXTURE_COMPARE_FUNC,kt[A.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===wn||A.minFilter!==ud&&A.minFilter!==ma||A.type===Di&&t.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){const W=t.get("EXT_texture_filter_anisotropic");r.texParameterf(k,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,i.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function Ot(k,A){let G=!1;k.__webglInit===void 0&&(k.__webglInit=!0,A.addEventListener("dispose",C),R(A));const ht=A.source;let W=d.get(ht);W===void 0&&(W={},d.set(ht,W));const ct=K(A);if(ct!==k.__cacheKey){W[ct]===void 0&&(W[ct]={texture:r.createTexture(),usedTimes:0},o.memory.textures++,G=!0),W[ct].usedTimes++;const yt=W[k.__cacheKey];yt!==void 0&&(W[k.__cacheKey].usedTimes--,yt.usedTimes===0&&I(A)),k.__cacheKey=ct,k.__webglTexture=W[ct].texture}return G}function zt(k,A,G){return Math.floor(Math.floor(k/G)/A)}function ce(k,A,G,ht){const ct=k.updateRanges;if(ct.length===0)e.texSubImage2D(r.TEXTURE_2D,0,0,0,A.width,A.height,G,ht,A.data);else{ct.sort((Nt,D)=>Nt.start-D.start);let yt=0;for(let Nt=1;Nt<ct.length;Nt++){const D=ct[yt],tt=ct[Nt],ut=D.start+D.count,gt=zt(tt.start,A.width,4),St=zt(D.start,A.width,4);tt.start<=ut+1&&gt===St&&zt(tt.start+tt.count-1,A.width,4)===gt?D.count=Math.max(D.count,tt.start+tt.count-D.start):(++yt,ct[yt]=tt)}ct.length=yt+1;const j=e.getParameter(r.UNPACK_ROW_LENGTH),nt=e.getParameter(r.UNPACK_SKIP_PIXELS),xt=e.getParameter(r.UNPACK_SKIP_ROWS);e.pixelStorei(r.UNPACK_ROW_LENGTH,A.width);for(let Nt=0,D=ct.length;Nt<D;Nt++){const tt=ct[Nt],ut=Math.floor(tt.start/4),gt=Math.ceil(tt.count/4),St=ut%A.width,Ct=Math.floor(ut/A.width),oe=gt,ft=1;e.pixelStorei(r.UNPACK_SKIP_PIXELS,St),e.pixelStorei(r.UNPACK_SKIP_ROWS,Ct),e.texSubImage2D(r.TEXTURE_2D,0,St,Ct,oe,ft,G,ht,A.data)}k.clearUpdateRanges(),e.pixelStorei(r.UNPACK_ROW_LENGTH,j),e.pixelStorei(r.UNPACK_SKIP_PIXELS,nt),e.pixelStorei(r.UNPACK_SKIP_ROWS,xt)}}function le(k,A,G){let ht=r.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(ht=r.TEXTURE_2D_ARRAY),A.isData3DTexture&&(ht=r.TEXTURE_3D);const W=Ot(k,A),ct=A.source;e.bindTexture(ht,k.__webglTexture,r.TEXTURE0+G);const yt=n.get(ct);if(ct.version!==yt.__version||W===!0){if(e.activeTexture(r.TEXTURE0+G),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){const ft=Ie.getPrimaries(Ie.workingColorSpace),pe=A.colorSpace===Cr?null:Ie.getPrimaries(A.colorSpace),Ht=A.colorSpace===Cr||ft===pe?r.NONE:r.BROWSER_DEFAULT_WEBGL;e.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,A.flipY),e.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),e.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ht)}e.pixelStorei(r.UNPACK_ALIGNMENT,A.unpackAlignment);let nt=_(A.image,!1,i.maxTextureSize);nt=$t(A,nt);const xt=s.convert(A.format,A.colorSpace),Nt=s.convert(A.type);let D=M(A.internalFormat,xt,Nt,A.normalized,A.colorSpace,A.isVideoTexture);Bt(ht,A);let tt;const ut=A.mipmaps,gt=A.isVideoTexture!==!0,St=yt.__version===void 0||W===!0,Ct=ct.dataReady,oe=S(A,nt);if(A.isDepthTexture)D=x(A.format===nr,A.type),St&&(gt?e.texStorage2D(r.TEXTURE_2D,1,D,nt.width,nt.height):e.texImage2D(r.TEXTURE_2D,0,D,nt.width,nt.height,0,xt,Nt,null));else if(A.isDataTexture)if(ut.length>0){gt&&St&&e.texStorage2D(r.TEXTURE_2D,oe,D,ut[0].width,ut[0].height);for(let ft=0,pe=ut.length;ft<pe;ft++)tt=ut[ft],gt?Ct&&e.texSubImage2D(r.TEXTURE_2D,ft,0,0,tt.width,tt.height,xt,Nt,tt.data):e.texImage2D(r.TEXTURE_2D,ft,D,tt.width,tt.height,0,xt,Nt,tt.data);A.generateMipmaps=!1}else gt?(St&&e.texStorage2D(r.TEXTURE_2D,oe,D,nt.width,nt.height),Ct&&ce(A,nt,xt,Nt)):e.texImage2D(r.TEXTURE_2D,0,D,nt.width,nt.height,0,xt,Nt,nt.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){gt&&St&&e.texStorage3D(r.TEXTURE_2D_ARRAY,oe,D,ut[0].width,ut[0].height,nt.depth);for(let ft=0,pe=ut.length;ft<pe;ft++)if(tt=ut[ft],A.format!==Ss)if(xt!==null)if(gt){if(Ct)if(A.layerUpdates.size>0){const Ht=Gd(tt.width,tt.height,A.format,A.type);for(const Pt of A.layerUpdates){const be=tt.data.subarray(Pt*Ht/tt.data.BYTES_PER_ELEMENT,(Pt+1)*Ht/tt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,ft,0,0,Pt,tt.width,tt.height,1,xt,be)}}else e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,ft,0,0,0,tt.width,tt.height,nt.depth,xt,tt.data)}else e.compressedTexImage3D(r.TEXTURE_2D_ARRAY,ft,D,tt.width,tt.height,nt.depth,0,tt.data,0,0);else ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else gt?Ct&&e.texSubImage3D(r.TEXTURE_2D_ARRAY,ft,0,0,0,tt.width,tt.height,nt.depth,xt,Nt,tt.data):e.texImage3D(r.TEXTURE_2D_ARRAY,ft,D,tt.width,tt.height,nt.depth,0,xt,Nt,tt.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{gt&&St&&e.texStorage2D(r.TEXTURE_2D,oe,D,ut[0].width,ut[0].height);for(let ft=0,pe=ut.length;ft<pe;ft++)tt=ut[ft],A.format!==Ss?xt!==null?gt?Ct&&e.compressedTexSubImage2D(r.TEXTURE_2D,ft,0,0,tt.width,tt.height,xt,tt.data):e.compressedTexImage2D(r.TEXTURE_2D,ft,D,tt.width,tt.height,0,tt.data):ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):gt?Ct&&e.texSubImage2D(r.TEXTURE_2D,ft,0,0,tt.width,tt.height,xt,Nt,tt.data):e.texImage2D(r.TEXTURE_2D,ft,D,tt.width,tt.height,0,xt,Nt,tt.data)}else if(A.isDataArrayTexture)if(gt){if(St&&e.texStorage3D(r.TEXTURE_2D_ARRAY,oe,D,nt.width,nt.height,nt.depth),Ct)if(A.layerUpdates.size>0){const ft=Gd(nt.width,nt.height,A.format,A.type);for(const pe of A.layerUpdates){const Ht=nt.data.subarray(pe*ft/nt.data.BYTES_PER_ELEMENT,(pe+1)*ft/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,pe,nt.width,nt.height,1,xt,Nt,Ht)}A.clearLayerUpdates()}else e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,xt,Nt,nt.data)}else e.texImage3D(r.TEXTURE_2D_ARRAY,0,D,nt.width,nt.height,nt.depth,0,xt,Nt,nt.data);else if(A.isData3DTexture)gt?(St&&e.texStorage3D(r.TEXTURE_3D,oe,D,nt.width,nt.height,nt.depth),Ct&&e.texSubImage3D(r.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,xt,Nt,nt.data)):e.texImage3D(r.TEXTURE_3D,0,D,nt.width,nt.height,nt.depth,0,xt,Nt,nt.data);else if(A.isFramebufferTexture){if(St)if(gt)e.texStorage2D(r.TEXTURE_2D,oe,D,nt.width,nt.height);else{let ft=nt.width,pe=nt.height;for(let Ht=0;Ht<oe;Ht++)e.texImage2D(r.TEXTURE_2D,Ht,D,ft,pe,0,xt,Nt,null),ft>>=1,pe>>=1}}else if(A.isHTMLTexture){if(typeof r.texElementSubImage2D=="function"){const ft=r.canvas;if(ft.getAttribute("content")!=="drawable"&&ft.setAttribute("content","drawable"),nt.hasAttribute("drawable")||nt.setAttribute("drawable",""),nt.parentNode!==ft){ft.appendChild(nt),u.add(A),ft.onpaint=be=>{const An=be.changedElements;for(const Zi of u)An.includes(Zi.image)&&(Zi.needsUpdate=!0)},ft.requestPaint();return}let pe;try{pe=ft.getElementImageDefaultSize(nt)}catch(be){if(be.name!=="InvalidStateError")throw be;ft.requestPaint();return}const Ht=Math.ceil(pe.width),Pt=Math.ceil(pe.height);if(Ht===0||Pt===0)return;(St||k.__width!==Ht||k.__height!==Pt)&&(e.texImage2D(r.TEXTURE_2D,0,r.RGBA8,Ht,Pt,0,r.RGBA,r.UNSIGNED_BYTE,null),k.__width=Ht,k.__height=Pt),r.texElementSubImage2D(r.TEXTURE_2D,0,0,0,nt,{width:Ht,height:Pt}),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE)}}else if(ut.length>0){if(gt&&St){const ft=Kt(ut[0]);e.texStorage2D(r.TEXTURE_2D,oe,D,ft.width,ft.height)}for(let ft=0,pe=ut.length;ft<pe;ft++)tt=ut[ft],gt?Ct&&e.texSubImage2D(r.TEXTURE_2D,ft,0,0,xt,Nt,tt):e.texImage2D(r.TEXTURE_2D,ft,D,xt,Nt,tt);A.generateMipmaps=!1}else if(gt){if(St){const ft=Kt(nt);e.texStorage2D(r.TEXTURE_2D,oe,D,ft.width,ft.height)}Ct&&e.texSubImage2D(r.TEXTURE_2D,0,0,0,xt,Nt,nt)}else e.texImage2D(r.TEXTURE_2D,0,D,xt,Nt,nt);y(A)&&A.mipmapsAutoUpdate===!0&&b(ht),yt.__version=ct.version,A.onUpdate&&A.onUpdate(A)}k.__version=A.version}function Be(k,A,G){if(A.image.length!==6)return;const ht=Ot(k,A),W=A.source;e.bindTexture(r.TEXTURE_CUBE_MAP,k.__webglTexture,r.TEXTURE0+G);const ct=n.get(W);if(W.version!==ct.__version||ht===!0){e.activeTexture(r.TEXTURE0+G);const yt=Ie.getPrimaries(Ie.workingColorSpace),j=A.colorSpace===Cr?null:Ie.getPrimaries(A.colorSpace),nt=A.colorSpace===Cr||yt===j?r.NONE:r.BROWSER_DEFAULT_WEBGL;e.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,A.flipY),e.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),e.pixelStorei(r.UNPACK_ALIGNMENT,A.unpackAlignment),e.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,nt);const xt=A.isCompressedTexture||A.image[0].isCompressedTexture,Nt=A.image[0]&&A.image[0].isDataTexture,D=[];for(let Pt=0;Pt<6;Pt++)!xt&&!Nt?D[Pt]=_(A.image[Pt],!0,i.maxCubemapSize):D[Pt]=Nt?A.image[Pt].image:A.image[Pt],D[Pt]=$t(A,D[Pt]);const tt=D[0],ut=s.convert(A.format,A.colorSpace),gt=s.convert(A.type);let St=M(A.internalFormat,ut,gt,A.normalized,A.colorSpace);const Ct=A.isVideoTexture!==!0,oe=ct.__version===void 0||ht===!0,ft=W.dataReady;let pe=S(A,tt);Bt(r.TEXTURE_CUBE_MAP,A);let Ht;if(A.isDepthTexture){if(St=x(A.format===nr,A.type),oe)if(Ct)e.texStorage2D(r.TEXTURE_CUBE_MAP,1,St,tt.width,tt.height);else for(let Pt=0;Pt<6;Pt++)e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,St,tt.width,tt.height,0,ut,gt,null)}else if(xt){Ct&&oe&&e.texStorage2D(r.TEXTURE_CUBE_MAP,pe,St,tt.width,tt.height);for(let Pt=0;Pt<6;Pt++){Ht=D[Pt].mipmaps;for(let be=0;be<Ht.length;be++){const An=Ht[be];A.format!==Ss?ut!==null?Ct?ft&&e.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,be,0,0,An.width,An.height,ut,An.data):e.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,be,St,An.width,An.height,0,An.data):ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ct?ft&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,be,0,0,An.width,An.height,ut,gt,An.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,be,St,An.width,An.height,0,ut,gt,An.data)}}}else{if(Ht=A.mipmaps,Ct&&oe){Ht.length>0&&pe++;const Pt=Kt(D[0]);e.texStorage2D(r.TEXTURE_CUBE_MAP,pe,St,Pt.width,Pt.height)}for(let Pt=0;Pt<6;Pt++)if(Nt){Ct?ft&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,0,0,D[Pt].width,D[Pt].height,ut,gt,D[Pt].data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,St,D[Pt].width,D[Pt].height,0,ut,gt,D[Pt].data);for(let be=0;be<Ht.length;be++){const Zi=Ht[be].image[Pt].image;Ct?ft&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,be+1,0,0,Zi.width,Zi.height,ut,gt,Zi.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,be+1,St,Zi.width,Zi.height,0,ut,gt,Zi.data)}}else{Ct?ft&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,0,0,ut,gt,D[Pt]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,St,ut,gt,D[Pt]);for(let be=0;be<Ht.length;be++){const An=Ht[be];Ct?ft&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,be+1,0,0,ut,gt,An.image[Pt]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,be+1,St,ut,gt,An.image[Pt])}}}y(A)&&A.mipmapsAutoUpdate===!0&&b(r.TEXTURE_CUBE_MAP),ct.__version=W.version,A.onUpdate&&A.onUpdate(A)}k.__version=A.version}function Te(k,A,G,ht,W,ct){const yt=s.convert(G.format,G.colorSpace),j=s.convert(G.type),nt=M(G.internalFormat,yt,j,G.normalized,G.colorSpace),xt=n.get(A),Nt=n.get(G);if(Nt.__renderTarget=A,!xt.__hasExternalTextures){const D=Math.max(1,A.width>>ct),tt=Math.max(1,A.height>>ct);W===r.TEXTURE_3D||W===r.TEXTURE_2D_ARRAY?e.texImage3D(W,ct,nt,D,tt,A.depth,0,yt,j,null):e.texImage2D(W,ct,nt,D,tt,0,yt,j,null)}e.bindFramebuffer(r.FRAMEBUFFER,k),vt(A)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,ht,W,Nt.__webglTexture,0,De(A)):(W===r.TEXTURE_2D||W>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&W<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,ht,W,Nt.__webglTexture,ct),e.bindFramebuffer(r.FRAMEBUFFER,null)}function qe(k,A,G){if(r.bindRenderbuffer(r.RENDERBUFFER,k),A.depthBuffer){const ht=A.depthTexture,W=ht&&ht.isDepthTexture?ht.type:null,ct=x(A.stencilBuffer,W),yt=A.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;vt(A)?a.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,De(A),ct,A.width,A.height):G?r.renderbufferStorageMultisample(r.RENDERBUFFER,De(A),ct,A.width,A.height):r.renderbufferStorage(r.RENDERBUFFER,ct,A.width,A.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,yt,r.RENDERBUFFER,k)}else{const ht=A.textures;for(let W=0;W<ht.length;W++){const ct=ht[W],yt=s.convert(ct.format,ct.colorSpace),j=s.convert(ct.type),nt=M(ct.internalFormat,yt,j,ct.normalized,ct.colorSpace);vt(A)?a.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,De(A),nt,A.width,A.height):G?r.renderbufferStorageMultisample(r.RENDERBUFFER,De(A),nt,A.width,A.height):r.renderbufferStorage(r.RENDERBUFFER,nt,A.width,A.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function Ye(k,A,G){const ht=A.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(r.FRAMEBUFFER,k),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const W=n.get(A.depthTexture);W.__renderTarget=A;const ct=ht?A.depthTexture.image[0]:A.depthTexture.image;(!W.__webglTexture||ct.width!==A.width||ct.height!==A.height)&&(ct.width=A.width,ct.height=A.height,A.depthTexture.needsUpdate=!0),ht?at(A.depthTexture,0):ot(A.depthTexture,0);const yt=W.__webglTexture,j=De(A),nt=ht?r.TEXTURE_CUBE_MAP_POSITIVE_X+G:r.TEXTURE_2D,xt=A.depthTexture.format===nr?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;if(A.depthTexture.format===dr)vt(A)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,xt,nt,yt,0,j):r.framebufferTexture2D(r.FRAMEBUFFER,xt,nt,yt,0);else if(A.depthTexture.format===nr)vt(A)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,xt,nt,yt,0,j):r.framebufferTexture2D(r.FRAMEBUFFER,xt,nt,yt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function an(k){const A=n.get(k),G=k.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==k.depthTexture){const ht=k.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),ht){const W=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,ht.removeEventListener("dispose",W)};ht.addEventListener("dispose",W),A.__depthDisposeCallback=W}A.__boundDepthTexture=ht}if(k.depthTexture&&!A.__autoAllocateDepthBuffer)if(G)for(let ht=0;ht<6;ht++)Ye(A.__webglFramebuffer[ht],k,ht);else k.texture.mipmaps.length>0?Ye(A.__webglFramebuffer[0],k,0):Ye(A.__webglFramebuffer,k,0);else if(G){A.__webglDepthbuffer=[];for(let ht=0;ht<6;ht++)if(e.bindFramebuffer(r.FRAMEBUFFER,A.__webglFramebuffer[ht]),A.__webglDepthbuffer[ht]===void 0)A.__webglDepthbuffer[ht]=r.createRenderbuffer(),qe(A.__webglDepthbuffer[ht],k,!1);else{const W=k.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ct=A.__webglDepthbuffer[ht];r.bindRenderbuffer(r.RENDERBUFFER,ct),r.framebufferRenderbuffer(r.FRAMEBUFFER,W,r.RENDERBUFFER,ct)}}else if(k.texture.mipmaps.length>0?e.bindFramebuffer(r.FRAMEBUFFER,A.__webglFramebuffer[0]):e.bindFramebuffer(r.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=r.createRenderbuffer(),qe(A.__webglDepthbuffer,k,!1);else{const W=k.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ct=A.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,ct),r.framebufferRenderbuffer(r.FRAMEBUFFER,W,r.RENDERBUFFER,ct)}e.bindFramebuffer(r.FRAMEBUFFER,null)}function un(k,A,G){const ht=n.get(k);A!==void 0&&Te(ht.__webglFramebuffer,k,k.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),G!==void 0&&an(k)}function Qe(k){const A=k.texture,G=n.get(k),ht=n.get(A);k.addEventListener("dispose",L),R(k);const W=k.textures,ct=k.isWebGLCubeRenderTarget===!0,yt=W.length>1;if(yt||(ht.__webglTexture===void 0&&(ht.__webglTexture=r.createTexture()),ht.__version=A.version,o.memory.textures++),ct){G.__webglFramebuffer=[];for(let j=0;j<6;j++)if(A.mipmaps.length>0){G.__webglFramebuffer[j]=[];for(let nt=0;nt<A.mipmaps.length;nt++)G.__webglFramebuffer[j][nt]=r.createFramebuffer()}else G.__webglFramebuffer[j]=r.createFramebuffer()}else{if(A.mipmaps.length>0){G.__webglFramebuffer=[];for(let j=0;j<A.mipmaps.length;j++)G.__webglFramebuffer[j]=r.createFramebuffer()}else G.__webglFramebuffer=r.createFramebuffer();if(yt)for(let j=0,nt=W.length;j<nt;j++){const xt=n.get(W[j]);xt.__webglTexture===void 0&&(xt.__webglTexture=r.createTexture(),o.memory.textures++)}if(k.samples>0&&vt(k)===!1){G.__webglMultisampledFramebuffer=r.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(r.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let j=0;j<W.length;j++){const nt=W[j];G.__webglColorRenderbuffer[j]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,G.__webglColorRenderbuffer[j]);const xt=s.convert(nt.format,nt.colorSpace),Nt=s.convert(nt.type),D=M(nt.internalFormat,xt,Nt,nt.normalized,nt.colorSpace,k.isXRRenderTarget===!0),tt=De(k);r.renderbufferStorageMultisample(r.RENDERBUFFER,tt,D,k.width,k.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+j,r.RENDERBUFFER,G.__webglColorRenderbuffer[j])}r.bindRenderbuffer(r.RENDERBUFFER,null),k.depthBuffer&&(G.__webglDepthRenderbuffer=r.createRenderbuffer(),qe(G.__webglDepthRenderbuffer,k,!0)),e.bindFramebuffer(r.FRAMEBUFFER,null)}}if(ct){e.bindTexture(r.TEXTURE_CUBE_MAP,ht.__webglTexture),Bt(r.TEXTURE_CUBE_MAP,A);for(let j=0;j<6;j++)if(A.mipmaps.length>0)for(let nt=0;nt<A.mipmaps.length;nt++)Te(G.__webglFramebuffer[j][nt],k,A,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+j,nt);else Te(G.__webglFramebuffer[j],k,A,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);y(A)?b(r.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&r.texParameteri(r.TEXTURE_CUBE_MAP,r.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),e.unbindTexture()}else if(yt){for(let j=0,nt=W.length;j<nt;j++){const xt=W[j],Nt=n.get(xt);let D=r.TEXTURE_2D;(k.isWebGL3DRenderTarget||k.isWebGLArrayRenderTarget)&&(D=k.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(D,Nt.__webglTexture),Bt(D,xt),Te(G.__webglFramebuffer,k,xt,r.COLOR_ATTACHMENT0+j,D,0),y(xt)&&b(D)}e.unbindTexture()}else{let j=r.TEXTURE_2D;if((k.isWebGL3DRenderTarget||k.isWebGLArrayRenderTarget)&&(j=k.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(j,ht.__webglTexture),Bt(j,A),A.mipmaps.length>0)for(let nt=0;nt<A.mipmaps.length;nt++)Te(G.__webglFramebuffer[nt],k,A,r.COLOR_ATTACHMENT0,j,nt);else Te(G.__webglFramebuffer,k,A,r.COLOR_ATTACHMENT0,j,0);y(A)?b(j):A.mipmaps.length>0&&r.texParameteri(j,r.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),e.unbindTexture()}k.depthBuffer&&an(k)}function O(k){const A=k.textures;for(let G=0,ht=A.length;G<ht;G++){const W=A[G];if(y(W)&&W.mipmapsAutoUpdate===!0){const ct=w(k),yt=n.get(W).__webglTexture;e.bindTexture(ct,yt),b(ct),e.unbindTexture()}}}const mn=[];function ke(k){if(k.samples>0){if(vt(k)===!1){const A=k.textures,G=k.width,ht=k.height;let W=r.COLOR_BUFFER_BIT;const ct=k.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,yt=n.get(k),j=A.length>1;if(j)for(let xt=0;xt<A.length;xt++)e.bindFramebuffer(r.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+xt,r.RENDERBUFFER,null),e.bindFramebuffer(r.FRAMEBUFFER,yt.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+xt,r.TEXTURE_2D,null,0);e.bindFramebuffer(r.READ_FRAMEBUFFER,yt.__webglMultisampledFramebuffer),k.texture.mipmaps.length>0?e.bindFramebuffer(r.DRAW_FRAMEBUFFER,yt.__webglFramebuffer[0]):e.bindFramebuffer(r.DRAW_FRAMEBUFFER,yt.__webglFramebuffer);for(let xt=0;xt<A.length;xt++){if(k.resolveDepthBuffer&&(k.depthBuffer&&(W|=r.DEPTH_BUFFER_BIT),k.stencilBuffer&&k.resolveStencilBuffer&&(W|=r.STENCIL_BUFFER_BIT)),j){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,yt.__webglColorRenderbuffer[xt]);const Nt=n.get(A[xt]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Nt,0)}r.blitFramebuffer(0,0,G,ht,0,0,G,ht,W,r.NEAREST),l===!0&&(mn.length=0,mn.push(r.COLOR_ATTACHMENT0+xt),k.depthBuffer&&k.storeMultisampledDepthBuffer===!1&&mn.push(ct),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,mn))}if(e.bindFramebuffer(r.READ_FRAMEBUFFER,null),e.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),j)for(let xt=0;xt<A.length;xt++){e.bindFramebuffer(r.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+xt,r.RENDERBUFFER,yt.__webglColorRenderbuffer[xt]);const Nt=n.get(A[xt]).__webglTexture;e.bindFramebuffer(r.FRAMEBUFFER,yt.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+xt,r.TEXTURE_2D,Nt,0)}e.bindFramebuffer(r.DRAW_FRAMEBUFFER,yt.__webglMultisampledFramebuffer)}else if(k.depthBuffer&&k.storeMultisampledDepthBuffer===!1&&l){const A=k.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[A])}}}function De(k){return Math.min(i.maxSamples,k.samples)}function vt(k){const A=n.get(k);return k.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function $e(k){const A=o.render.frame;h.get(k)!==A&&(h.set(k,A),k.update())}function $t(k,A){const G=k.colorSpace,ht=k.format,W=k.type;return k.isCompressedTexture===!0||k.isVideoTexture===!0||G!==qc&&G!==Cr&&(Ie.getTransfer(G)===Ze?(ht!==Ss||W!==Pi)&&ue("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ve("WebGLTextures: Unsupported texture color space:",G)),A}function Kt(k){return typeof HTMLImageElement<"u"&&k instanceof HTMLImageElement?(c.width=k.naturalWidth||k.width,c.height=k.naturalHeight||k.height):typeof VideoFrame<"u"&&k instanceof VideoFrame?(c.width=k.displayWidth,c.height=k.displayHeight):(c.width=k.width,c.height=k.height),c}this.allocateTextureUnit=Mt,this.resetTextureUnits=J,this.getTextureUnits=dt,this.setTextureUnits=it,this.setTexture2D=ot,this.setTexture2DArray=H,this.setTexture3D=pt,this.setTextureCube=at,this.rebindTextures=un,this.setupRenderTarget=Qe,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=ke,this.setupDepthRenderbuffer=an,this.setupFrameBufferTexture=Te,this.useMultisampledRTT=vt,this.dispose=N}function Ay(r,t){function e(n,i=Cr){let s;const o=Ie.getTransfer(i);if(n===Pi)return r.UNSIGNED_BYTE;if(n===Sf)return r.UNSIGNED_SHORT_4_4_4_4;if(n===Af)return r.UNSIGNED_SHORT_5_5_5_1;if(n===Gp)return r.UNSIGNED_INT_5_9_9_9_REV;if(n===Hp)return r.UNSIGNED_INT_10F_11F_11F_REV;if(n===Op)return r.BYTE;if(n===Bp)return r.SHORT;if(n===ll)return r.UNSIGNED_SHORT;if(n===bf)return r.INT;if(n===Cs)return r.UNSIGNED_INT;if(n===Di)return r.FLOAT;if(n===Ls)return r.HALF_FLOAT;if(n===Vp)return r.ALPHA;if(n===Wp)return r.RGB;if(n===Ss)return r.RGBA;if(n===dr)return r.DEPTH_COMPONENT;if(n===nr)return r.DEPTH_STENCIL;if(n===ch)return r.RED;if(n===Ef)return r.RED_INTEGER;if(n===fo)return r.RG;if(n===Tf)return r.RG_INTEGER;if(n===Rf)return r.RGBA_INTEGER;if(n===Rc||n===kc||n===Cc||n===Lc)if(o===Ze)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===Rc)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===kc)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Cc)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Lc)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===Rc)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===kc)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Cc)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Lc)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Iu||n===Nu||n===Uu||n===Fu)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===Iu)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Nu)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Uu)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Fu)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===zu||n===Ou||n===Bu||n===Gu||n===Hu||n===Wc||n===Vu)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(n===zu||n===Ou)return o===Ze?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===Bu)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(n===Gu)return s.COMPRESSED_R11_EAC;if(n===Hu)return s.COMPRESSED_SIGNED_R11_EAC;if(n===Wc)return s.COMPRESSED_RG11_EAC;if(n===Vu)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Wu||n===Xu||n===qu||n===Yu||n===$u||n===Ku||n===Zu||n===Ju||n===Qu||n===ju||n===tf||n===ef||n===nf||n===sf)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(n===Wu)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Xu)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===qu)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Yu)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===$u)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ku)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Zu)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ju)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Qu)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ju)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===tf)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ef)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===nf)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===sf)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===rf||n===of||n===af)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(n===rf)return o===Ze?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===of)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===af)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===lf||n===cf||n===Xc||n===hf)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(n===lf)return s.COMPRESSED_RED_RGTC1_EXT;if(n===cf)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Xc)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===hf)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ga?r.UNSIGNED_INT_24_8:r[n]!==void 0?r[n]:null}return{convert:e}}const Ey=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ty=`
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

}`;class Ry{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new om(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new mo({vertexShader:Ey,fragmentShader:Ty,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Gn(new fh(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ky extends vo{constructor(t,e){super();const n=this;let i=null,s=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null;const g=typeof XRWebGLBinding<"u",m=new Ry,v={},_=e.getContextAttributes();let y=null,b=null;const w=[],M=[],x=new de;let S=null,R=null;const E=new is;E.viewport=new dn;const C=new is;C.viewport=new dn;const L=[E,C],P=new F1;let U=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let ot=w[K];return ot===void 0&&(ot=new Ph,w[K]=ot),ot.getTargetRaySpace()},this.getControllerGrip=function(K){let ot=w[K];return ot===void 0&&(ot=new Ph,w[K]=ot),ot.getGripSpace()},this.getHand=function(K){let ot=w[K];return ot===void 0&&(ot=new Ph,w[K]=ot),ot.getHandSpace()};function X(K){const ot=M.indexOf(K.inputSource);if(ot===-1)return;const H=w[ot];H!==void 0&&(H.update(K.inputSource,K.frame,c||o),H.dispatchEvent({type:K.type,data:K.inputSource}))}function I(){i.removeEventListener("select",X),i.removeEventListener("selectstart",X),i.removeEventListener("selectend",X),i.removeEventListener("squeeze",X),i.removeEventListener("squeezestart",X),i.removeEventListener("squeezeend",X),i.removeEventListener("end",I),i.removeEventListener("inputsourceschange",q);for(let K=0;K<w.length;K++){const ot=M[K];ot!==null&&(M[K]=null,w[K].disconnect(ot))}U=null,N=null,m.reset();for(const K in v)delete v[K];if(t.setRenderTarget(y),d=null,f=null,u=null,i=null,b=null,Mt.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(x.width,x.height,!1),R!==null){const K=R.camera;K.fov=R.fov,K.zoom=R.zoom,K.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){s=K,n.isPresenting===!0&&ue("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){a=K,n.isPresenting===!0&&ue("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&g&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(K){if(i=K,i!==null){if(y=t.getRenderTarget(),i.addEventListener("select",X),i.addEventListener("selectstart",X),i.addEventListener("selectend",X),i.addEventListener("squeeze",X),i.addEventListener("squeezestart",X),i.addEventListener("squeezeend",X),i.addEventListener("end",I),i.addEventListener("inputsourceschange",q),_.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(x),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let H=null,pt=null,at=null;_.depth&&(at=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,H=_.stencil?nr:dr,pt=_.stencil?ga:Cs);const Et={colorFormat:e.RGBA8,depthFormat:at,scaleFactor:s};u=this.getBinding(),f=u.createProjectionLayer(Et),i.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),b=new Rs(f.textureWidth,f.textureHeight,{format:Ss,type:Pi,depthTexture:new va(f.textureWidth,f.textureHeight,pt,void 0,void 0,void 0,void 0,void 0,void 0,H),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{const H={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(i,e,H),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new Rs(d.framebufferWidth,d.framebufferHeight,{format:Ss,type:Pi,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await i.requestReferenceSpace(a),Mt.setContext(i),Mt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function q(K){for(let ot=0;ot<K.removed.length;ot++){const H=K.removed[ot],pt=M.indexOf(H);pt>=0&&(M[pt]=null,w[pt].disconnect(H))}for(let ot=0;ot<K.added.length;ot++){const H=K.added[ot];let pt=M.indexOf(H);if(pt===-1){for(let Et=0;Et<w.length;Et++)if(Et>=M.length){M.push(H),pt=Et;break}else if(M[Et]===null){M[Et]=H,pt=Et;break}if(pt===-1)break}const at=w[pt];at&&at.connect(H)}}function Y(K,ot){ot===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(ot.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(i===null)return;let ot=K.near,H=K.far;m.texture!==null&&(m.depthNear>0&&(ot=m.depthNear),m.depthFar>0&&(H=m.depthFar)),P.near=C.near=E.near=ot,P.far=C.far=E.far=H,(U!==P.near||N!==P.far)&&(i.updateRenderState({depthNear:P.near,depthFar:P.far}),U=P.near,N=P.far),P.layers.mask=K.layers.mask|6,E.layers.mask=P.layers.mask&-5,C.layers.mask=P.layers.mask&-3;const pt=K.parent,at=P.cameras;Y(P,pt);for(let Et=0;Et<at.length;Et++)Y(at[Et],pt);P.projectionMatrix.copy(E.projectionMatrix),P.projectionMatrixInverse.copy(E.projectionMatrixInverse),R===null&&K.isPerspectiveCamera&&(R={camera:K,fov:K.fov,zoom:K.zoom}),J(K,P,pt)};function J(K,ot,H){H===null?K.matrix.copy(ot.matrixWorld):(K.matrix.copy(H.matrixWorld),K.matrix.invert(),K.matrix.multiply(ot.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(ot.projectionMatrix),K.projectionMatrixInverse.copy(ot.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=cl*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(K){l=K,f!==null&&(f.fixedFoveation=K),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(P)},this.getCameraTexture=function(K){return v[K]};let dt=null;function it(K,ot){if(h=ot.getViewerPose(c||o),p=ot,h!==null){const H=h.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let pt=!1;H.length!==P.cameras.length&&(P.cameras.length=0,pt=!0);for(let kt=0;kt<H.length;kt++){const Bt=H[kt];let Ot=null;if(d!==null)Ot=d.getViewport(Bt);else{const ce=u.getViewSubImage(f,Bt);Ot=ce.viewport,kt===0&&(t.setRenderTargetTextures(b,ce.colorTexture,ce.depthStencilTexture),t.setRenderTarget(b))}let zt=L[kt];zt===void 0&&(zt=new is,zt.layers.enable(kt),zt.viewport=new dn,L[kt]=zt),zt.matrix.fromArray(Bt.transform.matrix),zt.matrix.decompose(zt.position,zt.quaternion,zt.scale),zt.projectionMatrix.fromArray(Bt.projectionMatrix),zt.projectionMatrixInverse.copy(zt.projectionMatrix).invert(),zt.viewport.set(Ot.x,Ot.y,Ot.width,Ot.height),kt===0&&(P.matrix.copy(zt.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),pt===!0&&P.cameras.push(zt)}const at=i.enabledFeatures;if(at&&at.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&g){u=n.getBinding();const kt=u.getDepthInformation(H[0]);kt&&kt.isValid&&kt.texture&&m.init(kt,i.renderState)}if(at&&at.includes("camera-access")&&g){t.state.unbindTexture(),u=n.getBinding();for(let kt=0;kt<H.length;kt++){const Bt=H[kt].camera;if(Bt){let Ot=v[Bt];Ot||(Ot=new om,v[Bt]=Ot);const zt=u.getCameraImage(Bt);Ot.sourceTexture=zt}}}}for(let H=0;H<w.length;H++){const pt=M[H],at=w[H];pt!==null&&at!==void 0&&at.update(pt,ot,c||o)}dt&&dt(K,ot),ot.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ot}),p=null}const Mt=new cm;Mt.setAnimationLoop(it),this.setAnimationLoop=function(K){dt=K},this.dispose=function(){}}}const Cy=new Xe,Mm=new xe;Mm.set(-1,0,0,0,1,0,0,0,1);function Ly(r,t){function e(m,v){m.matrixAutoUpdate===!0&&m.updateMatrix(),v.value.copy(m.matrix)}function n(m,v){v.color.getRGB(m.fogColor.value,am(r)),v.isFog?(m.fogNear.value=v.near,m.fogFar.value=v.far):v.isFogExp2&&(m.fogDensity.value=v.density)}function i(m,v,_,y,b){v.isNodeMaterial?v.uniformsNeedUpdate=!1:v.isMeshBasicMaterial?s(m,v):v.isMeshLambertMaterial?(s(m,v),v.envMap&&(m.envMapIntensity.value=v.envMapIntensity)):v.isMeshToonMaterial?(s(m,v),u(m,v)):v.isMeshPhongMaterial?(s(m,v),h(m,v),v.envMap&&(m.envMapIntensity.value=v.envMapIntensity)):v.isMeshStandardMaterial?(s(m,v),f(m,v),v.isMeshPhysicalMaterial&&d(m,v,b)):v.isMeshMatcapMaterial?(s(m,v),p(m,v)):v.isMeshDepthMaterial?s(m,v):v.isMeshDistanceMaterial?(s(m,v),g(m,v)):v.isMeshNormalMaterial?s(m,v):v.isLineBasicMaterial?(o(m,v),v.isLineDashedMaterial&&a(m,v)):v.isPointsMaterial?l(m,v,_,y):v.isSpriteMaterial?c(m,v):v.isShadowMaterial?(m.color.value.copy(v.color),m.opacity.value=v.opacity):v.isShaderMaterial&&(v.uniformsNeedUpdate=!1)}function s(m,v){m.opacity.value=v.opacity,v.color&&m.diffuse.value.copy(v.color),v.emissive&&m.emissive.value.copy(v.emissive).multiplyScalar(v.emissiveIntensity),v.map&&(m.map.value=v.map,e(v.map,m.mapTransform)),v.alphaMap&&(m.alphaMap.value=v.alphaMap,e(v.alphaMap,m.alphaMapTransform)),v.bumpMap&&(m.bumpMap.value=v.bumpMap,e(v.bumpMap,m.bumpMapTransform),m.bumpScale.value=v.bumpScale,v.side===hi&&(m.bumpScale.value*=-1)),v.normalMap&&(m.normalMap.value=v.normalMap,e(v.normalMap,m.normalMapTransform),m.normalScale.value.copy(v.normalScale),v.side===hi&&m.normalScale.value.negate()),v.displacementMap&&(m.displacementMap.value=v.displacementMap,e(v.displacementMap,m.displacementMapTransform),m.displacementScale.value=v.displacementScale,m.displacementBias.value=v.displacementBias),v.emissiveMap&&(m.emissiveMap.value=v.emissiveMap,e(v.emissiveMap,m.emissiveMapTransform)),v.specularMap&&(m.specularMap.value=v.specularMap,e(v.specularMap,m.specularMapTransform)),v.alphaTest>0&&(m.alphaTest.value=v.alphaTest);const _=t.get(v),y=_.envMap,b=_.envMapRotation;y&&(m.envMap.value=y,m.envMapRotation.value.setFromMatrix4(Cy.makeRotationFromEuler(b)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Mm),m.reflectivity.value=v.reflectivity,m.ior.value=v.ior,m.refractionRatio.value=v.refractionRatio),v.lightMap&&(m.lightMap.value=v.lightMap,m.lightMapIntensity.value=v.lightMapIntensity,e(v.lightMap,m.lightMapTransform)),v.aoMap&&(m.aoMap.value=v.aoMap,m.aoMapIntensity.value=v.aoMapIntensity,e(v.aoMap,m.aoMapTransform))}function o(m,v){m.diffuse.value.copy(v.color),m.opacity.value=v.opacity,v.map&&(m.map.value=v.map,e(v.map,m.mapTransform))}function a(m,v){m.dashSize.value=v.dashSize,m.totalSize.value=v.dashSize+v.gapSize,m.scale.value=v.scale}function l(m,v,_,y){m.diffuse.value.copy(v.color),m.opacity.value=v.opacity,m.size.value=v.size*_,m.scale.value=y*.5,v.map&&(m.map.value=v.map,e(v.map,m.uvTransform)),v.alphaMap&&(m.alphaMap.value=v.alphaMap,e(v.alphaMap,m.alphaMapTransform)),v.alphaTest>0&&(m.alphaTest.value=v.alphaTest)}function c(m,v){m.diffuse.value.copy(v.color),m.opacity.value=v.opacity,m.rotation.value=v.rotation,v.map&&(m.map.value=v.map,e(v.map,m.mapTransform)),v.alphaMap&&(m.alphaMap.value=v.alphaMap,e(v.alphaMap,m.alphaMapTransform)),v.alphaTest>0&&(m.alphaTest.value=v.alphaTest)}function h(m,v){m.specular.value.copy(v.specular),m.shininess.value=Math.max(v.shininess,1e-4)}function u(m,v){v.gradientMap&&(m.gradientMap.value=v.gradientMap)}function f(m,v){m.metalness.value=v.metalness,v.metalnessMap&&(m.metalnessMap.value=v.metalnessMap,e(v.metalnessMap,m.metalnessMapTransform)),m.roughness.value=v.roughness,v.roughnessMap&&(m.roughnessMap.value=v.roughnessMap,e(v.roughnessMap,m.roughnessMapTransform)),v.envMap&&(m.envMapIntensity.value=v.envMapIntensity)}function d(m,v,_){m.ior.value=v.ior,v.diffuseRoughness>0&&(m.diffuseRoughness.value=v.diffuseRoughness,v.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=v.diffuseRoughnessMap,e(v.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),v.sheen>0&&(m.sheenColor.value.copy(v.sheenColor).multiplyScalar(v.sheen),m.sheenRoughness.value=v.sheenRoughness,v.sheenColorMap&&(m.sheenColorMap.value=v.sheenColorMap,e(v.sheenColorMap,m.sheenColorMapTransform)),v.sheenRoughnessMap&&(m.sheenRoughnessMap.value=v.sheenRoughnessMap,e(v.sheenRoughnessMap,m.sheenRoughnessMapTransform))),v.clearcoat>0&&(m.clearcoat.value=v.clearcoat,m.clearcoatRoughness.value=v.clearcoatRoughness,v.clearcoatMap&&(m.clearcoatMap.value=v.clearcoatMap,e(v.clearcoatMap,m.clearcoatMapTransform)),v.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=v.clearcoatRoughnessMap,e(v.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),v.clearcoatNormalMap&&(m.clearcoatNormalMap.value=v.clearcoatNormalMap,e(v.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(v.clearcoatNormalScale),v.side===hi&&m.clearcoatNormalScale.value.negate())),v.dispersion>0&&(m.dispersion.value=v.dispersion),v.retroreflectivity>0&&(m.retroreflectivity.value=v.retroreflectivity),v.iridescence>0&&(m.iridescence.value=v.iridescence,m.iridescenceIOR.value=v.iridescenceIOR,m.iridescenceThicknessMinimum.value=v.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=v.iridescenceThicknessMaximum,v.iridescenceMap&&(m.iridescenceMap.value=v.iridescenceMap,e(v.iridescenceMap,m.iridescenceMapTransform)),v.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=v.iridescenceThicknessMap,e(v.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),v.transmission>0&&(m.transmission.value=v.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),v.transmissionMap&&(m.transmissionMap.value=v.transmissionMap,e(v.transmissionMap,m.transmissionMapTransform)),m.thickness.value=v.thickness,v.thicknessMap&&(m.thicknessMap.value=v.thicknessMap,e(v.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=v.attenuationDistance,m.attenuationColor.value.copy(v.attenuationColor)),v.anisotropy>0&&(m.anisotropyVector.value.set(v.anisotropy*Math.cos(v.anisotropyRotation),v.anisotropy*Math.sin(v.anisotropyRotation)),v.anisotropyMap&&(m.anisotropyMap.value=v.anisotropyMap,e(v.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=v.specularIntensity,m.specularColor.value.copy(v.specularColor),v.specularColorMap&&(m.specularColorMap.value=v.specularColorMap,e(v.specularColorMap,m.specularColorMapTransform)),v.specularIntensityMap&&(m.specularIntensityMap.value=v.specularIntensityMap,e(v.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,v){v.matcap&&(m.matcap.value=v.matcap)}function g(m,v){const _=t.get(v).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Py(r,t,e,n){let i={},s={};function o(_,y){const b=y.program;n.uniformBlockBinding(_,b,i[_.id])}function a(_,y){let b=i[_.id];b===void 0&&(p(_),b=l(_),i[_.id]=b,_.addEventListener("dispose",m));const w=y.program;n.updateUBOMapping(_,w);const M=t.render.frame;s[_.id]!==M&&(c(_),s[_.id]=M)}function l(_){const y=r.createBuffer(),b=_.__size,w=_.usage;return r.bindBuffer(r.UNIFORM_BUFFER,y),r.bufferData(r.UNIFORM_BUFFER,b,w),r.bindBuffer(r.UNIFORM_BUFFER,null),y}function c(_){const y=i[_.id],b=_.uniforms,w=_.__cache;r.bindBuffer(r.UNIFORM_BUFFER,y);for(let M=0,x=b.length;M<x;M++){const S=b[M];if(Array.isArray(S))for(let R=0,E=S.length;R<E;R++)h(S[R],M,R,w);else h(S,M,0,w)}r.bindBuffer(r.UNIFORM_BUFFER,null)}function h(_,y,b,w){if(f(_,y,b,w)===!0){const M=_.__offset,x=_.value;if(Array.isArray(x)){let S=0;for(let R=0;R<x.length;R++){const E=x[R],C=g(E,!0);u(E,_.__data,S),S+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(x,_.__data,0);r.bufferSubData(r.UNIFORM_BUFFER,M,_.__data)}}function u(_,y,b){typeof _=="number"||typeof _=="boolean"?y[b]=_:_.isMatrix3?(y[b]=_.elements[0],y[b+1]=_.elements[1],y[b+2]=_.elements[2],y[b+3]=0,y[b+4]=_.elements[3],y[b+5]=_.elements[4],y[b+6]=_.elements[5],y[b+7]=0,y[b+8]=_.elements[6],y[b+9]=_.elements[7],y[b+10]=_.elements[8],y[b+11]=0):ArrayBuffer.isView(_)?y.set(_.subarray(0,y.length-b),b):_.toArray(y,b)}function f(_,y,b,w){const M=_.value,x=y+"_"+b;if(Array.isArray(M)){w[x]===void 0&&(w[x]=[]);const S=w[x];let R=!1;for(let E=0;E<M.length;E++)d(M[E],S,E)===!0&&(R=!0);return R}return d(M,w,x)}function d(_,y,b){if(y[b]===void 0)return typeof _=="number"||typeof _=="boolean"?y[b]=_:ArrayBuffer.isView(_)?y[b]=_.slice():y[b]=_.clone(),!0;{const w=y[b];if(typeof _=="number"||typeof _=="boolean"){if(w!==_)return y[b]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(w.equals(_)===!1)return w.copy(_),!0}}return!1}function p(_){const y=_.uniforms;let b=0;const w=16;for(let x=0,S=y.length;x<S;x++){const R=Array.isArray(y[x])?y[x]:[y[x]];for(let E=0,C=R.length;E<C;E++){const L=R[E],P=Array.isArray(L.value)?L.value:[L.value],U=Array.isArray(y[x])||Array.isArray(L.value);let N=b;for(let I=0,q=P.length;I<q;I++){const Y=P[I],J=g(Y,U),dt=b%w,it=dt%J.boundary,Mt=dt+it;b+=it,Mt!==0&&w-Mt<J.storage&&(b+=w-Mt),I===0&&(N=b),b+=J.storage}const X=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new X((b-N)/Float32Array.BYTES_PER_ELEMENT),L.__offset=N}}const M=b%w;return M>0&&(b+=w-M),_.__size=b,_.__cache={},this}function g(_,y){const b={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(b.boundary=4,b.storage=4):_.isVector2?(b.boundary=8,b.storage=8):_.isVector3||_.isColor?(b.boundary=16,b.storage=12):_.isVector4?(b.boundary=16,b.storage=16):_.isMatrix3?(b.boundary=16,b.storage=48):_.isMatrix4?(b.boundary=16,b.storage=64):_.isTexture?ue("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(b.boundary=16,b.storage=_.byteLength):ue("WebGLRenderer: Unsupported uniform value type.",_),y===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function m(_){const y=_.target;y.removeEventListener("dispose",m),r.deleteBuffer(i[y.id]),delete i[y.id],delete s[y.id]}function v(){for(const _ in i)r.deleteBuffer(i[_]);i={},s={}}return{bind:o,update:a,dispose:v}}const Dy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let ds=null;function Iy(){return ds===null&&(ds=new im(Dy,16,16,fo,Ls),ds.name="DFG_LUT",ds.minFilter=ni,ds.magFilter=ni,ds.wrapS=bs,ds.wrapT=bs,ds.generateMipmaps=!1,ds.needsUpdate=!0),ds}class Ny{constructor(t={}){const{canvas:e=Og(),context:n=null,depth:i=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Pi}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;const g=d,m=new Set([Rf,Tf,Ef]),v=new Set([Pi,Cs,ll,ga,Sf,Af]),_=new Uint32Array(4),y=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]};let w=null,M=null;const x=[],S=[];let R=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ar,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const E=this;let C=!1,L=null,P=null,U=null,N=null;this._outputColorSpace=Bi;let X=0,I=0,q=null,Y=-1,J=null;const dt=new dn,it=new dn;let Mt=null;const K=new ee(0);let ot=0,H=e.width,pt=e.height,at=1,Et=null,re=null;const kt=new dn(0,0,H,pt),Bt=new dn(0,0,H,pt);let Ot=!1;const zt=new Qc,ce=new Df;let le=!1,Be=!1;const Te=new Xe,qe=new B,Ye=new dn,an={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let un=!1;function Qe(){return q===null?at:1}let O=n;function mn(T,z){return e.getContext(T,z)}let ke,De,vt,$e,$t,Kt,k,A,G,ht,W,ct,yt,j,nt,xt,Nt,D,tt,ut,gt,St,Ct;try{const T={alpha:!0,depth:i,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${wf}`),e.addEventListener("webglcontextlost",pe,!1),e.addEventListener("webglcontextrestored",Ht,!1),e.addEventListener("webglcontextcreationerror",Pt,!1),O===null){const z="webgl2";if(O=mn(z,T),O===null)throw mn(z)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}oe()}catch(T){throw e.removeEventListener("webglcontextlost",pe,!1),e.removeEventListener("webglcontextrestored",Ht,!1),e.removeEventListener("webglcontextcreationerror",Pt,!1),Ve("WebGLRenderer: "+T.message),T}function oe(){ke=new z_(O),ke.init(),gt=new Ay(O,ke),De=new T_(O,ke,t,gt),vt=new by(O,ke),De.reversedDepthBuffer&&f&&vt.buffers.depth.setReversed(!0),P=O.createFramebuffer(),U=O.createFramebuffer(),N=O.createFramebuffer(),$e=new G_(O),$t=new cy,Kt=new Sy(O,ke,vt,$t,De,gt,$e),k=new F_(E),A=new O1(O),St=new A_(O,A),G=new O_(O,A,$e,St),ht=new V_(O,G,A,St,$e),D=new H_(O,De,Kt),nt=new R_($t),W=new ly(E,k,ke,De,St,nt),ct=new Ly(E,$t),yt=new uy,j=new vy(ke),Nt=new S_(E,k,vt,ht,p,l),xt=new wy(E,ht,De),Ct=new Py(O,$e,De,vt),tt=new E_(O,ke,$e),ut=new B_(O,ke,$e),$e.programs=W.programs,E.capabilities=De,E.extensions=ke,E.properties=$t,E.renderLists=yt,E.shadowMap=xt,E.state=vt,E.info=$e}g!==Pi&&(R=new X_(g,e.width,e.height,a,i,s));const ft=new ky(E,O);this.xr=ft,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){const T=ke.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=ke.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return at},this.setPixelRatio=function(T){T===void 0||T===at||(at=T,this.setSize(H,pt,!1))},this.getSize=function(T){return T.set(H,pt)},this.setSize=function(T,z,Q=!0){if(ft.isPresenting){ue("WebGLRenderer: Can't change size while VR device is presenting.");return}H=T,pt=z,e.width=Math.floor(T*at),e.height=Math.floor(z*at),Q===!0&&(e.style.width=T+"px",e.style.height=z+"px"),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,T,z)},this.getDrawingBufferSize=function(T){return T.set(H*at,pt*at).floor()},this.setDrawingBufferSize=function(T,z,Q){H=T,pt=z,at=Q,e.width=Math.floor(T*Q),e.height=Math.floor(z*Q),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,T,z)},this.setEffects=function(T){if(g===Pi){Ve("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let z=0;z<T.length;z++)if(T[z].isOutputPass===!0){ue("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(dt)},this.getViewport=function(T){return T.copy(kt)},this.setViewport=function(T,z,Q,$){T.isVector4?kt.set(T.x,T.y,T.z,T.w):kt.set(T,z,Q,$),vt.viewport(dt.copy(kt).multiplyScalar(Qe()).round())},this.getScissor=function(T){return T.copy(Bt)},this.setScissor=function(T,z,Q,$){T.isVector4?Bt.set(T.x,T.y,T.z,T.w):Bt.set(T,z,Q,$),vt.scissor(it.copy(Bt).multiplyScalar(Qe()).round())},this.getScissorTest=function(){return Ot},this.setScissorTest=function(T){vt.setScissorTest(Ot=T)},this.setOpaqueSort=function(T){Et=T},this.setTransparentSort=function(T){re=T},this.getClearColor=function(T){return T.copy(Nt.getClearColor())},this.setClearColor=function(){Nt.setClearColor(...arguments)},this.getClearAlpha=function(){return Nt.getClearAlpha()},this.setClearAlpha=function(){Nt.setClearAlpha(...arguments)},this.clear=function(T=!0,z=!0,Q=!0){let $=0;if(T){let Z=!1;if(q!==null){const Tt=q.texture.format;Z=m.has(Tt)}if(Z){const Tt=q.texture.type,Vt=v.has(Tt),Rt=Nt.getClearColor(),Ut=Nt.getClearAlpha(),ie=Rt.r,he=Rt.g,Le=Rt.b;Vt?(_[0]=ie,_[1]=he,_[2]=Le,_[3]=Ut,O.clearBufferuiv(O.COLOR,0,_)):(y[0]=ie,y[1]=he,y[2]=Le,y[3]=Ut,O.clearBufferiv(O.COLOR,0,y))}else $|=O.COLOR_BUFFER_BIT}z&&($|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&($|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),$!==0&&O.clear($)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),L=T},this.dispose=function(){e.removeEventListener("webglcontextlost",pe,!1),e.removeEventListener("webglcontextrestored",Ht,!1),e.removeEventListener("webglcontextcreationerror",Pt,!1),R!==null&&R.dispose(),Nt.dispose(),yt.dispose(),j.dispose(),Kt.dispose(),$t.dispose(),k.dispose(),ht.dispose(),G.dispose(),St.dispose(),Ct.dispose(),W.dispose(),ft.dispose(),ft.removeEventListener("sessionstart",Jf),ft.removeEventListener("sessionend",Qf),Br.stop()};function pe(T){T.preventDefault(),pd("WebGLRenderer: Context Lost."),C=!0}function Ht(){pd("WebGLRenderer: Context Restored."),C=!1;const T=$e.autoReset,z=xt.enabled,Q=xt.autoUpdate,$=xt.needsUpdate,Z=xt.type;oe(),$e.autoReset=T,xt.enabled=z,xt.autoUpdate=Q,xt.needsUpdate=$,xt.type=Z}function Pt(T){Ve("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function be(T){const z=T.target;z.removeEventListener("dispose",be),An(z)}function An(T){Zi(T),$t.remove(T)}function Zi(T){const z=$t.get(T).programs;z!==void 0&&(z.forEach(function(Q){W.releaseProgram(Q)}),(T.isShaderMaterial||T.isNodeMaterial)&&W.releaseShaderCache(T))}this.renderBufferDirect=function(T,z,Q,$,Z,Tt){z===null&&(z=an);const Vt=Z.isMesh&&Z.matrixWorld.determinantAffine()<0,Rt=ng(T,z,Q,$,Z);vt.setMaterial($,Vt);let Ut=Q.index,ie=1;if($.wireframe===!0){if(Ut=G.getWireframeAttribute(Q),Ut===void 0)return;ie=2}const he=Q.drawRange,Le=Q.attributes.position;let Zt=he.start*ie,Re=(he.start+he.count)*ie;Tt!==null&&(Zt=Math.max(Zt,Tt.start*ie),Re=Math.min(Re,(Tt.start+Tt.count)*ie)),Ut!==null?(Zt=Math.max(Zt,0),Re=Math.min(Re,Ut.count)):Le!=null&&(Zt=Math.max(Zt,0),Re=Math.min(Re,Le.count));const vn=Re-Zt;if(vn<0||vn===1/0)return;St.setup(Z,$,Rt,Q,Ut);let ln,en=tt;if(Ut!==null&&(ln=A.get(Ut),en=ut,en.setIndex(ln)),Z.isMesh)$.wireframe===!0?(vt.setLineWidth($.wireframeLinewidth*Qe()),en.setMode(O.LINES)):en.setMode(O.TRIANGLES);else if(Z.isLine){let Kn=$.linewidth;Kn===void 0&&(Kn=1),vt.setLineWidth(Kn*Qe()),Z.isLineSegments?en.setMode(O.LINES):Z.isLineLoop?en.setMode(O.LINE_LOOP):en.setMode(O.LINE_STRIP)}else Z.isPoints?en.setMode(O.POINTS):Z.isSprite&&en.setMode(O.TRIANGLES);if(Z.isBatchedMesh)if(ke.get("WEBGL_multi_draw"))en.renderMultiDraw(Z._multiDrawStarts,Z._multiDrawCounts,Z._multiDrawCount);else{const Kn=Z._multiDrawStarts,Wt=Z._multiDrawCounts,ii=Z._multiDrawCount,Ge=Ut?A.get(Ut).bytesPerElement:1,Gr=$t.get($).currentProgram.getUniforms();for(let Zn=0;Zn<ii;Zn++)Gr.setValue(O,"_gl_DrawID",Zn),en.render(Kn[Zn]/Ge,Wt[Zn])}else if(Z.isInstancedMesh)en.renderInstances(Zt,vn,Z.count);else if(Q.isInstancedBufferGeometry){const Kn=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,Wt=Math.min(Q.instanceCount,Kn);en.renderInstances(Zt,vn,Wt)}else en.render(Zt,vn)};function Zf(T,z,Q,$){L!==null&&T.isNodeMaterial&&L.setObject($,T),le===!0&&nt.setState(T,Q,!1),T.transparent===!0&&T.side===Vi&&T.forceSinglePass===!1?(T.side=hi,T.needsUpdate=!0,Ca(T,z,$),T.side=ho,T.needsUpdate=!0,Ca(T,z,$),T.side=Vi):Ca(T,z,$)}this.compile=function(T,z,Q=null){Q===null&&(Q=T),L!==null&&L.renderStart(T,z,Q),M=j.get(Q),M.init(z),S.push(M),Q.traverseVisible(function(Z){Z.isLight&&Z.layers.test(z.layers)&&(M.pushLight(Z),Z.castShadow&&M.pushShadow(Z))}),T!==Q&&T.traverseVisible(function(Z){Z.isLight&&Z.layers.test(z.layers)&&(M.pushLight(Z),Z.castShadow&&M.pushShadow(Z))}),M.setupLights(),L!==null&&L.updateLights(M.state.lightsArray),Be=this.localClippingEnabled,le=nt.init(this.clippingPlanes,Be),le===!0&&nt.setGlobalState(this.clippingPlanes,z),L!==null&&xt.render(M.state.shadowsArray,Q,z);const $=new Set;return T.traverse(function(Z){if(!(Z.isMesh||Z.isPoints||Z.isLine||Z.isSprite))return;const Tt=Z.material;if(Tt)if(Array.isArray(Tt))for(let Vt=0;Vt<Tt.length;Vt++){const Rt=Tt[Vt];Zf(Rt,Q,z,Z),$.add(Rt)}else Zf(Tt,Q,z,Z),$.add(Tt)}),M=S.pop(),L!==null&&L.renderEnd(),$},this.compileAsync=function(T,z,Q=null){const $=this.compile(T,z,Q);return new Promise(Z=>{function Tt(){if($.forEach(function(Vt){const Ut=$t.get(Vt).currentProgram;(Ut===void 0||Ut.isReady())&&$.delete(Vt)}),$.size===0){Z(T);return}setTimeout(Tt,10)}ke.get("KHR_parallel_shader_compile")!==null?Tt():setTimeout(Tt,10)})};let yh=null;function tg(T){yh&&yh(T)}function Jf(){Br.stop()}function Qf(){Br.start()}const Br=new cm;Br.setAnimationLoop(tg),typeof self<"u"&&Br.setContext(self),this.setAnimationLoop=function(T){yh=T,ft.setAnimationLoop(T),T===null?Br.stop():Br.start()},ft.addEventListener("sessionstart",Jf),ft.addEventListener("sessionend",Qf),this.render=function(T,z){if(z!==void 0&&z.isCamera!==!0){Ve("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;L!==null&&L.renderStart(T,z);const Q=ft.enabled===!0&&ft.isPresenting===!0,$=R!==null&&(q===null||Q)&&R.begin(E,q);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),ft.enabled===!0&&ft.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(ft.cameraAutoUpdate===!0&&ft.updateCamera(z),z=ft.getCamera()),T.isScene===!0&&T.onBeforeRender(E,T,z,q),M=j.get(T,S.length),M.init(z),M.state.textureUnits=Kt.getTextureUnits(),S.push(M),Te.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),z.isArrayCamera?ce.setFromArrayCamera(z):zt.setFromProjectionMatrix(Te,as,z.reversedDepth),Be=this.localClippingEnabled,le=nt.init(this.clippingPlanes,Be),w=yt.get(T,x.length),w.init(),x.push(w),this.info.render.frame++,ft.enabled===!0&&ft.isPresenting===!0){const Vt=E.xr.getDepthSensingMesh();Vt!==null&&wh(Vt,z,-1/0,E.sortObjects)}wh(T,z,0,E.sortObjects),w.finish(),L!==null&&L.updateLights(M.state.lightsArray),E.sortObjects===!0&&w.sort(Et,re),un=ft.enabled===!1||ft.isPresenting===!1||ft.hasDepthSensing()===!1,un&&Nt.addToRenderList(w,T),this.info.autoReset===!0&&this.info.reset(),le===!0&&nt.beginShadows();const Z=M.state.shadowsArray;if(xt.render(Z,T,z),le===!0&&nt.endShadows(),($&&R.hasRenderPass())===!1){const Vt=w.opaque,Rt=w.transmissive;if(M.setupLights(),z.isArrayCamera){const Ut=z.cameras;if(Rt.length>0)for(let ie=0,he=Ut.length;ie<he;ie++){const Le=Ut[ie];td(Vt,Rt,T,Le)}un&&Nt.render(T);for(let ie=0,he=Ut.length;ie<he;ie++){const Le=Ut[ie];jf(w,T,Le,Le.viewport)}}else Rt.length>0&&td(Vt,Rt,T,z),un&&Nt.render(T),jf(w,T,z)}q!==null&&I===0&&(Kt.updateMultisampleRenderTarget(q),Kt.updateRenderTargetMipmap(q)),$&&R.end(E),T.isScene===!0&&T.onAfterRender(E,T,z),St.resetDefaultState(),Y=-1,J=null,S.pop(),S.length>0?(M=S[S.length-1],Kt.setTextureUnits(M.state.textureUnits),le===!0&&nt.setGlobalState(E.clippingPlanes,M.state.camera)):M=null,x.pop(),x.length>0?w=x[x.length-1]:w=null,L!==null&&L.renderEnd()};function wh(T,z,Q,$){if(T.visible===!1)return;if(T.layers.test(z.layers)){if(T.isGroup)Q=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(z);else if(T.isLight)M.pushLight(T),T.castShadow&&M.pushShadow(T);else if(T.isSprite){const Vt=z.isArrayCamera?ce:zt;if(!T.frustumCulled||T.intersectsFrustum(Vt)){$&&Ye.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Te);const Rt=ht.update(T),Ut=T.material;Ut.visible&&w.push(T,Rt,Ut,Q,Ye.z,null,z)}}else if(T.isMesh||T.isLine||T.isPoints){const Vt=z.isArrayCamera?ce:zt;if(!T.frustumCulled||T.intersectsFrustum(Vt)){const Rt=ht.update(T),Ut=T.material;if($&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Ye.copy(T.boundingSphere.center)):(Rt.boundingSphere===null&&Rt.computeBoundingSphere(),Ye.copy(Rt.boundingSphere.center)),Ye.applyMatrix4(T.matrixWorld).applyMatrix4(Te)),Array.isArray(Ut)){const ie=Rt.groups;for(let he=0,Le=ie.length;he<Le;he++){const Zt=ie[he],Re=Ut[Zt.materialIndex];Re&&Re.visible&&w.push(T,Rt,Re,Q,Ye.z,Zt,z)}}else Ut.visible&&w.push(T,Rt,Ut,Q,Ye.z,null,z)}}}const Tt=T.children;for(let Vt=0,Rt=Tt.length;Vt<Rt;Vt++)wh(Tt[Vt],z,Q,$)}function jf(T,z,Q,$){const{opaque:Z,transmissive:Tt,transparent:Vt}=T;M.setupLightsView(Q),le===!0&&nt.setGlobalState(E.clippingPlanes,Q),$&&vt.viewport(dt.copy($)),Z.length>0&&xl(Z,z,Q),Tt.length>0&&xl(Tt,z,Q),Vt.length>0&&xl(Vt,z,Q),vt.buffers.depth.setTest(!0),vt.buffers.depth.setMask(!0),vt.buffers.color.setMask(!0),vt.setPolygonOffset(!1)}function td(T,z,Q,$){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[$.id]===void 0){const Zt=ke.has("EXT_color_buffer_half_float")||ke.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[$.id]=new Rs(1,1,{generateMipmaps:!0,type:Zt?Ls:Pi,minFilter:ma,samples:Math.max(4,De.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ie.workingColorSpace})}const Tt=M.state.transmissionRenderTarget[$.id],Vt=$.viewport||dt;Tt.setSize(Vt.z*E.transmissionResolutionScale,Vt.w*E.transmissionResolutionScale);const Rt=E.getRenderTarget(),Ut=E.getActiveCubeFace(),ie=E.getActiveMipmapLevel();E.setRenderTarget(Tt),E.getClearColor(K),ot=E.getClearAlpha(),ot<1&&E.setClearColor(16777215,.5),E.clear(),un&&Nt.render(Q);const he=E.toneMapping;E.toneMapping=ar;const Le=$.viewport;if($.viewport!==void 0&&($.viewport=void 0),M.setupLightsView($),le===!0&&nt.setGlobalState(E.clippingPlanes,$),xl(T,Q,$),Kt.updateMultisampleRenderTarget(Tt),Kt.updateRenderTargetMipmap(Tt),ke.has("WEBGL_multisampled_render_to_texture")===!1){let Zt=!1;for(let Re=0,vn=z.length;Re<vn;Re++){const ln=z[Re],{object:en,geometry:Kn,material:Wt,group:ii}=ln;if(Wt.side===Vi&&en.layers.test($.layers)){const Ge=Wt.side;Wt.side=hi,Wt.needsUpdate=!0,ed(en,Q,$,Kn,Wt,ii),Wt.side=Ge,Wt.needsUpdate=!0,Zt=!0}}Zt===!0&&(Kt.updateMultisampleRenderTarget(Tt),Kt.updateRenderTargetMipmap(Tt))}E.setRenderTarget(Rt,Ut,ie),E.setClearColor(K,ot),Le!==void 0&&($.viewport=Le),E.toneMapping=he}function xl(T,z,Q){const $=z.isScene===!0?z.overrideMaterial:null;for(let Z=0,Tt=T.length;Z<Tt;Z++){const Vt=T[Z],{object:Rt,geometry:Ut,group:ie}=Vt;let he=Vt.material;he.allowOverride===!0&&$!==null&&(he=$),Rt.layers.test(Q.layers)&&ed(Rt,z,Q,Ut,he,ie)}}function ed(T,z,Q,$,Z,Tt){L!==null&&Z.isNodeMaterial&&L.setObject(T,Z),T.onBeforeRender(E,z,Q,$,Z,Tt),T.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),Z.onBeforeRender(E,z,Q,$,T,Tt),Z.transparent===!0&&Z.side===Vi&&Z.forceSinglePass===!1?(Z.side=hi,Z.needsUpdate=!0,E.renderBufferDirect(Q,z,$,Z,T,Tt),Z.side=ho,Z.needsUpdate=!0,E.renderBufferDirect(Q,z,$,Z,T,Tt),Z.side=Vi):E.renderBufferDirect(Q,z,$,Z,T,Tt),T.onAfterRender(E,z,Q,$,Z,Tt)}function nd(T){let z=0;for(const Q of T)Q.texture!==null&&z++;return z}function Ca(T,z,Q){z.isScene!==!0&&(z=an);const $=$t.get(T),Z=M.state.lights,Tt=M.state.shadowsArray,Vt=Z.state.version,Rt=W.getParameters(T,Z.state,Tt,z,Q,M.state.lightProbeGridArray),Ut=W.getProgramCacheKey(Rt);let ie=$.programs;$.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?z.environment:null,$.fog=z.fog;const he=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;$.envMap=k.get(T.envMap||$.environment,he),$.envMapRotation=$.environment!==null&&T.envMap===null?z.environmentRotation:T.envMapRotation,ie===void 0&&(T.addEventListener("dispose",be),ie=new Map,$.programs=ie,$.programVariants=new Map);let Le=ie.get(Ut);if(Le!==void 0){if($.currentProgram===Le&&$.lightsStateVersion===Vt)return sd(T,Rt),Le}else Rt.uniforms=W.getUniforms(T),L!==null&&T.isNodeMaterial&&L.build(T,Q,Rt),T.onBeforeCompile(Rt,E),Le=W.acquireProgram(Rt,Ut),ie.set(Ut,Le),$.uniforms=Rt.uniforms;const Zt=$.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Zt.clippingPlanes=nt.uniform),sd(T,Rt),$.needsLights=sg(T),$.lightsStateVersion=Vt,$.needsLights&&(Zt.ambientLightColor.value=Z.state.ambient,Zt.sunLights.value=Z.state.sun,Zt.sunLightShadows.value=Z.state.sunShadow,Zt.directionalLights.value=Z.state.directional,Zt.directionalLightShadows.value=Z.state.directionalShadow,Zt.spotLights.value=Z.state.spot,Zt.spotLightShadows.value=Z.state.spotShadow,Zt.rectAreaLights.value=Z.state.rectArea,Zt.ltc_1.value=Z.state.rectAreaLTC1,Zt.ltc_2.value=Z.state.rectAreaLTC2,Zt.pointLights.value=Z.state.point,Zt.pointLightShadows.value=Z.state.pointShadow,Zt.hemisphereLights.value=Z.state.hemi,Zt.sunShadowMatrix.value=Z.state.sunShadowMatrix,Zt.sunShadowCascade.value=Z.state.sunShadowCascade,Zt.directionalShadowMatrix.value=Z.state.directionalShadowMatrix,Zt.spotLightMatrix.value=Z.state.spotLightMatrix,Zt.spotLightMap.value=Z.state.spotLightMap,Zt.pointShadowMatrix.value=Z.state.pointShadowMatrix),$.numLightProbeGrids=nd(M.state.lightProbeGridArray),$.currentProgram=Le,$.uniformsList=null,Le}function eg(T,z,Q,$,Z){const Tt=$t.get(T),Vt=Tt.currentProgram.id+","+$+","+Z;let Rt=Tt.programVariants.get(Vt);return Rt===void 0?(Rt=Ca(T,z,Q),Tt.programVariants.set(Vt,Rt)):(Tt.currentProgram=Rt,Tt.uniformsList=null,Tt.outputColorSpace=$,Tt.toneMapping=Z),Rt}function id(T){if(T.uniformsList===null){const z=T.currentProgram.getUniforms();T.uniformsList=Dc.seqWithValue(z.seq,T.uniforms)}return T.uniformsList}function sd(T,z){const Q=$t.get(T);Q.outputColorSpace=z.outputColorSpace,Q.batching=z.batching,Q.batchingColor=z.batchingColor,Q.instancing=z.instancing,Q.instancingColor=z.instancingColor,Q.instancingMorph=z.instancingMorph,Q.skinning=z.skinning,Q.morphTargets=z.morphTargets,Q.morphNormals=z.morphNormals,Q.morphColors=z.morphColors,Q.morphTargetsCount=z.morphTargetsCount,Q.numClippingPlanes=z.numClippingPlanes,Q.numIntersection=z.numClipIntersection,Q.vertexAlphas=z.vertexAlphas,Q.vertexTangents=z.vertexTangents,Q.toneMapping=z.toneMapping}function ng(T,z,Q,$,Z){z.isScene!==!0&&(z=an),Kt.resetTextureUnits();const Tt=z.fog,Vt=$.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial?z.environment:null,Rt=q===null?E.outputColorSpace:q.isXRRenderTarget===!0?q.texture.colorSpace:Ie.workingColorSpace,Ut=$.isMeshStandardMaterial||$.isMeshLambertMaterial&&!$.envMap||$.isMeshPhongMaterial&&!$.envMap,ie=k.get($.envMap||Vt,Ut),he=$.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,Le=!!Q.attributes.tangent&&(!!$.normalMap||$.anisotropy>0),Zt=!!Q.morphAttributes.position,Re=!!Q.morphAttributes.normal,vn=!!Q.morphAttributes.color;let ln=ar;$.toneMapped&&(q===null||q.isXRRenderTarget===!0)&&(ln=E.toneMapping);const en=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,Kn=en!==void 0?en.length:0,Wt=$t.get($),ii=M.state.lights;if(le===!0&&(Be===!0||T!==J)){const fn=T===J&&$.id===Y;nt.setState($,T,fn)}let Ge=!1,Gr=!1;$.version===Wt.__version?Wt.needsLights&&Wt.lightsStateVersion!==ii.state.version||Z.isBatchedMesh&&Wt.batching===!1||!Z.isBatchedMesh&&Wt.batching===!0||Z.isBatchedMesh&&Wt.batchingColor===!0&&Z._colorsTexture===null||Z.isBatchedMesh&&Wt.batchingColor===!1&&Z._colorsTexture!==null||Z.isInstancedMesh&&Wt.instancing===!1||!Z.isInstancedMesh&&Wt.instancing===!0||Z.isSkinnedMesh&&Wt.skinning===!1||!Z.isSkinnedMesh&&Wt.skinning===!0||Z.isInstancedMesh&&Wt.instancingColor===!0&&Z.instanceColor===null||Z.isInstancedMesh&&Wt.instancingColor===!1&&Z.instanceColor!==null||Z.isInstancedMesh&&Wt.instancingMorph===!0&&Z.morphTexture===null||Z.isInstancedMesh&&Wt.instancingMorph===!1&&Z.morphTexture!==null||Wt.envMap!==ie||$.fog===!0&&Wt.fog!==Tt||Wt.numClippingPlanes!==void 0&&(Wt.numClippingPlanes!==nt.numPlanes||Wt.numIntersection!==nt.numIntersection)||Wt.vertexAlphas!==he||Wt.vertexTangents!==Le||Wt.morphTargets!==Zt||Wt.morphNormals!==Re||Wt.morphColors!==vn||Wt.morphTargetsCount!==Kn||Wt.numLightProbeGrids!==nd(M.state.lightProbeGridArray)?Ge=!0:(Wt.outputColorSpace!==Rt||Wt.toneMapping!==ln)&&(Gr=!0):(Ge=!0,Wt.__version=$.version);let Zn=Wt.currentProgram;(Ge===!0||Gr===!0)&&(Zn=Gr===!0?eg($,z,Z,Rt,ln):Ca($,z,Z),L&&$.isNodeMaterial&&L.onUpdateProgram($,Zn,Wt));let _l=!1,_r=!1,Hr=!1;const ze=Zn.getUniforms(),In=Wt.uniforms;if(vt.useProgram(Zn.program)&&(_l=!0,_r=!0,Hr=!0),$.id!==Y&&(Y=$.id,_r=!0),_l||J!==T){vt.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),ze.setValue(O,"projectionMatrix",T.projectionMatrix),ze.setValue(O,"viewMatrix",T.matrixWorldInverse);const kn=ze.map.cameraPosition;kn!==void 0&&kn.setValue(O,qe.setFromMatrixPosition(T.matrixWorld)),De.logarithmicDepthBuffer&&ze.setValue(O,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),($.isMeshPhongMaterial||$.isMeshToonMaterial||$.isMeshLambertMaterial||$.isMeshBasicMaterial||$.isMeshStandardMaterial||$.isShaderMaterial)&&ze.setValue(O,"isOrthographic",T.isOrthographicCamera===!0),J!==T&&(J=T,_r=!0,Hr=!0)}if(Wt.needsLights&&(ii.state.sunShadowMap.length>0&&ze.setValue(O,"sunShadowMap",ii.state.sunShadowMap,Kt),ii.state.directionalShadowMap.length>0&&ze.setValue(O,"directionalShadowMap",ii.state.directionalShadowMap,Kt),ii.state.spotShadowMap.length>0&&ze.setValue(O,"spotShadowMap",ii.state.spotShadowMap,Kt),ii.state.pointShadowMap.length>0&&ze.setValue(O,"pointShadowMap",ii.state.pointShadowMap,Kt)),Z.isSkinnedMesh){ze.setOptional(O,Z,"bindMatrix"),ze.setOptional(O,Z,"bindMatrixInverse");const fn=Z.skeleton;fn&&(fn.boneTexture===null&&fn.computeBoneTexture(),ze.setValue(O,"boneTexture",fn.boneTexture,Kt))}Z.isBatchedMesh&&(ze.setOptional(O,Z,"batchingTexture"),ze.setValue(O,"batchingTexture",Z._matricesTexture,Kt),ze.setOptional(O,Z,"batchingIdTexture"),ze.setValue(O,"batchingIdTexture",Z._indirectTexture,Kt),ze.setOptional(O,Z,"batchingColorTexture"),Z._colorsTexture!==null&&ze.setValue(O,"batchingColorTexture",Z._colorsTexture,Kt));const Ji=Q.morphAttributes;if((Ji.position!==void 0||Ji.normal!==void 0||Ji.color!==void 0)&&D.update(Z,Q,Zn),(_r||Wt.receiveShadow!==Z.receiveShadow)&&(Wt.receiveShadow=Z.receiveShadow,ze.setValue(O,"receiveShadow",Z.receiveShadow)),($.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial)&&$.envMap===null&&z.environment!==null&&(In.envMapIntensity.value=z.environmentIntensity),In.dfgLUT!==void 0&&(In.dfgLUT.value=Iy()),_r){if(ze.setValue(O,"toneMappingExposure",E.toneMappingExposure),Wt.needsLights&&ig(In,Hr),Tt&&$.fog===!0&&ct.refreshFogUniforms(In,Tt),ct.refreshMaterialUniforms(In,$,at,pt,M.state.transmissionRenderTarget[T.id]),Wt.needsLights&&Wt.numLightProbeGrids>0){const fn=b;let kn=0;for(const hs of M.state.lightProbeGridArray)hs.texture!==null&&(fn.textures[kn]=hs.texture,fn.min[kn]=hs.boundingBox.min,fn.max[kn]=hs.boundingBox.max,fn.resolution[kn]=hs.resolution,fn.intensity[kn]=hs.intensity,kn++);for(const hs in fn)fn[hs].length=kn;In.probesSH.value=fn.textures,In.probesMin.value=fn.min,In.probesMax.value=fn.max,In.probesResolution.value=fn.resolution,In.probesIntensity.value=fn.intensity}Dc.upload(O,id(Wt),In,Kt)}if($.isShaderMaterial&&$.uniformsNeedUpdate===!0&&(Dc.upload(O,id(Wt),In,Kt),$.uniformsNeedUpdate=!1),$.isSpriteMaterial&&ze.setValue(O,"center",Z.center),ze.setValue(O,"modelViewMatrix",Z.modelViewMatrix),ze.setValue(O,"normalMatrix",Z.normalMatrix),ze.setValue(O,"modelMatrix",Z.matrixWorld),$.uniformsGroups!==void 0){const fn=$.uniformsGroups;for(let kn=0,hs=fn.length;kn<hs;kn++){const od=fn[kn];Ct.update(od,Zn),Ct.bind(od,Zn)}}return Zn}function ig(T,z){T.ambientLightColor.needsUpdate=z,T.sunLights.needsUpdate=z,T.sunLightShadows.needsUpdate=z,T.directionalLights.needsUpdate=z,T.directionalLightShadows.needsUpdate=z,T.pointLights.needsUpdate=z,T.pointLightShadows.needsUpdate=z,T.spotLights.needsUpdate=z,T.spotLightShadows.needsUpdate=z,T.rectAreaLights.needsUpdate=z,T.hemisphereLights.needsUpdate=z}function sg(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return X},this.getActiveMipmapLevel=function(){return I},this.getRenderTarget=function(){return q},this.setRenderTargetTextures=function(T,z,Q){const $=$t.get(T);$.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,$.__autoAllocateDepthBuffer===!1&&($.__useRenderToTexture=!1),$t.get(T.texture).__webglTexture=z,$t.get(T.depthTexture).__webglTexture=$.__autoAllocateDepthBuffer?void 0:Q,$.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,z){const Q=$t.get(T);Q.__webglFramebuffer=z,Q.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(T,z=0,Q=0){q=T,X=z,I=Q;let $=null,Z=!1,Tt=!1;if(T){const Rt=$t.get(T);if(Rt.__useDefaultFramebuffer!==void 0){vt.bindFramebuffer(O.FRAMEBUFFER,Rt.__webglFramebuffer),dt.copy(T.viewport),it.copy(T.scissor),Mt=T.scissorTest,vt.viewport(dt),vt.scissor(it),vt.setScissorTest(Mt),Y=-1;return}else if(Rt.__webglFramebuffer===void 0)Kt.setupRenderTarget(T);else if(Rt.__hasExternalTextures)Kt.rebindTextures(T,$t.get(T.texture).__webglTexture,$t.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const he=T.depthTexture;if(Rt.__boundDepthTexture!==he){if(he!==null&&$t.has(he)&&(T.width!==he.image.width||T.height!==he.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Kt.setupDepthRenderbuffer(T)}}const Ut=T.texture;(Ut.isData3DTexture||Ut.isDataArrayTexture||Ut.isCompressedArrayTexture)&&(Tt=!0);const ie=$t.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(ie[z])?$=ie[z][Q]:$=ie[z],Z=!0):T.samples>0&&Kt.useMultisampledRTT(T)===!1?$=$t.get(T).__webglMultisampledFramebuffer:Array.isArray(ie)?$=ie[Q]:$=ie,dt.copy(T.viewport),it.copy(T.scissor),Mt=T.scissorTest}else dt.copy(kt).multiplyScalar(at).round(),it.copy(Bt).multiplyScalar(at).round(),Mt=Ot;if(Q!==0&&($=P),vt.bindFramebuffer(O.FRAMEBUFFER,$)&&vt.drawBuffers(T,$),vt.viewport(dt),vt.scissor(it),vt.setScissorTest(Mt),Z){const Rt=$t.get(T.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+z,Rt.__webglTexture,Q)}else if(Tt){const Rt=z;for(let Ut=0;Ut<T.textures.length;Ut++){const ie=$t.get(T.textures[Ut]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Ut,ie.__webglTexture,Q,Rt)}}else if(T!==null&&Q!==0){const Rt=$t.get(T.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Rt.__webglTexture,Q)}Y=-1};function rd(T){const z=$t.get(T);return(z.__readFormat!==T.format||z.__readType!==T.type)&&(z.__readFormat=T.format,z.__readType=T.type,z.__formatReadable=De.textureFormatReadable(T.format),z.__typeReadable=De.textureTypeReadable(T.type)),z}this.readRenderTargetPixels=function(T,z,Q,$,Z,Tt,Vt,Rt=0){if(!(T&&T.isWebGLRenderTarget)){Ve("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ut=$t.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Vt!==void 0&&(Ut=Ut[Vt]),Array.isArray(Ut)&&(Ut=Ut[0]),Ut){const ie=vt.getBoundFramebuffer(O.READ_FRAMEBUFFER);vt.bindFramebuffer(O.READ_FRAMEBUFFER,Ut);try{const he=T.textures[Rt],Le=he.format,Zt=he.type;T.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+Rt);const Re=rd(he);if(Re.__formatReadable===!1){Ve("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Re.__typeReadable===!1){Ve("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=T.width-$&&Q>=0&&Q<=T.height-Z&&O.readPixels(z,Q,$,Z,gt.convert(Le),gt.convert(Zt),Tt)}finally{vt.bindFramebuffer(O.READ_FRAMEBUFFER,ie)}}},this.readRenderTargetPixelsAsync=async function(T,z,Q,$,Z,Tt,Vt,Rt=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ut=$t.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Vt!==void 0&&(Ut=Ut[Vt]),Array.isArray(Ut)&&(Ut=Ut[0]),Ut)if(z>=0&&z<=T.width-$&&Q>=0&&Q<=T.height-Z){const ie=vt.getBoundFramebuffer(O.READ_FRAMEBUFFER);vt.bindFramebuffer(O.READ_FRAMEBUFFER,Ut);const he=T.textures[Rt],Le=he.format,Zt=he.type;T.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+Rt);const Re=rd(he);if(Re.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Re.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const vn=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,vn),O.bufferData(O.PIXEL_PACK_BUFFER,Tt.byteLength,O.STREAM_READ),O.readPixels(z,Q,$,Z,gt.convert(Le),gt.convert(Zt),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),vt.bindFramebuffer(O.READ_FRAMEBUFFER,ie);const ln=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await Bg(O,ln,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,vn),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,Tt),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(vn),O.deleteSync(ln),Tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,z=null,Q=0){const $=Math.pow(2,-Q),Z=Math.floor(T.image.width*$),Tt=Math.floor(T.image.height*$),Vt=z!==null?z.x:0,Rt=z!==null?z.y:0;Kt.setTexture2D(T,0),vt.activeTexture(O.TEXTURE0),O.copyTexSubImage2D(O.TEXTURE_2D,Q,0,0,Vt,Rt,Z,Tt),vt.unbindTexture()},this.copyTextureToTexture=function(T,z,Q=null,$=null,Z=0,Tt=0){let Vt,Rt,Ut,ie,he,Le,Zt,Re,vn;const ln=T.isCompressedTexture?T.mipmaps[Tt]:T.image;if(Q!==null)Vt=Q.max.x-Q.min.x,Rt=Q.max.y-Q.min.y,Ut=Q.isBox3?Q.max.z-Q.min.z:1,ie=Q.min.x,he=Q.min.y,Le=Q.isBox3?Q.min.z:0;else{const ze=Math.pow(2,-Z);Vt=Math.floor(T.width*ze),Rt=Math.floor(T.height*ze),T.isDataArrayTexture?Ut=ln.depth:T.isData3DTexture?Ut=Math.floor(ln.depth*ze):Ut=1,ie=0,he=0,Le=0}$!==null?(Zt=$.x,Re=$.y,vn=$.z):(Zt=0,Re=0,vn=0);const en=gt.convert(z.format),Kn=gt.convert(z.type);let Wt;z.isData3DTexture?(Kt.setTexture3D(z,0),Wt=O.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(Kt.setTexture2DArray(z,0),Wt=O.TEXTURE_2D_ARRAY):(Kt.setTexture2D(z,0),Wt=O.TEXTURE_2D),vt.activeTexture(O.TEXTURE0),vt.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,z.flipY),vt.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),vt.pixelStorei(O.UNPACK_ALIGNMENT,z.unpackAlignment);const ii=vt.getParameter(O.UNPACK_ROW_LENGTH),Ge=vt.getParameter(O.UNPACK_IMAGE_HEIGHT),Gr=vt.getParameter(O.UNPACK_SKIP_PIXELS),Zn=vt.getParameter(O.UNPACK_SKIP_ROWS),_l=vt.getParameter(O.UNPACK_SKIP_IMAGES);vt.pixelStorei(O.UNPACK_ROW_LENGTH,ln.width),vt.pixelStorei(O.UNPACK_IMAGE_HEIGHT,ln.height),vt.pixelStorei(O.UNPACK_SKIP_PIXELS,ie),vt.pixelStorei(O.UNPACK_SKIP_ROWS,he),vt.pixelStorei(O.UNPACK_SKIP_IMAGES,Le);const _r=T.isDataArrayTexture||T.isData3DTexture,Hr=z.isDataArrayTexture||z.isData3DTexture;if(T.isDepthTexture){const ze=$t.get(T),In=$t.get(z),Ji=$t.get(ze.__renderTarget),fn=$t.get(In.__renderTarget);vt.bindFramebuffer(O.READ_FRAMEBUFFER,Ji.__webglFramebuffer),vt.bindFramebuffer(O.DRAW_FRAMEBUFFER,fn.__webglFramebuffer);for(let kn=0;kn<Ut;kn++)_r&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,$t.get(T).__webglTexture,Z,Le+kn),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,$t.get(z).__webglTexture,Tt,vn+kn)),O.blitFramebuffer(ie,he,ie+Vt,he+Rt,Zt,Re,Zt+Vt,Re+Rt,O.DEPTH_BUFFER_BIT,O.NEAREST);vt.bindFramebuffer(O.READ_FRAMEBUFFER,null),vt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(Z!==0||T.isRenderTargetTexture||$t.has(T)){const ze=$t.get(T),In=$t.get(z);vt.bindFramebuffer(O.READ_FRAMEBUFFER,U),vt.bindFramebuffer(O.DRAW_FRAMEBUFFER,N);for(let Ji=0;Ji<Ut;Ji++)_r?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,ze.__webglTexture,Z,Le+Ji):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,ze.__webglTexture,Z),Hr?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,In.__webglTexture,Tt,vn+Ji):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,In.__webglTexture,Tt),Z!==0?O.blitFramebuffer(ie,he,ie+Vt,he+Rt,Zt,Re,Zt+Vt,Re+Rt,O.COLOR_BUFFER_BIT,O.NEAREST):Hr?O.copyTexSubImage3D(Wt,Tt,Zt,Re,vn+Ji,ie,he,Vt,Rt):O.copyTexSubImage2D(Wt,Tt,Zt,Re,ie,he,Vt,Rt);vt.bindFramebuffer(O.READ_FRAMEBUFFER,null),vt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else Hr?T.isDataTexture||T.isData3DTexture?O.texSubImage3D(Wt,Tt,Zt,Re,vn,Vt,Rt,Ut,en,Kn,ln.data):z.isCompressedArrayTexture?O.compressedTexSubImage3D(Wt,Tt,Zt,Re,vn,ln.width,ln.height,Ut,en,ln.data):O.texSubImage3D(Wt,Tt,Zt,Re,vn,Vt,Rt,Ut,en,Kn,ln):T.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,Tt,Zt,Re,Vt,Rt,en,Kn,ln.data):T.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,Tt,Zt,Re,ln.width,ln.height,en,ln.data):O.texSubImage2D(O.TEXTURE_2D,Tt,Zt,Re,Vt,Rt,en,Kn,ln);vt.pixelStorei(O.UNPACK_ROW_LENGTH,ii),vt.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Ge),vt.pixelStorei(O.UNPACK_SKIP_PIXELS,Gr),vt.pixelStorei(O.UNPACK_SKIP_ROWS,Zn),vt.pixelStorei(O.UNPACK_SKIP_IMAGES,_l),Tt===0&&z.generateMipmaps===!0&&z.mipmapsAutoUpdate===!0&&O.generateMipmap(Wt),vt.unbindTexture()},this.initRenderTarget=function(T){$t.get(T).__webglFramebuffer===void 0&&Kt.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Kt.setTextureCube(T,0):T.isData3DTexture?Kt.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Kt.setTexture2DArray(T,0):Kt.setTexture2D(T,0),vt.unbindTexture()},this.resetState=function(){X=0,I=0,q=null,vt.reset(),St.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return as}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=Ie._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ie._getUnpackColorSpace()}}function Uy(r,t=!1){const e=r[0].index!==null,n=new Set(Object.keys(r[0].attributes)),i=new Set(Object.keys(r[0].morphAttributes)),s={},o={},a=r[0].morphTargetsRelative,l=new tn;l.morphTargetsRelative=a;let c=0;for(let h=0;h<r.length;++h){const u=r[h];let f=0,d=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;s[p]===void 0&&(s[p]=[]),s[p].push(u.attributes[p]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in u.morphAttributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==r[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;o[p]===void 0&&(o[p]=[]),o[p].push(u.morphAttributes[p]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(e){let h=0;const u=[];for(let f=0;f<r.length;++f){const d=r[f].index;for(let p=0;p<d.count;++p)u.push(d.getX(p)+h);h+=r[f].attributes.position.count}l.setIndex(u)}for(const h in s){const u=c0(s[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(const h in o){const u=o[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){const d=[];for(let g=0;g<o[h].length;++g)d.push(o[h][g][f]);const p=c0(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function c0(r){let t,e,n,i=-1,s=0;for(let c=0;c<r.length;++c){const h=r[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const u=h.isInterleavedBufferAttribute?Di:h.gpuType;if(i===-1&&(i=u),i!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=h.count*e}const o=new t(s),a=new Fe(o,e,n);let l=0;for(let c=0;c<r.length;++c){const h=r[c];if(h.isInterleavedBufferAttribute){const u=l/e;for(let f=0,d=h.count;f<d;f++)for(let p=0;p<e;p++){const g=h.getComponent(f,p);a.setComponent(f+u,p,g)}}else o.set(h.array,l);l+=h.count*e}return i!==void 0&&(a.gpuType=i),a}const Fy=new Float64Array(1);new Int32Array(Fy.buffer);const Ic=(r,t,e,n)=>{let i=Math.imul(r|0,374761393)^Math.imul(t|0,668265263)^Math.imul(e|0,2147483647)^Math.imul(n|0,1274126177)|0;return i=Math.imul(i^i>>>13,1274126177),i^=i>>>16,(i>>>0)/4294967296},ql=new ee,h0=new ee,Ii=new ee;function Ln(r,t){let e=r;e.index&&(e=e.toNonIndexed()),(!t.smooth||!e.getAttribute("normal"))&&e.computeVertexNormals();for(const m of Object.keys(e.attributes))m!=="position"&&m!=="normal"&&e.deleteAttribute(m);e.clearGroups();const n=e.getAttribute("position"),i=n.count,s=new Float32Array(i*3),o=new Float32Array(i*3);let a=1/0,l=-1/0;for(let m=0;m<i;m++){const v=n.getY(m);v<a&&(a=v),v>l&&(l=v)}const c=Math.max(1e-6,l-a),h=typeof t.c!="number";h?(ql.setHex(t.c[0]),h0.setHex(t.c[1])):ql.setHex(t.c);const u=t.smooth?0:t.vary??0,f=t.rough??.85,d=t.metal??0,p=t.glow??0,g=n.array;for(let m=0;m<i;m+=3){let v=1;if(u>0){const _=g[m*3],y=g[m*3+1],b=g[m*3+2],w=g[m*3+3]-_,M=g[m*3+4]-y,x=g[m*3+5]-b,S=g[m*3+6]-_,R=g[m*3+7]-y,E=g[m*3+8]-b;let C=M*E-x*R,L=x*S-w*E,P=w*R-M*S;const U=Math.hypot(C,L,P)||1;C/=U,L/=U,P/=U;const N=C*_+L*y+P*b;v=1+u*(Ic(Math.round(C*6),Math.round(L*6),Math.round(P*6),Math.round(N*50))-.5)*2}for(let _=0;_<3;_++){const y=m+_;h?Ii.copy(ql).lerp(h0,(g[y*3+1]-a)/c):Ii.copy(ql),s[y*3]=Ii.r*v,s[y*3+1]=Ii.g*v,s[y*3+2]=Ii.b*v,o[y*3]=f,o[y*3+1]=d,o[y*3+2]=p}}return e.setAttribute("color",new Fe(s,3)),e.setAttribute("surf",new Fe(o,3)),e.userData.smooth=!!t.smooth,e}function Yl(r,t){let e=r;e.index&&(e=e.toNonIndexed()),(!t||!e.getAttribute("normal"))&&e.computeVertexNormals();for(const n of Object.keys(e.attributes))n!=="position"&&n!=="normal"&&e.deleteAttribute(n);return e.clearGroups(),e}function ym(r){const t=r.filter(Boolean);if(t.length===1)return t[0];const e=Uy(t,!1);if(!e)throw new Error("merge: pieces do not share the same attributes");return e}function zy(r,t,e,n){const i=r/2,s=t/2,o=e/2,a=Math.min(n,i*.98,s*.98,o*.98),l=[],c=(d,p,g)=>{const m=p[0]-d[0],v=p[1]-d[1],_=p[2]-d[2],y=g[0]-d[0],b=g[1]-d[1],w=g[2]-d[2],M=v*w-_*b,x=_*y-m*w,S=m*b-v*y,R=d[0]+p[0]+g[0],E=d[1]+p[1]+g[1],C=d[2]+p[2]+g[2];M*R+x*E+S*C>=0?l.push(...d,...p,...g):l.push(...d,...g,...p)},h=(d,p,g,m)=>{c(d,p,g),c(d,g,m)},u=[i,s,o];for(let d=0;d<3;d++){const p=(d+1)%3,g=(d+2)%3;for(const m of[-1,1]){const v=(_,y)=>{const b=[0,0,0];return b[d]=m*u[d],b[p]=_*(u[p]-a),b[g]=y*(u[g]-a),b};h(v(-1,-1),v(1,-1),v(1,1),v(-1,1))}}for(let d=0;d<3;d++){const p=(d+1)%3,g=(d+2)%3;for(const m of[-1,1])for(const v of[-1,1]){const _=(y,b)=>{const w=[0,0,0];return w[d]=m*(y?u[d]:u[d]-a),w[p]=v*(y?u[p]-a:u[p]),w[g]=b*(u[g]-a),w};h(_(!0,-1),_(!0,1),_(!1,1),_(!1,-1))}}for(const d of[-1,1])for(const p of[-1,1])for(const g of[-1,1])c([d*i,p*(s-a),g*(o-a)],[d*(i-a),p*s,g*(o-a)],[d*(i-a),p*(s-a),g*o]);const f=new tn;return f.setAttribute("position",new we(l,3)),f}const F=(r,t,e,n,i=0)=>Ln(i>0?zy(r,t,e,i):new Mo(r,t,e),n),wt=(r,t,e,n,i,s=!1)=>Ln(new Ea(r,t,e,n,1,s),{smooth:!0,...i}),ei=(r,t,e,n)=>Ln(new xa(r,t,e),n),Mn=(r,t,e=10,n=7)=>Ln(new dh(r,e,n),{smooth:!0,...t}),lo=(r,t,e)=>Ln(new _a(r,t),e),Yi=(r,t,e,n,i)=>Ln(new Ff(r,t,n,e).rotateX(Math.PI/2),{smooth:!0,...i});function vi(r,t,e,n="both"){const i=[];for(let a=0;a+1<r.length;a++){const[l,c]=r[a],[h,u]=r[a+1];if(Math.abs(u-c)<1e-5){if(Math.abs(h-l)<1e-5)continue;const d=new Uf(Math.min(l,h),Math.max(l,h),t);d.rotateX(h<l?-Math.PI/2:Math.PI/2),d.translate(0,c,0),i.push(Yl(d,!1));continue}const f=new Ea(Math.max(h,1e-4),Math.max(l,1e-4),u-c,t,1,!0);f.translate(0,(c+u)/2,0),i.push(Yl(f,!0))}const s=r[0],o=r[r.length-1];return(n==="both"||n==="bottom")&&s[0]>1e-4&&i.push(Yl(new jc(s[0],t).rotateX(Math.PI/2).translate(0,s[1],0),!1)),(n==="both"||n==="top")&&o[0]>1e-4&&i.push(Yl(new jc(o[0],t).rotateX(-Math.PI/2).translate(0,o[1],0),!1)),Ln(ym(i),{smooth:!0,...e})}function Oy(r,t,e,n,i=0){const s=new k1(r.map(([M,x,S])=>new B(M,x,S)),!1,"catmullrom",.5),o=i||Math.max(4,(r.length-1)*4),a=s.computeFrenetFrames(o,!1),l=s.getSpacedPoints(o),c=M=>typeof t=="number"?t:t(M),h=[],u=[],f=(M,x,S,R)=>{const E=x/e*Math.PI*2,C=a.normals[M],L=a.binormals[M],P=Math.cos(E),U=Math.sin(E),N=C.x*P+L.x*U,X=C.y*P+L.y*U,I=C.z*P+L.z*U,q=c(M/o);S.push(l[M].x+N*q,l[M].y+X*q,l[M].z+I*q),R.push(N,X,I)},d=[],p=[],g=[],m=[],v=[],_=[],y=[],b=[];for(let M=0;M<o;M++)for(let x=0;x<e;x++)d.length=p.length=g.length=m.length=v.length=_.length=y.length=b.length=0,f(M,x,d,p),f(M,x+1,g,m),f(M+1,x+1,v,_),f(M+1,x,y,b),h.push(...d,...g,...v,...d,...v,...y),u.push(...p,...m,..._,...p,..._,...b);for(const M of[0,o]){const x=a.tangents[M],S=M===0?-1:1;for(let R=0;R<e;R++){d.length=p.length=g.length=m.length=0,f(M,R,d,p),f(M,R+1,g,m);const E=[l[M].x,l[M].y,l[M].z];M===0?h.push(...E,...g,...d):h.push(...E,...d,...g);for(let C=0;C<3;C++)u.push(x.x*S,x.y*S,x.z*S)}}const w=new tn;return w.setAttribute("position",new we(h,3)),w.setAttribute("normal",new we(u,3)),Ln(w,{smooth:!0,...n})}class Ps{constructor(t){this.faces=t}static box(t,e,n){const i=t/2,s=e/2,o=n/2,a=(l,c,h)=>[l*i,c*s,h*o];return new Ps([[a(1,-1,-1),a(1,1,-1),a(1,1,1),a(1,-1,1)],[a(-1,-1,1),a(-1,1,1),a(-1,1,-1),a(-1,-1,-1)],[a(-1,1,-1),a(-1,1,1),a(1,1,1),a(1,1,-1)],[a(-1,-1,1),a(-1,-1,-1),a(1,-1,-1),a(1,-1,1)],[a(-1,-1,1),a(1,-1,1),a(1,1,1),a(-1,1,1)],[a(1,-1,-1),a(-1,-1,-1),a(-1,1,-1),a(1,1,-1)]]).orient()}clone(){return new Ps(this.faces.map(t=>t.map(e=>[e[0],e[1],e[2]])))}centroid(){let t=0,e=0,n=0,i=0;for(const s of this.faces)for(const o of s)t+=o[0],e+=o[1],n+=o[2],i++;return i?[t/i,e/i,n/i]:[0,0,0]}orient(){const t=this.centroid();for(const e of this.faces){if(e.length<3)continue;const[n,i,s]=e,o=(i[1]-n[1])*(s[2]-n[2])-(i[2]-n[2])*(s[1]-n[1]),a=(i[2]-n[2])*(s[0]-n[0])-(i[0]-n[0])*(s[2]-n[2]),l=(i[0]-n[0])*(s[1]-n[1])-(i[1]-n[1])*(s[0]-n[0]);let c=0,h=0,u=0;for(const f of e)c+=f[0],h+=f[1],u+=f[2];c=c/e.length-t[0],h=h/e.length-t[1],u=u/e.length-t[2],o*c+a*h+l*u<0&&e.reverse()}return this}cut(t,e,n,i){const s=Math.hypot(t,e,n)||1;t/=s,e/=s,n/=s;const o=h=>{const u=t*h[0]+e*h[1]+n*h[2]-i;return u>-1e-7&&u<1e-7?0:u};if(!this.faces.some(h=>h.some(u=>o(u)>0)))return this;const a=[],l=[];for(const h of this.faces){const u=[];for(let f=0;f<h.length;f++){const d=h[f],p=h[(f+1)%h.length],g=o(d),m=o(p);if(g<=0&&u.push(d),g===0&&l.push(d),g<0&&m>0||g>0&&m<0){const v=g/(g-m),_=[d[0]+(p[0]-d[0])*v,d[1]+(p[1]-d[1])*v,d[2]+(p[2]-d[2])*v];u.push(_),l.push(_)}}u.length>=3&&a.push(u)}const c=[];for(const h of l)c.some(u=>Math.abs(u[0]-h[0])+Math.abs(u[1]-h[1])+Math.abs(u[2]-h[2])<1e-5)||c.push(h);if(c.length>=3){let h=0,u=0,f=0;for(const w of c)h+=w[0],u+=w[1],f+=w[2];h/=c.length,u/=c.length,f/=c.length;let d,p,g;Math.abs(e)<.9?(d=n,p=0,g=-t):(d=0,p=-n,g=e);const m=Math.hypot(d,p,g)||1;d/=m,p/=m,g/=m;const v=e*g-n*p,_=n*d-t*g,y=t*p-e*d,b=w=>Math.atan2((w[0]-h)*v+(w[1]-u)*_+(w[2]-f)*y,(w[0]-h)*d+(w[1]-u)*p+(w[2]-f)*g);c.sort((w,M)=>b(w)-b(M)),a.push(c.map(w=>[w[0],w[1],w[2]]))}return this.faces=a,this.orient()}shrink(t){const e=this.centroid();for(const n of this.faces)for(const i of n)i[0]=e[0]+(i[0]-e[0])*t,i[1]=e[1]+(i[1]-e[1])*t,i[2]=e[2]+(i[2]-e[2])*t;return this}move(t,e,n){for(const i of this.faces)for(const s of i)s[0]+=t,s[1]+=e,s[2]+=n;return this}geo(t){const e=[];for(const i of this.faces)for(let s=1;s+1<i.length;s++){const o=i[0],a=i[s],l=i[s+1],c=a[0]-o[0],h=a[1]-o[1],u=a[2]-o[2],f=l[0]-o[0],d=l[1]-o[1],p=l[2]-o[2];Math.hypot(h*p-u*d,u*f-c*p,c*d-h*f)<1e-9||e.push(...o,...a,...l)}const n=new tn;return n.setAttribute("position",new we(e,3)),Ln(n,t)}}function ya(r){let t=r|0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function cr(r,t,e,n,i,s){const o=ya(i),a=Ps.box(r,t,e);for(let l=0;l<n;l++){const c=o()*Math.PI*2,h=o()*1.7-.75,u=Math.sqrt(Math.max(0,1-Math.min(1,h*h))),f=Math.cos(c)*u,d=h,p=Math.sin(c)*u,g=Math.abs(f)*r*.5+Math.abs(d)*t*.5+Math.abs(p)*e*.5;a.cut(f,d,p,g*(.62+o()*.24))}return a.geo(s)}function By(r){return r.userData.smooth||r.computeVertexNormals(),r}function ks(r,t,e=t){const n=r.getAttribute("position");let i=1/0,s=-1/0;for(let a=0;a<n.count;a++){const l=n.getY(a);l<i&&(i=l),l>s&&(s=l)}const o=Math.max(1e-6,s-i);for(let a=0;a<n.count;a++){const l=(n.getY(a)-i)/o;n.setX(a,n.getX(a)*(1+(t-1)*l)),n.setZ(a,n.getZ(a)*(1+(e-1)*l))}return n.needsUpdate=!0,By(r)}function wa(r,t,e=1){const n=r.getAttribute("position");for(let i=0;i<n.count;i++){const s=n.getX(i),o=n.getY(i),a=n.getZ(i),l=Math.round(s*500),c=Math.round(o*500),h=Math.round(a*500);n.setXYZ(i,s+(Ic(l,c,h,e)-.5)*2*t,o+(Ic(l,c,h,e+17)-.5)*2*t,a+(Ic(l,c,h,e+31)-.5)*2*t)}return n.needsUpdate=!0,r.computeVertexNormals(),r.userData.smooth=!1,r}function Gy(r){const t=r.clone();t.userData={...r.userData};for(const e of Object.keys(t.attributes)){const n=t.getAttribute(e),i=n.array,s=n.itemSize;if(e==="position"||e==="normal")for(let o=0;o<n.count;o++)i[o*s]=-i[o*s];for(let o=0;o+2<n.count;o+=3)for(let a=0;a<s;a++){const l=i[(o+1)*s+a];i[(o+1)*s+a]=i[(o+2)*s+a],i[(o+2)*s+a]=l}}return t}function gh(r,t,e,n=1.5){const i=r.getAttribute("color"),s=r.getAttribute("normal");Ii.setHex(t);const o=i.array;for(let a=0;a<i.count;a++){const l=e*Math.pow(Math.max(0,s.getY(a)),n);o[a*3]+=(Ii.r-o[a*3])*l,o[a*3+1]+=(Ii.g-o[a*3+1])*l,o[a*3+2]+=(Ii.b-o[a*3+2])*l}return r}function Hy(r,t={}){const e=r.getAttribute("position").array,n=r.getAttribute("normal").array,i=r.getAttribute("color").array,s=e.length/3,o=s/3;r.computeBoundingBox();const a=r.boundingBox,l=new B;a.getSize(l);const c=Math.max(l.x,l.y,l.z,.001),h=t.dist??Pc.clamp(c*.4,.2,1.1),u=t.strength??.72,f=t.rays??14,d=t.ground===void 0?0:t.ground;Ii.setHex(t.tint??3881042);const p=Ii.r,g=Ii.g,m=Ii.b,v=Math.max(c/14,h/3,.001),_=Math.max(1,Math.min(20,Math.ceil(l.x/v))),y=Math.max(1,Math.min(20,Math.ceil(l.y/v))),b=Math.max(1,Math.min(20,Math.ceil(l.z/v))),w=Math.max(l.x,1e-4)/_,M=Math.max(l.y,1e-4)/y,x=Math.max(l.z,1e-4)/b,S=a.min.x,R=a.min.y,E=a.min.z,C=(it,Mt,K,ot)=>Math.max(0,Math.min(ot-1,Math.floor((it-Mt)/K))),L=new Int32Array(_*y*b+1),P=new Int32Array(o*6);for(let it=0;it<o;it++){const Mt=it*9,K=Math.min(e[Mt],e[Mt+3],e[Mt+6]),ot=Math.max(e[Mt],e[Mt+3],e[Mt+6]),H=Math.min(e[Mt+1],e[Mt+4],e[Mt+7]),pt=Math.max(e[Mt+1],e[Mt+4],e[Mt+7]),at=Math.min(e[Mt+2],e[Mt+5],e[Mt+8]),Et=Math.max(e[Mt+2],e[Mt+5],e[Mt+8]),re=C(K,S,w,_),kt=C(ot,S,w,_),Bt=C(H,R,M,y),Ot=C(pt,R,M,y),zt=C(at,E,x,b),ce=C(Et,E,x,b);P.set([re,kt,Bt,Ot,zt,ce],it*6);for(let le=zt;le<=ce;le++)for(let Be=Bt;Be<=Ot;Be++)for(let Te=re;Te<=kt;Te++)L[(le*y+Be)*_+Te+1]++}for(let it=1;it<L.length;it++)L[it]+=L[it-1];const U=L.slice(0,L.length-1),N=new Int32Array(L[L.length-1]);for(let it=0;it<o;it++){const Mt=it*6;for(let K=P[Mt+4];K<=P[Mt+5];K++)for(let ot=P[Mt+2];ot<=P[Mt+3];ot++)for(let H=P[Mt];H<=P[Mt+1];H++)N[U[(K*y+ot)*_+H]++]=it}const X=new Float32Array(f*3);for(let it=0;it<f;it++){const Mt=(it+.5)/f,K=Math.sqrt(Mt),ot=it*2.399963229728653;X[it*3]=K*Math.cos(ot),X[it*3+1]=K*Math.sin(ot),X[it*3+2]=Math.sqrt(1-Mt)}const I=new Int32Array(o);let q=0;const Y=(it,Mt,K,ot,H,pt)=>{let at=1/0;if(d!==null&&H<-1e-5){const vt=(d-Mt)/H;vt>0&&vt<h&&(at=vt)}q++;const Et=it,re=Mt,kt=K;let Bt=Math.floor((Et-S)/w),Ot=Math.floor((re-R)/M),zt=Math.floor((kt-E)/x);const ce=ot>0?1:-1,le=H>0?1:-1,Be=pt>0?1:-1,Te=Math.abs(ot)>1e-9?1/ot:1/0,qe=Math.abs(H)>1e-9?1/H:1/0,Ye=Math.abs(pt)>1e-9?1/pt:1/0;let an=Te===1/0?1/0:(S+(Bt+(ot>0?1:0))*w-Et)*Te,un=qe===1/0?1/0:(R+(Ot+(H>0?1:0))*M-re)*qe,Qe=Ye===1/0?1/0:(E+(zt+(pt>0?1:0))*x-kt)*Ye;const O=Math.abs(w*Te),mn=Math.abs(M*qe),ke=Math.abs(x*Ye);let De=0;for(let vt=0;vt<80&&!(De>h||De>at);vt++){if(Bt>=0&&Ot>=0&&zt>=0&&Bt<_&&Ot<y&&zt<b){const $e=(zt*y+Ot)*_+Bt;for(let $t=L[$e];$t<L[$e+1];$t++){const Kt=N[$t];if(I[Kt]===q)continue;I[Kt]=q;const k=Kt*9,A=e[k+3]-e[k],G=e[k+4]-e[k+1],ht=e[k+5]-e[k+2],W=e[k+6]-e[k],ct=e[k+7]-e[k+1],yt=e[k+8]-e[k+2],j=H*yt-pt*ct,nt=pt*W-ot*yt,xt=ot*ct-H*W,Nt=A*j+G*nt+ht*xt;if(Nt>-1e-9&&Nt<1e-9)continue;const D=1/Nt,tt=it-e[k],ut=Mt-e[k+1],gt=K-e[k+2],St=(tt*j+ut*nt+gt*xt)*D;if(St<0||St>1)continue;const Ct=ut*ht-gt*G,oe=gt*A-tt*ht,ft=tt*G-ut*A,pe=(ot*Ct+H*oe+pt*ft)*D;if(pe<0||St+pe>1)continue;const Ht=(W*Ct+ct*oe+yt*ft)*D;Ht>1e-4&&Ht<at&&(at=Ht)}}else if(Bt<0&&ce<0||Bt>=_&&ce>0||Ot<0&&le<0||Ot>=y&&le>0||zt<0&&Be<0||zt>=b&&Be>0)break;an<=un&&an<=Qe?(De=an,an+=O,Bt+=ce):un<=Qe?(De=un,un+=mn,Ot+=le):(De=Qe,Qe+=ke,zt+=Be)}return at<h?at:1/0},J=new Map,dt=Math.max(.0015,c*.002);for(let it=0;it<s;it++){const Mt=e[it*3],K=e[it*3+1],ot=e[it*3+2],H=n[it*3],pt=n[it*3+1],at=n[it*3+2],Et=`${Math.round(Mt*800)},${Math.round(K*800)},${Math.round(ot*800)},${Math.round(H*6)},${Math.round(pt*6)},${Math.round(at*6)}`;let re=J.get(Et);if(re===void 0){let Bt,Ot,zt;Math.abs(pt)<.9?(Bt=at,Ot=0,zt=-H):(Bt=0,Ot=-at,zt=pt);const ce=Math.hypot(Bt,Ot,zt)||1;Bt/=ce,Ot/=ce,zt/=ce;const le=pt*zt-at*Ot,Be=at*Bt-H*zt,Te=H*Ot-pt*Bt,qe=Mt+H*dt,Ye=K+pt*dt,an=ot+at*dt;let un=0;for(let Qe=0;Qe<f;Qe++){const O=X[Qe*3],mn=X[Qe*3+1],ke=X[Qe*3+2],De=Bt*O+le*mn+H*ke,vt=Ot*O+Be*mn+pt*ke,$e=zt*O+Te*mn+at*ke,$t=Y(qe,Ye,an,De,vt,$e);if($t!==1/0){const Kt=1-$t/h;un+=Kt*(2-Kt)}}re=un/f,J.set(Et,re)}const kt=Math.min(1,re*u*1.25);i[it*3]*=1+(p-1)*kt,i[it*3+1]*=1+(g-1)*kt,i[it*3+2]*=1+(m-1)*kt}return r.getAttribute("color").needsUpdate=!0,r}function Lt(r,t={}){const e=ym(r);return t&&Hy(e,t),e.computeBoundingBox(),e.computeBoundingSphere(),e.userData.tris=e.getAttribute("position").count/3,e}const hr=6250077,wm=[5921112,6842214,5197389],Qa=12433323,Je={wood:8215613,woodDark:5914665,woodPale:10122832,iron:3948616,ironDark:2435118,stone:hr,flame:16742938,flameCore:16766574,glass:16761950,ember:16734740,rune:5239008,bar:7304834,gold:16167450},V=(r,t,e,n)=>r.translate(t,e,n),ra={c:Je.wood,vary:.1},li={c:Je.woodDark,vary:.1},me={c:Je.iron,metal:.8,rough:.5,vary:.05},Hi={c:Je.stone,vary:.05},bm={c:hr,vary:.1},_i=Math.PI/2,Vy={c:Je.flame,glow:2.3},Wy={c:Je.flameCore,glow:3.2};function Vn(r){const t=r.getAttribute("position").array,e=r.getAttribute("normal").array,n=r.getAttribute("color").array,i=r.getAttribute("surf").array,s=t.length/3,o=new Float32Array(s*3),a=new Float32Array(s),l=new Float32Array(s);for(let c=0;c<s;c++){for(let h=0;h<3;h++)o[c*3+h]=Math.sqrt(Math.max(0,Math.min(1,n[c*3+h])));a[c]=i[c*3+1],l[c]=i[c*3+2]}return{n:s,pos:new Float32Array(t),nor:new Float32Array(e),col:o,metal:a,glow:l}}const Nc=(()=>{const r=new ee(Qa),t=new ee(hr);return[r.r/t.r,r.g/t.g,r.b/t.b]})();function Qh(r){const t=new Float32Array(r.col.length);for(let e=0;e<t.length;e++)t[e]=Math.min(1,r.col[e]*Math.sqrt(Nc[e%3]));return{n:r.n,pos:r.pos,nor:r.nor,col:t,metal:r.metal,glow:r.glow}}function Sm(r){const t=r.clone(),e=t.getAttribute("color");for(let n=0;n<e.count;n++)e.setXYZ(n,Math.min(1,e.getX(n)*Nc[0]),Math.min(1,e.getY(n)*Nc[1]),Math.min(1,e.getZ(n)*Nc[2]));return t}function $r(r){const t=[];for(let e=0;e<4;e++)t.push(Vn(r().rotateY(e*Math.PI/2)));return t}function u0(){const r=[];for(const t of[-.23,.23])r.push(V(F(.07,1,.06,ra),t,.5,-.42));for(const t of[.17,.5,.83])r.push(V(F(.52,.05,.05,li),0,t,-.42));return Lt(r,!1)}function Qo(r,t,e,n=1){return[V(ei(.085*n,.26*n,6,Vy),r,t+.13*n,e),V(ei(.045*n,.15*n,5,Wy),r,t+.085*n,e)]}function f0(r){const t=[];t.push(V(F(.14,.2,.04,me),0,.5,-.48)),t.push(V(F(.05,.05,.16,me),0,.5,-.4));const e=wt(.035,.03,.46,6,li);return e.rotateX(.42),t.push(V(e,0,.62,-.27)),t.push(V(wt(.055,.045,.09,6,{c:r?2759698:1446157}),0,.82,-.18)),r&&t.push(...Qo(0,.85,-.17)),Lt(t,!1)}function d0(r){const t=[];return t.push(V(wt(.16,.2,.05,8,me),0,.025,0)),t.push(V(wt(.03,.03,.8,6,me),0,.42,0)),t.push(V(wt(.085,.045,.1,8,me),0,.85,0)),t.push(V(wt(.05,.05,.08,6,{c:r?2759698:1446157}),0,.9,0)),r&&t.push(...Qo(0,.92,0,1.1)),Lt(t,!1)}function pl(r,t){const e=[];e.push(V(F(.2,.03,.2,me),0,r,0)),e.push(V(F(.2,.03,.2,me),0,r+.27,0));for(const[n,i]of[[-.09,-.09],[.09,-.09],[-.09,.09],[.09,.09]])e.push(V(F(.025,.26,.025,me),n,r+.135,i));return e.push(V(F(.15,.22,.15,t?{c:Je.glass,glow:2.6}:{c:3814440,rough:.3}),0,r+.135,0)),e.push(V(ei(.13,.08,4,me).rotateY(Math.PI/4),0,r+.325,0)),e}function p0(r){return Lt([V(wt(.012,.012,.36,4,me),0,.82,0),...pl(.3,r)],!1)}function m0(r){const t=[];t.push(V(F(.12,.22,.04,me),0,.78,-.48)),t.push(V(F(.035,.035,.36,me),0,.84,-.3)),t.push(V(wt(.012,.012,.12,4,me),0,.77,-.14));for(const e of pl(.36,r))t.push(e.translate(0,0,-.14));return Lt(t,!1)}function g0(r){const t=[];return t.push(V(wt(.14,.18,.05,8,me),0,.025,0)),t.push(V(wt(.03,.03,.56,6,me),0,.3,0)),t.push(...pl(.58,r)),Lt(t,!1)}function Xy(){const r=[];for(let t=0;t<9;t++){const e=t/9*Math.PI*2;r.push(V(lo(.12+t%3*.02,0,{c:t%2?7828331:9078139,vary:.12}),Math.cos(e)*.4,.07,Math.sin(e)*.4))}for(let t=0;t<4;t++){const e=wt(.055,.06,.62,6,{c:t%2?4008475:2825491,vary:.1});e.rotateZ(1.1).rotateY(t/4*Math.PI*2+.4),r.push(V(e,0,.17,0))}return r.push(V(wt(.3,.32,.05,9,{c:16738840,glow:1.6}),0,.04,0)),r.push(...Qo(0,.1,0,2.4),...Qo(.12,.08,.08,1.5),...Qo(-.11,.08,-.06,1.7),...Qo(.02,.08,-.14,1.3)),Lt(r,!1)}function qy(r,t){const e=[],n=r?.22:0,i=t?.74:1;return e.push(V(wt(.3,.3,i-n,8,Hi),0,(n+i)/2,0)),r&&(e.push(V(F(.94,.12,.94,Hi),0,.06,0)),e.push(V(wt(.34,.42,.1,8,Hi),0,.17,0))),t?(e.push(V(wt(.44,.31,.14,8,Hi),0,.81,0)),e.push(V(F(.96,.12,.96,Hi),0,.94,0)),e.push(V(wt(.308,.308,.035,8,{c:Je.rune,glow:.7},!0),0,.68,0))):r||e.push(V(wt(.315,.315,.05,8,Hi,!0),0,.5,0)),Lt(e,!1)}function Yy(r,t){const e=[],n=(o,a,l,c,h=Hi)=>V(Ln(new Ea(a,o,c-l,5,1,!1,Math.PI,_i),{smooth:!0,...h}),.5,(l+c)/2,.5),i=r?.34:0,s=t?.62:1;e.push(n(.74,.74,i,s));for(let o=0;o<3;o++){const a=Math.PI+(o+.5)*(_i/3);e.push(V(F(.09,s-i,.09,Hi).rotateY(a),.5+Math.sin(a)*.74,(i+s)/2,.5+Math.cos(a)*.74))}return r&&(e.push(V(F(1,.16,1,Hi),0,.08,0)),e.push(n(.92,.8,.16,.34))),t?(e.push(n(.76,.94,.62,.82)),e.push(V(F(1,.18,1,Hi),0,.91,0)),e.push(n(.748,.748,.53,.56,{c:6273200,glow:.22}))):r||e.push(n(.77,.77,.47,.53)),Lt(e,!1)}const Oi=[6250077,6973541,5526354,6446939,5724508],hl=r=>({c:Oi[(r%Oi.length+Oi.length)%Oi.length],vary:.09});function $y(r,t,e,n){let i=-1/0;for(const s of r.faces)for(const o of s)i=Math.max(i,t*o[0]+e*o[1]+n*o[2]);return i}function ki(r,t,e,n,i){const s=Math.hypot(t,e,n)||1;r.cut(t/s,e/s,n/s,$y(r,t/s,e/s,n/s)-i)}function Ky(r,t){const e=[],n=ya(73+(r?1:0)+(t?2:0)),i=r?.2:0,s=t?.8:1,o=s-i>.7?3:2,a=[i];for(let c=1;c<o;c++)a.push(i+(s-i)*c/o+(n()-.5)*.05);a.push(s);for(let c=0;c<o;c++){const h=a[c+1]-a[c],u=.305+n()*.02,f=Ps.box(.8,h,.8),d=7+(c&1),p=n()*6;for(let g=0;g<d;g++){const m=g/d*Math.PI*2+p;f.cut(Math.cos(m),0,Math.sin(m),u*(.94+n()*.09))}for(let g=0;g<d;g++){const m=(g+.5)/d*Math.PI*2+p;for(const v of[1,-1])ki(f,Math.cos(m),v*(.8+n()*.6),Math.sin(m),.012+n()*.022)}f.move((n()-.5)*.014,a[c]+h/2,(n()-.5)*.014),e.push(f.geo(hl(c+(r?2:0)+(t?1:0))))}const l=(c,h,u)=>{const f=ya(u),d=Ps.box(.93,.2,.93);for(let p=0;p<4;p++){const g=Math.PI/4+p*Math.PI/2+(f()-.5)*.5;ki(d,Math.cos(g),0,Math.sin(g),.07+f()*.07)}for(let p=0;p<6;p++){const g=f()*Math.PI*2;ki(d,Math.cos(g),h*(.7+f()*.5),Math.sin(g),.03+f()*.035)}return d.move(0,c,0),d.geo(hl(u))};return r&&e.push(l(.1,1,5)),t&&e.push(l(.9,-1,8)),Lt(e,{dist:.12,strength:.55,ground:r?0:null})}function Zy(r,t){const e=[],n=ya(211+(r?1:0)+(t?2:0)),i=Math.PI,s=Math.PI*1.5,o=Math.PI/8,a=(c,h,u,f,d,p,g)=>{const m=f-u,v=Ps.box(2.4,m,2.4);v.cut(Math.sin(c),0,-Math.cos(c),0),v.cut(-Math.sin(h),0,Math.cos(h),0);const _=Math.max(1,Math.round((h-c)/o));for(let y=0;y<_;y++){const b=c+(y+.5)/_*(h-c);v.cut(Math.cos(b),0,Math.sin(b),d*Math.cos((h-c)/_/2))}for(let y=0;y<_;y++){const b=c+(y+.5)/_*(h-c);g>=0&&ki(v,Math.cos(b),.9+n()*.5,Math.sin(b),.014+n()*.024),g<=0&&ki(v,Math.cos(b),-(.9+n()*.5),Math.sin(b),.014+n()*.024)}return c>i+1e-6&&ki(v,Math.cos(c-.75),0,Math.sin(c-.75),.012+n()*.02),h<s-1e-6&&ki(v,Math.cos(h+.75),0,Math.sin(h+.75),.012+n()*.02),v.move(.5,u+m/2,.5),v.geo({c:p,vary:.09})},l=(c,h,u,f,d,p=0)=>{const g=Oi[(d+2)%Oi.length];u?(e.push(a(i,i+o,c,h,f,g,p)),e.push(a(i+o,s-o,c,h,f*(.975+n()*.035),Oi[(d+4)%Oi.length],p)),e.push(a(s-o,s,c,h,f,g,p))):(e.push(a(i,i+2*o,c,h,f*(.975+n()*.035),Oi[d%Oi.length],p)),e.push(a(i+2*o,s,c,h,f*(.975+n()*.035),Oi[(d+3)%Oi.length],p)))};return r?l(0,.32,1,.9,1,1):l(0,.34,1,.75,1),l(r?.32:.34,t?.7:.67,0,.75,2),t?l(.7,1,1,.92,3,-1):l(.67,1,1,.75,0),Lt(e,{dist:.14,strength:.55,ground:r?0:null})}function Jy(){const r=[],t=ya(97);for(let e=0;e<4;e++){const n=(e+1)*.25,i=e%2?[-.5,-.1+t()*.12,.5]:[-.5,-.25+t()*.08,.14+t()*.12,.5];for(let s=0;s+1<i.length;s++){const o=i[s+1]-i[s],a=Ps.box(.25,n,o);a.cut((t()-.5)*.12,1,(t()-.5)*.12,n/2-t()*.012),ki(a,-1,.6+t()*.8,(t()-.5)*.7,.02+t()*.025),ki(a,-.9,.8,t()<.5?.8:-.8,.03+t()*.03),s>0&&(ki(a,-.2,1,-1.1,.012+t()*.012),ki(a,-1,0,-1,.012+t()*.012)),s+2<i.length&&(ki(a,-.2,1,1.1,.012+t()*.012),ki(a,-1,0,1,.012+t()*.012)),a.move(-.375+e*.25,n/2,(i[s]+i[s+1])/2),r.push(a.geo(hl(e*3+s)))}}return Lt(r,{dist:.2,strength:.6,ground:null})}function Qy(){const r=[];for(let t=0;t<4;t++)r.push(V(F(.25,(t+1)*.25,1,Hi),-.375+t*.25,(t+1)*.125,0));return Lt(r,!1)}function v0(r,t,e,n,i,s){const o=[];for(let a=0;a<s;a++)o.push(V(F(.035,i,.035,me),r-n/2+(a+.5)*n/s,t,e));return o.push(V(F(n+.06,.045,.045,me),r,t,e)),o}function x0(r){const t=[],e={c:7828074,vary:.1},n={c:9406846,vary:.11},i=r?{c:Je.ember,glow:2.1}:{c:1774866,vary:.2},s=r?{c:Je.flameCore,glow:2.9}:{c:2365972,vary:.2},o=r?{c:16747050,glow:1.3}:{c:1774866},a=-.27;t.push(V(F(1.98,.22,1.98,e,.02),0,.11,0));const l=[[1.9,1.36,.22,.7],[1.78,1.28,.92,.58],[1.62,1.18,1.5,.52],[1.44,1.08,2.02,.46],[1.26,.98,2.48,.42],[1.08,.88,2.9,.38]];for(const[u,f,d,p]of l)t.push(V(F(u,p,f,n,.014),0,d+p/2,a));for(const u of[-1,1])t.push(V(ks(F(.32,1.9,.32,e),.55),u*.82,1.17,-.82));for(const[u,f,d]of[[1.66,1.22,1.5],[1.3,1.02,2.48]])t.push(V(F(u,.07,f,me),0,d,a));t.push(V(F(.98,.36,.8,n),0,3.44,a)),t.push(V(F(1,.035,.82,{c:Je.rune,glow:.7}),0,3.3,a)),t.push(V(F(1.14,.14,.96,e),0,3.69,a)),t.push(V(F(.86,.2,.7,n),0,3.86,a)),t.push(V(F(.56,.03,.42,o),0,3.965,a)),t.push(V(F(.8,.98,.14,e,.012),0,.99,.45)),t.push(V(F(.58,.56,.05,i),0,.98,.535)),t.push(V(F(.38,.28,.06,s),0,.86,.54)),t.push(...v0(0,.98,.575,.58,.56,5)),t.push(V(F(.9,.09,.2,me),0,1.5,.47)),t.push(V(F(.2,.1,.05,o),0,.6,.535)),t.push(V(F(.14,.04,.2,me).rotateX(.3),0,.555,.62)),t.push(V(F(.06,.012,.2,o).rotateX(.3),0,.582,.625)),t.push(V(F(.74,.25,.52,e,.02),0,.345,.7)),t.push(V(F(.66,.03,.44,{c:Je.ironDark,metal:.7,rough:.6,vary:.06}),0,.482,.7));for(const u of[-1,1])t.push(V(F(.03,.03,.46,me),u*.345,.5,.7));const c=(u,f)=>{const d=Ps.box(f,.72,.57),p=Math.hypot(.57,.5);return d.cut(0,.57/p,.5/p,(.57*.36+.5*-.285)/p),d.move(u,.58,.695),d.geo(e)};for(const u of[-1,1])t.push(c(u*.935,.07),c(u*.43,.06)),t.push(V(F(.5,.2,.06,e,.012),u*.68,.32,.95)),t.push(V(F(.52,.03,.075,me),u*.68,.435,.95));const h=(u,f,d,p,g,m,v,_)=>{const y=b=>b.rotateY(u).translate(0,0,d);t.push(y(V(F(g,m,.06,v),0,p,f-.015)));for(const b of v0(0,p,f+.025,g,m,_))t.push(y(b))};return h(Math.PI/2,.89,a,1.24,.5,.36,i,4),h(-Math.PI/2,.89,a,1.24,.5,.36,i,4),h(Math.PI,.91,0,1.24,.5,.36,i,4),h(Math.PI/2,.72,a,2.3,.3,.2,o,3),h(-Math.PI/2,.72,a,2.3,.3,.2,o,3),h(Math.PI,.81,0,2.3,.3,.2,o,3),h(0,.27,0,2.3,.3,.2,o,3),Lt(t,{dist:.5,strength:.75,ground:0})}function jh(r,t,e,n){const i=[.42,.6,.8][r-1],s=[.29,.35,.44][r-1],o=.465,a=.895,l=.412,c=.915,h=[],u=Ps.box(a-o,1,c-l);u.move((o+a)/2,.72,(l+c)/2);const f=c-l,d=i-s,p=Math.hypot(f,d);u.cut(0,f/p,d/p,(f*(i-.035)+d*l)/p),h.push(u.geo({c:e,vary:.12}));const g=ya(r*13+(t?5:0)),m=2+r;let v=0;for(let y=0;y<m;y++)for(let b=0;b<3;b++,v++){const w=(y+.5)/m,M=(b+.5)/3,x=n(v).rotateY(g()*6).rotateX(g()*3);h.push(V(x,o+.07+M*(a-o-.14)+(g()-.5)*.05,i+(s-i)*w-.02+g()*.02,l+.06+w*(f-.12)+(g()-.5)*.04))}const _=Lt(h,{dist:.14,strength:.55,ground:null});return t?Gy(_):_}function jy(){const r=(l,c)=>(l*7919+c*104729)%1e3/1e3,t=[1,2,3].map(l=>jh(l,!0,921362,c=>lo(.062+r(c,5)*.03,0,c%5===0?{c:2895414,metal:.6,rough:.25}:{c:c%2?1381914:789776,vary:.2,rough:.5}))),e=[1,2,3].map(l=>jh(l,!1,6173472,c=>{const h=cr(.15+r(c,5)*.05,.11+r(c,6)*.04,.13+r(c,7)*.05,4,c+3,{c:c%3===0?6973024:c%3===1?9654318:8012328,vary:.16});return c%4===0?gh(h,10133674,.5,2):h})),n=[1,2,3].map(l=>jh(l,!1,4868424,c=>cr(.16+r(c,5)*.05,.12+r(c,6)*.04,.14+r(c,7)*.05,5,c+31,hl(c)))),i=[[.7,0],[.57,0],[.83,0],[.635,1],[.765,1],[.7,2]],s=l=>{const c=[];for(let h=0;h<l;h++){const u=ks(F(.5,.07,.112,{c:h%2?8028814:6975868,metal:.85,rough:.38},.008),.9,.72);c.push(V(u.rotateY((r(h,3)-.5)*.12),(r(h,4)-.5)*.05,.535+i[h][1]*.07,i[h][0]))}return Lt(c,{dist:.12,strength:.5,ground:.497})},o=[[-.2,0,.6],[.02,0,.61],[.23,0,.6],[-.19,0,.82],[.03,0,.81],[.24,0,.82],[-.09,1,.61],[.13,1,.6],[-.08,1,.81]],a=l=>{const c=[];for(let h=0;h<l;h++){const u=F(.2,.15,.2,{c:wm[h%3],vary:.1},.014);c.push(V(u.rotateY((r(h,3)-.5)*.2),o[h][0],.572+o[h][1]*.152,o[h][2]))}return Sm(Lt(c,{dist:.12,strength:.5,ground:.497}))};return{coal:t,ore:e,rock:n,bars:[1,2,3,5,6].map(s),blocks:[1,2,4,6,9].map(a)}}function tw(){const r=[],t={c:9070146,vary:.1},e={c:6045993,vary:.1},n={c:Je.bar,metal:.85,rough:.4};for(const i of[-.72,.72])r.push(V(F(.3,.66,.74,bm),i,.33,.04));r.push(V(F(1.94,.13,.88,t,.015),0,.725,.02)),r.push(V(F(1.2,.08,.09,e),0,.22,.2));for(const i of[-.9,.9])r.push(V(F(.1,1.9,.1,e),i,.95,-.4));r.push(V(F(1.92,.1,.12,e),0,1.86,-.4)),r.push(V(F(1.72,.05,.26,t),0,1.36,-.34));for(const i of[-.8,.8])r.push(V(F(.05,.3,.05,e).rotateX(.7),i,1.24,-.3));for(const i of[-.5,.12]){r.push(V(wt(.01,.01,.2,4,me),i,1.71,-.38));for(const s of pl(1.28,!1))r.push(s.translate(i,0,-.38));r.push(V(F(.11,.17,.11,{c:Je.glass,glow:1.1}),i,1.415,-.38))}r.push(V(F(.02,.4,.02,me).rotateZ(.06),.56,1.6,-.4)),r.push(V(F(.02,.4,.02,me).rotateZ(-.06),.6,1.6,-.4));for(let i=0;i<4;i++)r.push(V(wt(.05,.04,.1,6,{c:2759698,vary:.2}),.3+i*.13,1.435,-.33));r.push(V(Yi(.07,.022,8,5,{c:13154448,vary:.1}),-.74,1.4,-.33)),r.push(V(F(.3,.1,.16,me),-.62,.84,.02)),r.push(V(F(.16,.08,.1,me),-.62,.92,.02)),r.push(V(F(.4,.07,.15,n,.01),-.6,.995,.02)),r.push(V(ei(.06,.2,6,n).rotateZ(_i),-.88,.995,.02)),r.push(V(F(.05,.3,.05,t).rotateZ(1.2).rotateY(.5),-.28,.815,.26)),r.push(V(F(.13,.08,.08,me).rotateY(.5),-.16,.84,.19)),r.push(V(F(.22,.16,.2,me),.1,.87,.3)),r.push(V(F(.05,.05,.3,n),.1,.9,.42));for(const[i,s]of[[-.06,-.06],[.06,-.06],[-.06,.06],[.06,.06]])r.push(V(F(.02,.24,.02,me),.1+i,1.07,.3+s));for(let i=0;i<3;i++)r.push(V(ks(F(.26,.06,.09,n),.82),.12+i%2*.04,.82+i*.062,-.12));for(const i of[.2,.42])r.push(V(F(.9,.05,.05,{c:Je.wood,vary:.1}),.48,.82,i-.3+.36));for(let i=0;i<3;i++)r.push(V(F(.045,.045,.27,{c:Je.woodDark,vary:.1}),.2+i*.26,.82,.37));r.push(V(wt(.15,.13,.26,8,e,!0),.82,.92,-.14)),r.push(V(Yi(.152,.012,8,4,me),.82,.98,-.14));for(let i=0;i<4;i++){const s=i*1.7,o=wt(.022,.022,.5,5,{c:Je.woodDark,vary:.1});o.rotateZ(Math.cos(s)*.16).rotateX(Math.sin(s)*.16),r.push(V(o,.82+Math.cos(s)*.05,1.08,-.14+Math.sin(s)*.05)),r.push(V(wt(.04,.035,.09,6,{c:2759698,vary:.2}),.82+Math.cos(s)*.085,1.34,-.14+Math.sin(s)*.085))}return Lt(r,{dist:.3,strength:.7,ground:0})}function ew(){const r=[];let e=11;const n=(i,s,o,a)=>{for(let l=0;l<2;l++){let c=i+(l?.12:0);for(;c<s-.12;){const h=Math.min(s-c,.34+e*7%5*.045),u=.2+e*3%4*.02,f=cr(h+.03,u,.26,4,e++,{c:hr,vary:.11});f.translate(c+h/2,.11+l*.205,o),a&&f.rotateY(_i),r.push(f),c+=h}}};n(-1.86,1.86,-1.86,!1),n(-1.86,1.86,-1.86,!0),n(-1.86,1.86,1.86,!0),n(-1.86,-.62,1.86,!1),n(.62,1.86,1.86,!1);for(const[i,s]of[[-1.86,-1.86],[1.86,-1.86],[-1.86,1.86],[1.86,1.86],[-.62,1.86],[.62,1.86]])r.push(V(F(.32,.72,.32,bm),i,.36,s)),r.push(V(ks(F(.38,.1,.38,Hi),.7),i,.77,s));return Lt(r,{dist:.3,strength:.6,ground:0})}function nw(){const r=[],t={c:Je.woodPale,vary:.1};for(let s=0;s<4;s++)r.push(V(F(1.9,.06,.196,s%2?t:{c:9399368,vary:.1}),0,1.03,-.3+s*.2));for(const s of[-.84,.84])r.push(V(F(.07,.05,.74,li),s,.975,0));for(const s of[-.8,0,.8]){for(const o of[-1,1])r.push(V(F(.07,1.04,.07,li).rotateX(o*.25),s,.5,o*.15));r.push(V(F(.055,.06,.46,li),s,.36,0))}r.push(V(F(1.66,.05,.05,li),0,.62,0));const e={c:6966320,vary:.1};for(const s of[-.94,.94])r.push(V(F(.065,2.86,.065,e),s,1.43,-.43)),r.push(V(F(.065,2.5,.065,e),s,1.25,.43)),r.push(V(F(.05,.05,.94,e).rotateX(.395),s,2.655,0));r.push(V(F(1.96,.05,.05,e),0,2.83,-.43)),r.push(V(F(1.96,.05,.05,e),0,2.47,.43));const n={c:8006694,vary:.06};r.push(V(F(.9,.02,.83,n),-.47,1.07,0)),r.push(V(F(.9,.36,.02,n),-.47,.9,.424)),r.push(V(F(.9,.05,.024,{c:13214282,vary:.06}),-.47,.775,.425)),r.push(V(F(.3,.17,.2,ra,.015),-.66,1.165,-.1)),r.push(V(F(.31,.03,.2,me).rotateX(-1.1),-.66,1.3,-.215));for(let s=0;s<7;s++)r.push(V(wt(.036,.036,.014,7,{c:Je.gold,metal:.9,rough:.3,glow:.14}),-.75+s%4*.06,1.256+s%2*.012,-.13+Math.floor(s/4)*.07));r.push(V(wt(.05,.065,.03,7,me),-.3,1.095,.08)),r.push(V(wt(.013,.013,.42,5,me),-.3,1.3,.08)),r.push(V(F(.4,.016,.016,me),-.3,1.5,.08));for(const s of[-1,1])r.push(V(F(.008,.16,.008,me),-.3+s*.19,1.42,.08)),r.push(V(wt(.075,.05,.025,8,{c:Je.bar,metal:.8,rough:.4}),-.3+s*.19,1.335,.08));[[-.16,0],[0,0],[.16,0],[-.08,1],[.08,1],[0,2]].forEach(([s,o],a)=>{const l=wt(.078,.078,.62,7,{c:a%2?8018490:6966320,vary:.1}).rotateZ(_i);r.push(V(l,.58,1.14+o*.136,s-.02));for(const c of[-1,1])r.push(V(wt(.064,.064,.006,7,{c:10847583,vary:.1}).rotateZ(_i),.58+c*.312,1.14+o*.136,s-.02))});for(let s=0;s<6;s++)r.push(V(F(.15,.045,.6,{c:s%2?11109976:9926220,vary:.1}),.1+s%2*.012,1.083+s*.046,0));for(const s of[-1,1])r.push(V(F(.5,.36,.035,ra),.42,.19,s*.2)),r.push(V(F(.035,.36,.38,ra),.42+s*.235,.19,0));r.push(V(F(.5,.03,.42,li),.42,.02,0));for(let s=0;s<3;s++)r.push(V(wt(.07,.07,.44,6,{c:6966320,vary:.1}).rotateZ(.3-s*.3),.32+s*.1,.36,-.06+s*.06));r.push(V(Mn(.2,{c:10127974,vary:.1},7,5).scale(1,1.15,.9),-.4,.22,-.05)),r.push(V(wt(.05,.09,.1,6,{c:10127974,vary:.1}),-.4,.47,-.05)),r.push(V(F(.36,.26,.03,t),.47,2.22,.43));for(const s of[-1,1])r.push(V(F(.012,.12,.012,{c:13154448}),.47+s*.14,2.4,.43));return r.push(V(ei(.085,.15,3,{c:4086326,vary:.06}).scale(1,1,.12),.47,2.25,.447)),r.push(V(F(.03,.07,.012,li),.47,2.15,.447)),Lt(r,{dist:.3,strength:.6,ground:0})}function iw(){const r=[],t={c:16053492,vary:.04,rough:.95},e={c:10921638,vary:.04,rough:.95};for(let n=0;n<6;n++){const i=-.85+n*.34;r.push(V(F(.34,.022,1.2,n%2?e:t).rotateX(.359),i,2.672,.06));const s=ei(.2,.2,4,n%2?e:t).rotateY(Math.PI/4).rotateX(Math.PI).scale(.85,1,.07);r.push(V(s,i,2.362,.622))}return Lt(r,{dist:.3,strength:.45,ground:null})}function sw(){const r=[],t={c:Je.woodPale,vary:.1},e=wt(.3,.3,.07,10,li).rotateZ(_i);r.push(V(e,0,.3,.72)),r.push(V(wt(.31,.31,.04,10,me,!0).rotateZ(_i),0,.3,.72)),r.push(V(wt(.035,.035,.3,6,me).rotateZ(_i),0,.3,.72)),r.push(V(F(.62,.05,.9,t),0,.52,.1));for(const n of[-1,1])r.push(V(F(.05,.3,.92,ra).rotateZ(n*-.22),n*.34,.68,.1));r.push(V(F(.7,.3,.05,ra).rotateX(-.25),0,.68,.56));for(const n of[-1,1])r.push(V(F(.05,.05,1.85,li).rotateX(.2),n*.3,.6,-.2)),r.push(V(F(.05,.5,.05,li),n*.3,.25,-.3));for(let n=0;n<6;n++){const i=wt(.085,.085,.8,6,{c:n%2?8018490:6966320,vary:.1}).rotateX(_i);r.push(V(i,-.17+n%3*.17,.66+Math.floor(n/3)*.15,.08))}return r.push(V(F(.6,.02,.04,{c:13154448}),0,.9,.08)),Lt(r,{dist:.3,strength:.6,ground:0})}function _0(r){const t=[],e=-r,n=e*.75;for(let i=0;i<5;i++)t.push(V(F(.292,3.92,.13,{c:i%2?5521452:6375987,vary:.08}),e*(.154+i*.298),1.97,0));for(const i of[.42,1.97,3.5]){t.push(V(F(1.5,.17,.18,me),n,i,0));for(let s=0;s<5;s++)for(const o of[-.1,.1])t.push(V(Mn(.036,{c:Je.bar,metal:.9},5,4),e*(.16+s*.3),i,o))}t.push(V(F(.09,3.96,.2,me),e*.045,1.98,0)),t.push(V(F(.07,3.96,.19,me),e*1.465,1.98,0));for(const i of[.42,1.97,3.5])t.push(V(wt(.075,.075,.34,8,me),0,i,0));for(const i of[-.12,.12]){const s=Yi(.11,.022,10,5,{c:Je.bar,metal:.9});s.rotateX(Math.PI/2),t.push(V(s,e*1.18,1.45,i))}for(const i of[-.07,.07])t.push(V(F(.05,.62,.02,{c:Je.rune,glow:1.2}),e*1.3,2.62,i)),t.push(V(F(.2,.05,.02,{c:Je.rune,glow:1.2}),e*1.24,2.78,i)),t.push(V(F(.14,.05,.02,{c:Je.rune,glow:1.2}),e*1.26,2.5,i));return Lt(t,!1)}const Am=6112816,rw=8020552;function ow(r,t,e,n,i){const s=Ln(new xa(r,t,6,1,!1),{c:n,vary:.1});return s.rotateY(i*1.7),wa(V(s,0,e+t/2,0),.05,i)}function aw(r){const t=4.4+r*1.5,e=[];e.push(V(wt(.07,.17+r*.03,t*.5,5,{c:Am,vary:.1}),0,t*.25,0));const n=3+r,i=1+r*.18;for(let s=0;s<n;s++){const o=s/n,a=i*(1-o*.74),l=t*.86/n+.55;e.push(ow(a,l,t*.14+o*t*.8,s%2?[2050604,4026944]:[1852457,3631676],r*7+s+1))}return Lt(e,!1)}function M0(r,t){const e=3.3+r*.95,n=[],i={c:t?rw:Am,vary:.1};n.push(V(wt(.11,.2+r*.03,e*.5,5,i),0,e*.25,0));const s=wt(.05,.09,e*.3,4,i);s.rotateZ(.6),n.push(V(s,-.3,e*.52,.05));const o=wt(.05,.09,e*.28,4,i);o.rotateZ(-.7).rotateY(.9),n.push(V(o,.28,e*.5,-.1));const a=t?[[10115618,12879148],[9194528,12088872],[11036202,13406774]]:[[3107376,6068802],[2777648,5213244],[3634228,6923848]],l=.95+r*.2,c=[[0,e*.74,0,l],[-.62-r*.1,e*.62,.2,l*.72],[.58+r*.1,e*.64,-.25,l*.76],[.1,e*.6,.62+r*.08,l*.66]];return r>0&&c.push([-.15,e*.92,-.2,l*.6]),c.forEach(([h,u,f,d],p)=>{const g=Ln(new _a(d,0),{c:a[p%3],vary:.12});g.scale(1,.82,1).rotateY(p*1.3+r),n.push(wa(V(g,h,u,f),.09,p+r*5+(t?40:0)))}),Lt(n,!1)}function lw(r){const t=[],e=(s,o,a,l,c,h=.05)=>{const u=Ln(new xa(h,a,3,1,!0),{c});return u.translate(0,a/2,0).rotateZ(l).rotateY(s*9+o*5),V(u,s,0,o)},n=(s,o,a,l)=>{for(let c=0;c<s;c++){const h=c*2.4,u=o*(.3+.7*(c*7%5)/4);t.push(e(Math.cos(h)*u,Math.sin(h)*u,a*(.7+.3*(c*3%4)/3),.15+.1*(c%3),l))}},i=(s,o,a,l)=>{t.push(V(F(.016,a,.016,{c:5012022}),s,a/2,o)),t.push(V(Ln(new th(.055,0),{c:l,vary:.1}),s,a+.03,o))};switch(r){case 0:case 1:{const s=.36+r*.07,o=Ln(new _a(s,0),{c:r?[2907182,5212732]:[3367983,6133311],vary:.14});o.scale(1.15,.78,1.05),t.push(wa(V(o,0,s*.62,0),.06,r+3));const a=Ln(new _a(s*.62,0),{c:[3104558,5804092],vary:.14});if(t.push(wa(V(a,s*.75,s*.42,-s*.3),.05,r+9)),r)for(let l=0;l<5;l++)t.push(V(Ln(new th(.035,0),{c:12728876}),Math.cos(l*1.9)*s*.8,s*(.55+.3*(l%2)),Math.sin(l*1.9)*s*.8));break}case 2:n(6,.26,.42,[4160052,8829006]);break;case 3:n(5,.3,.3,[4882486,10273882]);break;case 4:n(3,.2,.24,[4160052,8368202]);for(let s=0;s<4;s++)i(Math.cos(s*1.7)*.24,Math.sin(s*1.7)*.24,.2+.07*(s%3),16052450);break;case 5:n(3,.2,.22,[4160052,8368202]);for(let s=0;s<5;s++)i(Math.cos(s*1.4+1)*.26,Math.sin(s*1.4+1)*.26,.18+.08*(s%3),s%2?15909942:10119896);break;case 6:{for(let s=0;s<6;s++){const o=Ln(new xa(.1,.62,3,1,!0),{c:[3107380,6594634]});o.scale(1,1,.3).translate(0,.31,0).rotateZ(.95).rotateY(s*1.05),t.push(o)}break}default:{const s=cr(.6,.36,.5,5,23,{c:9276032,vary:.1});t.push(gh(V(s,0,.16,0),6262588,.75,2)),n(3,.36,.2,[4160052,8368202])}}return Lt(t,!1)}function $l(r,t){const e=Vn(r);let n=.001;for(let i=0;i<e.n;i++)n=Math.max(n,e.pos[i*3+1]);for(let i=0;i<e.n;i++){const s=Math.max(0,e.pos[i*3+1])/n;e.metal[i]=-Math.min(1,t*s*s)}return e}function cw(){const r=(p,g)=>g.map(m=>Lt(p.slice(0,m).map(v=>v.clone()),{dist:.16,strength:.6,ground:0})),t=p=>[1,2,3,4].map(g=>Math.max(1,Math.ceil(p*g/4))),e=(p,g)=>(p*7919+g*104729)%1e3/1e3,n=[];for(let p=0;p<3;p++){const g=3-p;for(let m=0;m<g;m++)for(let v=0;v<g;v++){const _=n.length,y=F(.25,.19,.25,{c:wm[_%3],vary:.12},.018);y.rotateY((e(_,1)-.5)*.24),n.push(V(y,(m-(g-1)/2)*.265,.096+p*.192,(v-(g-1)/2)*.265))}}const i=(p,g,m=.105)=>{const v=[],_=[10,8,5,3];let y=0,b=0;for(let w=0;w<p;w++){const M=_[Math.min(y,_.length-1)];b>=M&&(y++,b=0);const x=_[Math.min(y,_.length-1)],S=Math.max(.05,.33-y*.088),R=b/x*Math.PI*2+y*.7+e(w,2)*.3,E=S*(y===0&&b%3===2?.4:1),C=g(w);C.rotateY(e(w,3)*6).rotateX(e(w,4)*2),v.push(V(C,Math.cos(R)*E,m*.8+Math.min(y,_.length-1)*m*1.2,Math.sin(R)*E)),b++}return v},s=i(22,p=>cr(.22+e(p,5)*.08,.16+e(p,6)*.06,.2+e(p,7)*.07,5,p+31,hl(p)),.115),o=i(26,p=>lo(.085+e(p,5)*.045,0,p%5===0?{c:2895414,metal:.6,rough:.25}:{c:p%2?1381914:789776,vary:.2,rough:.5})),a=i(26,p=>{const g=cr(.2+e(p,5)*.07,.15+e(p,6)*.05,.18+e(p,7)*.06,4,p+3,{c:p%3===0?6973024:p%3===1?9654318:8012328,vary:.16});return p%4===0?gh(g,10133674,.5,2):g}),l=i(24,p=>p%3===2?wt(.06,.06,.018,8,{c:16765002,metal:.95,rough:.25,glow:.2}):lo(.07+e(p,5)*.04,0,{c:p%2?16167450:14719506,metal:.9,rough:.3,glow:.14,vary:.1}),.09),c=[];for(let p=0;p<5;p++)for(let g=0;g<4;g++){const m=ks(F(.6,.075,.125,{c:(p+g)%2?8028814:6975868,metal:.85,rough:.38},.008),.86,.72);m.translate(0,.04+p*.078,(g-1.5)*.15),p%2&&m.rotateY(_i),c.push(m)}const h=[];for(const p of[-.31,.31])h.push(V(F(.05,.56,.05,li),p,.28,.33),V(F(.05,.56,.05,li),p,.28,-.33));for(let p=0;p<4;p++){const g=p%2?4:5;for(let m=0;m<g;m++){const v=.062+e(p*5+m,8)*.012,_=wt(v,v,.74,7,{c:(p+m)%2?7229235:6045993,vary:.1}).rotateX(_i),y=(m-(g-1)/2)*.128,b=.068+p*.118;h.push(V(_,y,b,0));for(const w of[-.372,.372])h.push(V(wt(v*.86,v*.86,.004,7,{c:13215343,vary:.08}).rotateX(_i),y,b,w))}}const u=[V(wt(.3,.26,.34,10,{c:6045993,vary:.1},!0),0,.17,0),V(wt(.262,.262,.03,10,li),0,.016,0),V(Yi(.3,.016,10,4,me),0,.27,0)];for(let p=0;p<12;p++){const g=p*2.4,m=.07+p%3*.07,v=wt(.024,.02,.6,5,{c:Je.woodDark,vary:.1});v.translate(0,.3,0).rotateZ(Math.cos(g)*.14).rotateX(-Math.sin(g)*.14);const _=wt(.046,.04,.11,6,{c:p%2?2759698:3810838,vary:.2});_.translate(0,.62,0).rotateZ(Math.cos(g)*.14).rotateX(-Math.sin(g)*.14),u.push(V(v,Math.cos(g)*m,.05,Math.sin(g)*m),V(_,Math.cos(g)*m,.05,Math.sin(g)*m))}const f=[V(F(.8,.04,.8,{c:Je.woodPale,vary:.1}),0,.02,0)];for(let p=0;p<9;p++){const g=(p%3-1)*.25,m=(Math.floor(p/3)-1)*.25;for(const v of pl(.04,!1))f.push(v.translate(g,0,m));f.push(V(Yi(.05,.01,8,4,me).rotateX(_i),g,.42,m))}const d=[];for(let p=0;p<6;p++){const g=(e(p,9)-.5)*.36,m=.035+p*.075;for(const v of[-.19,.19])d.push(V(F(.06,.055,.84,{c:p%2?Je.wood:7558458,vary:.1}),v,m,0).rotateY(g));for(let v=0;v<4;v++)d.push(V(F(.44,.04,.045,li),0,m,-.3+v*.2).rotateY(g))}return[r(s,t(s.length)),r(o,t(o.length)),r(a,t(a.length)),r(c,t(c.length)),r(l,t(l.length)),r(h,[4+3*4,4+3*9,4+3*14,h.length]),r(u,[3+2*2,3+2*5,3+2*8,u.length]),r(f,[1+6*1,1+6*3,1+6*6,f.length]),r(d,[6,12,24,d.length]),r(n,t(n.length)).map(Sm)]}let Kl=null;function oa(){if(Kl)return Kl;const r=u0();r.translate(0,0,.42);const t=o=>[o[0],o[3],o[2],o[1]],e=o=>{const a=$r(o);return[a[0],a[2],a[3],a[1]]},n=o=>{const a=(c,h)=>{const u=$r(()=>o(c,h));return[u[0],u[3],u[1],u[2]]},l=[[a(!1,!1),a(!1,!0)],[a(!0,!1),a(!0,!0)]];return[0,1,2,3].map(c=>[[l[0][0][c],l[0][1][c]],[l[1][0][c],l[1][1][c]]])},i=o=>[[Vn(o(!1,!1)),Vn(o(!1,!0))],[Vn(o(!0,!1)),Vn(o(!0,!0))]],s=cw();return Kl={ladder:t($r(u0)),ladderFree:Vn(r),torchWall:t($r(()=>f0(!0))),torchFloor:Vn(d0(!0)),torchWallOut:t($r(()=>f0(!1))),torchFloorOut:Vn(d0(!1)),lanternHang:Vn(p0(!0)),lanternWall:t($r(()=>m0(!0))),lanternPost:Vn(g0(!0)),lanternHangOut:Vn(p0(!1)),lanternWallOut:t($r(()=>m0(!1))),lanternPostOut:Vn(g0(!1)),fire:Vn(Xy()),pillar:i(Ky),pillarBig:n(Zy),stairs:e(Jy),pillarFine:i(qy).map(o=>o.map(Qh)),pillarBigFine:n(Yy).map(o=>o.map(a=>a.map(Qh))),stairsFine:e(Qy).map(Qh),tree:[0,1,2].map(o=>$l(aw(o),.55)).concat([0,1,2].map(o=>$l(M0(o,!1),.5)),[0,1,2].map(o=>$l(M0(o,!0),.5))),bush:[0,1,2,3,4,5,6,7].map(o=>$l(lw(o),o<2?.25:o===7?0:.9)),gate:[_0(-1),_0(1)],piles:s,bench:tw(),forge:[x0(!1),x0(!0)],forgeGoods:jy(),yard:ew(),table:nw(),awning:iw(),barrow:sw()},Kl}const y0=new Map;function hw(r){let t=y0.get(r);return t||(t=Vn(r),y0.set(r,t)),t}class uw{ctx=null;master=null;noise=null;drone=null;wind=null;lastPick=0;lastChop=0;on=!0;volume=.6;start(){if(this.ctx){this.ctx.resume();return}const t=window.AudioContext??window.webkitAudioContext;if(!t)return;const e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=this.on?this.volume:0,this.master.connect(e.destination);const n=e.sampleRate*2;this.noise=e.createBuffer(1,n,e.sampleRate);const i=this.noise.getChannelData(0);let s=0;for(let h=0;h<n;h++)s=(s+(Math.random()*2-1)*.12)*.985,i[h]=s*3.2;this.drone=e.createGain(),this.drone.gain.value=0,this.drone.connect(this.master);for(const h of[41.2,41.75,61.9]){const u=e.createOscillator();u.type="sine",u.frequency.value=h;const f=e.createGain();f.gain.value=h>60?.16:.42,u.connect(f).connect(this.drone),u.start()}this.wind=e.createGain(),this.wind.gain.value=0,this.wind.connect(this.master);const o=e.createBufferSource();o.buffer=this.noise,o.loop=!0;const a=e.createBiquadFilter();a.type="bandpass",a.frequency.value=420,a.Q.value=.5,o.connect(a).connect(this.wind),o.start();const l=e.createOscillator();l.frequency.value=.09;const c=e.createGain();c.gain.value=160,l.connect(c).connect(a.frequency),l.start()}setOn(t){this.on=t,this.master&&this.ctx&&this.master.gain.setTargetAtTime(t?this.volume:0,this.ctx.currentTime,.05)}ambience(t){if(!this.ctx||!this.drone||!this.wind)return;const e=this.ctx.currentTime;this.drone.gain.setTargetAtTime(.12*t,e,.8),this.wind.gain.setTargetAtTime(.1*(1-t),e,.8)}burst(t,e,n,i,s="bandpass"){const o=this.ctx;if(!o||!this.master||!this.noise)return;const a=o.createBufferSource();a.buffer=this.noise,a.playbackRate.value=.8+Math.random()*.5;const l=o.createBiquadFilter();l.type=s,l.frequency.value=t,l.Q.value=e;const c=o.createGain(),h=o.currentTime;c.gain.setValueAtTime(i,h),c.gain.exponentialRampToValueAtTime(8e-4,h+n),a.connect(l).connect(c).connect(this.master),a.start(h,Math.random()*1.5,n+.05)}tone(t,e,n,i="sine",s=1,o=0){const a=this.ctx;if(!a||!this.master)return;const l=a.createOscillator();l.type=i;const c=a.currentTime+o;l.frequency.setValueAtTime(t,c),s!==1&&l.frequency.exponentialRampToValueAtTime(t*s,c+e);const h=a.createGain();h.gain.setValueAtTime(1e-4,c),h.gain.exponentialRampToValueAtTime(n,c+.012),h.gain.exponentialRampToValueAtTime(8e-4,c+e),l.connect(h).connect(this.master),l.start(c),l.stop(c+e+.05)}pick(t){if(!this.ctx||t<=.02)return;const e=this.ctx.currentTime;if(e-this.lastPick<.07)return;this.lastPick=e;const n=t*t;this.tone(1500+Math.random()*900,.09,.07*n,"triangle",.7),this.burst(2600,1.2,.07,.22*n),this.burst(300,.8,.14,.22*n,"lowpass")}chop(t){if(!this.ctx||t<=.02)return;const e=this.ctx.currentTime;if(e-this.lastChop<.11)return;this.lastChop=e;const n=t*t;this.burst(900+Math.random()*260,2.2,.06,.34*n),this.tone(170+Math.random()*40,.1,.11*n,"triangle",.6),this.burst(240,.9,.12,.16*n,"lowpass")}place(t){t<=.02||(this.burst(520,1.4,.12,.3*t),this.tone(150,.12,.1*t,"sine",.6))}rumble(t){const e=.25+.75*t;this.burst(90,.6,2.4,1.1*e,"lowpass"),this.burst(260,.7,1.1,.5*e,"lowpass"),this.tone(38,1.8,.5*e,"sine",.6)}thud(t){t<=.02||this.burst(140,.8,.3,.5*t,"lowpass")}knock(){for(let t=0;t<3;t++)this.tone(92,.22,.6,"sine",.55,t*.3),this.tone(184,.1,.18,"triangle",.6,t*.3)}chime(){[196,261.6,293.7,392].forEach((e,n)=>{this.tone(e,.9,.11,"triangle",1,n*.13),this.tone(e*2,.7,.03,"sine",1,n*.13)})}warn(){this.tone(220,.35,.12,"triangle",.84),this.tone(165,.5,.12,"triangle",.84,.22)}click(){this.tone(660,.05,.05,"triangle",1.3)}hiss(t){t<=.02||this.burst(5200,.7,.5,.12*t,"highpass")}}const ye=0,ai=1,Ri=3,os=4,Gi=5,vh=6,ba=7,ir=8,ul=11,Ci=12,Li=13,Fr=14,mr=15,gn=128,go=16,ur=17,yi=18,Is=19,Ns=20,xr=21,Or=22,fr=23,wo=24,Tn=26,Yn=27,rn=28,jo=33,bo=34,ka=35,Sa=36,on=40,ja=r=>(r&188)===on,On=64,Em=r=>r>=64&&r<128,Xn=r=>r>=64&&r<128?r-64:r,As=r=>r<128&&(r&60)===rn,fl=r=>r&3,Ke=r=>(r&127)<16,ff=r=>r>=128,fe=0,sn=1,Wi=2,yn=3,Es=4,$i=5,Ds=6,gr=7,He=8,Cn=9,Ce=10,co=["Rock","Coal","Iron ore","Iron","Gold","Wood","Torches","Lanterns","Ladders","Stone"],fw=["rock","coal","ore","iron","gold","wood","torch","lantern","ladder","stone"],ae=new Uint8Array(256),Ki=new Uint8Array(256),Qs=new Uint8Array(256),ih=new Uint8Array(256),ge=new Uint8Array(256),nn=new Uint8Array(256),Dr=new Uint8Array(256),tl=new Uint8Array(256),ss=new Uint8Array(256),Er=new Uint8Array(256),$n=new Float32Array(256),cs=new Int8Array(256).fill(-1),Tm=new Uint8Array(256);for(let r=0;r<256;r++){const t=r&127;if(t>=16&&r<128){ae[r]=1;const e=Xn(t);e===Yn||e>=rn&&e<rn+4||e>=on&&e<on+4||(Ki[r]=1,ih[r]=1)}else t<16&&(t===Gi?Ki[r]=1:t!==vh&&t!==Ci&&t!==Fr&&t!==mr&&(ge[r]=1),t===ai&&(nn[r]=1),r<128&&(Tm[r]=1))}for(let r=0;r<256;r++)Qs[r]=Ki[r]||(r&127)===ul?1:0;for(const r of[go,ur,yi,Is,Ns,xr,Or,fr,Tn,Yn,rn,rn+1,rn+2,rn+3,bo,ka])Dr[r]=1;for(let r=0;r<4;r++)Dr[on+r]=1;const Rm=[Tn,Yn,rn,rn+1,rn+2,rn+3,on,on+1,on+2,on+3];for(const r of Rm)Dr[r|On]=1;for(const r of[go,ur,yi,Is,Ns,xr,Or,bo,ka,wo])tl[r]=1;for(const r of[0,gn])ss[Ri|r]=24,ss[os|r]=30,ss[vh|r]=26,ss[mr|r]=20;ss[wo]=30;Er[Or]=22;Er[Sa]=16;$n[go]=.7;$n[ur]=.7;$n[bo]=.7;$n[ka]=.5;$n[yi]=1.8;$n[Is]=2;$n[Ns]=2.4;$n[xr]=2.6;$n[Or]=2.2;$n[fr]=.8;$n[Tn]=1.2;$n[Yn]=1.2;for(let r=0;r<4;r++)$n[rn+r]=1;for(let r=0;r<4;r++)$n[on+r]=2;cs[yi]=fe;cs[fr]=fe;cs[Is]=sn;cs[Ns]=Wi;cs[xr]=Es;cs[Tn]=fe;cs[Yn]=fe;for(let r=0;r<4;r++)cs[rn+r]=fe;for(let r=0;r<4;r++)cs[on+r]=fe;for(const r of Rm)$n[r|On]=$n[r],cs[r|On]=Cn;const dw={[ye]:"Open air",[ai]:"Ladder",[Ri]:"Torch",[os]:"Lantern",[Gi]:"Rock",[vh]:"Fire",[ba]:"Torch (burnt out)",[ir]:"Lantern (burnt out)",[go]:"Soil",[ur]:"Turf",[yi]:"Rock",[Is]:"Coal seam",[Ns]:"Iron ore",[xr]:"Gold",[Or]:"Deep crystal",[fr]:"Rubble",[wo]:"Lava",[Tn]:"Rock block",[Tn|On]:"Stone block",[Yn|On]:"Pillar of stone",[rn|On]:"Stairs of stone",[rn+1|On]:"Stairs of stone",[rn+2|On]:"Stairs of stone",[rn+3|On]:"Stairs of stone",[on|On]:"Great pillar of stone",[on+1|On]:"Great pillar of stone",[on+2|On]:"Great pillar of stone",[on+3|On]:"Great pillar of stone",[Yn]:"Pillar",[rn]:"Stairs",[rn+1]:"Stairs",[rn+2]:"Stairs",[rn+3]:"Stairs",[on]:"Great pillar",[on+1]:"Great pillar",[on+2]:"Great pillar",[on+3]:"Great pillar",[jo]:"The gate",[Sa]:"Rune stone",[ul]:"The gate",[Ci]:"Tree",[Li]:"Bush",[bo]:"Trodden earth",[ka]:"Snow"},aa=[1,-1,0,0],la=[0,0,1,-1],bt=32,se=5,jt=bt-1,ca=bt*bt*bt,lt=256,Dt=256,Pe=1280,te=lt/bt,ve=Dt/bt,ha=Pe/bt,Pr=te*ha*ve,et=1040,Uc=8,At=128,ne=146,el=ne+9,pw=30,no=1/pw,rt=(r,t,e)=>r+(e<<8)+t*65536,Xt=r=>r&255,qt=r=>r>>8&255,Jt=r=>Math.floor(r/65536),mi={span:4,pillar:2,bigPillar:4,delay:.7,jitter:.9,gravity:26,maxFalling:160},Gt={start:5,max:30,knockEvery:600,knockWait:150,walk:3.1,loaded:2.5,step:.42,stairs:.34,rung:.36,rig:.8,pack:8,ladders:2,rungIdle:20,rungLeave:240,reachUp:2,reachDown:-1,lift:1,liftWait:30,hailNear:3.4,hailEvery:80,yield:.7,squeeze:1.5,aside:.3,round:3,pardon:1.2,pastKing:.36,kingLean:.2},Fi={diag:1.42,up:1.7,down:1.4,stairs:1.15,rung:2.2,newRung:7,crowd:5},Ks=60,mw=[[sn,16],[yn,6],[$i,8],[Ds,4],[He,2]],Ir={time:60,wood:10},Ue={hopper:10,plate:20,smelt:30,feedAt:4,bring:4,rockHopper:20,rockBring:8,rockBatch:4,clearAt:8},Ai=[{out:Ds,name:"Torch",cost:[[yn,1]],work:2.2,batch:4},{out:gr,name:"Lantern",cost:[[yn,2]],work:3.2,batch:2},{out:He,name:"Ladder",cost:[[$i,2]],work:2.6,batch:2}],hn={every:60,stay:300,spots:6,gap:4,walk:2.5,onStairs:1.5,onStep:2,reach:1.92,head:3},df=[{give:fe,n:100,get:Es,m:1},{give:sn,n:100,get:Es,m:1},{give:yn,n:10,get:Es,m:1},{give:Es,n:1,get:$i,m:20}],Xi={len:1500,light:.72,start:.1},tu={tab:11,near:6,zoom:6.2},eu={reach:6,run:1.5},Hs={n:3,after:45,gap:2.5,walk:3,linger:15,rob:18},ns={torchBurn:480,lanternBurn:960,holds:3,feedWhen:.25},km={block:{id:"block",name:"Block",cost:[[fe,1]],work:1,blurb:"Walls, floors, and something to stand on."},pillar:{id:"pillar",name:"Pillar",cost:[[fe,2]],work:1.4,blurb:"Holds the roof six cells out, where bare rock holds four. One a click."},bigpillar:{id:"bigpillar",name:"Great pillar",cost:[[fe,2]],work:1.6,blurb:"Two cells by two, two a quarter. Holds the roof eight cells out. One a click."},stairs:{id:"stairs",name:"Stairs",cost:[[fe,1]],work:1.2,blurb:"Built steps, one for each level they climb, on masonry of their own."},torch:{id:"torch",name:"Torch",cost:[[Ds,1],[sn,1]],work:.8,blurb:"A bracket of iron on a wall or the floor. Burns coal."},lantern:{id:"lantern",name:"Lantern",cost:[[gr,1],[sn,1]],work:1,blurb:"Brighter and thriftier than a torch. Hangs from a roof too."},ladder:{id:"ladder",name:"Ladder",cost:[[He,1]],work:.8,blurb:"Made fast to a wall. Each one takes a dwarf a cell higher."}},w0=new Map;function Zo(r,t){const e=km[r].cost;if(t<64||t>=128)return e;let n=w0.get(r);return n||(n=e.map(([i,s])=>[i===fe?Cn:i,s]),w0.set(r,n)),n}const zn={yard:{kind:"yard",name:"Stockpile",w:4,d:4,h:1,cost:[[fe,4]],work:3,blurb:"A stone fence, four cells by four, under the mountain. What lies about is carried here."},bench:{kind:"bench",name:"Workbench",w:2,d:1,h:2,cost:[[fe,6]],work:4,blurb:"Torches, lanterns and ladders are made here."},furnace:{kind:"furnace",name:"Furnace",w:2,d:2,h:4,cost:[[fe,8]],work:6,blurb:"Burns coal: ore into bars of iron, or rock into pale stone."},market:{kind:"market",name:"Market",w:20,d:20,h:5,cost:[[fe,80]],work:0,blurb:"A hall under the mountain, twenty by twenty and five high, walled round. Traders come in by the gate and set up their tables."}},gw=24e3,nu=96;function vw(r,t){for(let e=0;e<t/no;e++)r.tick(no),r.events.length=0}function Tr(r,t,e,n,i,s,o){for(let a=e;a<=s;a++)for(let l=n;l<=o;l++)for(let c=t;c<=i;c++)r.world.set(c,a,l,ye|gn)}function b0(r,t,e,n){const i=r.fitStruct("yard",t,et,e,n,4);if(!r.planStruct("yard",i.x,et,i.z,n))for(const o of r.structs.values())o.kind==="yard"&&!o.built&&r.raise(o)}function xw(r,t){const e=r.world,n=At+11,i=t-21;Tr(r,At+9,et,t-13,n-1,et+3,t-10),Tr(r,n,et,i,n+19,et+4,i+19);for(let s=et;s<=et+4;s++)for(let o=0;o<4;o++)e.set(n+9+(o&1),s,i+9+(o>>1),on+o);r.stock(fe,120),r.planStruct("market",n,et,i+9,1)}function _w(r,t,e){const n=r.world,i=ne-3;if(t==="tunnel")r.markDig({x0:At-1,y0:et,z0:i,x1:At+1,y1:et+2,z1:i-13});else if(t==="heaps")r.markDig({x0:At-1,y0:et,z0:i,x1:At+1,y1:et+2,z1:i-13});else if(t==="fell")r.markFell({x0:At-30,y0:et,z0:ne+2,x1:At+30,y1:et+9,z1:ne+40});else if(t==="mouth"){Tr(r,At-1,et,i-6,At+1,et+2,i),Tr(r,At-44,et,i-6,At-2,et+2,i-5);for(let s=i-4;s<ne+60;s++){let o=!0;for(let a=et;a<=et+2;a++)for(let l=At-44;l<=At-43;l++)n.gen.outdoors(l,a,s)||(n.set(l,a,s,ye|gn),a<et+2&&(o=!1));if(o)break}r.unlocked=!0,r.reach=12}else if(t==="stores")Tr(r,At-1,et,i-6,At+1,et+2,i),Tr(r,At-4,et,i-14,At+4,et+3,i-7),b0(r,At,i-12,3),r.unlocked=!0,r.reach=14,r.stock(fe,80),r.stock(Cn,60),r.stock(sn,40),r.stock(Wi,55),r.stock(yn,30),r.stock(Es,45),r.stock($i,40),r.stock(gr,14),r.stock(Ds,20),r.stock(He,9);else if(t==="stone"){for(const[s,o]of[[0,ne+5],[On,ne+2]]){const a=At-4;for(let l=et;l<=et+2;l++){n.set(a,l,o,Tn|s),n.set(a+1,l,o,Tn|s),n.set(a+4,l,o,Yn|s);for(let c=0;c<4;c++)n.set(a+6+(c&1),l,o-1+(c>>1),on+c|s)}n.set(a+2,et+1,o,rn|s),n.set(a+2,et,o,Tn|s),n.set(a+3,et,o,rn|s),n.set(a+2,et,o+1,rn+2|s),n.set(a+1,et,o+1,Tn|s)}r.layDown(At+5,et,ne+5,fe,30),r.layDown(At+5,et,ne+2,Cn,30)}else if(t==="hall"||t==="town"){Tr(r,At-1,et,i-9,At+1,et+2,i);const s=i-10;Tr(r,At-8,et,s-16,At+8,et+4,s);for(const o of[-4,4])for(let a=et;a<=et+4;a++)n.set(At+o,a,s-4,Yn);for(const o of[-5,4])for(let a=et;a<=et+4;a++)for(let l=0;l<4;l++)n.set(At+o+(l&1),a,s-12+(l>>1),on+l);r.unlocked=!0,r.reach=26,b0(r,At-6,s-3,3),r.stock(Wi,14),r.stock(sn,20),r.stock(yn,8),r.stock($i,8),r.stock(fe,30),r.stock(Cn,24),r.planBuild("torch",{x0:At-1,y0:et+1,z0:i-4,x1:At-1,y1:et+1,z1:i-4}),r.planBuild("lantern",{x0:At-3,y0:et+2,z0:s-4,x1:At-3,y1:et+2,z1:s-4}),r.planBuild("lantern",{x0:At+3,y0:et+2,z0:s-4,x1:At+3,y1:et+2,z1:s-4}),r.planBuild("torch",{x0:At-8,y0:et+1,z0:s-6,x1:At-8,y1:et+1,z1:s-6}),r.planBuild("torch",{x0:At+8,y0:et+1,z0:s-3,x1:At+8,y1:et+1,z1:s-3}),r.planBuild("torch",{x0:At-3,y0:et+1,z0:s-16,x1:At-3,y1:et+1,z1:s-16}),r.planStruct("furnace",At+7,et,s-8,1),r.planStruct("bench",At-8,et,s-10,0),r.order(gr,2),r.planSlope(At,s-17,2,et,3,3,-10),r.markDig({x0:At+9,y0:et,z0:s-14,x1:At+16,y1:et+2,z1:s-12}),t==="town"&&(r.stock(Es,2),xw(r,s))}vw(r,e)}const _t=(r,t,e,n)=>r.translate(t,e,n),Hn={shoulderX:.315,shoulderY:.9,hipX:.115,hipY:.42,neckY:.95,lampX:-.33,lampY:.56,lampZ:.07},fi={coal:0,coalFull:1,ore:2,oreFull:3,gold:4,goldFull:5,iron:6,rock:7,stone:8,wood:9},Rr={y:.47,z:.37,hold:-.96,roll:0,shoulder:!1},Mw=[Rr,Rr,Rr,Rr,Rr,Rr,{y:.535,z:.34,hold:-1.02,roll:.2,shoulder:!1},{y:.47,z:.33,hold:-.98,roll:.14,shoulder:!1},{y:.49,z:.33,hold:-.98,roll:.16,shoulder:!1},{y:1.005,z:0,hold:-2.3,roll:0,shoulder:!0}];let Zl=null;function yw(){if(Zl)return Zl;const r={c:15921906,vary:.06,rough:.9},t={c:11842740,vary:.07,rough:.9},e={c:4863011,vary:.08},n={c:3023128,vary:.08},i={c:13209451,vary:.03},s={c:5857385,metal:.85,rough:.4,vary:.04},o={c:4014666,metal:.85,rough:.45},a={c:14198336,metal:.9,rough:.35},l={c:15790320,vary:.1},c={c:11053224,vary:.08},h={c:8215613,vary:.1},u={dist:.3,strength:.5,ground:null},f=wt(.25,.385,.19,10,t);f.scale(1,1,.74);const d=Lt([_t(ks(F(.5,.48,.32,r,.05),1.12,1.06),0,.68,0),_t(ks(F(.55,.19,.36,r,.03),.9,.9),0,.41,0),_t(f,0,.865,0),_t(wt(.11,.15,.08,8,r),0,.95,0),_t(F(.035,.3,.02,t),0,.68,.168)],{dist:.5,strength:.75,ground:null}),p=F(.07,.62,.03,e,.01);p.rotateZ(.62);const g=Lt([_t(F(.56,.08,.37,n,.015),0,.515,0),_t(F(.1,.1,.03,a),0,.515,.19),_t(F(.13,.13,.09,e,.025),.25,.45,.12),_t(F(.03,.03,.02,a),.25,.47,.17),_t(p,0,.74,.172),_t(Yi(.03,.009,8,4,o),Hn.lampX+.03,Hn.lampY+.02,Hn.lampZ)],u),m=Hn.neckY,v=Lt([_t(Mn(.168,i,10,8).scale(1,.95,.98),0,1.075-m,0),_t(Mn(.058,{c:12419424},7,5).scale(1,.9,1.1),0,1.045-m,.168),_t(Mn(.045,{c:12617578},5,4).scale(.5,1,.8),-.165,1.07-m,0),_t(Mn(.045,{c:12617578},5,4).scale(.5,1,.8),.165,1.07-m,0),_t(F(.04,.026,.02,{c:1709330,vary:0}),-.064,1.092-m,.153),_t(F(.04,.026,.02,{c:1709330,vary:0}),.064,1.092-m,.153),_t(F(.012,.012,.01,{c:16774360,glow:.5,vary:0}),-.058,1.097-m,.164),_t(F(.012,.012,.01,{c:16774360,glow:.5,vary:0}),.07,1.097-m,.164)],{dist:.4,strength:.6,ground:null}),y=Lt([_t(vi([[.192,0],[.19,.05],[.158,.125],[.09,.172],[0,.186]],9,s,"none"),0,1.1-m,0),_t(wt(.2,.2,.035,9,o),0,1.105-m,0),_t(F(.035,.2,.34,o,.01),0,1.2-m,0),_t(lo(.036,0,{c:8386026,glow:1.3,vary:0}),0,1.165-m,.178)],{dist:.4,strength:.6,ground:null}),b=ei(.1,.3,7,r);b.rotateX(-1);const w=Lt([_t(vi([[.2,0],[.205,.07],[.175,.15],[.1,.2],[0,.215]],9,r,"none"),0,1.085-m,-.012),_t(b,0,1.24-m,-.15),_t(wt(.215,.2,.05,9,t),0,1.09-m,-.005),_t(wt(.2,.26,.1,9,r),0,.99-m,-.03)],{dist:.4,strength:.6,ground:null}),M={c:10259056,vary:.14},x=Lt([_t(vi([[.19,0],[.18,.08],[.13,.15],[0,.18]],9,e,"none"),0,1.11-m,0),_t(wt(.205,.205,.07,9,M),0,1.115-m,0),_t(F(.05,.13,.13,e,.02),-.185,1.04-m,-.01),_t(F(.05,.13,.13,e,.02),.185,1.04-m,-.01),_t(Mn(.035,M,5,4),0,1.3-m,0)],{dist:.4,strength:.6,ground:null}),S=()=>[_t(F(.1,.034,.045,l),-.07,1.122-m,.15),_t(F(.1,.034,.045,l),.07,1.122-m,.15)],R=W=>{const ct=ei(.05,.2,5,l);return ct.rotateZ(W*1.9),_t(ct,W*.1,1-m,.16)},E=ei(.168,.46,7,l);E.rotateX(Math.PI).scale(1,1,.62);const C=Lt([_t(E,0,.81-m,.115),_t(F(.3,.15,.1,l,.03),0,.985-m,.07),_t(wt(.062,.052,.045,6,c),0,.66-m,.115),R(-1),R(1),...S()],u),L=W=>{const ct=ei(.095,.4,6,l);return ct.rotateX(Math.PI).scale(1,1,.7),ct.rotateZ(W*.2),[_t(ct,W*.095,.82-m,.12),_t(wt(.045,.04,.04,6,c),W*.125,.7-m,.12)]},P=Lt([...L(-1),...L(1),_t(F(.3,.15,.1,l,.03),0,.985-m,.07),R(-1),R(1),...S()],u),U=vi([[.02,0],[.17,.08],[.2,.2],[.17,.3],[.1,.34]],8,l,"bottom");U.scale(1,1,.6);const N=Lt([_t(U,0,.7-m,.1),_t(F(.32,.16,.11,l,.03),0,.985-m,.07),_t(Mn(.07,l,6,5).scale(1.5,.7,.7),0,1.005-m,.17),...S()],u),X=Lt([_t(Mn(.098,r,7,5),0,-.01,0),_t(wt(.082,.072,.25,7,r),0,-.14,0),_t(wt(.08,.08,.035,7,t),0,-.262,0)],u),I=Lt([_t(wt(.066,.074,.15,7,e),0,-.34,0),_t(wt(.078,.078,.025,7,n),0,-.28,0),_t(Mn(.07,i,6,5).scale(1,.9,1.05),0,-.445,.005),_t(F(.04,.05,.05,i,.015),0,-.455,.06)],u),q=Lt([_t(wt(.1,.088,.27,7,{c:4865070,vary:.06}),0,-.15,0),_t(F(.185,.15,.27,{c:2826265,vary:.06},.03),0,-.345,.035),_t(wt(.108,.1,.05,7,{c:3812128,vary:.06}),0,-.265,0),_t(F(.17,.05,.08,{c:5066581,metal:.7,rough:.5},.015),0,-.395,.14)],u),Y=wt(.02,.022,.66,5,h);Y.rotateX(Math.PI/2);const J=W=>{const ct=ei(.038,.2,5,s);return W<0&&ct.rotateX(Math.PI),_t(ct,0,-.43+W*.11,.5)},dt=Lt([_t(Y,0,-.43,.2),J(1),J(-1),_t(F(.06,.07,.07,s,.01),0,-.43,.5)],!1),it=wt(.02,.022,.42,5,h);it.rotateX(Math.PI/2);const Mt=Lt([_t(it,0,-.43,.12),_t(F(.09,.16,.09,s,.015),0,-.43,.33)],!1),K=wt(.02,.022,.6,5,h);K.rotateX(Math.PI/2);const ot=Lt([_t(K,0,-.43,.18),_t(F(.04,.16,.15,s,.012),0,-.49,.42),_t(F(.022,.035,.17,{c:12765391,metal:.9,rough:.28},.006),0,-.585,.42)],!1),H=wt(.075,.075,.36,7,{c:6969916,vary:.08});H.rotateZ(Math.PI/2);const pt=Lt([_t(F(.36,.36,.2,{c:6047280,vary:.08},.04),0,.72,-.27),_t(H,0,.95,-.27),_t(F(.3,.1,.05,e,.01),0,.66,-.375)],u),at=W=>_t(W.rotateZ(-.5),0,.72,-.395),Et=W=>_t(ei(.036,.19,5,s).rotateZ(-W*(Math.PI/2)),W*.115,.32,0),re=Lt([at(wt(.02,.022,.66,5,h)),at(Et(1)),at(Et(-1)),at(_t(F(.07,.065,.065,s,.01),0,.32,0))],!1),kt={c:8215613,vary:.1},Bt={c:5914665,vary:.1},Ot=[_t(F(.045,1,.05,kt),-.17,.8,-.44),_t(F(.045,1,.05,kt),.17,.8,-.44)];for(let W=0;W<4;W++)Ot.push(_t(F(.34,.035,.035,Bt),0,.43+W*.25,-.44));const zt=Lt(Ot,!1),ce={c:11569742,vary:.1},le={c:9070648,vary:.1},Be=(W,ct)=>(W*7919+ct*104729)%1e3/1e3,Te=()=>{const W=[vi([[.15,0],[.19,.09],[.213,.18],[.225,.26]],10,ce,"bottom"),_t(wt(.197,.178,.04,10,le,!0),0,.07,0),_t(wt(.218,.207,.04,10,le,!0),0,.17,0),_t(Yi(.226,.022,10,5,le),0,.262,0),_t(wt(.2,.2,.012,10,{c:2760728}),0,.17,0)];for(const ct of[-1,1])W.push(_t(Yi(.05,.014,8,4,le).rotateX(Math.PI/2).rotateY(Math.PI/2),ct*.25,.27,0));return W},qe=(W,ct)=>{const yt=Te(),j=W?12:6;for(let xt=0;xt<j;xt++){const Nt=xt<6?0:xt<10?1:2,D=[6,4,2][Nt],ut=(xt-[0,6,10][Nt])/D*Math.PI*2+Nt*.6,gt=[.115,.085,.035][Nt],St=(W?.255:.2)+Nt*.062;yt.push(_t(ct(xt).rotateY(Be(xt,3)*6).rotateX(Be(xt,4)*3),Math.cos(ut)*gt,St,Math.sin(ut)*gt))}W&&yt.push(_t(ct(13),0,.26,0));const nt=Lt(yt,{dist:.14,strength:.5,ground:null});return nt.scale(1,1,.84).translate(0,Rr.y,Rr.z),nt},Ye=W=>lo(.062+Be(W,5)*.022,0,W%4===0?{c:2895414,metal:.6,rough:.25}:{c:W%2?1381914:789776,vary:.2,rough:.5}),an=W=>{const ct=cr(.14+Be(W,5)*.04,.11+Be(W,6)*.03,.12+Be(W,7)*.04,4,W+3,{c:W%3===0?6973024:W%3===1?9654318:8012328,vary:.16});return W%3===0?gh(ct,10133674,.5,2):ct},un=W=>lo(.06+Be(W,5)*.022,0,{c:W%2?16167450:14719506,metal:.9,rough:.3,glow:.12}),Qe=Lt([_t(ks(F(.44,.15,.2,{c:5068387,metal:.9,rough:.34,vary:.06},.016),.8,.62),0,.61,.34),_t(F(.24,.012,.05,{c:3093822,metal:.9,rough:.5}),0,.688,.34)],!1),O=Lt([_t(cr(.42,.31,.33,7,77,{c:hr,vary:.13}),0,.625,.33),_t(cr(.2,.15,.2,5,12,{c:6973541,vary:.12}),.07,.82,.3)],!1),mn=Lt([_t(F(.36,.25,.27,{c:Qa,vary:.07},.02),0,.615,.33)],!1),ke=[];[[.245,1.07,.064],[.375,1.068,.062],[.31,1.176,.058]].forEach(([W,ct,yt],j)=>{ke.push(_t(wt(yt,yt,.86,7,{c:j%2?7229235:6045993,vary:.1}).rotateX(Math.PI/2),W,ct,-.03+j*.03));for(const nt of[-1,1])ke.push(_t(wt(yt*.84,yt*.84,.006,7,{c:13215343,vary:.08}).rotateX(Math.PI/2),W,ct,-.03+j*.03+nt*.432))});for(const W of[-.2,.22])ke.push(_t(Yi(.135,.012,9,4,{c:9075284}).rotateX(Math.PI/2),.31,1.1,W));const vt=Lt(ke,{dist:.12,strength:.45,ground:null}),$e=[qe(!1,Ye),qe(!0,Ye),qe(!1,an),qe(!0,an),qe(!1,un),qe(!0,un),Qe,O,mn,vt],$t={c:16761950,glow:1.25,vary:0},Kt=(W,ct)=>_t(F(.014,.13,.014,o),W,-.115,ct),k=ei(.07,.05,4,o);k.rotateY(Math.PI/4);const A=Lt([_t(wt(.008,.008,.045,4,o),0,-.022,0),_t(k,0,-.058,0),_t(F(.105,.016,.105,o),0,-.185,0),Kt(-.043,-.043),Kt(.043,-.043),Kt(-.043,.043),Kt(.043,.043),_t(F(.078,.1,.078,$t),0,-.127,0),_t(ei(.022,.06,5,{c:16773296,glow:2.6,vary:0}),0,-.13,0)],!1),ht=Lt([_t(vi([[.215,0],[.225,.08],[.19,.2],[.1,.3],[0,.36]],9,{c:4932696,vary:.06},"none"),0,1.02,-.02),_t(wt(.3,.36,.34,9,{c:4932696,vary:.06}),0,.82,0)],{dist:.4,strength:.6,ground:null});return Zl={body:d,gear:g,head:v,hats:[y,w,x],beards:[C,P,N],arm:X,hand:I,leg:q,pick:dt,hammer:Mt,axe:ot,pack:pt,pickBack:re,ladderBack:zt,loads:$e,lantern:A,hood:ht},Zl}const S0=[8006694,3103290,3428474,9071140,6042982,2778216,8012836,5002592,6957642,3951146].map(r=>new ee(r)),A0=[5913122,2761760,11558940,10132120,14209216,8016432,3943456,12880444].map(r=>new ee(r));function ww(r){return{cloth:S0[r%S0.length],hair:A0[(r>>8)%A0.length],hat:(r>>12)%3,beard:(r>>15)%3,tall:.94+(r>>18&7)/7*.13,broad:.95+(r>>21&7)/7*.13}}const mt=(r,t,e,n)=>r.translate(t,e,n),bw={shoulderX:.37,shoulderY:2,hipX:.14,hipY:1.22,neckY:2.12};function Jl(r,t,e,n,i){return Ln(new Nf(r.map(([s,o])=>new de(s,o)),t,e,n),{smooth:!0,...i})}let Ql=null;function Sw(){if(Ql)return Ql;const r={c:15921906,vary:.06,rough:.9},t={c:11711154,vary:.07,rough:.9},e={c:4863011,vary:.08},n={c:3023128,vary:.08},i={c:8017462,vary:.08},s={c:13869438,vary:.03},o={c:12684395,vary:.03},a={c:15790320,vary:.1},l={c:11842740,vary:.08},c={c:14198336,metal:.9,rough:.35},h={c:14274480,vary:.06},u={c:11905157,vary:.07},f={dist:.5,strength:.7,ground:null},d={dist:.3,strength:.5,ground:null},p=.68,g=vi([[.37,0],[.348,.2],[.3,.42],[.262,.5]],10,r,"bottom");g.scale(1,1,p);const m=Lt([mt(ks(F(.5,.72,.3,r,.06),1.26,1.06),0,1.66,0),mt(wt(.16,.4,.17,10,{c:13816530,vary:.06,rough:.9}).scale(1,1,.56),0,1.985,0),mt(wt(.115,.16,.08,8,r),0,2.09,0),mt(g,0,.84,0),mt(wt(.377,.381,.05,10,t,!0).scale(1,1,p),0,.866,0),mt(F(.04,.2,.02,t),0,1.79,.158),mt(F(.09,.016,.02,t),0,1.83,.16),mt(F(.09,.016,.02,t),0,1.76,.16)],f),v=ei(.062,.14,4,{c:12076332,vary:.06});v.rotateX(Math.PI);const _=Lt([mt(F(.545,.085,.36,e,.015),0,1.32,0),mt(F(.085,.1,.03,c),0,1.32,.182),mt(F(.15,.17,.1,i,.03),-.24,1.2,.15),mt(F(.16,.06,.105,e,.02),-.24,1.265,.152),mt(F(.05,.2,.035,n,.01).rotateZ(.14),.23,1.2,.17),mt(F(.035,.08,.03,{c:9070660,vary:.08}).rotateZ(.14),.212,1.33,.172),mt(wt(.15,.128,.07,8,{c:12076332,vary:.06}),0,2.1,.01),mt(v,0,2.03,.152)],d),y=Lt([mt(F(.3,.38,.02,h),0,1.6,.17),mt(F(.36,.52,.02,h).rotateX(-.147),0,1.075,.234),mt(F(.56,.035,.372,u),0,1.385,0),mt(F(.028,.36,.02,u).rotateZ(-.27),.092,1.93,.166),mt(F(.028,.36,.02,u).rotateZ(.27),-.092,1.93,.166),mt(F(.15,.12,.014,u).rotateX(-.147),.07,1.1,.243)],d),b={c:7031344,vary:.08},w={c:14208176,vary:.08},M=Lt([mt(ks(F(.548,.5,.345,b,.05),1.18,1.05),0,1.63,0),mt(F(.56,.05,.358,w,.02),0,1.4,0),mt(F(.03,.46,.012,n),0,1.63,.181),...[1.5,1.63,1.76].map(G=>mt(F(.085,.024,.02,{c:14272928}),0,G,.186)),mt(F(.05,.16,.26,w,.02),-.318,1.8,0),mt(F(.05,.16,.26,w,.02),.318,1.8,0)],d),x=Lt([mt(F(.06,.94,.02,e).rotateZ(.62),0,1.66,.17),mt(F(.06,.94,.02,e).rotateZ(.62),0,1.66,-.17),mt(F(.29,.26,.13,i,.03),.25,1.2,-.22),mt(F(.3,.13,.14,e,.02),.25,1.28,-.222),mt(F(.04,.05,.02,c),.25,1.22,-.295)],d),S={c:1840659,vary:0},R=Lt([mt(wt(.085,.1,.17,7,s),0,.03,0),mt(Mn(.215,s,10,8).scale(.93,1.05,.97),0,.27,0),mt(F(.21,.11,.17,s,.04),0,.105,.07),mt(Mn(.05,o,6,5).scale(.8,1.25,1.15),0,.235,.203),mt(Mn(.05,o,5,4).scale(.45,1,.75),-.198,.26,-.01),mt(Mn(.05,o,5,4).scale(.45,1,.75),.198,.26,-.01),mt(F(.05,.04,.02,S),-.078,.3,.188),mt(F(.05,.04,.02,S),.078,.3,.188),mt(F(.09,.017,.02,{c:9065542,vary:0}),0,.152,.18)],{dist:.4,strength:.6,ground:null}),E=()=>{const G=vi([[.213,0],[.223,.1],[.19,.2],[.1,.258],[0,.27]],10,a,"none");return G.scale(.95,1,1).rotateX(-.36),mt(G,0,.292,-.012)},C=()=>mt(F(.3,.17,.11,a,.03),0,.2,-.15),L=Lt([E(),C()],d),P=Oy([[0,.3,-.2],[0,.16,-.26],[0,0,-.245],[0,-.14,-.215]],G=>.062-G*.034,6,a),U=Lt([E(),C(),P,mt(wt(.05,.05,.035,6,{c:8010282}),0,.165,-.258)],d),N=Lt([mt(F(.34,.18,.12,a,.03),0,.25,-.14),mt(F(.05,.15,.2,a,.02),-.188,.275,-.05),mt(F(.05,.15,.2,a,.02),.188,.275,-.05)],d),X=Lt([E(),C(),mt(Mn(.088,a,6,5),0,.4,-.2),mt(Yi(.06,.016,7,4,l).rotateX(Math.PI/2),0,.4,-.15)],d),I=[E(),C()];for(let G=0;G<6;G++)I.push(mt(Mn(.062-G*.005,G%2?l:a,5,4).scale(1,1.15,.9),0,.2-G*.092,-.235+G*.006));I.push(mt(wt(.035,.035,.04,5,{c:12076332}),0,-.35,-.2));const q=Lt(I,d),Y=()=>[mt(F(.088,.028,.03,a).rotateZ(-.12),-.08,.345,.184),mt(F(.088,.028,.03,a).rotateZ(.12),.08,.345,.184)],J=()=>[mt(F(.14,.036,.03,a,.01),0,.183,.198),mt(F(.04,.06,.03,a,.01).rotateZ(.3),-.078,.158,.19),mt(F(.04,.06,.03,a,.01).rotateZ(-.3),.078,.158,.19)],dt=Lt(Y(),!1),it=Lt([...Y(),...J()],!1),Mt=Lt([...Y(),...J(),mt(Mn(.135,a,7,5).scale(1,.82,.8),0,.1,.085),mt(F(.05,.16,.14,a,.02),-.178,.19,.03),mt(F(.05,.16,.14,a,.02),.178,.19,.03)],d),K={c:14269810,vary:.1},ot=wa(wt(.47,.5,.032,12,K),.012,5),H=[mt(ot,0,.405,0),mt(vi([[.222,0],[.208,.1],[.13,.172],[0,.19]],10,K,"none"),0,.41,0),mt(wt(.224,.228,.045,10,{c:6961706,vary:.06},!0),0,.44,0)];for(const G of H)G.translate(0,-.4,0).rotateX(-.14).translate(0,.4,-.01);const pt=Lt(H,{dist:.4,strength:.6,ground:null}),at={c:5923400,vary:.08},Et=F(.018,.24,.06,{c:11883822,vary:.06});Et.rotateZ(-.45).rotateX(-.3);const re=[mt(vi([[.224,0],[.238,.05],[.214,.13],[.11,.186],[0,.192]],10,at,"none"),0,.37,0),mt(Yi(.226,.026,10,5,{c:4739128,vary:.08}),0,.376,0),mt(Et,.19,.5,-.06)];for(const G of re)G.translate(0,-.37,0).rotateX(-.2).translate(0,.375,-.012);const kt=Lt(re,{dist:.4,strength:.6,ground:null}),Bt=[mt(vi([[.226,0],[.236,.07],[.205,.17],[.1,.235],[0,.245]],10,h,"none").scale(.96,1,1),0,.3,0),Jl([[.212,.14],[.226,.3]],8,1.15,Math.PI*2-2.3,h).scale(.96,1,1),mt(Mn(.05,u,5,4),0,.17,-.21),mt(F(.05,.15,.02,u).rotateZ(.35),-.04,.09,-.215),mt(F(.05,.15,.02,u).rotateZ(-.35),.04,.09,-.215)];Bt[0].translate(0,-.3,0).rotateX(-.3).translate(0,.3,-.012);const Ot=Lt(Bt,{dist:.4,strength:.6,ground:null}),zt=Lt([mt(Mn(.105,r,7,5),0,-.01,0),mt(wt(.1,.086,.44,7,r),0,-.23,0),mt(wt(.098,.098,.065,7,t),0,-.46,0)],d),ce=Lt([mt(wt(.072,.058,.38,7,s).rotateX(-.13),0,-.66,.024),mt(Mn(.08,s,7,5).scale(.85,1.2,1),0,-.915,.055),mt(F(.04,.075,.045,o,.012),0,-.905,.118)],!1),le={c:15790320,vary:.06,rough:.95},Be=Lt([mt(wt(.128,.108,.5,7,le),0,-.25,0),mt(wt(.108,.088,.44,7,le),0,-.7,0),mt(F(.14,.11,.02,{c:12105912,vary:.06}),0,-.53,.103)],!1),Te=Lt([mt(wt(.104,.098,.26,7,e),0,-.99,0),mt(wt(.118,.11,.065,7,i),0,-.87,0),mt(F(.2,.13,.36,e,.04),0,-1.15,.07),mt(F(.212,.036,.378,n),0,-1.2,.07)],d),qe={c:2894899,vary:.08,rough:.95},Ye={c:2039589,vary:.08,rough:.95},an=wa(Jl([[.45,.76],[.42,1.2],[.39,1.7],[.365,2.02]],8,Math.PI-.86,1.72,qe),.014,9);an.scale(1,1,.64);const un=Lt([an,mt(wt(.19,.47,.27,10,qe).scale(1,1,.6),0,1.955,0),mt(F(.07,.07,.03,{c:9080728,metal:.8,rough:.4}),0,2.03,.13)],f),Qe=ei(.105,.4,6,Ye);Qe.rotateX(-2.55);const O=Lt([mt(vi([[.252,0],[.24,.1],[.17,.185],[0,.215]],10,qe,"none"),0,.37,-.02),mt(Jl([[.235,-.07],[.262,.1],[.262,.3],[.252,.372]],8,.82,Math.PI*2-1.64,qe),0,0,-.02),mt(Jl([[.262,.345],[.268,.395]],5,-.82,1.64,Ye),0,0,-.02),mt(Qe,0,.36,-.3)],{dist:.4,strength:.65,ground:null}),mn={c:9318180,vary:.07},ke=Lt([mt(vi([[.2,.05],[.226,.15],[.222,.272]],10,mn,"none").scale(.95,1,.99),0,0,0),mt(Mn(.06,mn,6,5).scale(.85,1.2,1.1),0,.225,.2)],!1),De=vi([[.028,0],[.033,.3],[.06,.56],[.086,.76],[.078,.87],[.03,.91]],7,{c:9071174,vary:.1}),vt=[];for(let G=0;G<6;G++){const ht=G/6*Math.PI*2,W=.68+G%2*.13;vt.push(mt(F(.03,.03,.03,{c:6975610,metal:.85,rough:.4}),Math.cos(ht)*.08,W,Math.sin(ht)*.08))}const $e=[De,...vt];for(const G of $e)G.rotateX(1.3).translate(0,-.915-.027,.055-.096);const $t=Lt($e,!1),Kt={c:8154710,vary:.12},k={c:15905306,metal:.9,rough:.3,glow:.18},A=Lt([mt(Mn(.3,Kt,8,6).scale(1,1.2,.8),0,1.62,-.4),mt(F(.2,.18,.02,{c:6247492,vary:.08}).rotateZ(.2),.06,1.56,-.645),mt(wt(.09,.15,.14,7,Kt),0,2,-.4),mt(Yi(.09,.018,7,4,{c:5917236}),0,1.96,-.4),mt(F(.08,.05,.08,k),-.03,2.08,-.4),mt(F(.07,.06,.05,k).rotateZ(.5),.05,2.07,-.38),mt(F(.05,.96,.02,{c:5917236}).rotateZ(-.6),0,1.68,.172)],{dist:.4,strength:.55,ground:null});return Ql={body:m,trim:_,overs:[y,M,x],head:R,hairs:[L,U,N,X,q],faces:[dt,it,Mt],hats:[pt,kt,Ot],arm:zt,hand:ce,leg:Be,boot:Te,cloak:un,cowl:O,mask:ke,cudgel:$t,sack:A},Ql}const E0=[9075290,6188618,8017216,5136500,10127978,7622730,6318170,9071162].map(r=>new ee(r)),T0=[5913122,2761760,9067052,10132120,8016432,12884564].map(r=>new ee(r)),R0=[4866104,5917242,4080704,5523004].map(r=>new ee(r)),k0=[3881014,4207916,3095098,4471358].map(r=>new ee(r)),Aw=new ee(2762790);function Ew(r,t=!1){const e=(r>>24&1)===1,n=r>>12&3,i=n===0?-1:n===1?0:e?2:1;let s=e?3+(r>>14&1):(r>>14&3)%3;s===3&&i>=0&&(s=4);const o=.95+(r>>16&7)/7*.1;return{cloth:t?k0[r%k0.length]:E0[r%E0.length],hair:T0[(r>>8)%T0.length],legs:t?Aw:R0[(r>>26)%R0.length],locks:s,face:e?0:[0,1,2,0][r>>20&3],hat:i,over:(r>>22&3)-1,tall:e?o-.035:o,broad:e?.9+(r>>28&3)/3*.06:.98+(r>>28&3)/3*.09}}const kr=1<<17,C0=kr-1,iu=kr*3;class L0{constructor(t){this.w=t}keys=new Int32Array(kr);stamp=new Uint32Array(kr);g=new Float32Array(kr);parent=new Int32Array(kr);closed=new Uint8Array(kr);gen=0;heap=new Int32Array(iu);heapF=new Float32Array(iu);heapN=0;nx=new Int32Array(24);ny=new Int32Array(24);nz=new Int32Array(24);nc=new Float32Array(24);busy=new Set;head=2;noTall=new Set;lastNodes=0;totalNodes=0;searches=0;fits(t,e,n){if(t<0||n<0||t>=lt||n>=Dt||e<1||e>=Pe-1)return!1;const i=this.w;return ge[i.get(t,e,n)]===1&&ge[i.get(t,e+1,n)]===1}floor(t,e,n){const i=this.w.get(t,e-1,n);return ae[i]===1||nn[i]===1}stands(t,e,n){return this.fits(t,e,n)&&(this.floor(t,e,n)||nn[this.w.get(t,e,n)]===1)}canRig(t,e,n){const i=this.w,s=i.get(t,e,n);return!ge[s]||(s&127)!==ye&&(s&127)!==Li?!1:ae[i.get(t+1,e,n)]===1||ae[i.get(t-1,e,n)]===1||ae[i.get(t,e,n+1)]===1||ae[i.get(t,e,n-1)]===1}steps(t,e,n,i){const s=this.w;let o=0;const a=s.get(t,e,n),l=s.get(t,e-1,n),c=ae[l]===1||nn[l]===1,h=nn[a]===1,u=As(l)?fl(l):-1;let f=0;for(let d=0;d<4;d++){const p=t+jl[d],g=n+tc[d];if(p<0||g<0||p>=lt||g>=Dt)continue;const m=s.get(p,e,g),v=s.get(p,e+1,g);if(ge[m]){const _=s.get(p,e-1,g);if(ge[v]&&(ae[_]||nn[_]||nn[m]))f|=1<<d,this.nx[o]=p,this.ny[o]=e,this.nz[o]=g,this.nc[o++]=1;else if(ge[_]&&c){const y=s.get(p,e-2,g);if(ae[y]||nn[y]||nn[_]){const b=As(y)||u>=0&&aa[u]===-jl[d]&&la[u]===-tc[d];this.nx[o]=p,this.ny[o]=e-1,this.nz[o]=g,this.nc[o++]=b?Fi.stairs:Fi.down}else i&&ge[v]&&this.canRig(p,e-1,g)&&(this.nx[o]=p,this.ny[o]=e,this.nz[o]=g,this.nc[o++]=Fi.newRung)}}else if(ae[m]&&ge[v]&&ge[s.get(p,e+2,g)]&&(c||h)){const _=As(m);this.nx[o]=p,this.ny[o]=e+1,this.nz[o]=g,this.nc[o++]=_?Fi.stairs:Fi.up}}if(c)for(let d=0;d<4;d++){const p=d+1&3;if(!(f&1<<d)||!(f&1<<p))continue;const g=t+jl[d]+jl[p],m=n+tc[d]+tc[p],v=s.get(g,e-1,m);ge[s.get(g,e,m)]&&ge[s.get(g,e+1,m)]&&(ae[v]||nn[v])&&(this.nx[o]=g,this.ny[o]=e,this.nz[o]=m,this.nc[o++]=Fi.diag)}if(e+2<Pe&&ge[s.get(t,e+2,n)]&&(h||nn[s.get(t,e+1,n)]?(this.nx[o]=t,this.ny[o]=e+1,this.nz[o]=n,this.nc[o++]=Fi.rung):i&&this.canRig(t,e,n)&&(this.nx[o]=t,this.ny[o]=e+1,this.nz[o]=n,this.nc[o++]=Fi.newRung)),e>1){if(nn[l])this.nx[o]=t,this.ny[o]=e-1,this.nz[o]=n,this.nc[o++]=Fi.rung;else if(h&&ge[l]){const d=s.get(t,e-2,n);ae[d]||nn[d]?(this.nx[o]=t,this.ny[o]=e-1,this.nz[o]=n,this.nc[o++]=Fi.rung):i&&this.canRig(t,e-1,n)&&(this.nx[o]=t,this.ny[o]=e-1,this.nz[o]=n,this.nc[o++]=Fi.newRung)}}return this.head>2?this.tallOnly(t,e,n,o):o}tallOnly(t,e,n,i){const s=this.w;let o=0;for(let a=0;a<i;a++){const l=this.nx[a],c=this.ny[a],h=this.nz[a];l===t&&h===n||this.noTall.size>0&&this.noTall.has(l+(h<<8)+c*65536)||ae[s.get(l,c-1,h)]&&ge[s.get(l,c+2,h)]&&(c>e&&!ge[s.get(t,e+3,n)]||c<e&&!ge[s.get(l,e+2,h)]||l!==t&&h!==n&&(!ge[s.get(l,e+2,n)]||!ge[s.get(t,e+2,h)])||(this.nx[o]=l,this.ny[o]=c,this.nz[o]=h,this.nc[o++]=this.nc[a]))}return o}canStep(t,e,n,i,s,o){const a=this.steps(t,e,n,!0);for(let l=0;l<a;l++)if(this.nx[l]===i&&this.ny[l]===s&&this.nz[l]===o)return!0;return!1}rungFor(t,e,n,i,s,o){const a=this.w;if(i===t&&o===n){if(s>e)return nn[a.get(t,e,n)]||nn[a.get(t,e+1,n)]?-1:t+(n<<8)+e*65536;const c=a.get(i,s,o);if(nn[c])return-1;const h=a.get(i,s-1,o);return ae[h]||nn[h]?-1:i+(o<<8)+s*65536}const l=a.get(i,s-1,o);return ae[l]||nn[l]||nn[a.get(i,s,o)]?-1:i+(o<<8)+(s-1)*65536}slot(t){let e=Math.imul(t,2654435761)>>>15&C0;const n=this.gen;for(;this.stamp[e]===n&&this.keys[e]!==t;)e=e+1&C0;return e}push(t,e){if(this.heapN>=iu)return!1;let n=this.heapN++;const i=this.heapF,s=this.heap;for(;n>0;){const o=n-1>>1;if(i[o]<=t)break;i[n]=i[o],s[n]=s[o],n=o}return i[n]=t,s[n]=e,!0}pop(){const t=this.heapF,e=this.heap,n=e[0],i=--this.heapN;if(i>0){const s=t[i],o=e[i];let a=0;for(;;){let l=a*2+1;if(l>=i||(l+1<i&&t[l+1]<t[l]&&l++,t[l]>=s))break;t[a]=t[l],e[a]=e[l],a=l}t[a]=s,e[a]=o}return n}find(t,e,n,i,s,o,a=-1,l=0,c=0,h=!1){this.gen++,this.gen>4294967280&&(this.stamp.fill(0),this.gen=1),this.heapN=0,this.searches++;const u=this.gen,f=a>=0,d=(w,M,x)=>{if(!f)return 0;const S=Math.abs(w-a),R=Math.abs(x-c),E=Math.abs(M-l);return Math.max(S,R)+.42*Math.min(S,R)+E*1.1-3},p=this.slot(t+(n<<8)+e*65536);this.stamp[p]=u,this.keys[p]=t+(n<<8)+e*65536,this.g[p]=0,this.parent[p]=-1,this.closed[p]=0;const g=d(t,e,n),m=f&&h?Math.max(0,g)*1.5+30:1/0;this.push(g,p);let v=0,_=1;const y=this.busy,b=y.size>0;for(;this.heapN>0;){const w=this.pop();if(this.closed[w])continue;this.closed[w]=1;const M=this.keys[w],x=M&255,S=M>>8&255,R=M>>16,E=i(x,R,S);if(E!==0){const P=[];for(let U=w;this.parent[U]>=0;U=this.parent[U])P.push(this.keys[U]);return P.reverse(),this.lastNodes=v,this.totalNodes+=v,{path:P,token:E,cost:this.g[w]}}if(++v>o)break;const C=this.g[w],L=this.steps(x,R,S,s);for(let P=0;P<L;P++){const U=this.nx[P]+(this.nz[P]<<8)+this.ny[P]*65536,N=C+this.nc[P]+(b&&y.has(U)?Fi.crowd:0),X=N+d(this.nx[P],this.ny[P],this.nz[P]);if(X>m)continue;const I=this.slot(U);if(this.stamp[I]===u){if(this.closed[I]||this.g[I]<=N)continue}else{if(++_>kr*.7)continue;this.stamp[I]=u,this.keys[I]=U,this.closed[I]=0}if(this.g[I]=N,this.parent[I]=w,!this.push(X,I))break}}return this.lastNodes=v,this.totalNodes+=v,null}pathTo(t,e,n,i,s,o,a,l=3e4,c=!1){const h=a?(u,f,d)=>Math.abs(u-i)<=1&&Math.abs(d-o)<=1&&s-f>=-1&&s-f<=2&&!(u===i&&d===o&&(s===f||s===f+1))?1:0:(u,f,d)=>u===i&&f===s&&d===o?1:0;return this.find(t,e,n,h,!1,l,i,s,o)??(c?this.find(t,e,n,h,!0,l,i,s,o):null)}nearestStand(t,e,n,i=6){for(let s=0;s<=i;s++)for(let o=0;o<=s;o++)for(const a of o===0?[0]:[o,-o])for(let l=-s;l<=s;l++)for(let c=-s;c<=s;c++)if(Math.max(Math.abs(c),Math.abs(l),o)===s&&this.stands(t+c,e+a,n+l))return[t+c,e+a,n+l];return null}}const jl=[1,0,-1,0],tc=[0,1,0,-1];class Tw{a;constructor(t){this.a=t|0}next(){this.a=this.a+1831565813|0;let t=Math.imul(this.a^this.a>>>15,1|this.a);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}int(t){return Math.floor(this.next()*t)}pick(t){return t[this.int(t.length)]}get state(){return this.a}set state(t){this.a=t|0}}function Ei(r,t,e,n){let i=Math.imul(r|0,374761393)^Math.imul(t|0,668265263)^Math.imul(e|0,1274126177)^Math.imul(n|0,2246822519)|0;return i=Math.imul(i^i>>>13,1274126177),i^=i>>>16,(i>>>0)/4294967296}function Ee(r,t,e){let n=Math.imul(r|0,374761393)^Math.imul(t|0,668265263)^Math.imul(e|0,2246822519)|0;return n=Math.imul(n^n>>>13,1274126177),n^=n>>>16,(n>>>0)/4294967296}const nl=r=>r*r*(3-2*r);function Rw(r,t,e){const n=Math.floor(r),i=Math.floor(t),s=nl(r-n),o=nl(t-i),a=Ee(n,i,e),l=Ee(n+1,i,e),c=Ee(n,i+1,e),h=Ee(n+1,i+1,e);return a+(l-a)*s+(c-a)*o+(a-l-c+h)*s*o}function kw(r,t,e,n){const i=Math.floor(r),s=Math.floor(t),o=Math.floor(e),a=nl(r-i),l=nl(t-s),c=nl(e-o),h=Ei(i,s,o,n),u=Ei(i+1,s,o,n),f=Ei(i,s+1,o,n),d=Ei(i+1,s+1,o,n),p=Ei(i,s,o+1,n),g=Ei(i+1,s,o+1,n),m=Ei(i,s+1,o+1,n),v=Ei(i+1,s+1,o+1,n),_=h+(u-h)*a,y=f+(d-f)*a,b=p+(g-p)*a,w=m+(v-m)*a,M=_+(y-_)*l,x=b+(w-b)*l;return M+(x-M)*c}function di(r,t,e,n=4){let i=0,s=.5,o=0;for(let a=0;a<n;a++)i+=Rw(r,t,e+a*131)*s,o+=s,r*=2.03,t*=2.03,s*=.5;return i/o}function ec(r,t,e,n,i=2){let s=0,o=.5,a=0;for(let l=0;l<i;l++)s+=kw(r,t,e,n+l*131)*o,a+=o,r*=2.03,t*=2.03,e*=2.03,o*=.5;return s/a}const Cw=(r,t,e)=>r<t?t:r>e?e:r,xn=(r,t,e)=>{const n=Cw((e-r)/(t-r),0,1);return n*n*(3-2*n)},Jo=mi.span+Math.max(mi.pillar,mi.bigPillar),Zs=Jo*2,zi=Zs*2+1;class Lw{constructor(t,e){this.world=t,this.host=e}pending=new Set;loose=new Map;falling=[];reach=new Int8Array(zi*zi);lastFall=-100;fallen=0;get busy(){return this.pending.size>0||this.loose.size>0||this.falling.length>0}disturb(t,e,n){this.pending.add(rt(t,e,n))}judge(t,e,n,i){if(e<1||e>=Pe)return;const s=this.world,o=this.reach;let a=!1;for(let l=0;l<zi;l++){const c=n-Zs+l;for(let h=0;h<zi;h++){const u=t-Zs+h,f=l*zi+h;if(u<0||c<0||u>=lt||c>=Dt){o[f]=mi.span;continue}const d=s.get(u,e,c);if(!ae[d]){o[f]=-2;continue}const p=s.get(u,e-1,c);ae[p]?o[f]=Xn(p)===Yn?mi.span+mi.pillar:ja(p)&&this.wholePillar(u,e-1,c,p)?mi.span+mi.bigPillar:mi.span:tl[d]&&Tm[p]?o[f]=mi.span:(o[f]=-1,a=!0)}}if(a){for(let l=Jo;l>=1;l--)for(let c=0;c<zi;c++)for(let h=0;h<zi;h++)if(o[c*zi+h]===l)for(let u=-1;u<=1;u++){const f=c+u;if(!(f<0||f>=zi))for(let d=-1;d<=1;d++){const p=h+d;if(p<0||p>=zi)continue;const g=f*zi+p;o[g]>-2&&o[g]<l-1&&(o[g]=l-1)}}for(let l=Zs-Jo;l<=Zs+Jo;l++)for(let c=Zs-Jo;c<=Zs+Jo;c++)o[l*zi+c]===-1&&i(t-Zs+c,n-Zs+l)}}wholePillar(t,e,n,i){const s=i&3,o=t-(s&1),a=n-(s>>1),l=this.world;return Xn(l.get(o,e,a))===on&&Xn(l.get(o+1,e,a))===on+1&&Xn(l.get(o,e,a+1))===on+2&&Xn(l.get(o+1,e,a+1))===on+3}unheld(t,e,n,i){this.judge(t,e,n,i)}holds(t,e,n){let i=!0;return this.judge(t,e,n,(s,o)=>{s===t&&o===n&&(i=!1)}),i}land(t,e,n,i){const s=this.world;for(;;){const l=s.get(t,e,n),c=l&127;if(e>=Pe-1||!(ae[l]||Ke(l)&&(c===Fr||c===mr)))break;e++}const o=s.get(t,e,n),a=i===Is||i===Ns||i===xr||i===Or?i:fr;s.set(t,e,n,a),this.host.onLand(t,e,n,a,ff(o))}tick(t,e){const n=this.world;if(this.pending.size>0){let s=48;for(const o of this.pending){this.pending.delete(o);const a=Xt(o),l=Jt(o),c=qt(o);for(let h=l;h<=l+1;h++)this.judge(a,h,c,(u,f)=>{const d=rt(u,h,f);if(!this.loose.has(d)){const p=Math.max(Math.abs(u-a),Math.abs(f-c));this.loose.set(d,t+mi.delay+this.host.random()*mi.jitter+p*.05)}});if(--s<=0)break}}if(this.loose.size>0)for(const[s,o]of this.loose){if(o>t)continue;this.loose.delete(s);const a=Xt(s),l=Jt(s),c=qt(s),h=n.get(a,l,c);if(!ae[h]||this.holds(a,l,c))continue;const u=t-this.lastFall>2.5;if(this.lastFall=t,this.fallen++,n.set(a,l,c,ye|gn),this.host.onFall(a,l,c,u),this.falling.length>=mi.maxFalling){let f=l-1;for(;f>0&&!ae[n.get(a,f-1,c)];)f--;this.land(a,f,c,h)}else this.falling.push({x:a,z:c,y:l,oy:l,vy:0,id:h})}const i=this.falling;for(let s=i.length-1;s>=0;s--){const o=i[s];o.oy=o.y,o.vy+=mi.gravity*e;let a=o.y-o.vy*e,l=-1;for(let c=Math.ceil(o.y)-1;c>=Math.floor(a);c--){const h=n.get(o.x,c,o.z),u=h&127;if(c<0||!Ke(h)||ae[h]||u===Fr||u===mr){l=c+1;break}}l>=0?(a=l,i[s]=i[i.length-1],i.pop(),this.land(o.x,l,o.z,o.id)):o.y=a}}reset(){this.pending.clear(),this.loose.clear(),this.falling.length=0}}const pf=0,rs=1,Pw=2,Fc=4,cn=bt/Fc+1,ua=128,il=70,Bf=226,Dw=104,Iw=58,Nw=135,Uw=1.6,nc=31,P0=50,mf=[{x:163,z:138,w:3},{x:91,z:139,w:3}],Fw=At,zw=ne+11,D0=0,su=1,I0=2,N0=3;function Ow(r,t){let e=1;for(const[n,i,s]of t){let o=r-n;for(;o>Math.PI;)o-=Math.PI*2;for(;o<-Math.PI;)o+=Math.PI*2;e+=s*Math.exp(-(o*o)/(i*i))}return e}class Bw{constructor(t){this.seed=t,this.shape()}height=new Uint16Array(lt*Dt);mount=new Uint8Array(lt*Dt);road=new Uint8Array(lt*Dt);cover=new Uint8Array(lt*Dt);drop=new Uint8Array(lt*Dt);flora=new Uint8Array(lt*Dt);shell=new Uint16Array(lt*Dt);colLo=new Uint16Array(te*ve);colHi=new Uint16Array(te*ve);fCave=new Float32Array(cn*cn*cn);fCoal=new Float32Array(cn*cn*cn);fIron=new Float32Array(cn*cn*cn);fGold=new Float32Array(cn*cn*cn);rCave=new Float32Array(cn);rCoal=new Float32Array(cn);rIron=new Float32Array(cn);rGold=new Float32Array(cn);roadZ(t){const e=Math.abs(t-At),n=Math.max(0,e-10)/118;return Math.round(el+66*Math.pow(n,1.3)+Math.sin(t/13)*2.2*xn(24,60,e))}rise(t,e,n){const i=this.seed,s=t-ua,o=e-il,a=Math.hypot(s/Dw,o/(o<0?Iw:Nw)),l=Math.atan2(s,o),c=(di(t/46,e/46,i+11,3)-.5)*.2*xn(.1,.5,a),h=a/Ow(l,n)+c;if(h>=1)return 0;let u=Bf*Math.pow(1-h,Uw);const f=10+4*di(t/70,e/70,i+57,2),d=di(t/55,e/55,i+53,2)*f*2,p=(u+d)/f,g=Math.floor(p),m=(g+xn(.5,1,p-g))*f-d,v=.8*xn(.04,.2,h)*(1-.7*xn(150,205,u));u+=(m-u)*v;const _=1-Math.abs(di(t/30,e/30,i+23,4)*2-1);return u+=(_-.55)*9*xn(.03,.2,h)*xn(0,.12,1-h),u+=(di(t/7,e/7,i+31,2)-.5)*3.5*xn(0,.1,1-h)*xn(.02,.1,h),Math.max(0,u)}shape(){const t=this.seed,e=this.height,n=this.mount,i=this.road,s=this.cover,o=[[.55,.26,.17],[-.55,.26,.17]];for(let u=0;u<4;u++){const f=u%2?1:-1;o.push([f*(1.25+.55*(u>>1)+.3*Ee(u,3,t+5)),.2+.12*Ee(u,5,t+5),.08+.09*Ee(u,7,t+5)])}const a=new Int16Array(lt);for(let u=0;u<lt;u++)a[u]=this.roadZ(u);for(let u=0;u<Dt;u++)for(let f=0;f<lt;f++){const d=u*lt+f,p=f-At,g=Math.min(f,u,lt-1-f,Dt-1-u),m=Math.abs(u-a[f]);let v=this.rise(f,u,o);if(u>=ne){const y=nc+(u-ne)*1.25,b=Math.abs(p)-y;b<=0?v=0:v*=xn(0,2.5+Math.min(12,(u-ne)*.22),b),v*=xn(3.5,9,m)}else Math.abs(p)<=nc&&u>=ne-7&&(v=Math.max(v,P0+(ne-1-u)*1.3+Math.floor(di(f/9,u/5,t+13,2)*4)));g<12&&(v=Math.min(v,Math.max(0,(g-5)*3)));let _;if(v>=1)n[d]=1,_=Math.min(Pe-8,et+Math.round(v));else{const y=Math.hypot(f-Fw,u-zw),b=di(f/34,u/34,t+41,3);let w=Math.max(0,b-.4)*24*xn(168,206,u);w+=Math.max(0,di(f/15,u/15,t+43,2)-.55)*5*xn(160,180,u),w*=xn(3,10,m)*xn(2,14,g)*xn(20,34,y),_=et+Math.round(w),m<=1&&(i[d]=1)}e[d]=_}for(let u=At-nc;u<=At+nc;u++){if(Math.abs(u-At)<15)continue;const d=di(u/4.5,.5,t+19,2);if(d<.56)continue;const p=Math.round((.25+.75*Ee(Math.floor(u/4),1,t+21))*P0*.5*xn(.56,.68,d));for(let g=0;g<3;g++){const m=Math.round(p*[1,.55,.22][g]);if(m<1)break;const v=(ne+g)*lt+u;e[v]=Math.max(e[v],et+m),n[v]=1}}const l=this.drop;for(let u=0;u<Dt;u++)for(let f=0;f<lt;f++){const d=u*lt+f,p=e[d];let g=p;f>0&&(g=Math.min(g,e[d-1])),f<lt-1&&(g=Math.min(g,e[d+1])),u>0&&(g=Math.min(g,e[d-lt])),u<Dt-1&&(g=Math.min(g,e[d+lt])),l[d]=Math.min(255,p-g)}const c=new Uint16Array(lt*Dt),h=5;for(let u=0;u<Dt;u++)for(let f=0;f<lt;f++){let d=65535;for(let p=Math.max(0,f-h);p<=Math.min(lt-1,f+h);p++)d=Math.min(d,e[u*lt+p]);c[u*lt+f]=d}for(let u=0;u<Dt;u++)for(let f=0;f<lt;f++){let d=65535;for(let p=Math.max(0,u-h);p<=Math.min(Dt-1,u+h);p++)d=Math.min(d,c[p*lt+f]);this.shell[u*lt+f]=d}for(let u=0;u<Dt;u++)for(let f=0;f<lt;f++){const d=u*lt+f,p=e[d]-et;if(!n[d]){s[d]=i[d]?N0:su;continue}const g=p-(118+(di(f/30,u/30,t+61,2)-.5)*52);g>0&&l[d]<=3+g*.22?s[d]=I0:l[d]<=2&&p<92+di(f/40,u/40,t+63,2)*40&&di(f/16,u/16,t+67,2)+(1-p/120)*.42>.44?s[d]=su:s[d]=D0}this.plant();for(let u=0;u<ve;u++)for(let f=0;f<te;f++){let d=65535,p=0;for(let g=u*bt;g<u*bt+bt;g++)for(let m=f*bt;m<f*bt+bt;m++){const v=this.height[g*lt+m];let _=v-1;m>0&&(_=Math.min(_,this.height[g*lt+m-1])),m<lt-1&&(_=Math.min(_,this.height[g*lt+m+1])),g>0&&(_=Math.min(_,this.height[(g-1)*lt+m])),g<Dt-1&&(_=Math.min(_,this.height[(g+1)*lt+m])),_<d&&(d=_),v>p&&(p=v)}this.colLo[u*te+f]=d,this.colHi[u*te+f]=p}}plant(){const t=this.seed,e=this.height,n=this.mount,i=this.cover,s=this.flora,o=(a,l)=>{if(a<2||l<2||a>=lt-2||l>=Dt-2)return!1;const c=l*lt+a;if(i[c]!==su||Math.hypot(a-At,l-el)<8||Math.abs(l-this.roadZ(a))<=3||l<ne+16&&Math.abs(a-At)<=7||l<ne+32&&Math.abs(a-(At+2+(l-ne)*.16))<=4)return!1;for(const h of mf)if(l<=ne+13&&Math.abs(a-(h.x+h.w/2))<=7)return!1;return!0};for(let a=0;a<Dt;a++)for(let l=0;l<lt;l++){if(!o(l,a))continue;const c=a*lt+l,h=e[c]-et,u=Math.floor(l/3),f=Math.floor(a/3),d=u*3+Math.floor(Ee(u,f,t+71)*3),p=f*3+Math.floor(Ee(u,f,t+73)*3),g=xn(.46,.7,di(l/24,a/24,t+75,3));let m=.03+.8*g;n[c]&&(m=h>70?0:.34*(1-h/80));const v=Math.hypot((l-At)/1.6,a-(ne+14));if(!n[c]&&v>14&&v<34&&(m=Math.max(m,.42)),l===d&&a===p&&Ee(u,f,t+77)<m){const w=n[c]||Ee(l,a,t+79)<xn(215,150,a)*.8+.1?0:Ee(l,a,t+81)<.13?2:1,M=Math.floor(Ee(l,a,t+83)*3);s[c]=1+w*3+M;continue}const _=Ee(l,a,t+85),y=.012+.05*di(l/12,a/12,t+87,2)+.06*g;_<y&&(s[c]=16+Math.floor(Ee(l,a,t+89)*8))}}outdoors(t,e,n){return t<0||n<0||t>=lt||n>=Dt?!0:e>=this.height[n*lt+t]}heightAt(t,e){return t<0||e<0||t>=lt||e>=Dt?et:this.height[e*lt+t]}kindOf(t,e,n){const i=e*bt,s=n*te+t;return i>this.colHi[s]?rs:i+bt-1<this.colLo[s]?pf:Pw}caveLevel(t){const e=et-t;let n=.745;for(const i of Hw){const s=Math.abs(e-i)/28;s<1&&(n=Math.min(n,.745-.06*(1-s*s)))}return t<70&&(n=Math.min(n,.64+(t-Uc)*.0014)),n}fill(t,e,n,i){const s=t*bt,o=e*bt,a=n*bt,l=this.seed,c=o+bt-1,h=n*te+t;if(o>this.colHi[h]){i.fill(ye);return}const u=o<et-40&&c>=Uc+4,f=o<et-110,d=this.fCave,p=this.fCoal,g=this.fIron,m=this.fGold;for(let L=0,P=0;L<cn;L++){const U=a+L*Fc;for(let N=0;N<cn;N++){const X=o+N*Fc;for(let I=0;I<cn;I++,P++){const q=s+I*Fc;u&&(d[P]=ec(q/34,X/19,U/34,l+101,2)),p[P]=ec(q/11,X/7,U/11,l+201,2),g[P]=ec(q/13,X/9,U/13,l+301,2),f&&(m[P]=ec(q/10,X/8,U/10,l+401,2))}}}const v=this.rCave,_=this.rCoal,y=this.rIron,b=this.rGold,w=(L,P,U,N,X,I)=>{let q=(N*cn+U)*cn;for(let Y=0;Y<cn;Y++,q++){const J=L[q]+(L[q+cn]-L[q])*X,dt=q+cn*cn,it=L[dt]+(L[dt+cn]-L[dt])*X;P[Y]=J+(it-J)*I}},M=this.height,x=this.mount,S=this.cover,R=this.drop,E=this.shell,C=this.flora;for(let L=0;L<bt;L++){const P=o+L,U=L>>2,N=(L&3)*.25,X=et-P,I=u&&P<et-40?this.caveLevel(P):2,q=.72+.03*xn(450,900,X),Y=X<12?2:.735-.02*xn(100,500,X),J=X<110||!f?2:.775-.045*xn(110,900,X),dt=X<90;for(let it=0;it<bt;it++){const Mt=a+it,K=it>>2,ot=(it&3)*.25;I<2&&w(d,v,U,K,N,ot),w(p,_,U,K,N,ot),Y<2&&w(g,y,U,K,N,ot),J<2&&w(m,b,U,K,N,ot);let H=(L*bt+it)*bt;for(let pt=0;pt<bt;pt++,H++){const at=s+pt,Et=Mt*lt+at,re=M[Et];if(P>=re){const le=P===re?C[Et]:0;i[H]=le===0?ye:le<16?Ci:Li;continue}if(P<Uc){i[H]=wo;continue}const kt=re-1-P,Bt=S[Et];if(Bt===I0){if(kt<Math.max(1,Math.min(6,R[Et]))){i[H]=ka;continue}}else if(Bt!==D0){if(kt===0){i[H]=Bt===N0?bo:ur;continue}if(kt<=(x[Et]?1:3)){i[H]=go;continue}}if(kt<=5||P>=E[Et]-5){i[H]=yi;continue}const Ot=pt>>2,zt=(pt&3)*.25;if(I<2&&kt>12){const le=v[Ot]+(v[Ot+1]-v[Ot])*zt;if(le>I-.03&&!(dt&&Math.abs(at-At)<48&&Math.abs(Mt-(ne-30))<56)){if(le>I){i[H]=Gi;continue}if(Ei(at,P,Mt,l+77)<.14){i[H]=Or;continue}}}let ce=yi;J<2&&b[Ot]+(b[Ot+1]-b[Ot])*zt>J?ce=xr:Y<2&&y[Ot]+(y[Ot+1]-y[Ot])*zt>Y?ce=Ns:_[Ot]+(_[Ot+1]-_[Ot])*zt>q&&(ce=Is),i[H]=ce}}}if(e===et>>5)for(const[L,P,U,N]of Gw)for(let X=-3;X<=3;X++)for(let I=-4;I<=4;I++)for(let q=-4;q<=4;q++){const Y=L+q,J=P+X,dt=U+I;if(Y<s||J<o||dt<a||Y>=s+bt||J>=o+bt||dt>=a+bt||q*q+X*X*2+I*I>10.5)continue;const it=((J-o)*bt+(dt-a))*bt+(Y-s);i[it]===yi&&(i[it]=N)}}}const Gw=[[At-8,et+2,ne-16,Is],[At+9,et+1,ne-24,Ns]],Hw=[130,260,420,610,800,960],zc=0,io=5,qa=11,gi=31,ic=30,sc=r=>r===io?63:31,fa=r=>r&31,Oc=r=>r>>5&63,Bc=r=>r>>11&31;class Ya{constructor(t=null){this.changed=t}bits=new Array(Pr).fill(null);count=new Uint16Array(Pr);total=0;has(t,e,n){if(t<0||n<0||e<0||t>=lt||n>=Dt||e>=Pe)return!1;const i=((e>>se)*ve+(n>>se))*te+(t>>se);if(this.count[i]===0)return!1;const s=(e&jt)<<10|(n&jt)<<5|t&jt;return(this.bits[i][s>>3]>>(s&7)&1)===1}set(t,e,n,i){if(t<0||n<0||e<0||t>=lt||n>=Dt||e>=Pe)return!1;const s=((e>>se)*ve+(n>>se))*te+(t>>se),o=(e&jt)<<10|(n&jt)<<5|t&jt;let a=this.bits[s];if(!a){if(!i)return!1;a=this.bits[s]=new Uint8Array(ca>>3)}const l=1<<(o&7);return(a[o>>3]&l)!==0===i?!1:(i?(a[o>>3]|=l,this.count[s]++,this.total++):(a[o>>3]&=~l,this.count[s]--,this.total--),this.changed?.(s),!0)}near(t,e,n,i,s,o){if(this.total===0)return!1;const a=(t<0?0:t)>>se,l=(i>=lt?lt-1:i)>>se,c=(e<0?0:e)>>se,h=(s>=Pe?Pe-1:s)>>se,u=(n<0?0:n)>>se,f=(o>=Dt?Dt-1:o)>>se;for(let d=c;d<=h;d++)for(let p=u;p<=f;p++)for(let g=a;g<=l;g++)if(this.count[(d*ve+p)*te+g])return!0;return!1}any(t,e,n,i,s,o){if(!this.near(t,e,n,i,s,o))return!1;for(let a=e;a<=s;a++)for(let l=n;l<=o;l++)for(let c=t;c<=i;c++)if(this.has(c,a,l))return!0;return!1}nearest(t,e,n,i=0){if(this.total===0)return-1;const s=[-1,-1,-1,-1],o=[1/0,1/0,1/0,1/0],a=Math.min(3,i)+1;for(let m=0;m<Pr;m++){if(!this.count[m])continue;const v=m%te<<se,_=(m/te|0)%ve<<se,y=(m/(te*ve)|0)<<se,b=t<v?v-t:t>v+jt?t-v-jt:0,w=e<y?y-e:e>y+jt?e-y-jt:0,M=n<_?_-n:n>_+jt?n-_-jt:0,x=b+M+w*1.5;for(let S=0;S<a;S++)if(x<o[S]){for(let R=a-1;R>S;R--)s[R]=s[R-1],o[R]=o[R-1];s[S]=m,o[S]=x;break}}let l=a-1;for(;l>0&&s[l]<0;)l--;const c=s[l];if(c<0)return-1;const h=this.bits[c],u=c%te<<se,f=(c/te|0)%ve<<se,d=(c/(te*ve)|0)<<se;let p=-1,g=1/0;for(let m=0;m<h.length;m++){const v=h[m];if(v)for(let _=0;_<8;_++){if(!(v>>_&1))continue;const y=m*8+_,b=u+(y&jt),w=d+(y>>10),M=f+(y>>5&jt),x=Math.abs(b-t)+Math.abs(M-n)+Math.abs(w-e)*1.5;x<g&&(g=x,p=b+(M<<8)+w*65536)}}return p}each(t){for(let e=0;e<Pr;e++){if(!this.count[e])continue;const n=this.bits[e],i=e%te<<se,s=(e/te|0)%ve<<se,o=(e/(te*ve)|0)<<se;for(let a=0;a<n.length;a++)if(n[a])for(let l=0;l<8;l++){if(!(n[a]>>l&1))continue;const c=a*8+l;t(i+(c&jt),o+(c>>10),s+(c>>5&jt))}}}clear(){for(let t=0;t<Pr;t++)this.count[t]&&this.changed?.(t),this.bits[t]=null,this.count[t]=0;this.total=0}}class Vw{constructor(t,e,n,i){this.index=t,this.cx=e,this.cy=n,this.cz=i}blocks=new Uint8Array(ca);light=new Uint16Array(ca);modified=!1;version=1}const ru=(r,t,e)=>(t*ve+e)*te+r;class Ww{constructor(t){this.seed=t,this.gen=new Bw(t);for(let e=0;e<ha;e++)for(let n=0;n<ve;n++)for(let i=0;i<te;i++){const s=this.gen.kindOf(i,e,n);this.kind[ru(i,e,n)]=s===rs?rs:pf}for(let e=0;e<ha;e++)for(let n=0;n<ve;n++)for(let i=0;i<te;i++)this.gen.kindOf(i,e,n)!==pf&&this.gen.kindOf(i,e,n)!==rs&&this.materialize(ru(i,e,n))}gen;chunks=new Array(Pr).fill(null);kind=new Uint8Array(Pr);dirty=new Set;live=0;dig=new Ya(t=>this.touch(t));watchers=[];lq=[new Int32Array(32768)];lqN=0;rq=new Int32Array(16384);rqN=0;onChange(t){this.watchers.push(t)}inWorld(t,e,n){return t>=0&&n>=0&&e>=0&&t<lt&&n<Dt&&e<Pe}materialize(t){let e=this.chunks[t];if(e)return e;const n=t%te,i=(t/te|0)%ve,s=t/(te*ve)|0;e=new Vw(t,n,s,i),this.gen.fill(n,s,i,e.blocks);const o=e.blocks,a=e.light,l=n*bt,c=s*bt,h=i*bt,u=this.gen.height;for(let f=0;f<bt;f++)for(let d=0;d<bt;d++){const p=u[(h+f)*lt+l+d];for(let g=Math.max(0,p-c);g<bt;g++)a[g<<10|f<<5|d]=gi}for(let f=0;f<ca;f++){const d=o[f];if(d>=yi){const p=ss[d],g=Er[d];p|g&&(a[f]=p<<io|g<<qa)}}return this.chunks[t]=e,this.live++,this.dirty.add(t),e}touch(t){const e=this.chunks[t];e&&(e.version++,this.dirty.add(t))}chunkAt(t,e,n){return this.chunks[((e>>se)*ve+(n>>se))*te+(t>>se)]}get(t,e,n){if(e<0)return wo;if(e>=Pe)return ye;if(t<0||n<0||t>=lt||n>=Dt)return yi;const i=((e>>se)*ve+(n>>se))*te+(t>>se),s=this.chunks[i];return s?s.blocks[(e&jt)<<10|(n&jt)<<5|t&jt]:this.kind[i]===rs?ye:yi}real(t,e,n){if(!this.inWorld(t,e,n))return this.get(t,e,n);const i=((e>>se)*ve+(n>>se))*te+(t>>se);return(this.chunks[i]??this.materialize(i)).blocks[(e&jt)<<10|(n&jt)<<5|t&jt]}lightAt(t,e,n){if(e>=Pe)return gi;if(e<0||t<0||n<0||t>=lt||n>=Dt)return 0;const i=((e>>se)*ve+(n>>se))*te+(t>>se),s=this.chunks[i];return s?s.light[(e&jt)<<10|(n&jt)<<5|t&jt]:this.kind[i]===rs?gi:0}stale(t,e,n){const i=t&jt,s=e&jt,o=n&jt,a=t>>se,l=e>>se,c=n>>se;if(i>0&&i<jt&&s>0&&s<jt&&o>0&&o<jt){const d=(l*ve+c)*te+a,p=this.chunks[d];p&&(p.version++,this.dirty.add(d));return}const h=i===0?-1:i===jt?1:0,u=s===0?-1:s===jt?1:0,f=o===0?-1:o===jt?1:0;for(let d=0;d<=1;d++){if(d&&!u)continue;const p=l+d*u;if(!(p<0||p>=ha))for(let g=0;g<=1;g++){if(g&&!f)continue;const m=c+g*f;if(!(m<0||m>=ve))for(let v=0;v<=1;v++){if(v&&!h)continue;const _=a+v*h;_<0||_>=te||this.touch((p*ve+m)*te+_)}}}}swap(t,e,n,i){const s=((e>>se)*ve+(n>>se))*te+(t>>se),o=this.chunks[s]??this.materialize(s),a=(e&jt)<<10|(n&jt)<<5|t&jt,l=o.blocks[a];return o.blocks[a]=i,l}redraw(t,e,n){this.inWorld(t,e,n)&&this.touch(((e>>se)*ve+(n>>se))*te+(t>>se))}set(t,e,n,i){if(!this.inWorld(t,e,n))return;const s=((e>>se)*ve+(n>>se))*te+(t>>se),o=this.chunks[s]??this.materialize(s),a=(e&jt)<<10|(n&jt)<<5|t&jt,l=o.blocks[a];if(l!==i){if(o.blocks[a]=i,o.modified=!0,this.stale(t,e,n),!Ki[i]){const c=t&jt,h=e&jt,u=n&jt;c===0&&t>0&&this.materialize(s-1),c===jt&&t<lt-1&&this.materialize(s+1),u===0&&n>0&&this.materialize(s-te),u===jt&&n<Dt-1&&this.materialize(s+te),h===0&&e>0&&this.materialize(s-te*ve),h===jt&&e<Pe-1&&this.materialize(s+te*ve)}(Qs[l]!==Qs[i]||ss[l]!==ss[i]||Er[l]!==Er[i])&&this.relight(t,e,n,i);for(const c of this.watchers)c(t,e,n,l,i)}}setLight(t,e,n,i,s){const o=this.chunks[((e>>se)*ve+(n>>se))*te+(t>>se)];if(!o)return;const a=(e&jt)<<10|(n&jt)<<5|t&jt;o.light[a]=o.light[a]&~(sc(i)<<i)|s<<i,this.stale(t,e,n)}pushLight(t,e,n){let i=this.lq[0];if(this.lqN>=i.length){const s=new Int32Array(i.length*2);s.set(i),this.lq[0]=i=s}i[this.lqN++]=t|n<<8|e<<16}pushGone(t,e,n,i){if(this.rqN+2>this.rq.length){const s=new Int32Array(this.rq.length*2);s.set(this.rq),this.rq=s}this.rq[this.rqN++]=t|n<<8|e<<16,this.rq[this.rqN++]=i}flood(t){const e=t===zc,n=sc(t);for(let i=0;i<this.lqN;i++){const s=this.lq[0][i],o=s&255,a=s>>8&255,l=s>>16,c=this.lightAt(o,l,a)>>t&n;if(!(c<=1))for(let h=0;h<6;h++){const u=o+rc[h],f=l+oc[h],d=a+ac[h];if(f<0||f>=Pe||u<0||d<0||u>=lt||d>=Dt||Qs[this.get(u,f,d)])continue;const p=e&&h===3&&c===gi?gi:c-1;p>(this.lightAt(u,f,d)>>t&n)&&(this.setLight(u,f,d,t,p),this.pushLight(u,f,d))}}this.lqN=0}unlight(t,e,n,i){const s=sc(i),o=this.lightAt(t,e,n)>>i&s;if(o===0)return;const a=i===zc,l=i===io?ss:i===qa?Er:null;this.setLight(t,e,n,i,0),this.rqN=0,this.pushGone(t,e,n,o);for(let c=0;c<this.rqN;c+=2){const h=this.rq[c],u=this.rq[c+1],f=h&255,d=h>>8&255,p=h>>16;for(let g=0;g<6;g++){const m=f+rc[g],v=p+oc[g],_=d+ac[g];if(v<0||v>=Pe||m<0||_<0||m>=lt||_>=Dt)continue;const y=this.lightAt(m,v,_)>>i&s;if(y!==0)if(y<u||a&&g===3&&u===gi&&y===gi){if(!this.chunkAt(m,v,_))continue;const b=l?l[this.get(m,v,_)]:0;this.setLight(m,v,_,i,b),b>0&&this.pushLight(m,v,_),this.pushGone(m,v,_,y)}else this.pushLight(m,v,_)}}this.rqN=0}relight(t,e,n,i){const s=!Qs[i];for(const o of Xw){this.unlight(t,e,n,o);const a=o===io?ss[i]:o===qa?Er[i]:0;if(a>0&&(this.setLight(t,e,n,o,a),this.pushLight(t,e,n)),s)for(let l=0;l<6;l++){const c=t+rc[l],h=e+oc[l],u=n+ac[l];this.lightAt(c,h,u)>>o&sc(o)&&this.pushLight(c,h,u)}this.lqN>0&&this.flood(o)}}relightAll(){for(const e of this.chunks)e&&(e.light.fill(0),e.version++,this.dirty.add(e.index));const t=(e,n,i)=>{let s=Pe-1;for(;s>=0;){const o=ru(e>>se,s>>se,n>>se),a=this.chunks[o];if(!a){if(this.kind[o]!==rs)return;s=(s&~jt)-1;continue}const l=(s&jt)<<10|(n&jt)<<5|e&jt;if(Qs[a.blocks[l]])return;i(e,s,n,a,l),s--}};for(let e=0;e<Dt;e++)for(let n=0;n<lt;n++)t(n,e,(i,s,o,a,l)=>a.light[l]|=gi);for(let e=0;e<Dt;e++)for(let n=0;n<lt;n++)t(n,e,(i,s,o)=>{for(let a=0;a<6;a++){if(a===2)continue;const l=i+rc[a],c=s+oc[a],h=o+ac[a];if(fa(this.lightAt(l,c,h))<gi-1&&!Qs[this.get(l,c,h)]){this.pushLight(i,s,o);return}}});this.flood(zc);for(const e of[io,qa]){const n=e===io?ss:Er;for(const i of this.chunks){if(!i)continue;const s=i.cx*bt,o=i.cy*bt,a=i.cz*bt;for(let l=0;l<ca;l++){const c=n[i.blocks[l]];c&&(i.light[l]|=c<<e,this.pushLight(s+(l&jt),o+(l>>10),a+(l>>5&jt)))}}this.flood(e)}}raycast(t,e,n,i,s,o,a,l=!1,c=1/0){let h=Math.floor(t),u=Math.floor(e),f=Math.floor(n);const d=i>0?1:-1,p=s>0?1:-1,g=o>0?1:-1,m=i!==0?Math.abs(1/i):1/0,v=s!==0?Math.abs(1/s):1/0,_=o!==0?Math.abs(1/o):1/0;let y=i!==0?(i>0?h+1-t:t-h)*m:1/0,b=s!==0?(s>0?u+1-e:e-u)*v:1/0,w=o!==0?(o>0?f+1-n:n-f)*_:1/0,M=0,x=0,S=0,R=0;for(let E=0;E<4096;E++){if(y<=b&&y<=w?(R=y,y+=m,h+=d,M=-d,x=0,S=0):b<=w?(R=b,b+=v,u+=p,M=0,x=-p,S=0):(R=w,w+=_,f+=g,M=0,x=0,S=-g),R>a)return null;if(u<0||u>=Pe){if(u<0&&p<0||u>=Pe&&p>0)return null;continue}if(h<0||f<0||h>=lt||f>=Dt){if(h<0&&d<0||h>=lt&&d>0||f<0&&g<0||f>=Dt&&g>0)return null;continue}if(u>=c)continue;const C=this.get(h,u,f),L=C&127;if(L>=16||L===Gi||L===Fr||L===mr||l&&L!==ye)return{x:h,y:u,z:f,nx:M,ny:x,nz:S,t:R,id:C}}return null}census(){const t=new Map;for(const e of this.chunks)if(e)for(let n=0;n<ca;n++)t.set(e.blocks[n],(t.get(e.blocks[n])??0)+1);return t}}const rc=[1,-1,0,0,0,0],oc=[0,0,1,-1,0,0],ac=[0,0,0,0,1,-1],Xw=[zc,io,qa],Si=0,ta=1,gf=2,Gc=3,eo=4,$a=5,ou=6,Cm=7,ws=8,Fo=-7,Kr=["Borrik","Dagna","Hroth","Kelda","Ulfa","Torvald","Brynja","Eikin","Grettir","Halla","Ingmar","Jorunn","Ketil","Lofn","Mundi","Nanna","Orm","Ragna","Skadi","Tova","Ulrik","Vigdis","Yngvar","Asta","Bodil","Dyri","Embla","Gudrun","Hakon","Idunn","Sindri","Thrand","Runa","Svala","Geir","Alfhild","Brand","Eydis","Frodi","Gisla"],U0=["My king.","Hail, King {k}!","Stone and steel, my king.","At your word, sire.","The mountain is yours, King {k}.","Long may you reign under stone.","A good day to you, sire.","King {k}. We keep at it.","Your hall grows, my king.","The deep keeps its promises, my king.","Sire! Mind your head, the roof is low here.","King {k}! It does us good to see you down here."],qw=["This rock will not stand long, my king.","Good stone here, sire. It rings true.","Deeper every day, King {k}.","Stand clear of the chips, my king."],Yw=["Heavy, my king, but it gets where it is going.","For your stores, sire.","Make way for a full pack, my king!"],$w=["It will stand a thousand years, my king.","Square and true, sire.","Every stone in its place, King {k}."],Kw=["Give the word, my king, and we dig.","Point me at a wall, sire.","My pick is idle, King {k}. Say where."],F0=["By your leave, my king.","Your pardon, sire.","Begging your pardon, my king: coming by.","Mind your toes, sire.","If I may pass, my king."],Zw=["I am {n}, my king. My pick is yours.","{n}, sire, at your service and your hall's.","King {k}! {n}, come to dig for you."],Nn=[];for(const r of[2,1,0,-1]){const t=[];for(let e=-1;e<=1;e++)for(let n=-1;n<=1;n++)r<=1&&n===0&&e===0||t.push([n,r,e]);t.sort((e,n)=>Math.abs(e[0])+Math.abs(e[2])-Math.abs(n[0])-Math.abs(n[2]));for(const e of t)Nn.push(e[0],e[1],e[2])}Nn.push(0,-1,0);const Hc=[];{const r=[];for(let t=-1;t<=1;t++)for(let e=-1;e<=1;e++)r.push([e,Gt.reachUp+Gt.lift,t]);r.sort((t,e)=>Math.abs(t[0])+Math.abs(t[2])-Math.abs(e[0])-Math.abs(e[2]));for(const t of r)Hc.push(t[0],t[1],t[2])}const lc=[1,-1,0,0],cc=[0,0,1,-1],Jw=[1,-1,0,0,1,1,-1,-1],Qw=[0,0,1,-1,1,-1,1,-1],ps=9e3,jw=32,au=5,Vs=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],z0=(r,t)=>Math.abs(Xt(r)-t.x)+Math.abs(qt(r)-t.z)+Math.abs(Jt(r)-t.y)*1.5,vf=r=>r===Ri||r===os||r===ba||r===ir,t2=r=>(r&127)===ye||(r&127)===Li,O0=r=>r<16||r>=128?(r&127)===Fr||(r&127)===mr:!1,Mi=At+.5,xh=ne-.45,B0=r=>Dr[r]===1||Ke(r)&&(vf(r&127)||(r&127)===ai);function Lm(r,t,e,n,i,s,o){const a=aa[s],l=la[s],c=-l,h=a,u=o>0,f=Math.abs(o),d=[],p=(m,v,_)=>{const y=r+a*m,b=t+l*m,w=y+c*(e-1),M=b+h*(e-1);return{x0:Math.min(y,w),y0:v,z0:Math.min(b,M),x1:Math.max(y,w),y1:_,z1:Math.max(b,M)}};for(let m=0;m<f;m++){const v=u?n+m:n-1-m;d.push({open:p(m,v+1,v+i),step:p(m,v,v),stairs:rn+(u?s:s^1)})}const g=u?n+f:n-f;return d.push({open:p(f,g,g+i-1),step:null,stairs:0}),d}const lu=[[3,6,1,0],[3,13,1,0],[7,16,0,-1],[12,16,0,-1],[16,13,-1,0],[16,6,-1,0]],zo=.5,G0=(r,t)=>r>0?Math.min(1,t*1.8):Math.max(0,t*1.8-.8);class Gf{constructor(t,e=!0){this.seed=t,this.world=new Ww(t),this.nav=new L0(this.world),this.probe=new L0(this.world),this.rng=new Tw(t^1540483477),this.support=new Lw(this.world,{onFall:(n,i,s,o)=>this.events.push({type:"fall",x:n,y:i,z:s,first:o}),onLand:(n,i,s,o,a)=>this.landed(n,i,s,o,a),random:()=>this.rng.next()}),this.world.onChange((n,i,s,o,a)=>this.changed(n,i,s,o,a)),this.goalJob=(n,i,s)=>this.jobAt(n,i,s),this.goalSource=(n,i,s)=>this.sourceAt(n,i,s),this.goalDrop=(n,i,s)=>this.dropAt(n,i,s),this.goalLitter=(n,i,s)=>this.litterAt(n,i,s),this.goalCut=(n,i,s)=>{for(let o=0;o<this.cutN;o++)if(!this.cutGot[o]&&this.cutX[o]===n&&this.cutY[o]===i&&this.cutZ[o]===s&&(this.cutGot[o]=1,--this.cutLeft===0))return 1;return 0},e&&this.settle()}world;nav;probe;support;rng;dwarfs=[];visitor=null;knocking=!1;knockLeft=0;nextKnock=Gt.knockEvery;time=0;builds=new Map;carve=new Map;sites=new Ya(()=>this.workVersion++);removals=new Set;rigged=new Set;unrig=-1;unrigAt=0;rungUse=new Map;orders=new Int32Array(Ce);structs=new Map;structAt=new Map;market=null;traders=[];nextTrader=0;stallTurn=0;piles=new Map;heaps=new Map;litter=new Ya(()=>this.workVersion++);yardCells=new Ya;stores=new Ya(()=>this.workVersion++);total=new Int32Array(Ce);reserved=new Int32Array(Ce);lights=new Map;claims=new Map;spots=new Map;occ=new Map;kingM={id:Fo,tall:!1,place:-1,side:0,bumpAt:-1,bumpT:0,bumpN:0,barT:-1,crowded:!1,pass:-1,sx:0,sz:0,lx:0,lz:0,turn:0,x:0,y:0,z:0,fx:0,fy:0,fz:0,mt:0,md:0,rx:0,ry:0,rz:0,ox:0,oy:0,oz:0,face:0,path:[],pi:0};kingKey=-1;lastPardon=-1e3;kingLx=0;kingLz=0;cellsA=[];cellsB=[];fells=new Map;branch=!1;calls=new Map;keep=new Map;keepN=new Map;dropN=new Map;events=[];unlocked=!1;gateShut=!1;gateSwing=1;hour=Xi.start;days=0;gateKept=!1;gateWant=-1;robbed=!1;raidAt=-1;raidLeft=0;raidSide=0;raidSaid=0;raidNext=0;feedCalls=0;king={name:"",look:0,x:Mi,y:et,z:xh,face:Math.PI,stride:0,pace:0};kingIn=!1;keptCoal=0;deepest=0;reach=0;dug=0;felled=0;planVersion=0;storeVersion=0;structVersion=0;nextId=1;room=new Uint8Array(Ce);planned=new Int32Array(Ce);ladderWant=-1e3;lastHint=-1e3;lastHail=-1e3;workVersion=0;turn=0;stoneCells=0;stoneMax=3;sawBusy=!1;heldMemo=new Map;dropMemo=new Map;stepMemo=new Map;viaRig=!1;wantLadder=!1;searchLog={};revealQ=[];revealHead=0;second=0;half=0;lastFull=-1e3;saidNoYard=!1;searchNodes=0;seeker;seekNeed=[];seekLift=!1;tidyLost=-1e3;liftFail=-1e3;hit=0;goalJob;goalSource;goalDrop;goalLitter;cutX=new Int32Array(24);cutY=new Int32Array(24);cutZ=new Int32Array(24);cutGot=new Uint8Array(24);cutN=0;cutLeft=0;goalCut;settle(){const t=this.world,e=At,n=ne-1,i=et;for(let c=n;c>=n-1;c--)for(let h=e-1;h<=e+1;h++){for(let u=i;u<i+4;u++)t.set(h,u,c,ye|gn);t.set(h,i-1,c,jo)}for(let c=i;c<=i+4;c++)for(const h of[e-2,e+2])t.set(h,c,n,c===i+2?Sa:jo);for(let c=e-2;c<=e+2;c++)t.set(c,i+4,n,jo);for(let c=e-1;c<=e+1;c++)t.set(c,i+5,n,c===e?Sa:jo);const s=[[-2,0],[0,-1],[2,0],[-1,1],[1,1],[3,-1]];for(let c=0;c<Gt.start;c++){const[h,u]=s[c%s.length],f=this.makeDwarf(e+h,i,el+u);f.face=Math.atan2(-h*.2,-1),this.dwarfs.push(f),this.go(f,[])}this.takeStock();const o=[[4,2],[4,2],[5,2],[4,3],[4,3]];mw.forEach(([c,h],u)=>this.layDown(e+o[u%o.length][0],i,el+o[u%o.length][1],c,h));const a=new Set(this.dwarfs.map(c=>c.name)),l=Kr.filter(c=>!a.has(c));this.king.name=l[this.rng.int(l.length)],this.king.look=this.rng.int(1<<30),this.events.length=0}get night(){return this.hour>=Xi.light}get kingAtGate(){const t=this.king;return Math.abs(t.y-et)<3&&Math.hypot(t.x-Mi,t.z-(ne-.5))<=eu.reach}workGate(){return this.kingAtGate?(this.gateWant=-1,this.setGate(!this.gateShut),!0):!1}keepGate(t){this.gateKept=t,this.gateWant=t&&this.night&&!this.gateShut?1:-1}setGate(t,e=""){if(t===this.gateShut)return;this.gateShut=t;const n=(t?ul:ye)|gn;for(let i=At-1;i<=At+1;i++)for(let s=et;s<et+4;s++){const o=this.world.get(i,s,ne-1);Ke(o)&&((o&127)===ye||(o&127)===ul)&&this.world.set(i,s,ne-1,n)}if(this.events.push({type:"gate",shut:t,by:e}),t)for(const i of this.traders)!i.raid&&i.state===2&&i.z<ne-1&&this.turnBack(i)}dusk(){const t=this.market,e=!!t&&t.open;this.robbed=!1,this.raidSaid=0,this.raidLeft=0,this.raidAt=e?this.time+Hs.after:-1,this.raidSide=this.rng.int(2),this.gateKept&&(this.gateWant=this.gateShut?-1:1),this.events.push({type:"dusk",market:e,kept:this.gateKept})}dawn(){this.raidAt=-1,this.raidLeft=0,this.gateKept&&(this.gateWant=this.gateShut?0:-1),this.events.push({type:"dawn",robbed:this.robbed}),this.nextTrader=Math.min(this.nextTrader,this.time+20)}seeToGate(){const t=this.gateWant;if(t<0)return;if((this.gateShut?1:0)===t){this.gateWant=-1;return}if(this.dwarfs.some(a=>a.task&&a.task.kind==="gate"))return;const e=At,n=et,i=ne-2,s=a=>Math.abs(a.x-e)+Math.abs(a.z-i)+Math.abs(a.y-n)*1.5,o=this.dwarfs.filter(a=>a.stun<=0&&a.up===0&&a.mate<0&&a.act!==$a&&!this.calls.has(a.id));o.sort((a,l)=>s(a)-s(l));for(let a=0;a<o.length&&a<2;a++){const l=o[a],c=this.freeNear(e,n,i,l,2)??[e,n,i],h=l.x===c[0]&&l.y===c[1]&&l.z===c[2]?{path:[]}:this.nav.pathTo(l.x,l.y,l.z,c[0],c[1],c[2],!1,4e4);if(h){this.dropTask(l),l.task={kind:"gate",cell:-1,need:null,stage:t},l.wait=0,this.go(l,h.path);return}}}doGate(t,e){this.gateWant===e.stage&&(this.faceTo(t,At,ne),this.setGate(e.stage===1,t.name)),this.gateWant=-1,t.task=null,t.wait=.6}makeDwarf(t,e,n){const i=this.nextId++,s=new Set(this.dwarfs.map(a=>a.name));let o=Kr[this.rng.int(Kr.length)];for(let a=0;a<Kr.length&&s.has(o);a++)o=Kr[(Kr.indexOf(o)+1)%Kr.length];return{id:i,name:o,look:this.rng.int(1<<30),x:t,y:e,z:n,fx:t,fy:e,fz:n,mt:0,md:0,rx:t+.5,ry:e,rz:n+.5,ox:t+.5,oy:e,oz:n+.5,face:0,path:[],pi:0,task:null,act:Si,work:0,workCell:-1,pack:new Array(Ce).fill(0),load:0,res:new Array(Ce).fill(0),shoved:-1,tall:!1,place:-1,side:0,bumpAt:-1,bumpT:0,bumpN:0,barT:-1,crowded:!1,pass:-1,sx:0,sz:0,lx:0,lz:0,turn:0,wait:this.rng.next()*.6,fails:0,lost:0,seen:-1,seenAt:0,stun:0,swing:0,visitor:!1,up:0,lifted:0,mate:-1,say:"",sayT:0,hailAt:-1e3,hails:0,ladderFail:-1e3,haulSeen:-1,haulAt:-1e3,tidyFail:-1e3,sawBusy:!1,offAt:-1e3,feedFail:-1e3}}byId(t){for(const e of this.dwarfs)if(e.id===t)return e;return null}wallBeside(t,e,n){const i=this.world;return ae[i.get(t+1,e,n)]===1||ae[i.get(t-1,e,n)]===1||ae[i.get(t,e,n+1)]===1||ae[i.get(t,e,n-1)]===1}changed(t,e,n,i,s){const o=rt(t,e,n),a=this.world;if(this.workVersion++,this.heldMemo.clear(),this.dropMemo.clear(),this.stepMemo.clear(),!Ki[s]&&Ki[i])for(let u=0;u<18;u+=3){const f=t+Vs[u],d=e+Vs[u+1],p=n+Vs[u+2];(a.get(f,d,p)&127)===Gi&&this.openCavern(f,d,p)}this.rigged.size>0&&Ke(i)&&(i&127)===ai&&!(Ke(s)&&(s&127)===ai)&&(this.rigged.delete(o),this.rungUse.delete(o),this.unrig===o&&(this.unrig=-1));const l=ae[i]===1,c=ae[s]===1;if(l!==c&&this.support.disturb(t,e,n),(i&127)===Ci&&i<16&&this.fells.delete(o)&&(this.sites.set(t,e,n,!1),this.planVersion++),this.heaps.size>0&&(!ge[s]&&this.heaps.has(o)&&this.moveHeap(o),ge[s]&&!ge[i]&&this.heaps.has(o+65536)&&this.moveHeap(o+65536)),!c){if(l){const u=a.get(t,e+1,n)&127;(u===Ci||u===Li)&&a.set(t,e+1,n,ye);for(let f=0;f<4;f++){const d=t+lc[f],p=n+cc[f],g=a.get(d,e,p);Ke(g)&&(g&127)===ai&&!this.wallBeside(d,e,p)&&(a.set(d,e,p,ye|g&gn),this.store(He,1,d,e,p))}}(s&127)===ye&&(a.dig.set(t,e,n,!1),this.removals.delete(o)),ff(s)&&!ff(i)&&this.noteDug(t,e,n)}(c&&!l||Ke(s)&&(s&127)===ai)&&(this.keep.clear(),this.keepN.clear(),this.dropN.clear()),Ke(i)&&vf(i&127)&&!(Ke(s)&&vf(s&127))&&(this.lights.delete(o),this.sites.set(t,e,n,!1));const h=!Ke(i)&&ja(i)?i:!Ke(s)&&ja(s)?s:0;if(h){const u=h&3;for(let f=-1;f<=1;f++)a.redraw(t-(u&1),e+f,n-(u>>1))}}noteDug(t,e,n){const i=et-e;if(i>this.deepest){const s=this.deepest;this.deepest=i,Math.floor(i/50)>Math.floor(s/50)&&this.events.push({type:"depth",depth:Math.floor(i/50)*50})}this.reach=Math.max(this.reach,ne-1-n,i),!this.unlocked&&(ne-1-n>=10||i>=10)&&(this.unlocked=!0,this.events.push({type:"unlock"}))}openCavern(t,e,n){this.revealHead>=this.revealQ.length&&this.events.push({type:"cavern",x:t,y:e,z:n}),this.revealQ.push(rt(t,e,n))}landed(t,e,n,i,s){this.events.push({type:"land",x:t,y:e,z:n}),s&&this.world.dig.set(t,e,n,!0);for(const o of this.dwarfs)o.x===t&&o.z===n&&(o.y===e||o.y+1===e)&&this.knock(o,5)}knock(t,e){this.dropTask(t),t.stun=Math.max(t.stun,e),t.act=ou,t.md=0,t.side=0;const n=this.nav.stands(t.x,t.y,t.z),i=n&&!this.inWay(t,t.x,t.y,t.z)?null:this.freeNear(t.x,t.y,t.z,t,6)??(n?null:this.nav.nearestStand(t.x,t.y,t.z,6)??this.nav.nearestStand(t.x,t.y,t.z,24));i&&this.putAt(t,i[0],i[1],i[2]),t.rx=t.x+.5,t.ry=t.y,t.rz=t.z+.5,this.go(t,[])}avail(t){return this.total[t]-this.reserved[t]}lightWants(t){return t.lit?t.fuel<=0&&t.burn<=(t.kind===Ri?ns.torchBurn:ns.lanternBurn)*ns.feedWhen:!0}spareCoal(){return Math.max(0,this.avail(sn)-this.keptCoal)}lying(t){let e=0;for(const n of this.piles.values())n.kind===t&&(e+=n.n);for(const n of this.heaps.values())e+=n[t];return e}spare(t){return Math.max(0,Math.min(this.avail(t),this.lying(t)))}roomFor(t){let e=0,n=0,i=0,s=0;for(const o of this.piles.values())o.closing||(s++,o.n===0?n++:(o.kind===fe&&i++,o.kind===t&&(e+=Ks-o.n)));return t===fe&&(n=Math.max(0,Math.min(n,Math.ceil(s/2)-i))),e+n*Ks}stock(t,e){let n=e;for(const s of this.piles.values()){if(n<=0)break;if(s.closing||s.n===0||s.kind!==t||s.n>=Ks)continue;const o=Math.min(n,Ks-s.n);s.n+=o,n-=o}if(n>0)for(const s of this.piles.values()){if(n<=0)break;if(!(s.closing||s.n>0)){if(t===fe){if(this.stoneCells>=this.stoneMax)break;this.stoneCells++}s.kind=t,s.n=Math.min(n,Ks),n-=s.n}}const i=e-n;return i>0&&(this.total[t]+=i,this.storeVersion++,this.workVersion++),i}takeOut(t,e){let n=e;for(const s of this.piles.values()){if(n<=0)break;if(s.kind!==t||s.n<=0)continue;const o=Math.min(n,s.n);s.n-=o,n-=o,s.n===0&&(t===fe&&this.stoneCells--,s.kind=-1)}if(n>0){const s=[];for(const[o,a]of this.heaps){if(n<=0)break;if(a[t]<=0)continue;const l=Math.min(n,a[t]);a[t]-=l,n-=l,s.push(o)}for(const o of s)this.heapGone(o)}const i=e-n;return i>0&&(this.total[t]-=i,this.storeVersion++,this.workVersion++),i}dropPile(t){const e=this.piles.get(t);e&&(e.n>0&&(this.total[e.kind]-=e.n),this.piles.delete(t),this.stores.set(Xt(t),Jt(t),qt(t),!1),this.storeVersion++)}give(t,e,n){t.pack[e]+=n,t.load+=n}restAt(t,e,n){const i=this.world;if(t<0||n<0||t>=lt||n>=Dt)return null;if(e=Math.max(2,Math.min(Pe-2,e)),ge[i.get(t,e,n)]){for(;e>2&&ge[i.get(t,e-1,n)];)e--;return[t,e,n]}return this.nav.nearestStand(t,e,n,6)??this.nav.nearestStand(t,e,n,24)}layDown(t,e,n,i,s){if(s<=0)return;const o=this.restAt(t,e,n);if(!o)return;const a=rt(o[0],o[1],o[2]);let l=this.heaps.get(a);l||(l=new Array(Ce).fill(0),this.heaps.set(a,l),this.stores.set(o[0],o[1],o[2],!0)),l[i]+=s,this.total[i]+=s,this.room[i]&&this.litter.set(o[0],o[1],o[2],!0),this.storeVersion++,this.workVersion++}pickUp(t,e,n){const i=this.heaps.get(t);if(!i)return 0;const s=Math.min(n,i[e]);return s<=0?0:(i[e]-=s,this.total[e]-=s,this.heapGone(t),this.storeVersion++,this.workVersion++,s)}heapGone(t){const e=this.heaps.get(t);if(!e)return;for(let o=0;o<Ce;o++)if(e[o]>0)return;const n=Xt(t),i=Jt(t),s=qt(t);this.heaps.delete(t),this.stores.set(n,i,s,!1),this.litter.set(n,i,s,!1),this.storeVersion++}moveHeap(t){const e=this.heaps.get(t);if(!e)return;const n=Xt(t),i=Jt(t),s=qt(t);this.heaps.delete(t),this.stores.set(n,i,s,!1),this.litter.set(n,i,s,!1);for(let o=0;o<Ce;o++)e[o]<=0||(this.total[o]-=e[o],this.layDown(n,i,s,o,e[o]));this.storeVersion++}store(t,e,n,i,s){const o=this.stock(t,e);o<e&&this.layDown(n,i,s,t,e-o)}unload(t){let e=t.x,n=t.z;if(!this.heaps.has(rt(t.x,t.y,t.z))){for(let i=0;i<4;i++)if(this.heaps.has(rt(t.x+lc[i],t.y,t.z+cc[i]))){e=t.x+lc[i],n=t.z+cc[i];break}}for(let i=0;i<Ce;i++)t.pack[i]<=0||(this.layDown(e,t.y,n,i,t.pack[i]),t.pack[i]=0);t.load=0}eachCell(t,e){const n=Math.max(0,Math.min(t.x0,t.x1)),i=Math.min(lt-1,Math.max(t.x0,t.x1)),s=Math.max(1,Math.min(t.y0,t.y1)),o=Math.min(Pe-2,Math.max(t.y0,t.y1)),a=Math.max(0,Math.min(t.z0,t.z1)),l=Math.min(Dt-1,Math.max(t.z0,t.z1));let c=0;for(let h=s;h<=o;h++)for(let u=a;u<=l;u++)for(let f=n;f<=i;f++){if(++c>gw)return c;e(f,h,u)}return c}markDig(t){let e=0;return this.eachCell(t,(n,i,s)=>{const o=this.world.get(n,i,s);if(o===Gi||(tl[o]||o===fr)&&Dr[o]){if(this.structAt.has(rt(n,i+1,s)))return;this.world.dig.set(n,i,s,!0)&&e++}}),e&&(this.ordered(),this.heldMemo.clear(),this.dropMemo.clear(),this.stepMemo.clear()),e}markRemove(t){let e=0;const n=new Set;let i=!1;this.eachCell(t,(s,o,a)=>{const l=this.world.get(s,o,a),c=rt(s,o,a),h=this.structAt.get(c);if(h){n.add(h);return}if(this.marketWalls.has(c)||this.marketLamps.has(c)){i=!0;return}tl[l]||l===fr||!B0(l)||this.world.dig.set(s,o,a,!0)&&(e++,Xn(l)!==Tn&&this.removals.add(c))});for(const s of n)e++,s.built?s.remove||(s.remove=!0,s.kind==="yard"&&this.eachBase(s,(o,a)=>this.piles.get(rt(o,s.y,a)).closing=!0),this.siteCells(s,s.kind!=="yard"||this.yardEmpty(s)),this.structVersion++):this.dropStruct(s);return i&&(e++,this.dropMarket(!0)),e&&(this.planVersion++,this.ordered(),this.heldMemo.clear(),this.dropMemo.clear(),this.stepMemo.clear()),e}treeAt(t,e,n){return(this.world.get(t,e,n)&127)===Ci}markFell(t){const e=this.world.gen;let n=0;for(let i=Math.max(1,t.z0);i<=Math.min(Dt-2,t.z1);i++)for(let s=Math.max(1,t.x0);s<=Math.min(lt-2,t.x1);s++){const o=e.heightAt(s,i),a=rt(s,o,i);!this.treeAt(s,o,i)||this.fells.has(a)||(this.fells.set(a,0),this.sites.set(s,o,i,!0),n++)}return n&&(this.planVersion++,this.ordered()),n}felling(t){const e=this.fells.get(t)??0;let n=null;const i=this.claims.get(t);if(i!==void 0){const o=this.byId(i);o&&o.task&&o.task.kind==="fell"&&o.task.cell===t&&(n=o)}const s=n&&n.act===ws?zo-n.work:0;return{part:Math.min(1,(e+s)/Ir.time),who:n}}cancel(t){let e=0;const n=new Set;let i=!1;if(this.eachCell(t,(s,o,a)=>{const l=rt(s,o,a),c=this.structAt.get(l);if(c){n.add(c);return}if(this.world.dig.set(s,o,a,!1)&&(e++,this.removals.delete(l),this.carve.delete(l),this.unrig===l)){this.unrig=-1;for(const h of this.rungsOf(l))this.rigged.delete(h),this.rungUse.delete(h)}this.builds.delete(l)&&(this.sites.set(s,o,a,!1),e++,this.marketWalls.has(l)&&(i=!0)),this.fells.delete(l)&&(this.sites.set(s,o,a,!1),e++)}),this.fells.size>0){const s=this.world.gen;for(let o=Math.max(0,t.z0);o<=Math.min(Dt-1,t.z1);o++)for(let a=Math.max(0,t.x0);a<=Math.min(lt-1,t.x1);a++){const l=s.heightAt(a,o);l<t.y0-1||l>t.y1+3||this.fells.delete(rt(a,l,o))&&(this.sites.set(a,l,o,!1),e++)}}for(const s of n)s.built?s.remove&&(s.remove=!1,s.kind==="yard"&&this.eachBase(s,(o,a)=>this.piles.get(rt(o,s.y,a)).closing=!1),this.siteCells(s,!1),this.structVersion++,e++):(this.dropStruct(s),e++);return i&&this.market&&!this.market.open&&this.dropMarket(!1),e&&(this.planVersion++,this.ordered(),this.heldMemo.clear(),this.dropMemo.clear(),this.stepMemo.clear()),e}planBuild(t,e,n=0,i=!1){let s=0;const o=Math.min(e.x0,e.x1),a=Math.min(e.z0,e.z1),l=i&&(t==="block"||t==="pillar"||t==="stairs"||t==="bigpillar")?On:0,c=l|(t==="block"?Tn:t==="pillar"?Yn:t==="stairs"?rn+n:t==="torch"?Ri:t==="lantern"?os:t==="ladder"?ai:on);return this.eachCell(e,(h,u,f)=>{const d=this.world.get(h,u,f),p=rt(h,u,f);if(!(ge[d]&&(d&127)===ye)&&!this.world.dig.has(h,u,f)||this.structAt.has(p))return;const m=t==="bigpillar"?l|on+(h-o&1)+((f-a&1)<<1):c;this.builds.set(p,{piece:t,id:m}),this.sites.set(h,u,f,!0),s++}),s&&(this.planVersion++,this.ordered()),s}planFlight(t,e,n,i,s,o,a=!1){const l=a?On:0,c=aa[s],h=la[s],u=-h,f=c,d=this.world;let p=0;for(let g=0;g<n;g++)for(let m=0;m<o;m++){const v=t+c*m+u*g,_=e+h*m+f*g,y=i+m;if(v<1||_<1||v>=lt-1||_>=Dt-1||y<2||y>=Pe-6)break;const b=d.get(v,y,_),w=b&127,M=rt(v,y,_);if(!ge[b]||w!==ye&&w!==Li||this.structAt.has(M)||this.structAt.has(M+65536))break;this.builds.set(M,{piece:"stairs",id:l|rn+s}),this.sites.set(v,y,_,!0),p++;for(let x=1;x<=16;x++){const S=d.get(v,y-x,_);if((S&127)!==ye||!ge[S]||y-x<2)break;const R=rt(v,y-x,_);if(this.structAt.has(R))break;this.builds.set(R,{piece:"block",id:l|Tn}),this.sites.set(v,y-x,_,!0),p++}}return p&&(this.planVersion++,this.ordered()),p}planSlope(t,e,n,i,s,o,a){let l=0;for(const c of Lm(t,e,n,i,s,o,a)){if(c.step){const h=c.step;this.eachCell(h,(u,f,d)=>{if(u<1||d<1||u>=lt-1||d>=Dt-1||f<2||f>=Pe-6)return;const p=rt(u,f,d),g=this.world.get(u,f,d);if(!(this.structAt.has(p)||this.structAt.has(p+65536))){if(ae[g]||(g&127)===Gi)(Dr[g]||(g&127)===Gi)&&(this.world.dig.set(u,f,d,!0),this.carve.set(p,c.stairs),l++);else if((g&127)===ye||(g&127)===Li){this.builds.set(p,{piece:"stairs",id:c.stairs}),this.sites.set(u,f,d,!0),l++;for(let m=1;m<=16;m++){const v=this.world.get(u,f-m,d);if((v&127)!==ye||!ge[v]||f-m<2)break;const _=rt(u,f-m,d);if(this.structAt.has(_))break;this.builds.set(_,{piece:"block",id:Tn}),this.sites.set(u,f-m,d,!0),l++}}}})}this.eachCell(c.open,(h,u,f)=>{if(h<1||f<1||h>=lt-1||f>=Dt-1||u<2||u>=Pe-4)return;const d=this.world.get(h,u,f);(tl[d]&&Dr[d]||d===fr||(d&127)===Gi)&&this.world.dig.set(h,u,f,!0)&&l++})}return l&&(this.planVersion++,this.ordered(),this.heldMemo.clear(),this.dropMemo.clear(),this.stepMemo.clear()),l}canPlace(t,e,n,i){const s=this.world,o=s.get(e,n,i);if(!ge[o]||!t2(o))return!1;if(t.piece==="ladder")return this.wallBeside(e,n,i);if(ae[s.get(e,n-1,i)])return!0;if(t.piece==="pillar"||t.piece==="bigpillar"||t.piece==="stairs")return!1;for(let a=0;a<18;a+=3)if(ae[s.get(e+Vs[a],n+Vs[a+1],i+Vs[a+2])])return!0;return!1}marketWalls=new Set;marketLamps=new Set;lightMarket(t){const e=this.world;for(const n of this.marketLamps){const i=Xt(n),s=Jt(n),o=qt(n),a=e.get(i,s,o);if(!Ke(a))continue;const l=a&127;(l===ye||l===os||l===ir)&&e.set(i,s,o,(t?os:ir)|gn)}}eachBase(t,e){for(let n=t.z;n<t.z+t.sz;n++)for(let i=t.x;i<t.x+t.sx;i++)e(i,n)}marketHas(t,e,n){const i=this.market;return!!i&&t>=i.x&&t<i.x+i.sx&&n>=i.z&&n<i.z+i.sz&&e>=i.y&&e<i.y+i.h}column(t,e,n,i){for(let s=e;s<e+i;s++)if(!ae[this.world.get(t,s,n)])return!1;return!0}localOf(t,e,n){const i=t.x+t.sx-1,s=t.z+t.sz-1;switch(t.dir){case 0:return[n-t.z,i-e];case 1:return[s-n,e-t.x];case 2:return[e-t.x,s-n];default:return[i-e,n-t.z]}}pillarPlace(t,e,n){const i=zn.market.w,s=zn.market.d,[o,a]=this.localOf(t,e,n);if(o<1||a<1||o>i-2||a>s-2)return!1;const l=i-hn.gap>>1,c=l+hn.gap-1;if(a<=3&&o>=l-1&&o<=c+1)return!1;for(const[h,u,f,d]of lu)if(Math.abs(o-h)<=1&&Math.abs(a-u)<=1||Math.abs(o-h-f)<=1&&Math.abs(a-u-d)<=1)return!1;return!0}checkStruct(t,e,n,i,s,o=!1){const a=zn[t],l=s>=2,c=l?a.w:a.d,h=l?a.d:a.w,u=l?e-(a.w-1>>1):s===0?e-(a.d-1):e,f=l?s===2?i-(a.d-1):i:i-(a.w-1>>1),d={x:u,y:n,z:f,sx:c,sz:h,h:a.h,why:"",bad:[]},p=this.world,g=p.gen;if(u<2||f<2||u+c>lt-2||f+h>Dt-2||n<2||n+a.h>Pe-2)return d.why="Too near the edge of the world",d;if(t==="market"&&this.market)return d.why="There is a market already",d;let m=9;const v=(w,M)=>{w<m&&(m=w,d.why=M)},_=t==="market",y={x:u,z:f,sx:c,sz:h,dir:s},b=_?`It wants a hall dug for it: ${a.w} by ${a.d}, and ${a.h} high`:`No room: it wants ${a.w} wide, ${a.d} deep and ${a.h} high`;for(let w=f;w<f+h;w++)for(let M=u;M<u+c;M++){let x=!1;if(g.outdoors(M,n,w))v(0,"It has to stand under the mountain: nothing is built out of doors"),x=!0;else if(_&&this.column(M,n,w,a.h)){if(this.pillarPlace(y,M,w))continue;v(1,"A pillar stands where the wall, the way in or a table goes"),x=!0}for(let S=n;S<n+a.h&&!x;S++){const R=p.get(M,S,w),E=R&127;Ke(R)?(E!==ye&&E!==Li&&E!==Ci||this.structAt.has(rt(M,S,w))||this.builds.has(rt(M,S,w))||this.marketHas(M,S,w))&&(v(2,"Something else stands there, or is planned"),x=!0):(v(1,b),x=!0)}if(!x){const S=p.get(M,n-1,w);!ae[S]||As(S)?(v(3,"The floor is not level there"),x=!0):p.dig.has(M,n-1,w)&&(v(4,"The floor there is to be dug"),x=!0)}if(x){if(o)return d;d.bad.push(M,w)}}return d}fitStruct(t,e,n,i,s,o){const a=this.checkStruct(t,e,n,i,s);if(!a.why||o<=0)return{site:a,x:e,z:i};for(let l=1;l<=o;l++)for(let c=-l;c<=l;c++)for(let h=-l;h<=l;h++)if(Math.max(Math.abs(h),Math.abs(c))===l&&!this.checkStruct(t,e+h,n,i+c,s,!0).why)return{site:this.checkStruct(t,e+h,n,i+c,s),x:e+h,z:i+c};return{site:a,x:e,z:i}}planStruct(t,e,n,i,s){const o=this.checkStruct(t,e,n,i,s);if(o.why)return o.why;const a=this.newStruct(t,o.x,o.y,o.z,s);return this.clearGround(a),t==="market"?(this.planWalls(a),this.layBranch()):this.siteCells(a,!0),this.planVersion++,this.structVersion++,this.ordered(),""}newStruct(t,e,n,i,s){const o=zn[t],a=s>=2,l={id:this.nextId++,kind:t,x:e,y:n,z:i,sx:a?o.w:o.d,sz:a?o.d:o.w,h:o.h,dir:s,key:rt(e,n,i),built:!1,remove:!1,ore:0,coal:0,iron:0,t:0,on:!0,mode:0,rock:0,stone:0,lit:!1,walls:[],open:!1,used:-1e3};if(this.structs.set(l.id,l),t==="market")this.market=l;else for(let c=n;c<n+l.h;c++)this.eachBase(l,(h,u)=>this.structAt.set(rt(h,c,u),l));return l}clearGround(t){const e=this.world;for(let n=t.y;n<t.y+t.h;n++)this.eachBase(t,(i,s)=>{const o=e.get(i,n,s),a=o&127;Ke(o)&&(a===Li||a===Ci)&&e.set(i,n,s,ye|o&gn)})}siteCells(t,e){this.eachBase(t,(n,i)=>this.sites.set(n,t.y,i,e))}yardEmpty(t){let e=!0;return this.eachBase(t,(n,i)=>{(this.piles.get(rt(n,t.y,i))?.n??0)>0&&(e=!1)}),e}raise(t){const e=this.world;t.built=!0;const n=new Array(Ce).fill(0);t.kind==="yard"&&this.eachBase(t,(i,s)=>{const o=rt(i,t.y,s),a=this.heaps.get(o);if(a){for(let l=0;l<Ce;l++)n[l]+=a[l],this.total[l]-=a[l],a[l]=0;this.heapGone(o)}});for(let i=t.y;i<t.y+t.h;i++)this.eachBase(t,(s,o)=>{const a=e.get(s,i,o);e.set(s,i,o,Fr|a&gn)});if(this.siteCells(t,!1),t.kind==="yard"){this.eachBase(t,(i,s)=>{this.piles.set(rt(i,t.y,s),{kind:-1,n:0,closing:!1}),this.stores.set(i,t.y,s,!0),this.yardCells.set(i,t.y,s,!0)}),this.takeStock();for(let i=Ce-1;i>=0;i--)n[i]>0&&this.store(i,n[i],t.x,t.y,t.z);this.sweep()}this.structVersion++,this.storeVersion++,this.planVersion++,this.workVersion++}raze(t){const e=this.world;if(t.kind==="yard"&&this.eachBase(t,(n,i)=>this.dropPile(rt(n,t.y,i))),t.kind==="furnace"){this.total[yn]-=t.iron,this.total[Cn]-=t.stone;const n=[[yn,t.iron],[Cn,t.stone],[Wi,t.ore],[fe,t.rock],[sn,t.coal]];for(const[i,s]of n)s>0&&this.layDown(t.x,t.y,t.z,i,s);t.iron=t.stone=t.ore=t.rock=t.coal=0}for(let n=t.y;n<t.y+t.h;n++)this.eachBase(t,(i,s)=>{const o=e.get(i,n,s);O0(o)&&e.set(i,n,s,ye|o&gn)});this.dropStruct(t),this.events.push({type:"razed",kind:t.kind})}dropStruct(t){for(let e=t.y;e<t.y+t.h;e++)this.eachBase(t,(n,i)=>this.structAt.delete(rt(n,e,i)));this.eachBase(t,(e,n)=>{this.sites.set(e,t.y,n,!1),this.stores.set(e,t.y,n,!1),this.yardCells.set(e,t.y,n,!1)}),this.structs.delete(t.id),this.claims.delete(t.key),this.structVersion++,this.storeVersion++,this.planVersion++,this.workVersion++}setLit(t,e){if(t.lit===e)return;t.lit=e;const n=this.world.get(t.x,t.y+1,t.z);O0(n)&&this.world.set(t.x,t.y+1,t.z,(e?mr:Fr)|n&gn),this.structVersion++}toggleFurnace(t){t.kind!=="furnace"||!t.built||(t.on=!t.on,t.on||this.setLit(t,!1),this.siteCells(t,t.remove||this.furnaceCalls(t)),this.events.push({type:"furnace",on:t.on,mode:t.mode,what:"on",x:t.x,y:t.y,z:t.z}),this.structVersion++,this.workVersion++)}setFurnaceMode(t,e){t.kind!=="furnace"||!t.built||t.mode===e||(t.mode=e,t.t=0,this.siteCells(t,t.remove||this.furnaceCalls(t)),this.events.push({type:"furnace",on:t.on,mode:e,what:"mode",x:t.x,y:t.y,z:t.z}),this.structVersion++,this.workVersion++)}burning(t){return t.on&&t.coal>0&&(t.mode?t.rock>0&&t.stone<Ue.plate:t.ore>0&&t.iron<Ue.plate)}furnaceCalls(t){if(!t.on)return!1;const e=t.mode?t.rock:t.ore,n=t.mode?t.stone:t.iron;return e<=Ue.feedAt||t.coal<=Ue.feedAt||n>=Ue.clearAt}feedNeed(t,e){if(!t.on||t.remove||!t.built)return null;const n=t.mode===1,i=n?fe:Wi,s=n?t.rock:t.ore,o=n?t.stone:t.iron,a=n?Ue.rockHopper:Ue.hopper,l=e.pack[i]+this.avail(i),c=e.pack[sn]+this.spareCoal(),h=new Array(Ce).fill(0);let u=!1;return o<Ue.plate&&s+l>0&&t.coal+c>0&&(s<=Ue.feedAt&&l>0&&(h[i]=Math.min(n?Ue.rockBring:Ue.bring,a-s,l,Gt.pack),u=!0),t.coal<=Ue.feedAt&&c>0&&(h[sn]=Math.max(0,Math.min(Ue.bring,Ue.hopper-t.coal,c,Gt.pack-h[i])),u=u||h[sn]>0)),o>=Ue.clearAt&&(u=!0),u?h:null}feedFirst(t){for(const e of this.structs.values()){if(e.kind!=="furnace"||!e.built||e.remove||!e.on||this.claims.has(e.key)||!this.furnaceCalls(e))continue;const n=this.feedNeed(e,t);if(!n)continue;if(this.searchNodes>=ps)return!1;const i=(u,f,d)=>f===e.y&&u>=e.x-1&&u<=e.x+e.sx&&d>=e.z-1&&d<=e.z+e.sz&&this.structAt.get(rt(u,f,d))!==e&&!this.taken(u,f,d,t)?1:0,s=this.nav.find(t.x,t.y,t.z,i,!1,9e3,e.x,e.y,e.z);if(this.searchNodes+=this.nav.lastNodes,!s){t.feedFail=this.time;continue}const o=s.path.length>0?s.path[s.path.length-1]:rt(t.x,t.y,t.z),a=Math.max(e.x,Math.min(e.x+e.sx-1,Xt(o))),l=Math.max(e.z,Math.min(e.z+e.sz-1,qt(o))),c={kind:"feed",cell:rt(a,e.y,l),need:n,stage:1};this.claims.set(e.key,t.id);let h=!1;for(let u=0;u<Ce;u++){const f=n[u]-t.pack[u];f>0&&(h=!0,t.res[u]=f,this.reserved[u]+=f)}return c.stage=h?0:1,t.task=c,t.fails=0,t.lost=0,this.go(t,h?[]:s.path),!0}return!1}order(t,e){this.orders[t]=Math.max(0,Math.min(60,this.orders[t]+e)),this.workVersion++}craftWant(t){const e=Ai[t];let n=this.total[e.out];for(const s of this.dwarfs)n+=s.pack[e.out];let i=this.planned[e.out]-n;return e.out===He&&this.time-this.ladderWant<60&&(i=Math.max(i,Gt.ladders-n)),Math.max(0,i)+this.orders[e.out]}pickRecipe(t){for(let e=0;e<Ai.length;e++){if(this.craftWant(e)<=0)continue;let n=!0;for(const[i,s]of Ai[e].cost)t.pack[i]+this.avail(i)<s&&(n=!1);if(n)return e}return-1}get hasBench(){for(const t of this.structs.values())if(t.kind==="bench"&&t.built)return!0;return!1}local(t,e,n){const i=t.x+t.sx-1,s=t.z+t.sz-1;switch(t.dir){case 0:return[i-n,t.z+e];case 1:return[t.x+n,s-e];case 2:return[t.x+e,s-n];default:return[i-e,t.z+n]}}turn2(t,e,n){switch(t.dir){case 0:return[-n,e];case 1:return[n,-e];case 2:return[e,-n];default:return[-e,n]}}stall(t,e){const[n,i,s,o]=lu[e%lu.length],[a,l]=this.local(t,n,i),[c,h]=this.turn2(t,s,o);return{x:a,z:l,tx:a+c,tz:l+h,face:Math.atan2(c,h)}}planWalls(t){const e=zn.market.w,n=zn.market.d,i=e-hn.gap>>1,s=i+hn.gap-1,o=(a,l,c)=>{const[h,u]=this.local(t,a,l),f=rt(h,t.y+c,u);t.walls.push(f),this.marketWalls.add(f),this.nav.noTall.add(f+65536)};for(let a=0;a<e;a++)(a<i||a>s)&&o(a,0,0),o(a,n-1,0);for(let a=1;a<n-1;a++)o(0,a,0),o(e-1,a,0);for(const[a,l]of[[0,0],[e-1,0],[0,n-1],[e-1,n-1],[i-1,0],[s+1,0],[0,n>>1],[e-1,n>>1]]){o(a,l,1);const[c,h]=this.local(t,a,l);this.marketLamps.add(rt(c,t.y+2,h))}for(const a of t.walls){const l=Xt(a),c=Jt(a),h=qt(a);this.world.get(l,c,h)!==Tn&&(this.builds.set(a,{piece:"block",id:Tn}),this.sites.set(l,c,h,!0))}}dropMarket(t){const e=this.market;if(e){for(const n of e.walls){const i=Xt(n),s=Jt(n),o=qt(n);this.builds.delete(n)?this.sites.set(i,s,o,!1):t&&this.world.get(i,s,o)===Tn&&this.world.dig.set(i,s,o,!0)}for(const n of this.traders)n.state<2&&this.sendHome(n);e.open&&this.events.push({type:"market",open:!1}),this.marketWalls.clear(),this.nav.noTall.clear();for(const n of this.marketLamps){const i=Xt(n),s=Jt(n),o=qt(n),a=this.world.get(i,s,o);Ke(a)&&((a&127)===os||(a&127)===ir)&&this.world.set(i,s,o,ye|gn)}this.marketLamps.clear(),this.structs.delete(e.id),this.market=null,this.structVersion++,this.planVersion++,this.workVersion++}}trade(t,e){const n=this.market;if(!n||!n.open||!this.traders.some(c=>c.state===1))return{done:0,why:"There is no trader at the market just now"};const i=df[t],s=Math.min(e,Math.floor(this.spare(i.give)/i.n));if(s<=0)return{done:0,why:`Not enough ${co[i.give].toLowerCase()}: ${i.n} for ${i.m} ${co[i.get].toLowerCase()}`};const o=s;this.takeOut(i.give,i.n*o);const a=this.traders.find(c=>c.state===1),l=this.stall(n,a.spot);return this.store(i.get,i.m*o,l.x,n.y,l.z),this.events.push({type:"trade",give:i.give,n:i.n*o,get:i.get,m:i.m*o}),{done:o,why:o<e?"That is all the stores allow":""}}someoneOn(t,e,n,i){for(const s of this.dwarfs)if(s!==i&&s.x===t&&s.z===n&&s.y===e+1)return s;return null}someoneIn(t,e,n,i){for(const a of this.dwarfs)if(a!==i&&a.x===t&&a.z===n&&(a.y===e||a.y+1===e))return!0;for(const a of this.traders)if(a.x===t&&a.z===n&&e>=a.y&&e<=a.y+2)return!0;const s=this.kingM;if(s.x===t&&s.z===n&&this.kingKey>=0&&(s.y===e||s.y+1===e))return!0;const o=this.visitor;return!!o&&o.x===t&&o.z===n&&(o.y===e||o.y+1===e)}someoneInside(t){const e=n=>n.x>=t.x&&n.x<t.x+t.sx&&n.z>=t.z&&n.z<t.z+t.sz&&n.y+1>=t.y&&n.y<t.y+t.h;for(const n of this.dwarfs)if(e(n))return!0;for(const n of this.traders)if(e(n))return!0;return!!this.visitor&&e(this.visitor)}census(){const t=this.occ,e=this.nav.busy;t.clear(),e.clear();const n=a=>{const l=rt(a.x,a.y,a.z),c=t.get(l);if(!c)t.set(l,a);else if(!this.paired(c,a)){const h=a.tall?c:c.tall?a:this.spots.get(l)===a.id?c:a;h===c&&t.set(l,a),h.crowded=!0}a.md<=0&&a.pi>=a.path.length&&e.add(l)};for(const a of this.dwarfs)n(a);this.visitor&&n(this.visitor);for(const a of this.traders)n(a);for(const a of this.traders)this.reserve(a,!1);for(const a of this.traders)this.reserveAhead(a),a.state===1&&(a.b1>=0&&e.add(a.b1),a.b2>=0&&e.add(a.b2),a.b3>=0&&e.add(a.b3),a.b4>=0&&e.add(a.b4));const i=this.king,s=this.kingM;s.x=Math.floor(i.x),s.y=Math.floor(i.y+.01),s.z=Math.floor(i.z),s.rx=i.x,s.ry=i.y,s.rz=i.z;const o=rt(s.x,s.y,s.z);o!==this.kingKey&&(this.kingKey>=0&&this.spots.get(this.kingKey)===Fo&&this.spots.delete(this.kingKey),this.kingKey=o),this.spots.has(o)||this.spots.set(o,Fo),t.has(o)||t.set(o,s),e.add(o)}reserve(t,e=!0){const n=this.occ,i=rt(t.x,t.y,t.z);for(const c of[t.b1,t.b2,t.b3,t.b4])c>=0&&c!==i&&n.get(c)===t&&n.delete(c);let s=-1,o=-1,a=-1,l=-1;if(!t.raid)if(t.state===1){const c=this.market;if(c){const h=this.stall(c,t.spot),u=Math.round(Math.cos(h.face)),f=-Math.round(Math.sin(h.face)),d=h.tx-h.x,p=h.tz-h.z;s=rt(h.tx,c.y,h.tz),o=rt(h.x+u,c.y,h.z+f),a=rt(h.tx+u,c.y,h.tz+f),l=rt(h.x+u-d,c.y,h.z+f-p)}}else t.pi<t.path.length&&(s=t.path[t.pi]),t.pi+1<t.path.length&&(o=t.path[t.pi+1]);t.b1=s,t.b2=o,t.b3=a,t.b4=l;for(const c of[s,a,l])c>=0&&!n.has(c)&&n.set(c,t);(e||t.state===1)&&this.reserveAhead(t)}reserveAhead(t){t.b2>=0&&!this.occ.has(t.b2)&&this.occ.set(t.b2,t)}cellsOf(t,e){if(e.length=0,e.push(rt(t.x,t.y,t.z)),t.tall){const n=t;n.b1>=0&&e.push(n.b1),n.b2>=0&&e.push(n.b2),n.b3>=0&&e.push(n.b3),n.b4>=0&&e.push(n.b4)}return e}moverOf(t){if(t===Fo)return this.kingM;for(const e of this.dwarfs)if(e.id===t)return e;for(const e of this.traders)if(e.id===t)return e;return this.visitor&&this.visitor.id===t?this.visitor:null}passing(t,e){return t.pass===e.id||e.pass===t.id}clearOf(t,e){const n=this.cellsOf(t,this.cellsA),i=this.cellsOf(e,this.cellsB);t.md>0&&n.push(rt(t.fx,t.fy,t.fz)),e.md>0&&i.push(rt(e.fx,e.fy,e.fz)),!t.tall&&t.pi<t.path.length&&n.push(t.path[t.pi]),!e.tall&&e.pi<e.path.length&&i.push(e.path[e.pi]);for(const s of n)if(i.includes(s))return!1;return!0}paired(t,e){if(t.tall||e.tall)return!1;const n=t,i=e;if(n.mate===i.id||i.mate===n.id)return!0;const s=this.calls.get(n.id);if(s&&s.helper===i.id)return!0;const o=this.calls.get(i.id);return!!o&&o.helper===n.id}inWay(t,e,n,i){const s=rt(e,n,i),o=this.occ;let a=o.get(s);return a&&a!==t&&!this.paired(a,t)&&!this.passing(a,t)||(a=o.get(s+65536),a&&a!==t&&!this.paired(a,t)&&!this.passing(a,t))||(a=o.get(s-65536),a&&a!==t&&!this.paired(a,t)&&!this.passing(a,t))?a:null}crossing(t,e,n,i){if(e===t.x||i===t.z)return null;const s=this.occ.get(rt(e,n,t.z)),o=this.occ.get(rt(t.x,n,i));return s&&s===o&&s!==t&&s.tall&&!this.passing(s,t)||s&&s!==t&&s.md>0&&s.x===e&&s.z===t.z&&s.fx===t.x&&s.fz===i&&!this.passing(s,t)?s:o&&o!==t&&o.md>0&&o.x===t.x&&o.z===i&&o.fx===e&&o.fz===t.z&&!this.passing(o,t)?o:null}leaving(t,e,n,i){const s=e-t.x,o=i-t.z,a=c=>c!==t&&c.md>0&&!this.passing(c,t)&&(c.fx===e&&c.fz===i&&c.fy===n&&c.mt<c.md*.5&&!(c.x-c.fx===s&&c.z-c.fz===o&&c.y===c.fy)||c.side===1&&c.x!==c.fx&&c.z!==c.fz&&c.x===e&&c.fz===i&&Math.abs(c.y-n)<=1);for(const c of this.dwarfs)if(a(c))return c;for(const c of this.traders)if(a(c))return c;const l=this.visitor;return l&&a(l)?l:null}stillIn(t,e,n,i){const s=a=>a.md>0&&a.fx===t&&a.fz===e&&(a.fy===n||a.fy===i)&&a.mt<a.md*.75;for(const a of this.dwarfs)if(s(a))return!0;for(const a of this.traders)if(s(a))return!0;const o=this.visitor;return!!o&&s(o)}barred(t,e,n,i){return this.inWay(t,e,n,i)??this.crossing(t,e,n,i)??this.leaving(t,e,n,i)}taken(t,e,n,i){const s=rt(t,e,n),o=this.spots;let a=o.get(s);return a!==void 0&&a!==i.id||(a=o.get(s+65536),a!==void 0&&a!==i.id)?!0:(a=o.get(s-65536),a!==void 0&&a!==i.id)}claimPlace(t,e){t.place>=0&&t.place!==e&&this.spots.get(t.place)===t.id&&this.spots.delete(t.place);const n=this.spots.get(e);n===void 0||n===t.id?(this.spots.set(e,t.id),t.place=e):t.place=-1}unclaim(t){t.place>=0&&this.spots.get(t.place)===t.id&&this.spots.delete(t.place),t.place=-1}go(t,e,n=!0){t.path=e,t.pi=0,t.bumpAt=-1,t.bumpN=0,t.barT=-1,n?this.claimPlace(t,e.length?e[e.length-1]:rt(t.x,t.y,t.z)):this.unclaim(t),t.tall&&this.reserve(t)}putAt(t,e,n,i){const s=rt(t.x,t.y,t.z);this.occ.get(s)===t&&this.occ.delete(s),t.x=e,t.y=n,t.z=i;const o=rt(e,n,i);this.occ.has(o)||this.occ.set(o,t)}freeNear(t,e,n,i,s=4){const o=this.nav;for(let a=0;a<=s;a++)for(let l=-a;l<=a;l++)for(let c=-a;c<=a;c++)if(Math.max(Math.abs(c),Math.abs(l))===a)for(const h of[0,1,-1]){const u=t+c,f=e+h,d=n+l;if(o.stands(u,f,d)&&!this.taken(u,f,d,i)&&!this.inWay(i,u,f,d))return[u,f,d]}return null}movable(t){if(t.md>0||t===this.kingM)return!1;if(t.tall){const n=t.state;return n!==1&&n!==6&&n!==8}const e=t;return e.stun>0||e.up>0||e.mate>=0||e.act===$a||this.calls.has(e.id)?!1:!(e.visitor&&this.knocking)}canGo(t,e,n,i,s,o,a){const l=this.nav;l.head=t.tall?hn.head:2;const c=l.canStep(e,n,i,s,o,a)&&l.rungFor(e,n,i,s,o,a)<0;return l.head=2,c}beginStep(t,e,n,i,s){const o=rt(t.x,t.y,t.z);this.occ.get(o)===t&&this.occ.delete(o);const a=e===t.x&&i===t.z;t.fx=t.x,t.fy=t.y,t.fz=t.z,t.x=e,t.y=n,t.z=i,this.occ.set(rt(e,n,i),t),t.mt=0,t.side=s?1:0,t.bumpAt=-1,t.bumpN=0,t.barT=-1;const l=e!==t.fx&&i!==t.fz?1.414:1;if(t.tall){const c=t;if(c.ramp=!1,n!==t.fy){const h=this.world.get(n>t.fy?e:t.fx,Math.max(n,t.fy)-1,n>t.fy?i:t.fz);c.ramp=As(h)}t.md=(n===t.fy?l:c.ramp?hn.onStairs:hn.onStep)/(c.raid?Hs.walk:hn.walk)}else{const c=t,h=c.task&&c.task.kind==="gate"&&c.task.stage===1;if(a)c.md=Gt.rung*Math.abs(n-t.fy),c.act=gf;else if(n!==t.fy){const u=this.world.get(n>t.fy?e:t.fx,Math.max(n,t.fy)-1,n>t.fy?i:t.fz);c.md=(As(u)?Gt.stairs:Gt.step)/(h?eu.run:1),c.act=ta}else c.md=l/(h?Gt.walk*eu.run:c.load>0?Gt.loaded:Gt.walk),c.act=ta}s&&(t.md*=Gt.squeeze),a||(t.face=Math.atan2(e-t.fx,i-t.fz))}exchange(t,e){if(t.md>0||!this.movable(e))return!1;const n=t.x,i=t.y,s=t.z,o=e.x,a=e.y,l=e.z,c=rt(n,i,s),h=rt(o,a,l);let u=-1;if(n===o&&s===l){if(Math.abs(i-a)!==2||t.tall||e.tall)return!1;u=rt(n,i+a>>1,s)}else{if(!this.canGo(t,n,i,s,o,a,l)||!this.canGo(e,o,a,l,n,i,s))return!1;if(n!==o&&s!==l){if(this.occ.has(rt(n,i,l))||this.occ.has(rt(o,i,s))||this.occ.has(rt(n,a,l))||this.occ.has(rt(o,a,s))||this.stillIn(n,l,i,a)||this.stillIn(o,s,i,a))return!1}else{const f=s!==l?1:0,d=n!==o?1:0;for(let p=-1;p<=1;p+=2){const g=this.occ.get(rt(n+f*p,i,s+d*p)),m=this.occ.get(rt(o+f*p,a,l+d*p));if(g&&g.side===1&&g.md>0||m&&m.side===1&&m.md>0)return!1}}}if(!e.tall){const f=e;f.work>0&&f.shoved<0&&(f.shoved=f.act)}return this.beginStep(t,o,a,l,!0),this.beginStep(e,n,i,s,!0),this.occ.set(h,t),this.occ.set(c,e),this.rejoin(t,c,u),this.rejoin(e,h,u),!0}rejoin(t,e,n){const i=rt(t.x,t.y,t.z),s=t.path,o=t.pi;if(o<s.length&&s[o]===i){t.pi=o+1;return}if(o+1<s.length&&s[o+1]===i){t.pi=o+2;return}const a=n>=0?[n,e]:[e];t.path=o<s.length?a.concat(s.slice(o)):a,t.pi=0}wayRound(t,e,n=1/0){if(this.searchNodes>=ps)return null;const i=t.path[t.path.length-1],s=this.nav;s.head=t.tall?hn.head:2;const o=this.cellsOf(e,this.cellsB),a=[];for(const f of o)s.busy.has(f)||(s.busy.add(f),a.push(f));const l=t.path;let c=-1;for(let f=t.pi;f<l.length&&f<t.pi+12;f++)o.includes(l[f])&&(c=f);const h=c+(t.tall||e.tall?3:2);let u=null;if(c>=0&&h<l.length-1){const f=l[h],d=s.pathTo(t.x,t.y,t.z,Xt(f),Jt(f),qt(f),!1,500);this.searchNodes+=s.lastNodes,d&&d.path.length>0&&d.path.length<=h-t.pi+1+Math.min(n,8)&&!o.some(p=>d.path.includes(p))&&(u=d.path.concat(l.slice(h+1)))}if(!u){const f=s.pathTo(t.x,t.y,t.z,Xt(i),Jt(i),qt(i),!1,1500);this.searchNodes+=s.lastNodes,f&&f.path.length>0&&f.path.length<=l.length-t.pi+n&&!o.some(d=>f.path.includes(d))&&(u=f.path)}for(const f of a)s.busy.delete(f);return s.head=2,u}turnOff(t,e){t.path=e,t.pi=0,t.bumpAt=-1,t.tall&&this.reserve(t)}slipPast(t,e){if(t.md>0||t.pi>=t.path.length||t.tall&&e.tall&&(Math.abs(t.lx)+Math.abs(t.lz)>.03||Math.abs(e.lx)+Math.abs(e.lz)>.03))return!1;const n=t.path[t.pi],i=Xt(n)-t.x,s=qt(n)-t.z;if(i===0&&s===0)return!1;const o=this.cellsOf(e,this.cellsB);let a=-1;for(let g=t.pi;g<t.path.length;g++)if(!o.includes(t.path[g])){a=t.path[g];break}if(a<0)return!1;const l=this.inWay(t,Xt(a),Jt(a),qt(a));if(l&&l!==e)return!1;const c=Math.hypot(i,s);let h=-s/c,u=i/c;const f=e===this.kingM,d=(g,m)=>{for(let v=g.pi;v<g.path.length&&v<g.pi+6;v++){const _=Xt(g.path[v])-m.x,y=qt(g.path[v])-m.z;if(Math.abs(_)>1||Math.abs(y)>1||_===0&&y===0)continue;const b=_*h+y*u;if(Math.abs(b)>.1)return Math.sign(b)}return 0};if((d(t,e)<0||d(t,e)===0&&d(e,t)>0)&&(h=-h,u=-u),f){const g=this.king;(g.x-(e.x+.5))*h+(g.z-(e.z+.5))*u>.02&&(h=-h,u=-u)}const p=f?Gt.pastKing:Gt.aside;if(t.pass=e.id,t.sx=h*p,t.sz=u*p,!f)e.pass=t.id,e.sx=-h*p,e.sz=-u*p;else if(!t.tall&&this.kingIn&&this.time-this.lastPardon>4){const g=t;this.lastPardon=this.time,g.say=F0[this.rng.int(F0.length)],g.sayT=3,this.events.push({type:"hail",id:g.id,name:g.name,text:g.say})}return!0}giveUp(t){if(t.bumpAt=-1,t.tall){const i=t;i.raid?i.state===7?this.raidIn(i)||this.raidOut(i):i.state===9?this.raidOut(i):i.state===5&&(i.state=6,i.t=Hs.linger,this.go(i,[])):this.reroute(i);return}const e=t,n=e.task;if(n&&n.kind==="visit"){const i=this.freeNear(At,et,ne+1,e,5),s=i?this.nav.pathTo(e.x,e.y,e.z,i[0],i[1],i[2],!1,4e3):null;this.go(e,s?s.path:[]);return}if(n&&n.kind==="leave"){this.go(e,[]);return}this.dropTask(e),e.wait=.3+this.rng.next()*.5}bump(t,e,n){const i=this.time;if(t.bumpAt!==n&&(t.bumpAt=n,t.bumpT=i),t.barT<0&&(t.barT=i),t.tall||(t.act=Si),e.md>0)return;const s=i-t.bumpT,o=rt(t.x,t.y,t.z),l=rt(e.x,e.y,e.z)===n,c=e.pi<e.path.length,h=e===this.kingM,u=t.tall||e.tall||h;if(!u&&c&&l&&e.path[e.pi]===o){if(!(t.bumpN&1)){t.bumpN|=1;const p=this.wayRound(t,e,Gt.round);if(p){this.turnOff(t,p);return}}if(this.exchange(t,e))return}if(s<(c?u?.4:1.2:Gt.yield))return;const f=t.path[t.path.length-1],d=!h&&!c&&!e.tall&&!e.task&&this.movable(e);if(n===f&&l){if(d&&this.stepAside(e,!0))return;s>2&&this.giveUp(t);return}if(!(t.tall&&d&&this.stepAside(e,!1))){if(!(t.bumpN&2)){t.bumpN|=2;const p=this.wayRound(t,e);if(p){this.turnOff(t,p);return}}if(u){if(h&&this.kingIn&&s<Gt.pardon||this.slipPast(t,e))return}else if(this.exchange(t,e))return;d&&this.stepAside(e,!0)||i-t.barT>4&&this.giveUp(t)}}claimKey(t){return this.structAt.get(t)?.key??t}digOk(t,e,n,i){const s=this.world;if(!s.dig.has(t,e,n))return!1;const o=s.get(t,e,n);if(!B0(o))return!1;const a=rt(t,e,n),l=this.claims.get(a);if(l!==void 0&&l!==i.id)return this.sawBusy=!0,!1;if(Ke(o))return!0;if(this.structAt.has(a+65536))return!1;let c=!1;for(let u=0;u<18;u+=3)if(ge[s.get(t+Vs[u],e+Vs[u+1],n+Vs[u+2])]){c=!0;break}if(!c)return!1;const h=this.someoneOn(t,e,n,i);return h?(h.task&&(this.sawBusy=!0),!1):!0}held(t,e,n){const i=rt(t,e,n),s=this.heldMemo.get(i);if(s!==void 0)return s;const o=this.world,a=o.dig,l=Math.min(Pe-2,e+2+jw);let c=!1;if(a.near(t-1,e+3,n-1,t+1,l,n+1)){t:for(let h=e+3;h<=l;h++)for(let u=-1;u<=1;u++)for(let f=-1;f<=1;f++)if(a.has(t+f,h,n+u)&&ae[o.get(t+f,h,n+u)]){c=!0;break t}}return this.heldMemo.set(i,c),c}wouldDrop(t,e,n){const i=this.world;if(!i.dig.has(t,e+1,n)||!ae[i.get(t,e+1,n)])return!1;for(let c=-1;c<=1;c++)for(let h=-1;h<=1;h++)if((h||c)&&ae[i.get(t+h,e+1,n+c)]&&ae[i.get(t+h,e,n+c)])return!1;const s=rt(t,e,n),o=this.dropMemo.get(s);if(o!==void 0)return o;const a=i.swap(t,e,n,ye|gn),l=!this.support.holds(t,e+1,n);return i.swap(t,e,n,a),this.dropMemo.set(s,l),l}loosens(t,e,n){const i=this.world;if(!ae[i.get(t,e,n)])return!1;const s=i.swap(t,e,n,ye|gn);let o=!1;for(let a=e;a<=e+1&&!o;a++)this.support.unheld(t,a,n,(l,c)=>{i.dig.has(l,a,c)&&(o=!0)});return i.swap(t,e,n,s),o}stepNear(t,e,n){const i=rt(t,e,n),s=this.stepMemo.get(i);if(s!==void 0)return s;const o=this.probe,a=o.steps(t,e,n,!1);let l=!1;const c=[],h=[];for(let u=0;u<a;u++)o.ny[u]===e+1?l=!0:o.ny[u]===e&&(c.push(o.nx[u]),h.push(o.nz[u]));for(let u=0;u<c.length&&!l;u++){const f=o.steps(c[u],e,h[u],!1);for(let d=0;d<f;d++)o.ny[d]===e+1&&(l=!0)}return this.stepMemo.set(i,l),l}stepShape(t,e,n){const i=this.world;if(!ae[i.get(t,e,n)])return!1;const s=ae[i.get(t,e+1,n)]===1,o=ge[i.get(t,e+3,n)]===1;return s?!o:!(o&&ge[i.get(t,e+4,n)]===1)}stepCut(t,e,n,i,s,o){return Math.abs(i-t)+Math.abs(o-n)!==1||s!==e+1&&s!==e+2?!1:this.stepShape(i,e,o)&&!this.stepNear(t,e,n)}overhead(t,e,n,i,s,o){if(i!==t||o!==n||s<e+2||s>e+3||this.stepNear(t,e,n))return!1;const a=this.world;for(let l=0;l<4;l++){const c=t+lc[l],h=n+cc[l];if(!this.stepShape(c,e,h))continue;const u=a.get(c,e+1,h),f=a.get(c,e+2,h);if((ge[u]||a.dig.has(c,e+1,h))&&(ge[f]||a.dig.has(c,e+2,h)))return!1}return!0}cuts(t,e,n,i){const s=this.probe,o=this.world;if(!s.stands(t,e+1,n))return!1;const a=Math.min(24,s.steps(t,e+1,n,!1));if(i&&!s.floor(t,e,n))return!0;if(a===0||!i&&a===1)return!1;for(let p=0;p<a;p++)this.cutX[p]=s.nx[p],this.cutY[p]=s.ny[p],this.cutZ[p]=s.nz[p],this.cutGot[p]=0;this.cutN=a;let l=t,c=e,h=n;i?this.cutLeft=a:(l=this.cutX[0],c=this.cutY[0],h=this.cutZ[0],this.cutGot[0]=1,this.cutLeft=a-1);const u=o.swap(t,e,n,ye|gn),f=s.find(l,c,h,this.goalCut,!1,i?1200:400);this.searchNodes+=s.lastNodes;let d=!f;return d&&!i&&(d=this.strands(t,e,n,a)),o.swap(t,e,n,u),d}strands(t,e,n,i){const s=this.probe,o=this.world,a=48,l=new Int8Array(i).fill(-1),c=[],h=[];for(let p=0;p<i;p++){if(l[p]>=0)continue;const g=rt(this.cutX[p],this.cutY[p],this.cutZ[p]),m=new Set([g]),v=[g];for(let y=0;y<v.length&&m.size<=a;y++){const b=v[y],w=s.steps(Xt(b),Jt(b),qt(b),!1);for(let M=0;M<w;M++){const x=rt(s.nx[M],s.ny[M],s.nz[M]);m.has(x)||(m.add(x),v.push(x))}}this.searchNodes+=v.length;const _=c.length;c.push(m),h.push(m.size>a);for(let y=p;y<i;y++)l[y]<0&&m.has(rt(this.cutX[y],this.cutY[y],this.cutZ[y]))&&(l[y]=_)}let u=-1,f=0;for(let p=0;p<i;p++)this.cutGot[p]=1,h[l[p]]&&(u<0?u=p:l[p]!==l[u]&&(this.cutGot[p]=0,f++));if(u<0)return!0;if(f>0){this.cutLeft=f;const p=s.find(this.cutX[u],this.cutY[u],this.cutZ[u],this.goalCut,!1,1500);if(this.searchNodes+=s.lastNodes,!p)return!0}const d=this.kingIn?rt(Math.floor(this.king.x),Math.floor(this.king.y+.01),Math.floor(this.king.z)):-1;for(let p=0;p<c.length;p++){if(h[p])continue;const g=c[p];if(g.has(d))return!0;for(const m of this.dwarfs)if(g.has(rt(m.x,m.y,m.z)))return!0;for(const m of g){const v=Xt(m),_=Jt(m),y=qt(m),b=this.sites.near(v-1,_-1,y-1,v+1,_+2,y+1),w=this.stores.near(v-1,_-1,y-1,v+1,_+1,y+1);if(b||w)for(let M=-1;M<=2;M++)for(let x=-1;x<=1;x++)for(let S=-1;S<=1;S++){const R=v+S,E=_+M,C=y+x;if(b&&this.sites.has(R,E,C)&&!this.reachOutside(g,R,E,C,2,!1)||w&&M<=1&&this.stores.has(R,E,C)&&!this.heaps.has(rt(R,E,C))&&!this.reachOutside(g,R,E,C,1,!0))return!0}for(let M=0;M<Nn.length;M+=3){const x=v+Nn[M],S=_+Nn[M+1],R=y+Nn[M+2];if(!(x===t&&S===e&&R===n||!o.dig.has(x,S,R))&&!this.reachOutside(g,x,S,R,2,!1))return!0}}}return!1}reachOutside(t,e,n,i,s,o){const a=this.probe;for(let l=-1;l<=s;l++)for(let c=-1;c<=1;c++)for(let h=-1;h<=1;h++){if(!o&&h===0&&c===0&&(l===0||l===1))continue;const u=e+h,f=n-l,d=i+c;if(!t.has(rt(u,f,d))&&a.stands(u,f,d))return!0}return!1}keepFor(t,e=0,n=!1){const i=(this.keepN.get(t)??0)+1;this.keepN.set(t,i),n&&this.dropN.set(t,(this.dropN.get(t)??0)+1),this.keep.set(t,this.time+(e||Math.min(n?30:10,3*2**(i-1))))}kept(t){const e=this.keep.get(t);return e===void 0?!1:e>this.time?!0:(this.keep.delete(t),!1)}mayDig(t,e,n,i,s,o){const a=rt(i,s,o);return this.kept(a)?!1:a===this.unrig?e<=s&&(t!==i||n!==o)&&this.nav.floor(t,e,n):Ke(this.world.get(i,s,o))||this.carve.has(a)?!0:this.wouldDrop(i,s,o)&&(this.dropN.get(a)??0)<au?(this.keepFor(a,0,!0),!1):!this.stepCut(t,e,n,i,s,o)&&this.held(i,s,o)&&!this.overhead(t,e,n,i,s,o)?!1:this.cuts(i,s,o,!1)?(this.keepFor(a),!1):!0}underOk(t,e,n,i){const s=rt(t,e-1,n);return this.carve.has(s)?!0:this.kept(s)||this.held(t,e-1,n)?!1:nn[this.world.get(t,e,n)]||!this.cuts(t,e-1,n,!0)?!0:this.nav.canRig(t,e,n)?i.pack[He]>0?!0:this.avail(He)>0?this.time-i.ladderFail<40?!1:(this.wantLadder=!0,!0):(this.ladderWant=this.time,!1):(this.keepFor(s),!1)}digFrom(t,e,n,i,s){if(this.wantLadder=!1,s){const a=e+Gt.reachUp+Gt.lift;if(!this.world.dig.near(t-1,a,n-1,t+1,a,n+1))return-1;for(let l=0;l<Hc.length;l+=3){const c=t+Hc[l],h=n+Hc[l+2];if(this.digOk(c,a,h,i)&&this.mayDig(t,e,n,c,a,h))return rt(c,a,h)}return-1}if(!this.world.dig.near(t-1,e-1,n-1,t+1,e+Gt.reachUp,n+1))return-1;const o=Nn.length-3;for(let a=0;a<o;a+=3){const l=t+Nn[a],c=e+Nn[a+1],h=n+Nn[a+2];if(this.digOk(l,c,h,i)&&this.mayDig(t,e,n,l,c,h))return rt(l,c,h)}return this.digOk(t,e-1,n,i)&&this.underOk(t,e,n,i)?rt(t,e-1,n):-1}siteOk(t,e,n,i,s,o,a){if(!this.sites.has(t,e,n))return 0;const l=rt(t,e,n),c=this.structAt.get(l),h=this.claims.get(c?c.key:l);if(h!==void 0&&h!==i.id)return this.sawBusy=!0,0;if(c){if(this.structAt.get(rt(s,o,a))===c)return 0;if(!c.built){for(const[d,p]of zn[c.kind].cost)if(i.pack[d]+this.avail(d)<p)return 0;return 5}return c.remove?c.kind==="yard"&&!this.yardEmpty(c)?0:7:c.kind==="furnace"?this.feedNeed(c,i)?3:0:c.kind==="bench"&&this.pickRecipe(i)>=0?8:0}const u=this.builds.get(l);if(u){if(!this.canPlace(u,t,e,n))return 0;for(const[d,p]of Zo(u.piece,u.id))if(i.pack[d]+this.avail(d)<p)return 0;return 2}if(this.fells.has(l))return 9;const f=this.lights.get(l);return f&&this.lightWants(f)&&i.pack[sn]+this.avail(sn)>0?4:0}jobAt(t,e,n){const i=this.seeker,s=e+Gt.reachUp+(this.seekLift?Gt.lift:0);if(this.taken(t,e,n,i)){let a=this.digFrom(t,e,n,i,this.seekLift)>=0;if(!a&&!this.seekLift&&this.sites.near(t-1,e-1,n-1,t+1,s,n+1))for(let l=0;l<Nn.length-3&&!a;l+=3)a=this.siteOk(t+Nn[l],e+Nn[l+1],n+Nn[l+2],i,t,e,n)!==0;if(a){const l=rt(t,e,n),c=this.byId(this.spots.get(l)??this.spots.get(l+65536)??this.spots.get(l-65536)??-1);c&&!c.task?c.wait>.3&&(c.wait=.3):c&&(this.sawBusy=!0)}return 0}if(this.seekLift){if(!ge[this.world.get(t,e+2,n)]||!ae[this.world.get(t,e-1,n)]||nn[this.world.get(t,e,n)])return 0;const a=this.digFrom(t,e,n,i,!0);return a<0?0:(this.hit=a,6)}const o=this.digFrom(t,e,n,i,!1);if(o>=0)return this.hit=o,1;if(this.sites.near(t-1,e-1,n-1,t+1,s,n+1))for(let a=0;a<Nn.length-3;a+=3){const l=t+Nn[a],c=e+Nn[a+1],h=n+Nn[a+2],u=this.siteOk(l,c,h,i,t,e,n);if(u)return this.hit=rt(l,c,h),u}return 0}sourceAt(t,e,n){if(!this.stores.near(t-1,e-1,n-1,t+1,e+1,n+1))return 0;const i=this.seekNeed,s=this.seeker;if(this.taken(t,e,n,s))return 0;let o=null;for(let a=-1;a<=1;a++)for(let l=-1;l<=1;l++)for(let c=-1;c<=1;c++){if(!this.stores.has(t+c,e+a,n+l))continue;const h=rt(t+c,e+a,n+l),u=this.heaps.get(h);if(u){for(let d=0;d<Ce;d++)if(u[d]>0&&i[d]>s.pack[d])return this.hit=h,1;continue}const f=this.structAt.get(h);if(!(!f||f===o||!f.built)){if(o=f,f.kind==="yard")for(let d=f.z;d<f.z+f.sz;d++)for(let p=f.x;p<f.x+f.sx;p++){const g=rt(p,f.y,d),m=this.piles.get(g);if(m&&m.n>0&&i[m.kind]>s.pack[m.kind])return this.hit=g,1}else if(f.kind==="furnace"&&(f.iron>0&&i[yn]>s.pack[yn]||f.stone>0&&i[Cn]>s.pack[Cn]))return this.hit=f.key,1}}return 0}dropAt(t,e,n){if(!this.yardCells.near(t-1,e-1,n-1,t+1,e+1,n+1))return 0;const i=this.seeker;if(this.taken(t,e,n,i))return 0;let s=null;for(let o=-1;o<=1;o++)for(let a=-1;a<=1;a++)for(let l=-1;l<=1;l++){if(!this.yardCells.has(t+l,e+o,n+a))continue;const c=this.structAt.get(rt(t+l,e+o,n+a));if(!c||c===s||!c.built||c.kind!=="yard"||c.remove)continue;s=c;let h=0;for(let u=c.z;u<c.z+c.sz;u++)for(let f=c.x;f<c.x+c.sx;f++){const d=rt(f,c.y,u),p=this.piles.get(d);if(!(!p||p.closing)){if(p.n>0&&p.n<Ks&&i.pack[p.kind]>0)return this.hit=d,1;p.n===0&&!h&&(h=d)}}if(h&&(i.load>i.pack[fe]||i.pack[fe]>0&&this.stoneCells<this.stoneMax))return this.hit=h,1}return 0}dropTask(t){const e=t.task;if(e&&e.cell>=0){this.claims.get(e.cell)===t.id&&this.claims.delete(e.cell);const i=this.claimKey(e.cell);this.claims.get(i)===t.id&&this.claims.delete(i)}for(let i=0;i<Ce;i++)t.res[i]&&(this.reserved[i]-=t.res[i],t.res[i]=0);if(e&&e.kind==="lift"){const i=this.byId(e.who??-1);i&&i.mate===t.id&&(i.up=0,i.mate=-1);const s=this.calls.get(e.who??-1);s&&s.helper===t.id&&(s.helper=-1),t.mate=-1}const n=this.calls.get(t.id);if(n){this.calls.delete(t.id);const i=n.helper>=0?this.byId(n.helper):null;i&&i.task&&i.task.kind==="lift"&&i.task.who===t.id&&(i.mate=-1,i.task=null,i.work=0,i.wait=.2,i.act!==ou&&(i.act=Si),this.go(i,[]))}t.up=0,t.mate=-1,e&&(e.cell>=0||e.kind==="lift")&&this.workVersion++,t.task=null,t.work=0,t.shoved=-1,t.act!==ou&&(t.act=Si),this.go(t,[])}seek(t,e,n,i,s,o,a,l=null,c=0){let h=a?a.nearest(t.x,t.y,t.z,c):-1;if(l){const d=l.nearest(t.x,t.y,t.z,c);d>=0&&(h<0||z0(d,t)<z0(h,t))&&(h=d)}const u=h>=0?this.nav.find(t.x,t.y,t.z,e,n,i,Xt(h),Jt(h),qt(h),o):this.nav.find(t.x,t.y,t.z,e,n,i);this.searchNodes+=this.nav.lastNodes;const f=this.searchLog[s+(n?" rig":h<0?" all round":o?"":" wide")]??=[0,0,0];return f[0]++,f[1]+=this.nav.lastNodes,u||f[2]++,u}wantsRungs(t,e){let n=t.x,i=t.y,s=t.z;for(const o of e){const a=Xt(o),l=Jt(o),c=qt(o);if(this.nav.rungFor(n,i,s,a,l,c)>=0)return!0;n=a,i=l,s=c}return!1}wayTo(t,e,n,i,s,o,a,l){this.sawBusy=!1,this.viaRig=!1;let c=a?this.seek(t,e,!1,1e4,n,!1,null):this.seek(t,e,!1,5e3,n,!0,i,s,o);if(c||!a&&!this.sawBusy&&(c=this.seek(t,e,!1,1e4,n,!1,i,s,o),c))return c;const h=this.sawBusy;if(l&&this.dwarfs.length>1&&this.world.dig.total>0&&this.searchNodes<ps&&this.time-this.liftFail>1.5){this.seekLift=!0;const u=t.fails%8===7;if(c=this.seek(t,e,!1,u?5e3:2500,"lift",!u,i,null,o),this.seekLift=!1,c)return c;this.liftFail=this.time}return this.sawBusy=h||this.sawBusy,this.sawBusy?null:t.pack[He]<=0&&(!l||this.avail(He)<=0||this.time-t.ladderFail<40)?(l&&this.avail(He)<=0&&(this.ladderWant=this.time),null):(c=this.seek(t,e,!0,5e3,n,!1,i,s,o),c&&(this.viaRig=this.wantsRungs(t,c.path)),c)}answerCall(t){let e=-1,n=1/0;for(const[o,a]of this.calls){if(a.helper>=0||o===t.id)continue;const l=Math.abs(a.x-t.x)+Math.abs(a.z-t.z)+Math.abs(a.y-t.y)*1.5;l<n&&(n=l,e=o)}if(e<0||this.searchNodes>=ps)return!1;const i=this.calls.get(e),s=this.nav.pathTo(t.x,t.y,t.z,i.x,i.y,i.z,!1,6e3);return this.searchNodes+=this.nav.lastNodes,s?(i.helper=t.id,t.task={kind:"lift",cell:-1,need:null,stage:0,who:e},this.go(t,s.path,!1),!0):!1}findWork(t){if(t.load>=Gt.pack){t.task={kind:"haul",cell:-1,need:null,stage:0};return}if(this.calls.size>0&&this.answerCall(t)||this.feedCalls>0&&this.time-t.feedFail>8&&this.feedFirst(t))return;const e=this.world,n=e.dig.total>0||this.sites.total>0;if(this.litter.total>0&&(!n||t.fails>0||this.tidying()*3<this.dwarfs.length)&&this.tidy(t))return;if(n){if(this.searchNodes>=ps)return;this.seeker=t;const s=t.fails%4===3&&(!t.sawBusy||t.fails%12===11),o=this.wayTo(t,this.goalJob,"job",e.dig,this.sites,t.fails%3,s,!0);if(t.sawBusy=this.sawBusy,o&&(this.viaRig||o.token===1&&this.wantLadder)&&t.pack[He]<=0){const a=Math.min(Gt.ladders,this.avail(He)),l=new Array(Ce).fill(0);l[He]=a,t.res[He]=a,this.reserved[He]+=a,t.task={kind:"ladders",cell:-1,need:l,stage:0};return}if(o){t.fails=0,t.lost=0;const a=this.hit;if(this.claims.set(this.claimKey(a),t.id),this.go(t,o.path),o.token===1||o.token===6){t.task={kind:"dig",cell:a,need:null,stage:1,lift:o.token===6};return}const l=new Array(Ce).fill(0),c={kind:"build",cell:a,need:l,stage:0};if(o.token===2){const u=this.builds.get(a);for(const[f,d]of Zo(u.piece,u.id))l[f]=d}else if(o.token===5){c.kind="works";for(const[u,f]of zn[this.structAt.get(a).kind].cost)l[u]=f}else if(o.token===7)c.kind="raze";else if(o.token===9)c.kind="fell";else if(o.token===3){c.kind="feed";const u=this.feedNeed(this.structAt.get(a),t);if(u)for(let f=0;f<Ce;f++)l[f]=u[f]}else if(o.token===8){c.kind="craft";const u=Math.max(0,this.pickRecipe(t)),f=Ai[u];let d=Math.min(f.batch,Math.max(1,this.craftWant(u)));for(const[p,g]of f.cost)d=Math.min(d,Math.floor((t.pack[p]+this.avail(p))/g),Math.floor(Gt.pack/g));d=Math.max(1,d);for(const[p,g]of f.cost)l[p]=g*d;c.recipe=u,c.left=d}else{c.kind="fuel";const u=this.lights.get(a);l[sn]=Math.min(ns.holds-u.fuel,t.pack[sn]+this.avail(sn))}let h=!1;for(let u=0;u<Ce;u++){const f=l[u]-t.pack[u];f>0&&(h=!0,t.res[u]=f,this.reserved[u]+=f)}c.stage=h?0:1,t.task=c,h&&this.go(t,[]);return}t.fails++,t.lost=this.sawBusy?0:t.lost+1}if(t.seen=this.workVersion,t.seenAt=this.time,t.load>0&&(t.haulSeen!==this.storeVersion||this.time-t.haulAt>30)){t.task={kind:"haul",cell:-1,need:null,stage:0};return}t.wait=Math.min(6,1+t.fails*.7)+this.rng.next();const i=rt(t.x,t.y,t.z);(this.builds.has(i)||this.builds.has(i+65536)||e.dig.has(t.x,t.y-1,t.z)||this.structAt.has(i))&&!this.stepAside(t,!1)&&this.clearOff(t)}inPlan(t,e,n){const i=rt(t,e,n),s=this.structAt.get(i)??this.structAt.get(i+65536);if(s&&!s.built)return!0;const o=this.builds.get(i)??this.builds.get(i+65536);return!!o&&o.id>=16}clearOff(t){if(t.offAt=this.time,this.searchNodes>=ps)return!1;const e=this.nav.find(t.x,t.y,t.z,(n,i,s)=>!this.inPlan(n,i,s)&&!this.taken(n,i,s,t)&&!this.world.dig.has(n,i-1,s)?1:0,!1,800);return this.searchNodes+=this.nav.lastNodes,!e||e.path.length===0?!1:(this.go(t,e.path),!0)}stepAside(t,e){if(t.md>0)return!1;const n=this.nav,i=n.steps(t.x,t.y,t.z,!1);let s=-1,o=0,a=-1,l=0;for(let h=0;h<i;h++){const u=n.nx[h],f=n.ny[h],d=n.nz[h];if(this.taken(u,f,d,t)||this.inWay(t,u,f,d))continue;const p=rt(u,f,d);if(this.builds.has(p)||this.builds.has(p+65536)||this.world.dig.has(u,f-1,d)||this.structAt.has(p)){this.rng.int(++l)===0&&(a=h);continue}this.rng.int(++o)===0&&(s=h)}if(s<0&&e&&(s=a),s<0)return!1;const c=rt(n.nx[s],n.ny[s],n.nz[s]);return e&&t.task&&this.dropTask(t),this.go(t,[c]),this.workVersion++,!0}inReach(t,e,n,i){return Math.abs(e-t.x)<=1&&Math.abs(i-t.z)<=1&&n-t.y>=Gt.reachDown&&n-t.y<=Gt.reachUp+t.up*Gt.lift}faceTo(t,e,n){(e!==t.x||n!==t.z)&&(t.face=Math.atan2(e-t.x,n-t.z))}get unrigging(){return this.unrig}restoreRigged(t,e){const n=this.world;for(const i of t){const s=n.get(Xt(i),Jt(i),qt(i));Ke(s)&&(s&127)===ai&&this.rigged.add(i)}e>=0&&this.rigged.has(e)&&n.dig.has(Xt(e),Jt(e),qt(e))&&(this.unrig=e,this.unrigAt=this.time)}footOf(t){for(;this.rigged.has(t-65536);)t-=65536;return t}rungsOf(t){const e=[];for(let n=this.footOf(t);this.rigged.has(n);n+=65536)e.push(n);return e}onRungs(t,e){const n=t[0],i=Xt(n),s=qt(n),o=Jt(n),a=o+t.length,l=new Set(t);l.add(n+t.length*65536);const c=u=>{if(u.x===i&&u.z===s&&u.y>=o&&u.y<=a)return!0;for(let f=u.pi;f<u.path.length;f++)if(l.has(u.path[f]))return!0;return!1};for(const u of this.dwarfs)if(u!==e&&c(u))return!0;if(this.visitor&&c(this.visitor))return!0;const h=this.king;return Math.floor(h.x)===i&&Math.floor(h.z)===s&&h.y>=o-.5&&h.y<=a+.5}spareRungs(t){const e=this.nav,n=t[0],i=n+t.length*65536,s=new Set(t);s.add(i);const o=new Set,a=[];for(const u of s){const f=Xt(u),d=Jt(u),p=qt(u);if(!e.fits(f,d,p))continue;const g=e.steps(f,d,p,!1);for(let m=0;m<g;m++){const v=rt(e.nx[m],e.ny[m],e.nz[m]);s.has(v)||(u===n?o.add(v):a.push(v))}}const l=new Map;let c=0;const h=this.world;for(const u of a){if(l.has(u))continue;const f=[u];l.set(u,0);let d=o.has(u);for(let M=0;M<f.length&&!d;M++){const x=f[M];if(++c>2500)return 2;const S=e.steps(Xt(x),Jt(x),qt(x),!1);for(let R=0;R<S;R++){const E=rt(e.nx[R],e.ny[R],e.nz[R]);if(s.has(E))continue;const C=l.get(E);if(o.has(E)||C===1){d=!0;break}C===void 0&&(l.set(E,0),f.push(E))}}for(const M of f)l.set(M,d?1:2);if(d)continue;let p=lt,g=Pe,m=Dt,v=0,_=0,y=0;const b=new Set(f);for(const M of f){const x=Xt(M),S=Jt(M),R=qt(M);if(x<p&&(p=x),x>v&&(v=x),S<g&&(g=S),S>_&&(_=S),R<m&&(m=R),R>y&&(y=R),this.heaps.has(M))return 0}for(const M of this.dwarfs)if(b.has(rt(M.x,M.y,M.z))||M.md>0&&b.has(rt(M.fx,M.fy,M.fz)))return 0;if(this.visitor&&b.has(rt(this.visitor.x,this.visitor.y,this.visitor.z)))return 0;const w=this.king;if(w.x>=p-1&&w.x<=v+2&&w.z>=m-1&&w.z<=y+2&&w.y>=g-1&&w.y<=_+2||h.dig.any(p-1,g-1,m-1,v+1,_+3,y+1)||this.sites.any(p-1,g-1,m-1,v+1,_+3,y+1))return 0;for(const M of this.structs.values())if(M.kind!=="market"&&M.x+M.sx>p-1&&M.x<=v+1&&M.z+M.sz>m-1&&M.z<=y+1&&M.y+M.h>g-1&&M.y<=_+3)return 2;for(const M of this.lights.keys()){const x=Xt(M),S=Jt(M),R=qt(M);if(x>=p-1&&x<=v+1&&R>=m-1&&R<=y+1&&S>=g-1&&S<=_+3)return 2}}return 1}tidyRungs(){if(this.rigged.size===0)return;const t=this.world;if(this.unrig>=0){const u=Xt(this.unrig),f=Jt(this.unrig),d=qt(this.unrig);if(this.rigged.has(this.unrig)&&t.dig.has(u,f,d)&&this.time-this.unrigAt<90)return;t.dig.set(u,f,d,!1)&&this.removals.delete(this.unrig),this.rigged.has(this.unrig)&&this.rungUse.set(this.unrig,this.time+Gt.rungLeave),this.unrig=-1,this.planVersion++;return}let e=-1,n=1/0;for(const u of this.rigged){if(this.rigged.has(u-65536))continue;const f=this.rungUse.get(u)??0;this.time-f>=Gt.rungIdle&&f<n&&(n=f,e=u)}if(e<0)return;const i=this.rungsOf(e),s=Xt(e),o=Jt(e),a=qt(e),l=o+i.length-1;if(this.onRungs(i,null)||t.dig.any(s-3,o-1,a-3,s+3,l+12,a+3)||this.sites.any(s-3,o-1,a-3,s+3,l+12,a+3)){this.rungUse.set(e,this.time);return}const c=this.spareRungs(i);if(c!==1){this.rungUse.set(e,this.time+(c===2?Gt.rungLeave:Gt.rungIdle));return}let h=!1;for(let u=0;u<8&&!h;u++){const f=s+Jw[u],d=a+Qw[u];for(let p=o;p>=o-2&&!h;p--)this.nav.stands(f,p,d)&&this.nav.floor(f,p,d)&&(h=!0)}if(!h){this.rungUse.set(e,this.time+Gt.rungLeave);return}t.dig.set(s,o,a,!0),this.removals.add(e),this.unrig=e,this.unrigAt=this.time,this.planVersion++,this.workVersion++}takeDown(t,e){const n=this.world,i=this.rungsOf(e);if(this.unrig=-1,n.dig.set(Xt(e),Jt(e),qt(e),!1)&&this.removals.delete(e),this.planVersion++,i.length===0||this.onRungs(i,t)){this.rungUse.set(e,this.time);return}let s=0;for(const a of i){const l=Xt(a),c=Jt(a),h=qt(a),u=n.get(l,c,h);!Ke(u)||(u&127)!==ai||(n.set(l,c,h,ye|u&gn),s++)}const o=Math.max(0,Math.min(s,Gt.pack-t.load));o>0&&this.give(t,He,o),s>o&&this.layDown(t.x,t.y,t.z,He,s-o)}startRig(t,e){t.act=$a,t.work=Gt.rig,t.workCell=e}doDig(t,e){const n=Xt(e.cell),i=Jt(e.cell),s=qt(e.cell);if(e.lift&&t.up===0){if(!this.digOk(n,i,s,t)||Math.abs(n-t.x)>1||Math.abs(s-t.z)>1||i-t.y!==Gt.reachUp+Gt.lift||!ge[this.world.get(t.x,t.y+2,t.z)]){this.dropTask(t);return}let a=this.calls.get(t.id);a||(a={x:t.x,y:t.y,z:t.z,at:this.time,helper:-1},this.calls.set(t.id,a),this.workVersion++),t.act=Si,this.faceTo(t,n,s),this.time-a.at>Gt.liftWait&&(this.keepFor(e.cell,20),this.dropTask(t),t.fails++,t.lost++,t.wait=2);return}if(!this.inReach(t,n,i,s)||!this.digOk(n,i,s,t)){this.dropTask(t);return}if(n===t.x&&s===t.z&&i===t.y-1){if(!this.underOk(t.x,t.y,t.z,t)){this.dropTask(t),t.wait=.4;return}if(!this.carve.has(e.cell)&&!nn[this.world.get(t.x,t.y,t.z)]&&this.cuts(n,i,s,!0)){t.pack[He]>0&&this.nav.canRig(t.x,t.y,t.z)?this.startRig(t,rt(t.x,t.y,t.z)):(this.dropTask(t),t.wait=.5);return}}else if(!this.mayDig(t.x,t.y,t.z,n,i,s)){this.dropTask(t),t.wait=.4;return}if(!this.carve.has(e.cell)&&(this.dropN.get(e.cell)??0)<au&&this.loosens(n,i,s)){this.keepFor(e.cell,0,!0),this.dropTask(t),t.wait=.4;return}const o=this.world.get(n,i,s);this.faceTo(t,n,s),t.act=Gc,t.workCell=e.cell,t.work=Math.max(.3,(Ke(o)?.5:$n[o])*(1+(et-i)/2500))}digCell(t,e){const n=this.world,i=Xt(e),s=Jt(e),o=qt(e),a=n.real(i,s,o);if(n.dig.set(i,s,o,!1),this.removals.delete(e),this.claims.get(e)===t.id&&this.claims.delete(e),(a&127)===Gi){this.openCavern(i,s,o);return}if(Ke(a)){const c=a&127;if(c===Ri||c===ba)this.give(t,Ds,1);else if(c===os||c===ir)this.give(t,gr,1);else if(c===ai){if(e===this.unrig){this.takeDown(t,e);return}this.give(t,He,1)}c!==ye&&n.set(i,s,o,ye|a&gn),this.planVersion++;return}if(!Dr[a])return;const l=this.carve.get(e);if(l!==void 0)this.carve.delete(e),n.set(i,s,o,l);else{const c=cs[a];c>=0&&this.give(t,c,Xn(a)===Yn||ja(a)?2:1);const h=i===t.x&&o===t.z&&s===t.y-1;n.set(i,s,o,ye|gn),h&&!nn[n.get(t.x,t.y,t.z)]&&this.nav.floor(i,s,o)&&(t.fx=t.x,t.fy=t.y,t.fz=t.z,this.putAt(t,t.x,t.y-1,t.z),t.mt=0,t.md=.25,this.go(t,[]))}this.dug++,this.events.push({type:"dig",x:i,y:s,z:o,id:a})}takeFrom(t,e,n,i){const s=this.heaps.get(e);if(s){for(let l=0;l<Ce;l++){let c=n[l]-t.pack[l];if(c<=0||s[l]<=0)continue;(l===fe||l===Cn)&&(c+=Math.max(0,Math.min(i,Gt.pack-t.load-c,this.avail(l))));const h=this.pickUp(e,l,c);this.give(t,l,h);const u=Math.min(t.res[l],h);t.res[l]-=u,this.reserved[l]-=u}return}const o=this.piles.get(e);if(o){const l=o.kind;let c=n[l]-t.pack[l];if(c<=0)return;(l===fe||l===Cn)&&(c+=Math.max(0,Math.min(i,Gt.pack-t.load-c,this.avail(l))));const h=Math.min(c,o.n);o.n-=h,this.total[l]-=h,this.give(t,l,h);const u=Math.min(t.res[l],h);t.res[l]-=u,this.reserved[l]-=u,o.n===0&&(l===fe&&this.stoneCells--,o.kind=-1),this.storeVersion++,this.workVersion++;return}const a=this.structAt.get(e);if(a&&a.kind==="furnace"){for(const l of[yn,Cn]){const c=l===yn?a.iron:a.stone,h=Math.min(n[l]-t.pack[l],c);if(h<=0)continue;l===yn?a.iron-=h:a.stone-=h,this.total[l]-=h,this.give(t,l,h);const u=Math.min(t.res[l],h);t.res[l]-=u,this.reserved[l]-=u,this.storeVersion++,this.structVersion++}a.iron+a.stone===0&&this.eachBase(a,(l,c)=>this.stores.set(l,a.y,c,!1))}}wayToSite(t,e){const n=Xt(e.cell),i=Jt(e.cell),s=qt(e.cell),o=this.structAt.get(e.cell),a=(c,h,u)=>Math.abs(c-n)<=1&&Math.abs(u-s)<=1&&i-h>=Gt.reachDown&&i-h<=Gt.reachUp&&!(c===n&&u===s&&(i===h||i===h+1))&&(!o||this.structAt.get(rt(c,h,u))!==o)&&!this.taken(c,h,u,t)?1:0;let l=this.nav.find(t.x,t.y,t.z,a,!1,9e3,n,i,s);return this.searchNodes+=this.nav.lastNodes,!l&&t.pack[He]>0&&(l=this.nav.find(t.x,t.y,t.z,a,!0,5e3,n,i,s),this.searchNodes+=this.nav.lastNodes),l}doSupply(t,e){const n=Xt(e.cell),i=Jt(e.cell),s=qt(e.cell),o=e.need;if(e.stage===0){let a=!1;for(let c=0;c<Ce;c++)o[c]>t.pack[c]&&(a=!0);if(!a){if(e.kind==="ladders"){this.dropTask(t),t.wait=0;return}if(this.searchNodes>=ps)return;const c=this.wayToSite(t,e);if(!c){this.dropTask(t),t.wait=2;return}this.go(t,c.path),e.stage=1;return}if(this.seeker=t,this.seekNeed=o,this.sourceAt(t.x,t.y,t.z)){const c=e.kind==="build"&&this.builds.size>1?Gt.pack:0,h=t.load;this.takeFrom(t,this.hit,o,c),t.load===h&&(this.dropTask(t),t.wait=1);return}if(this.searchNodes>=ps)return;const l=this.wayTo(t,this.goalSource,"fetch",this.stores,null,0,t.fails%2===1,!1);if(!l){e.kind==="ladders"&&(t.ladderFail=this.time),this.dropTask(t),t.fails++,t.lost++,t.wait=3;return}this.go(t,l.path);return}if(e.stage===1){if(!this.inReach(t,n,i,s)||!this.siteOk(n,i,s,t,t.x,t.y,t.z)){this.dropTask(t);return}if(this.faceTo(t,n,s),t.workCell=e.cell,e.kind==="fell"){t.act=ws,t.work=zo;return}t.act=eo,t.work=e.kind==="build"?km[this.builds.get(e.cell).piece].work:e.kind==="works"?zn[this.structAt.get(e.cell).kind].work:e.kind==="craft"?Ai[e.recipe??0].work:e.kind==="raze"?2.5:.8,e.stage=2}}finishSupply(t,e){const n=e.cell,i=Xt(n),s=Jt(n),o=qt(n),a=e.need;if(e.kind==="build"){const l=this.builds.get(n);if(!l||!this.canPlace(l,i,s,o)){this.dropTask(t);return}const c=l.id>=16;if(c&&this.someoneIn(i,s,o,null)){if(e.left=(e.left??0)+1,e.left>5){this.dropTask(t),this.stepAside(t,!1),t.wait=1+this.rng.next()*2;return}t.act=eo,t.work=.5;return}for(const[u,f]of Zo(l.piece,l.id))if(t.pack[u]<f){this.dropTask(t);return}for(const[u,f]of Zo(l.piece,l.id))t.pack[u]-=f,t.load-=f;this.builds.delete(n),this.sites.set(i,s,o,!1);const h=this.world.get(i,s,o);c?this.world.set(i,s,o,l.id):(this.world.set(i,s,o,l.id|h&gn),l.id!==ai&&this.lights.set(n,{kind:l.id,fuel:0,burn:l.id===Ri?ns.torchBurn:ns.lanternBurn,lit:!0})),this.planVersion++,this.events.push({type:"built",x:i,y:s,z:o,piece:l.piece})}else if(e.kind==="works"){const l=this.structAt.get(n);if(!l||l.built){this.dropTask(t);return}if(this.someoneInside(l)){if(e.left=(e.left??0)+1,e.left>8){this.dropTask(t),t.wait=1+this.rng.next()*2;return}t.act=eo,t.work=.5;return}const c=zn[l.kind].cost;for(const[h,u]of c)if(t.pack[h]<u){this.dropTask(t);return}for(const[h,u]of c)t.pack[h]-=u,t.load-=u;this.dropTask(t),this.raise(l),this.events.push({type:"works",x:l.x,y:l.y,z:l.z,kind:l.kind});return}else if(e.kind==="raze"){const l=this.structAt.get(n);if(this.dropTask(t),l&&l.built&&l.remove&&(l.kind!=="yard"||this.yardEmpty(l))){let c=0;for(const[h,u]of zn[l.kind].cost)h===fe&&(c=u);this.give(t,fe,Math.max(0,Math.min(c,Gt.pack-t.load))),this.raze(l)}return}else if(e.kind==="feed"){const l=this.structAt.get(n);if(l&&l.kind==="furnace"){const c=Math.max(0,Math.min(t.pack[Wi],a[Wi],Ue.hopper-l.ore)),h=Math.max(0,Math.min(t.pack[fe],a[fe],Ue.rockHopper-l.rock)),u=Math.max(0,Math.min(t.pack[sn],a[sn],Ue.hopper-l.coal));l.ore+=c,l.rock+=h,l.coal+=u,t.pack[Wi]-=c,t.pack[fe]-=h,t.pack[sn]-=u,t.load-=c+h+u;for(const f of[yn,Cn]){const d=f===yn?l.iron:l.stone;if(d<Ue.clearAt)continue;const p=Math.min(d,Gt.pack-t.load);p<=0||(f===yn?l.iron-=p:l.stone-=p,this.total[f]-=p,this.give(t,f,p),this.storeVersion++)}l.iron+l.stone===0&&this.eachBase(l,(f,d)=>this.stores.set(f,l.y,d,!1)),this.siteCells(l,l.remove||this.furnaceCalls(l)),this.structVersion++}}else if(e.kind==="fuel"){const l=this.lights.get(n);if(l){const c=Math.min(t.pack[sn],a[sn],ns.holds-l.fuel);l.fuel+=c,t.pack[sn]-=c,t.load-=c,!l.lit&&l.fuel>0&&(l.fuel--,l.burn=l.kind===Ri?ns.torchBurn:ns.lanternBurn,l.lit=!0,this.world.set(i,s,o,l.kind|this.world.get(i,s,o)&gn)),this.lightWants(l)||this.sites.set(i,s,o,!1)}}else if(e.kind==="craft"){const l=this.structAt.get(n),c=Ai[e.recipe??0];let h=!!l&&l.built&&l.kind==="bench";for(const[f,d]of c.cost)t.pack[f]<d&&(h=!1);if(!h){this.dropTask(t);return}for(const[f,d]of c.cost)t.pack[f]-=d,t.load-=d;this.give(t,c.out,1),this.orders[c.out]>0&&this.orders[c.out]--,l.used=this.time,this.events.push({type:"craft",out:c.out}),e.left=(e.left??1)-1;let u=e.left>0;for(const[f,d]of c.cost)t.pack[f]<d&&(u=!1);if(u){t.act=eo,t.work=c.work;return}}this.dropTask(t)}doHaul(t){if(t.load<=0){t.load=0,this.dropTask(t);return}if(this.seeker=t,this.dropAt(t.x,t.y,t.z)){const i=this.piles.get(this.hit);let s=i.kind;if(i.n===0){s=-1;for(let a=Ce-1;a>=1;a--)t.pack[a]>0&&(s<0||t.pack[a]>t.pack[s])&&(s=a);s<0&&(s=fe,this.stoneCells++),i.kind=s}const o=Math.min(t.pack[s],Ks-i.n);i.n+=o,this.total[s]+=o,t.pack[s]-=o,t.load-=o,this.storeVersion++,this.workVersion++,t.load<=0&&this.dropTask(t);return}let e=!1;for(let i=0;i<Ce;i++)t.pack[i]>0&&this.room[i]&&(e=!0);if(e&&this.searchNodes>=ps)return;const n=e?this.wayTo(t,this.goalDrop,"drop",this.yardCells,null,0,t.fails%2===1,!1):null;if(n&&n.path.length>0){this.go(t,n.path);return}this.unload(t),this.piles.size===0?this.saidNoYard||(this.saidNoYard=!0,this.events.push({type:"hint",what:"yard"})):this.time-this.lastFull>120&&(this.lastFull=this.time,this.events.push({type:"full"})),this.dropTask(t),t.haulSeen=this.storeVersion,t.haulAt=this.time,t.wait=.2}litterAt(t,e,n){if(!this.litter.near(t-1,e-1,n-1,t+1,e+1,n+1))return 0;const i=this.seeker;if(this.taken(t,e,n,i))return 0;for(const s of[0,-1,1])for(let o=-1;o<=1;o++)for(let a=-1;a<=1;a++){if(!this.litter.has(t+a,e+s,n+o))continue;const l=rt(t+a,e+s,n+o),c=this.claims.get(l);if(!(c!==void 0&&c!==i.id))return this.hit=l,1}return 0}tidying(){let t=0;for(const e of this.dwarfs)e.task&&e.task.kind==="gather"&&t++;return t}tidy(t){if(this.litter.total===0||t.load>=Gt.pack||this.searchNodes>=ps||this.time-t.tidyFail<15||this.time-this.tidyLost<3)return!1;this.seeker=t;const e=this.seek(t,this.goalLitter,!1,6e3,"tidy",!1,this.litter);if(!e)return t.tidyFail=this.time,this.tidyLost=this.time,!1;const n=this.hit;return this.claims.set(n,t.id),t.task={kind:"gather",cell:n,need:null,stage:1},this.go(t,e.path),!0}doGather(t,e){const n=Xt(e.cell),i=Jt(e.cell),s=qt(e.cell);if(!this.heaps.has(e.cell)||Math.abs(n-t.x)>1||Math.abs(s-t.z)>1||Math.abs(i-t.y)>1){this.dropTask(t);return}this.faceTo(t,n,s),t.act=eo,t.workCell=e.cell,t.work=.6,e.stage=2}finishGather(t,e){const n=this.heaps.get(e.cell);if(n)for(let i=Ce-1;i>=0&&t.load<Gt.pack;i--)n[i]<=0||!this.room[i]||this.give(t,i,this.pickUp(e.cell,i,Gt.pack-t.load));this.dropTask(t),t.load>0&&(t.task={kind:"haul",cell:-1,need:null,stage:0})}doLift(t,e){const n=e.who??-1,i=this.calls.get(n),s=this.byId(n);if(!i||!s||i.helper!==t.id||s.x!==t.x||s.y!==t.y||s.z!==t.z||!s.task||!s.task.lift){this.dropTask(t);return}e.stage===0&&(e.stage=1,e.left=this.time,s.up=1,s.mate=t.id,t.mate=s.id),t.act=Cm,t.face=s.face,this.time-(e.left??0)>120&&this.dropTask(s)}finishWork(t){const e=t.task;if(t.act===$a){const n=Xt(t.workCell),i=Jt(t.workCell),s=qt(t.workCell);if(t.pack[He]>0&&this.nav.canRig(n,i,s)){const o=this.world.get(n,i,s);t.pack[He]--,t.load--,this.world.set(n,i,s,ai|o&gn),this.rigged.add(t.workCell),this.rungUse.set(this.footOf(t.workCell),this.time),this.planVersion++}t.act=Si;return}if(!e){t.act=Si;return}if(t.act===Gc){const n=Xt(e.cell),i=Jt(e.cell),s=qt(e.cell),o=n===t.x&&s===t.z&&i===t.y-1;if(!this.digOk(n,i,s,t)||!(o?this.underOk(t.x,t.y,t.z,t)&&!this.wantLadder:this.mayDig(t.x,t.y,t.z,n,i,s))||!this.carve.has(e.cell)&&(this.dropN.get(e.cell)??0)<au&&this.loosens(n,i,s)){t.act=Si,this.dropTask(t),t.wait=.3+this.rng.next()*.4;return}if(this.digCell(t,e.cell),t.act=Si,t.load>=Gt.pack){this.dropTask(t),t.task={kind:"haul",cell:-1,need:null,stage:0};return}const a=this.nav.stands(t.x,t.y,t.z)?this.digFrom(t.x,t.y,t.z,t,e.lift===!0&&t.up===1):-1;a>=0?(this.claims.set(a,t.id),e.cell=a):this.dropTask(t);return}if(t.act===ws){t.act=Si,this.finishStroke(t,e);return}t.act===eo&&(t.act=Si,e.kind==="gather"?this.finishGather(t,e):this.finishSupply(t,e))}finishStroke(t,e){const n=this.fells.get(e.cell),i=Xt(e.cell),s=Jt(e.cell),o=qt(e.cell);if(n===void 0||(this.world.get(i,s,o)&127)!==Ci){this.dropTask(t);return}const a=n+zo;if(Math.round(a/zo)%2===0&&this.events.push({type:"chop",x:i,y:s,z:o}),a<Ir.time){this.fells.set(e.cell,a),t.act=ws,t.work=zo;return}this.world.set(i,s,o,ye),this.fells.delete(e.cell),this.sites.set(i,s,o,!1),this.layDown(i,s,o,$i,Ir.wood),this.felled++,this.planVersion++,this.events.push({type:"felled",x:i,y:s,z:o}),this.dropTask(t)}stepping(t,e){if(t.pass!==-1){const a=this.moverOf(t.pass);(!a||this.clearOf(t,a))&&(t.pass=-1,t.sx=t.sz=0)}const n=Math.min(1,e*10);t.lx+=(t.sx-t.lx)*n,t.lz+=(t.sz-t.lz)*n,t.sx===0&&t.sz===0&&Math.abs(t.lx)+Math.abs(t.lz)<.004&&(t.lx=t.lz=0);let i=0;if(t.tall||(t.side&&t.md>0?i=Math.sin(Math.PI*Math.min(1,t.mt/t.md)):(t.lx!==0||t.lz!==0)&&(i=Math.max(-1,Math.min(1,(Math.sin(t.face)*t.lz-Math.cos(t.face)*t.lx)/Gt.aside)))),t.turn+=(i*1.35-t.turn)*Math.min(1,e*10),t.md<=0)return t.rx=t.x+.5+t.lx,t.rz=t.z+.5+t.lz,!1;t.mt+=e;const s=Math.min(1,t.mt/t.md);t.rx=t.fx+.5+(t.x-t.fx)*s+t.lx,t.rz=t.fz+.5+(t.z-t.fz)*s+t.lz;const o=t.y-t.fy;if(t.ry=t.fy+o*(t.x===t.fx&&t.z===t.fz||t.tall&&t.ramp?s:G0(o,s)),t.side&&s<1){const a=Math.sin(Math.PI*s)*Gt.aside,l=t.x-t.fx,c=t.z-t.fz;if(l===0&&c===0)t.rx+=o>0?a:-a;else{const h=Math.hypot(l,c);t.rx-=c/h*a,t.rz+=l/h*a}}return s<1?!0:(t.md=0,t.side=0,t.rx=t.x+.5+t.lx,t.ry=t.y,t.rz=t.z+.5+t.lz,!1)}wheel(t){let e=hn.reach,n=t.fx+.5,i=t.fy,s=t.fz+.5,o=t.x+.5,a=t.y,l=t.z+.5,c=t.md>0?Math.min(1,t.mt/t.md):1,h=t.ramp,u=Math.sin(t.face),f=Math.cos(t.face),d=t.pi,p=t.rx-t.lx,g=t.ry,m=t.rz-t.lz;for(let v=0;v<8;v++){const _=Math.hypot(o-n,l-s);if(_>0){u=(o-n)/_,f=(l-s)/_;const b=(1-c)*_;if(e<=b){const w=c+e/_;p=n+(o-n)*w,m=s+(l-s)*w,g=i+(a-i)*(h?w:G0(a-i,w)),e=0;break}e-=b}if(p=o,g=a,m=l,d>=t.path.length)break;const y=t.path[d++];if(n=o,i=a,s=l,o=Xt(y)+.5,a=Jt(y),l=qt(y)+.5,c=0,h=!1,a!==i){const b=a>i,w=this.world.get(Math.floor(b?o:n),Math.max(a,i)-1,Math.floor(b?l:s));h=As(w)}}t.wx=p+u*e+t.lx,t.wy=g,t.wz=m+f*e+t.lz}startStep(t){const e=t.path[t.pi],n=Xt(e),i=Jt(e),s=qt(e),o=this.nav;if(!o.canStep(t.x,t.y,t.z,n,i,s)){this.giveUp(t);return}const a=this.barred(t,n,i,s);if(a){this.bump(t,a,e);return}const l=o.rungFor(t.x,t.y,t.z,n,i,s);if(l>=0){t.pack[He]>0&&!t.visitor&&o.canRig(Xt(l),Jt(l),qt(l))?this.startRig(t,l):this.giveUp(t);return}t.pi++,this.beginStep(t,n,i,s,!1);const c=t.task;if(c&&c.kind==="lift"&&t.pi>=t.path.length){const h=this.byId(c.who??-1),u=this.calls.get(c.who??-1);h&&u&&u.helper===t.id&&h.x===n&&h.y===i&&h.z===s&&h.md<=0&&h.task&&h.task.lift&&(h.up=1,h.mate=t.id,t.mate=h.id)}}updateDwarf(t,e){if(t.ox=t.rx,t.oy=t.ry,t.oz=t.rz,t.lifted+=(t.up-t.lifted)*Math.min(1,e*(t.up>t.lifted?7:4)),t.sayT>0&&(t.sayT-=e),t.stun>0){t.stun-=e,t.stun<=0&&(t.act=Si);return}if(this.stepping(t,e))return;if(!this.nav.stands(t.x,t.y,t.z)){const i=this.world;let s=t.y,o=0;if(ge[i.get(t.x,s,t.z)]&&ge[i.get(t.x,s+1,t.z)])for(;s>1&&!nn[i.get(t.x,s,t.z)]&&ge[i.get(t.x,s-1,t.z)]&&!nn[i.get(t.x,s-1,t.z)];)s--,o++;this.putAt(t,t.x,s,t.z),this.knock(t,o>=3?4:o>0?1.2:2);return}if(t.crowded&&(t.crowded=!1,t.pi>=t.path.length&&t.up===0&&t.mate<0&&(this.stepAside(t,!0)||this.clearOff(t))&&(t.work=0)),t.shoved>=0){if(t.pi<t.path.length){this.startStep(t);return}t.act=t.shoved,t.shoved=-1}if(t.work>0){t.work-=e,t.swing+=e,t.work<=1e-9&&(t.work=0,this.finishWork(t));return}if(t.pi<t.path.length){this.startStep(t);return}const n=t.task;if(t.place<0&&!(n&&n.kind==="lift")&&this.claimPlace(t,rt(t.x,t.y,t.z)),n){n.kind==="dig"?this.doDig(t,n):n.kind==="haul"?this.doHaul(t):n.kind==="gather"?this.doGather(t,n):n.kind==="lift"?this.doLift(t,n):n.kind==="visit"||n.kind==="leave"?this.doVisit(t,n):n.kind==="gate"?this.doGate(t,n):this.doSupply(t,n);return}if(t.act=Si,!t.visitor&&!((t.place<0||rt(t.x,t.y,t.z)===this.kingKey)&&this.stepAside(t,!0))&&!(this.time-t.offAt>1.5&&this.inPlan(t.x,t.y,t.z)&&this.clearOff(t))&&(t.wait-=e,!(t.wait>0))){if(t.seen===this.workVersion&&this.time-t.seenAt<20){t.wait=.5;return}this.findWork(t)}}roadEnd(t){const e=t?lt-3:2;return this.nav.nearestStand(e,et,this.world.gen.roadZ(e),6)}roadIn(t){const e=this.world.gen,n=this.nav,i=this.roadEnd(t);if(!i)return null;const s=[];let o=i[0],a=i[1],l=i[2];const c=t?-1:1,h=e.roadZ(At);for(let u=0;o!==At||l!==h;u++){if(u>1200)return null;let f=o,d=l;const p=e.roadZ(o);if(Math.abs(l-p)>1||o===At?d=l+Math.sign(p-l):(f=o+c,d=l+Math.max(-1,Math.min(1,e.roadZ(f)-l))),n.canStep(o,a,l,f,a,d)&&n.rungFor(o,a,l,f,a,d)<0){s.push(rt(f,a,d)),o=f,l=d;continue}let g=null;for(let v=3;v<=24&&!g;v+=3){const _=t?Math.max(At,o-v):Math.min(At,o+v),y=e.roadZ(_);if(n.stands(_,et,y)&&(g=n.pathTo(o,a,l,_,et,y,!1,4e3)),_===At&&!g)return null}if(!g||g.path.length===0)return null;for(const v of g.path)s.push(v);const m=g.path[g.path.length-1];o=Xt(m),a=Jt(m),l=qt(m)}return{from:i,path:s,at:[o,a,l]}}wayIn(t,e,n,i,s){const o=this.nav;o.head=s?hn.head:2;let a=null;const l=this.roadIn(t);if(l){const c=o.pathTo(l.at[0],l.at[1],l.at[2],e,n,i,!1,6e4);c&&(a={from:l.from,path:l.path.concat(c.path)})}return o.head=2,a}wayOut(t,e){const n=this.nav;n.head=t.tall?hn.head:2;let i=[];const s=this.roadIn(e);if(s){const o=n.pathTo(t.x,t.y,t.z,s.at[0],s.at[1],s.at[2],!1,6e4);if(o){i=o.path;const a=[];for(let l=s.path.length-2;l>=0;l--)a.push(s.path[l]);a.push(rt(s.from[0],s.from[1],s.from[2]));for(const l of a)i.push(l)}}return n.head=2,i}layBranch(){if(this.branch)return;this.branch=!0;const t=this.world;for(let e=ne;e<=el-2;e++)for(let n=At-1;n<=At+1;n++){const i=t.gen.heightAt(n,e);t.get(n,i-1,e)===ur&&t.set(n,i-1,e,bo);const s=t.get(n,i,e);Ke(s)&&(s&127)===Li&&t.set(n,i,e,ye)}}sendVisitor(){const t=this.nextId&1,e=this.roadEnd(t);if(!e)return;const n=this.makeDwarf(e[0],e[1],e[2]);n.visitor=!0;const i=this.freeNear(At,et,ne+1,n,5)??[At,et,ne+1],s=this.wayIn(t,i[0],i[1],i[2],!1);s&&(n.task={kind:"visit",cell:-1,need:null,stage:0},this.visitor=n,this.go(n,s.path))}doVisit(t,e){if(e.kind==="leave"){this.gone(t),this.visitor=null;return}e.stage===0&&(e.stage=1,t.face=Math.PI,this.knocking=!0,this.knockLeft=Gt.knockWait,this.events.push({type:"knock"}))}answer(t){const e=this.visitor;if(!(!e||!this.knocking)){if(this.knocking=!1,t&&this.dwarfs.length<Gt.max){e.visitor=!1,e.task=null,this.go(e,[]),e.wait=.5,this.visitor=null,this.dwarfs.push(e),this.events.push({type:"join",name:e.name});return}this.events.push({type:"left",name:e.name}),e.task={kind:"leave",cell:-1,need:null,stage:0},this.go(e,this.wayOut(e,e.id&1),!1)}}gone(t){this.unclaim(t);const e=rt(t.x,t.y,t.z);this.occ.get(e)===t&&this.occ.delete(e)}get raidDue(){return this.raidAt>=0?this.raidAt:!this.robbed&&this.night&&(this.raidLeft>0||this.traders.some(t=>t.raid&&t.state<9))?this.time:-1}set raidDue(t){this.raidAt=t}restoreTrader(t,e,n){const i=this.market;if(!i||!i.open||t<0||t>=hn.spots||this.traders.some(h=>h.spot===t&&h.state<2))return;const s=this.stall(i,t);if(!this.nav.fits(s.x,i.y,s.z))return;const o=s.x,a=i.y,l=s.z,c={id:this.nextId++,tall:!0,place:-1,side:0,bumpAt:-1,bumpT:0,bumpN:0,barT:-1,crowded:!1,pass:-1,sx:0,sz:0,lx:0,lz:0,turn:0,look:n,spot:t,state:1,raid:!1,late:!1,t:Math.max(0,e),b1:-1,b2:-1,b3:-1,b4:-1,ramp:!1,wx:o+.5,wy:a,wz:l+.5,owx:o+.5,owy:a,owz:l+.5,x:o,y:a,z:l,fx:o,fy:a,fz:l,mt:0,md:0,rx:o+.5,ry:a,rz:l+.5,ox:o+.5,oy:a,oz:l+.5,face:s.face,path:[],pi:0};this.traders.push(c),this.wheel(c),c.owx=c.wx,c.owy=c.wy,c.owz=c.wz,this.structVersion++}sendTrader(t){if(this.gateShut){this.time-this.lastHint>90&&(this.lastHint=this.time,this.events.push({type:"hint",what:"gate"}));return}let e=-1;for(let l=0;l<hn.spots;l++){const c=(this.stallTurn+l)%hn.spots;if(!this.traders.some(h=>h.spot===c&&h.state<2)){e=c;break}}if(e<0)return;const n=this.stall(t,e),i=this.nextId&1,s=this.wayIn(i,n.x,t.y,n.z,!0);if(!s){this.time-this.lastHint>90&&(this.lastHint=this.time,this.events.push({type:"hint",what:"road"}));return}if(this.endTaken(s.from,s.path)){this.nextTrader=this.time+3;return}this.stallTurn=(e+1)%hn.spots;const o=s.from,a={id:this.nextId++,tall:!0,place:-1,side:0,bumpAt:-1,bumpT:0,bumpN:0,barT:-1,crowded:!1,pass:-1,sx:0,sz:0,lx:0,lz:0,turn:0,look:this.rng.int(1<<30),spot:e,state:0,raid:!1,late:!1,t:0,b1:-1,b2:-1,b3:-1,b4:-1,ramp:!1,wx:o[0]+.5,wy:o[1],wz:o[2]+.5,owx:o[0]+.5,owy:o[1],owz:o[2]+.5,x:o[0],y:o[1],z:o[2],fx:o[0],fy:o[1],fz:o[2],mt:0,md:0,rx:o[0]+.5,ry:o[1],rz:o[2]+.5,ox:o[0]+.5,oy:o[1],oz:o[2]+.5,face:i?-Math.PI/2:Math.PI/2,path:[],pi:0};this.traders.push(a),this.go(a,s.path)}endTaken(t,e){const n=this.occ;if(n.has(rt(t[0],t[1],t[2])))return!0;for(let i=0;i<3&&i<e.length;i++)if(n.has(e[i]))return!0;for(const i of this.traders){if(i.state!==2&&i.state!==9)continue;const s=rt(i.x,i.y,i.z);for(let o=0;o<12&&o<e.length;o++)if(e[o]===s)return!0}return!1}sendHome(t){t.state=2,this.go(t,this.wayOut(t,t.id&1),!1)}turnBack(t){const e=this.market;if(!e||!e.open)return!1;let n=-1;for(let o=0;o<hn.spots&&n<0;o++){const a=(t.spot+o)%hn.spots;this.traders.some(l=>l!==t&&!l.raid&&l.spot===a&&l.state<2)||(n=a)}if(n<0)return!1;const i=this.stall(e,n);this.nav.head=hn.head;const s=this.nav.pathTo(t.x,t.y,t.z,i.x,e.y,i.z,!1,6e4);return this.nav.head=2,s?(t.spot=n,t.state=0,t.late=!0,this.go(t,s.path),!0):!1}inGate(t,e,n){return n===ne-1&&t>=At-1&&t<=At+1&&e>=et&&e<et+4}sayRaid(t,e){this.raidSaid&e||(this.raidSaid|=e,this.events.push({type:"raid",what:t}))}sendRaider(t){const e=this.raidSide,n=[At+t-1,et,ne+2],i=this.wayIn(e,n[0],n[1],n[2],!0);if(!i||this.endTaken(i.from,i.path))return!1;const s=i.from,o={id:this.nextId++,tall:!0,place:-1,side:0,bumpAt:-1,bumpT:0,bumpN:0,barT:-1,crowded:!1,pass:-1,sx:0,sz:0,lx:0,lz:0,turn:0,look:this.rng.int(1<<30),spot:t,state:5,raid:!0,late:!1,t:0,b1:-1,b2:-1,b3:-1,b4:-1,ramp:!1,wx:s[0]+.5,wy:s[1],wz:s[2]+.5,owx:s[0]+.5,owy:s[1],owz:s[2]+.5,x:s[0],y:s[1],z:s[2],fx:s[0],fy:s[1],fz:s[2],mt:0,md:0,rx:s[0]+.5,ry:s[1],rz:s[2]+.5,ox:s[0]+.5,oy:s[1],oz:s[2]+.5,face:e?-Math.PI/2:Math.PI/2,path:[],pi:0};return this.traders.push(o),this.go(o,i.path),!0}get raiding(){return this.raidLeft>0||this.traders.some(t=>t.raid)}raidIn(t){const e=this.market;if(!e||!e.open||this.gateShut)return!1;const n=this.stall(e,(t.spot*2+1)%hn.spots);this.nav.head=hn.head;const i=this.freeNear(n.x,e.y,n.z,t,3)??[n.x,e.y,n.z],s=this.nav.pathTo(t.x,t.y,t.z,i[0],i[1],i[2],!1,6e4);return this.nav.head=2,!s||!s.path.some(o=>this.inGate(Xt(o),Jt(o),qt(o)))?!1:(t.state=7,this.go(t,s.path),this.sayRaid("in",2),!0)}raidOut(t){t.state=9,this.go(t,this.wayOut(t,this.raidSide),!1)}rob(){if(!this.robbed){this.robbed=!0;for(const t of this.traders)!t.raid&&t.state<2&&this.sendHome(t);this.structVersion++,this.sayRaid("robbed",4)}}updateRaider(t,e){if(t.ox=t.rx,t.oy=t.ry,t.oz=t.rz,this.stepping(t,e))return!0;t.wx=t.owx=t.rx,t.wy=t.owy=t.ry,t.wz=t.owz=t.rz;const n=this.market;if(t.state===6)return t.face=Math.PI,t.t-=e,!this.gateShut&&this.raidIn(t)||t.t<=0&&(this.sayRaid("gone",8),this.raidOut(t)),!0;if(t.state===8)return t.t-=e,(t.t<=0||!n)&&(n&&n.open&&this.rob(),this.raidOut(t)),!0;if(t.pi>=t.path.length)return t.state===9?t.z>=ne?!1:(t.t-=e,t.t<=0&&(t.t=3,this.raidOut(t)),!0):t.state===5?(this.raidIn(t)||(t.state=6,t.t=Hs.linger,this.gateShut&&this.sayRaid("shut",1)),!0):(t.state=8,t.t=Hs.rob,!0);const i=t.path[t.pi],s=Xt(i),o=Jt(i),a=qt(i);if(!this.canGo(t,t.x,t.y,t.z,s,o,a)){if(t.state===7&&this.raidIn(t))return!0;if(t.state===5){this.nav.head=hn.head;const c=this.nav.pathTo(t.x,t.y,t.z,At+t.spot-1,et,ne+2,!1,2e4);if(this.nav.head=2,c)return this.go(t,c.path),!0}return t.t=3,this.raidOut(t),!0}if(this.gateShut&&this.inGate(s,o,a)){if(t.z>a)return t.state=6,t.t=Hs.linger,this.go(t,[]),this.sayRaid("shut",1),!0;this.setGate(!1,"raiders"),this.gateWant=-1,this.sayRaid("opened",16)}const l=this.barred(t,s,o,a);return l?(this.bump(t,l,i),!0):(t.pi++,this.beginStep(t,s,o,a,!1),!0)}reroute(t){const e=this.market;if(t.state===0&&e){const n=this.stall(e,t.spot);this.nav.head=hn.head;const i=this.nav.pathTo(t.x,t.y,t.z,n.x,e.y,n.z,!1,6e4);if(this.nav.head=2,i){this.go(t,i.path);return}}this.sendHome(t)}updateTrader(t,e){if(t.raid)return this.updateRaider(t,e);const n=this.market;t.ox=t.rx,t.oy=t.ry,t.oz=t.rz,t.owx=t.wx,t.owy=t.wy,t.owz=t.wz;const i=this.stepping(t,e);if(this.wheel(t),i)return!0;if(t.state===1)return t.t-=e,(t.t<=0&&!this.gateShut||!n||!n.open)&&(this.sendHome(t),this.events.push({type:"trader",came:!1}),this.structVersion++),!0;if(t.pi>=t.path.length)return t.state===2||!n?!1:(t.state=1,t.t=t.late?0:hn.stay,t.late=!1,t.face=this.stall(n,t.spot).face,this.events.push({type:"trader",came:!0}),this.structVersion++,!0);const s=t.path[t.pi],o=Xt(s),a=Jt(s),l=qt(s);if(!this.canGo(t,t.x,t.y,t.z,o,a,l))return this.reroute(t),t.path.length>0||t.state!==2;if(this.gateShut&&this.inGate(o,a,l))return t.state===0?this.sendHome(t):this.turnBack(t),!0;let c=this.barred(t,o,a,l)??this.barrowAt(t,s);for(let h=1;h<=2&&!c&&t.pi+h<t.path.length;h++){const u=t.path[t.pi+h];c=this.inWay(t,Xt(u),Jt(u),qt(u))??(h===1?this.barrowAt(t,u):null)}return c?(this.bump(t,c,s),!0):(t.pi++,this.beginStep(t,o,a,l,!1),this.reserve(t),!0)}barrowAt(t,e){for(const n of this.traders)if(!(n===t||n.raid||n.state===1||n.b1!==e||this.passing(n,t)))return n;return null}hail(){if(!this.kingIn)return;const t=this.king;for(const e of this.dwarfs){if(this.time-e.hailAt<Gt.hailEvery||e.stun>0||Math.abs(e.ry-t.y)>2.5||Math.hypot(e.rx-t.x,e.rz-t.z)>Gt.hailNear)continue;if(this.time-this.lastHail<2.5)return;this.lastHail=this.time,e.hailAt=this.time;const n=e.task,i=e.hails===0&&this.rng.next()<.5?Zw:this.rng.next()<.45?U0:n?n.kind==="dig"?qw:n.kind==="haul"?Yw:n.kind==="build"||n.kind==="works"||n.kind==="craft"?$w:U0:Kw;e.say=i[this.rng.int(i.length)].replace("{k}",t.name).replace("{n}",e.name),e.sayT=4.5,e.hails++,e.md<=0&&e.work<=0&&(e.face=Math.atan2(t.x-e.rx,t.z-e.rz)),this.events.push({type:"hail",id:e.id,name:e.name,text:e.say})}}takeStock(){this.room.fill(0);let t=!1,e=0,n=0;for(const i of this.piles.values())i.closing||(e++,i.n===0?t=!0:(i.kind===fe&&n++,i.n<Ks&&(this.room[i.kind]=1)));if(this.stoneCells=n,this.stoneMax=Math.ceil(e/2),t){for(let i=1;i<Ce;i++)this.room[i]=1;n<this.stoneMax&&(this.room[fe]=1)}}sweep(){this.takeStock();for(const[t,e]of this.heaps){let n=!1;for(let i=0;i<Ce;i++)if(e[i]>0&&this.room[i]){n=!0;break}this.litter.set(Xt(t),Jt(t),qt(t),n)}}services(){this.sweep(),this.planned.fill(0);let t=this.lights.size*2,e=0,n=0;for(const[l,c]of this.builds){if(c.piece==="torch"?(this.planned[Ds]++,t++):c.piece==="lantern"?(this.planned[gr]++,t++):c.piece==="ladder"&&this.planned[He]++,!this.canPlace(c,Xt(l),Jt(l),qt(l)))continue;let h=!0;for(const[u,f]of Zo(c.piece,c.id))this.total[u]>=f||(h=!1,n|=1<<u);h&&e++}for(const l of this.structs.values()){if(l.built||l.kind==="market")continue;let c=!0;for(const[h,u]of zn[l.kind].cost)this.total[h]>=u||(c=!1,n|=1<<h);c&&e++}if(n&&this.hasBench){for(const l of Ai)if(n&1<<l.out){n&=~(1<<l.out);for(const[c,h]of l.cost)this.total[c]<h&&(n|=1<<c)}}this.doable=e,this.lacking=n,this.keptCoal=Math.min(30,t);let i=!1,s=!1;for(let l=0;l<Ai.length;l++)this.craftWant(l)<=0||(i=!0,(this.planned[Ai[l].out]>0||Ai[l].out===He)&&(s=!0));let o=!1;this.feedCalls=0;for(const l of this.structs.values())if(!(!l.built||l.kind==="market"))if(l.kind==="furnace"){if(this.burning(l)&&(l.t+=1,l.t>=Ue.smelt)){if(l.t=0,l.coal--,l.mode){const h=Math.min(Ue.rockBatch,l.rock);l.rock-=h,l.stone+=h,this.total[Cn]+=h}else l.ore--,l.iron++,this.total[yn]++;this.eachBase(l,(h,u)=>this.stores.set(h,l.y,u,!0)),this.storeVersion++,this.structVersion++,this.events.push({type:"smelt"})}this.setLit(l,this.burning(l));const c=this.furnaceCalls(l);c&&!this.claims.has(l.key)&&this.feedCalls++,this.siteCells(l,l.remove||c)}else l.kind==="bench"?(o=!0,this.siteCells(l,l.remove||i)):l.remove&&this.siteCells(l,this.yardEmpty(l));if(s&&this.time-this.lastHint>120){const l=this.total[$i]>=2||this.dwarfs.some(h=>h.pack[$i]>=2),c=o?this.time-this.ladderWant<3&&!l&&this.total[He]<=0?"wood":"":"bench";c&&(this.lastHint=this.time,this.events.push({type:"hint",what:c}))}for(const[l,c]of this.lights){const h=Xt(l),u=Jt(l),f=qt(l);if(c.lit&&(c.burn-=1,c.burn<=0))if(c.fuel>0)c.fuel--,c.burn=c.kind===Ri?ns.torchBurn:ns.lanternBurn;else{c.lit=!1;const d=this.world.get(h,u,f);this.world.set(h,u,f,(c.kind===Ri?ba:ir)|d&gn),this.events.push({type:"out",x:h,y:u,z:f})}this.lightWants(c)&&!this.builds.has(l)&&this.sites.set(h,u,f,!0)}const a=this.market;if(a){let l=!0;for(const c of a.walls)if(this.world.get(Xt(c),Jt(c),qt(c))!==Tn){l=!1;break}l!==a.open&&(a.open=l,l&&(a.built=!0,this.nextTrader=this.time+4),this.events.push({type:"market",open:l}),this.structVersion++,this.lightMarket(l)),l&&this.time>=this.nextTrader&&!this.night&&!this.robbed&&(this.nextTrader=this.time+hn.every,this.sendTrader(a))}if(this.seeToGate(),this.tidyRungs(),this.raidAt>=0&&this.time>=this.raidAt&&this.night){this.raidAt=-1;const l=this.market;l&&l.open&&(this.raidLeft=Hs.n)}}tick(t){this.time+=t,this.searchNodes=0;const e=this.hour;if(this.hour+=t/Xi.len,this.hour>=1?(this.hour-=1,this.days++,this.dawn()):e<Xi.light&&this.hour>=Xi.light&&this.dusk(),this.census(),this.revealHead<this.revealQ.length){let c=0;for(;this.revealHead<this.revealQ.length&&c<1800;){const h=this.revealQ[this.revealHead++],u=Xt(h),f=Jt(h),d=qt(h);(this.world.real(u,f,d)&127)===Gi&&(this.world.set(u,f,d,ye),c++)}this.revealHead>=this.revealQ.length&&(this.revealQ.length=0,this.revealHead=0)}this.support.tick(this.time,t);let n=this.gateShut?0:1;if(!n){for(const c of this.dwarfs)if(Math.abs(c.rx-Mi)<2.2&&c.rz>ne-3.4&&c.rz<ne+2.6&&Math.abs(c.ry-et)<2.5){n=1;break}}this.gateSwing!==n&&(this.gateSwing=n>this.gateSwing?Math.min(1,this.gateSwing+t*1.5):Math.max(0,this.gateSwing-t*1.1)),this.second+=t,this.second>=1&&(this.second-=1,this.services());const i=this.dwarfs.length;this.turn++;for(let c=0;c<i;c++)this.updateDwarf(this.dwarfs[(c+this.turn)%i],t);for(let c=this.traders.length-1;c>=0;c--){const h=this.traders[c];this.updateTrader(h,t)||(this.gone(h),this.traders.splice(c,1))}this.raidLeft>0&&this.time>=this.raidNext&&(this.raidNext=this.time+Hs.gap,this.sendRaider(Hs.n-this.raidLeft)?(this.raidLeft--,this.sayRaid("come",32)):this.raidLeft=0),this.half+=t,this.half>=.5&&(this.half-=.5,this.hail());let s=0,o=0;if(!this.kingIn){const c=this.dwarfs.find(h=>h.pass===Fo)??this.traders.find(h=>h.pass===Fo);if(c){const h=Math.hypot(c.sx,c.sz)||1;s=-c.sx/h*Gt.kingLean,o=-c.sz/h*Gt.kingLean}}const a=Math.min(1,t*8);this.kingLx+=(s-this.kingLx)*a,this.kingLz+=(o-this.kingLz)*a;const l=this.visitor;l?(this.updateDwarf(l,t),this.knocking&&(this.knockLeft-=t,this.knockLeft<=0&&this.answer(!1))):this.time>=this.nextKnock&&(this.nextKnock=this.time+Gt.knockEvery,this.dwarfs.length<Gt.max&&this.sendVisitor())}doable=0;lacking=0;ordered(){this.workVersion++;for(const t of this.dwarfs)t.fails=t.lost=0}get stuck(){let t=0;for(const e of this.dwarfs)!e.task&&e.load>=Gt.pack&&t++;return t}get baffled(){if(this.world.dig.total===0&&this.doable===0)return 0;let t=0;for(const e of this.dwarfs)!e.task&&e.lost>=3&&t++;return t}get pileUse(){let t=0;for(const e of this.piles.values())e.n>0&&t++;return[t,this.piles.size]}get knockTime(){return this.knocking?this.knockLeft:0}describe(t){if(t.stun>0)return"Dazed";const e=t.task;if(!e)return"Idle";switch(e.kind){case"dig":return e.lift?t.up?"Digging from shoulders":"Waiting for a lift":t.act===Gc?"Digging":"Going to dig";case"build":case"works":return e.stage===0?"Fetching materials":"Building";case"raze":return"Taking down";case"feed":return"Feeding the furnace";case"fuel":return"Filling a light";case"craft":return e.stage===0?"Fetching materials":`Making ${co[Ai[e.recipe??0].out].toLowerCase()}`;case"haul":return this.piles.size>0?"Carrying to the stockpile":"Setting its load down";case"gather":return"Gathering what lies about";case"fell":return t.act===ws?"Felling a tree":"Going to fell a tree";case"ladders":return"Fetching ladders";case"lift":return e.stage===0?"Going to lift":"Lifting";case"gate":return e.stage===1?"Running to shut the gate":"Going to open the gate";default:return"At the gate"}}resetClaims(){this.claims.clear(),this.spots.clear(),this.occ.clear();for(const t of this.dwarfs)t.place=-1,t.bumpAt=-1;this.calls.clear(),this.reserved.fill(0)}restoreDwarf(t,e,n,i,s,o){const a=this.makeDwarf(n,i,s);a.name=t,a.look=e;for(let l=0;l<Ce;l++)a.pack[l]=o[l]??0,a.load+=a.pack[l];return this.dwarfs.push(a),a}restorePile(t,e,n,i){this.piles.set(t,{kind:e,n,closing:i}),this.stores.set(Xt(t),Jt(t),qt(t),!0),n>0&&(this.total[e]+=n),this.storeVersion++}restoreFell(t,e){const n=Xt(t),i=Jt(t),s=qt(t);this.treeAt(n,i,s)&&(this.fells.set(t,Math.max(0,Math.min(Ir.time-zo,e))),this.sites.set(n,i,s,!0))}restoreHeap(t,e){const n=new Array(Ce).fill(0);let i=!1;for(let s=0;s<Ce;s++)n[s]=Math.max(0,e[s]??0),this.total[s]+=n[s],n[s]>0&&(i=!0);i&&(this.heaps.set(t,n),this.stores.set(Xt(t),Jt(t),qt(t),!0),this.storeVersion++)}restoreLight(t,e){this.lights.set(t,e)}restoreStruct(t,e,n,i,s,o,a,l,c,h,u,f,d=0,p=0,g=0){const m=this.newStruct(t,e,n,i,s);return m.mode=d,m.rock=p,m.stone=g,m.built=o,m.remove=a,m.ore=l,m.coal=c,m.iron=h,m.t=u,m.on=f,t==="market"?this.planWalls(m):o?t==="yard"?this.eachBase(m,(v,_)=>{this.piles.set(rt(v,n,_),{kind:-1,n:0,closing:a}),this.stores.set(v,n,_,!0),a||this.yardCells.set(v,n,_,!0)}):t==="furnace"&&(this.total[yn]+=h,this.total[Cn]+=g,h+g>0&&this.eachBase(m,(v,_)=>this.stores.set(v,n,_,!0)),m.lit=(this.world.get(e,n+1,i)&127)===mr):this.siteCells(m,!0),this.structVersion++,m}restorePlan(t,e,n){this.builds.set(t,{piece:e,id:n}),this.sites.set(Xt(t),Jt(t),qt(t),!0),this.planVersion++}}const da={x:80,y:48,z:80},je={uTime:{value:0},uSun:{value:new ee(1,.95,.84)},uSkyAmb:{value:new ee(.3,.4,.55)},uSunDir:{value:new B(.4,.8,.45).normalize()},uWarm:{value:new ee(1.6,.86,.36)},uCold:{value:new ee(.3,1.05,1.1)},uAmbient:{value:new ee(.012,.014,.02)},uFogCol:{value:new ee(.5,.6,.7)},uFogDen:{value:.002},uWisp:{value:new dn(0,0,0,0)},uWispCol:{value:new ee(.4,.5,.58)},uCut:{value:1e9},uLampVol:{value:null},uLampOrg:{value:new B},uDay:{value:1},uSee:{value:new dn(0,0,0,0)}},Us=`
precision highp float;
precision highp int;
uniform float uTime;
uniform vec3 uSun, uSkyAmb, uSunDir, uWarm, uCold, uAmbient, uFogCol, uWispCol;
uniform float uFogDen, uCut, uDay;
uniform vec4 uSee;
uniform vec4 uWisp;
uniform lowp sampler3D uLampVol;
uniform vec3 uLampOrg;
const vec3 LAMP_SIZE = vec3(${da.x}.0, ${da.y}.0, ${da.z}.0);
`,Pm=`
vec3 curve(vec3 l) {
  return (pow(vec3(0.8), 15.0 * (1.0 - l)) - 0.0352) / 0.9648;
}
// The light of the lanterns the dwarfs carry, at a place: 0..1, where 1 is a lantern's own cell.
float carried(vec3 p) {
  vec3 q = (p - uLampOrg) / LAMP_SIZE;
  vec3 e = min(q, 1.0 - q) * LAMP_SIZE / 6.0;
  float fade = clamp(min(e.x, min(e.y, e.z)), 0.0, 1.0);
  return textureLod(uLampVol, q, 0.0).r * (255.0 / 240.0) * fade;
}
vec3 lightAt(vec3 lit, vec3 n, vec3 world) {
  vec3 c = curve(lit);
  float sun = max(dot(n, uSunDir), 0.0);
  vec3 l = c.x * (uSun * (0.34 + 0.66 * sun) + uSkyAmb * (0.62 + 0.38 * n.y));
  // Lamplight: what is fixed to the rock, or what is carried past, whichever is the brighter.
  float lamp = curve(vec3(carried(world + n * 0.5))).x * (1.0 - 0.9 * c.x * uDay);
  l += max(c.y, lamp) * uWarm * (1.0 + 0.035 * sin(uTime * 11.0 + world.x * 0.7 + world.z * 0.9) + 0.025 * sin(uTime * 17.3 + world.y));
  l += c.z * uCold;
  // The lantern in the hand of the one who looks: it falls off with distance, and lights what faces it.
  vec3 tw = uWisp.xyz - world;
  float d = length(tw);
  float f = max(0.0, 1.0 - d / max(uWisp.w, 0.001));
  l += uWispCol * min(f * f, 0.62) * (0.42 + 0.58 * max(dot(n, tw / max(d, 0.001)), 0.0)) * step(0.001, uWisp.w);
  return l + uAmbient;
}
`,ml=`
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
vec3 finish(vec3 col) {
  col = max(col, 0.0);
  // A little more colour than the light alone gives: the place is meant to be warm, not grey.
  col = max(mix(vec3(dot(col, vec3(0.3, 0.55, 0.15))), col, 1.08), 0.0);
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.4545));
  return col + (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
}
vec3 fogged(vec3 col, float dist) {
  return mix(uFogCol, col, exp(-dist * uFogDen));
}
`,e2=`
${Us}
in vec4 aPos;
in vec4 aCol;
in vec4 aLit;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vWorld;
out vec3 vCol;
out vec3 vLight;
out vec3 vView;
flat out vec3 vN;
flat out int vKind;
flat out float vMark;
${Pm}
const vec3 SIDE[6] = vec3[6](vec3(1., 0., 0.), vec3(-1., 0., 0.), vec3(0., 1., 0.), vec3(0., -1., 0.), vec3(0., 0., 1.), vec3(0., 0., -1.));
void main() {
  vec4 w = modelMatrix * vec4(aPos.xyz, 1.0);
  vec4 mv = viewMatrix * w;
  gl_Position = projectionMatrix * mv;
  vec3 n = SIDE[int(aPos.w + 0.5)];
  int k = int(aCol.a * 255.0 + 0.5);
  vMark = k >= 64 ? 1.0 : 0.0;
  vKind = k >= 64 ? k - 64 : k;
  vN = n;
  vWorld = w.xyz;
  vCol = aCol.rgb * aCol.rgb;
  vLight = lightAt(aLit.xyz, n, w.xyz) * mix(0.4, 1.0, aLit.w);
  vView = mv.xyz;
}
`,n2=`
${Us}
in vec3 vWorld;
in vec3 vCol;
in vec3 vLight;
in vec3 vView;
flat in vec3 vN;
flat in int vKind;
flat in float vMark;
out vec4 outColor;
${ml}
// A mark like a rune: a stem, and strokes off it that differ from stone to stone.
float seg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}
float rune(vec2 uv, float seed) {
  vec2 p = (uv - 0.5) * 2.0;
  float d = seg(p, vec2(0.0, -0.6), vec2(0.0, 0.6));
  float a = floor(seed * 3.0), b = floor(fract(seed * 3.0) * 3.0), c = fract(seed * 9.0);
  float y1 = 0.45 - a * 0.25, y2 = -0.05 - b * 0.22;
  d = min(d, seg(p, vec2(0.0, y1), vec2(0.38, y1 - 0.3)));
  d = min(d, seg(p, vec2(0.0, y2), vec2(c > 0.5 ? -0.38 : 0.38, y2 + (c > 0.25 ? 0.3 : -0.3))));
  if (c > 0.6) d = min(d, seg(p, vec2(0.0, y1), vec2(-0.38, y1 - 0.3)));
  return 1.0 - smoothstep(0.07, 0.11, d);
}
void main() {
  if (vWorld.y > uCut + 0.002) discard;
  float vDist = length(vView);
  vec3 f = fract(vWorld);
  vec2 uv = abs(vN.x) > 0.5 ? f.zy : (abs(vN.y) > 0.5 ? f.xz : f.xy);
  vec3 inner = vWorld - vN * 0.03;
  vec3 cell = floor(inner);
  vec3 q8 = floor(inner * 8.0);
  vec3 q4 = floor(inner * 4.0);
  float h = hash13(q8);
  float m = hash13(q4 + 3.7);
  vec2 e = min(uv, 1.0 - uv);
  float seam = smoothstep(0.0, 0.06, min(e.x, e.y));
  vec3 alb = vCol;
  vec3 emis = vec3(0.0);
  float lum = dot(vLight, vec3(0.3, 0.5, 0.2));

  if (vKind == 13) {
    // Rock that has been cut through, for the view from above: it tells nothing of what is in it.
    // The hatching is drawn no finer than the screen can show, and fades out where it would shimmer.
    float hp = (vWorld.x + vWorld.z) * 0.5;
    float hw = fwidth(hp) * 1.5;
    float hatch = smoothstep(0.5 - hw, 0.5 + hw, abs(fract(hp) - 0.5) * 2.0);
    float fine = clamp(hw * 2.2, 0.0, 1.0);
    hatch = mix(hatch, 0.5, fine);
    outColor = vec4(finish(fogged(mix(vec3(0.016, 0.018, 0.024), vec3(0.03, 0.033, 0.042), hatch) * (0.75 + 0.5 * mix(seam, 0.6, fine)), vDist)), 1.0);
    return;
  }

  // Fine grain is only drawn near to: far off it would be nothing but shimmer.
  float near = clamp(1.0 - (vDist - 26.0) / 70.0, 0.0, 1.0);
#ifdef DETAIL
  float grit = mix(1.0, 0.86 + 0.28 * h, near);
#else
  float grit = 1.0;
#endif
  seam = mix(1.0, seam, near);
  h = mix(0.5, h, near);

  if (vKind == 0) {
    alb *= grit * (0.93 + 0.14 * m) * mix(0.8, 1.0, seam);
  } else if (vKind == 15) {
    // Rock in the weather: mottled in big patches and small, cracked, and grown with lichen where it is level.
    float big = hash13(floor(inner * 0.5) + 9.1);
    // A crack here and there, each running its own way; none where the rock is whole.
    vec3 blockP = floor(inner * 0.2);
    float br = hash13(blockP + 4.4);
    vec2 cu = abs(vN.y) > 0.5 ? inner.xz : vec2(inner.x + inner.z, inner.y);
    float line = abs(fract(cu.x * (0.5 * br - 0.25) + cu.y * 0.21 + br * 7.0) - 0.5);
    float crack = mix(1.0, smoothstep(0.0, 0.035, line), step(0.62, br) * near);
    alb *= mix(1.0, grit, 0.7) * (0.9 + 0.12 * m) * (0.9 + 0.2 * big) * mix(0.74, 1.0, crack);
    float lichen = step(0.72, hash13(floor(inner * 0.25) + 2.3)) * (0.35 + 0.65 * max(vN.y, 0.0));
    alb = mix(alb, vec3(0.19, 0.21, 0.1) * (0.8 + 0.4 * h), lichen * 0.34);
  } else if (vKind == 1 || vKind == 12) {
    alb *= (0.84 + 0.32 * h) * mix(0.9, 1.0, seam);
    if (m > 0.93) alb = mix(alb, vec3(0.3, 0.28, 0.25), 0.4);
  } else if (vKind == 2) {
    alb *= (0.8 + 0.4 * h) * (0.94 + 0.12 * m) * mix(0.93, 1.0, seam);
  } else if (vKind == 3) {
    alb *= grit * mix(0.8, 1.0, seam);
    if (m > 0.4) {
      alb = vec3(0.012, 0.012, 0.016) * (0.6 + 0.9 * h);
      emis += vec3(0.5, 0.55, 0.7) * step(0.955, h) * lum * 0.5;
    }
  } else if (vKind == 4) {
    alb *= grit * mix(0.8, 1.0, seam);
    if (m > 0.5) alb = mix(vec3(0.36, 0.115, 0.045), vec3(0.2, 0.19, 0.2), step(0.72, h)) * (0.75 + 0.5 * h);
  } else if (vKind == 5) {
    alb *= grit * mix(0.8, 1.0, seam);
    if (m > 0.52) {
      alb = vec3(1.0, 0.56, 0.06) * (0.7 + 0.6 * h);
      float tw = pow(max(0.0, sin(uTime * 1.6 + h * 60.0)), 24.0);
      emis += vec3(1.0, 0.7, 0.2) * (0.012 + tw * (0.05 + 0.9 * lum));
    }
  } else if (vKind == 6) {
    alb *= grit * mix(0.8, 1.0, seam);
    if (m > 0.45) {
      float pulse = 0.75 + 0.25 * sin(uTime * 1.3 + cell.x * 1.7 + cell.y * 2.3 + cell.z * 1.1);
      alb = vec3(0.05, 0.3, 0.32);
      emis += vec3(0.2, 1.0, 0.95) * (0.35 + 0.9 * h) * pulse;
    }
  } else if (vKind == 7) {
    vec3 p = vWorld * 1.6 + vec3(0.0, 0.0, uTime * 0.05);
    float a = hash13(floor(p * 2.0)), b = hash13(floor(p * 2.0 + 0.5 + vec3(uTime * 0.07)));
    float heat = 0.45 + 0.55 * a * b + 0.2 * sin(uTime * 0.8 + cell.x + cell.z * 1.3);
    alb = vec3(0.05, 0.01, 0.0);
    emis += mix(vec3(0.8, 0.07, 0.0), vec3(2.6, 1.3, 0.25), clamp(heat, 0.0, 1.0));
  } else if (vKind == 8) {
    vec2 b = abs(vN.y) > 0.5 ? uv * 2.0 : vec2(uv.x * 2.0 + floor(uv.y * 3.0) * 0.5, uv.y * 3.0);
    vec2 fb = fract(b);
    vec2 eb = min(fb, 1.0 - fb);
    float brick = hash13(vec3(floor(b), dot(cell, vec3(1.0, 17.0, 31.0))));
    alb *= (0.96 + 0.06 * brick) * mix(1.0, grit, 0.3) * mix(0.86, 1.0, smoothstep(0.0, 0.07, min(eb.x, eb.y)));
  } else if (vKind == 16) {
    // Rock as it was dug, built up dry: rough pieces fitted together, no two the same grey or the same
    // shape, dark in the joints between them. The pieces run on from one block into the next, so that a
    // wall of them is one wall. Each face is laid out in its own plane, so no two faces of a block match.
    vec2 p = abs(vN.x) > 0.5 ? inner.zy + vec2(3.3, 7.1) : (abs(vN.y) > 0.5 ? inner.xz + vec2(11.7, 5.3) : inner.xy);
    // In a wall the pieces lie flat, wider than they are high, in rows that are only roughly rows.
    p *= abs(vN.y) > 0.5 ? vec2(3.1, 3.1) : vec2(2.7, 3.9);
    vec2 ip = floor(p), fp = fract(p);
    float d1 = 8.0, d2 = 8.0;
    vec2 own = vec2(0.0), to = vec2(0.0);
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 c = ip + g;
        // Every other row is set half a piece along, as a mason breaks joint.
        vec2 at = vec2(0.5 * mod(c.y, 2.0) + 0.1 + 0.8 * hash12(c + 0.37), 0.22 + 0.56 * hash12(c.yx + 19.1));
        vec2 r = g + at - fp;
        float d = dot(r, r);
        if (d < d1) { d2 = d1; d1 = d; own = c; to = r; } else if (d < d2) { d2 = d; }
      }
    }
    // How far in from the joint; and how fine the joints are on the screen: too fine, and they are let go.
    float edge = sqrt(d2) - sqrt(d1);
    float fw = fwidth(p.x) + fwidth(p.y);
    float fine = clamp(fw * 2.2, 0.0, 1.0);
    float piece = hash12(own + 4.9);
    float joint = smoothstep(0.03, 0.055 + fw, edge);
    // Each piece its own grey, a little warm or a little cold; darker towards its joints; lit from above, where it stands in a wall.
    float tone = (0.76 + 0.4 * piece) * mix(0.4, 1.0, joint) * (0.88 + 0.12 * smoothstep(0.03, 0.26, edge));
    if (abs(vN.y) < 0.5) tone *= 1.0 - 0.09 * clamp(to.y * 2.6, -1.0, 1.0);
    vec3 hue = mix(vec3(1.035, 1.0, 0.94), vec3(0.95, 1.0, 1.06), hash12(own.yx + 8.3));
    float show = near * (1.0 - fine);
    alb *= mix(vec3(0.9), hue * tone * mix(1.0, grit, 0.75), show);
  } else if (vKind == 9) {
    float lump = hash13(floor(inner * 3.0) + 1.3);
    alb *= (0.62 + 0.55 * lump) * grit;
    alb *= mix(0.7, 1.0, smoothstep(0.0, 0.1, abs(fract(inner.x * 3.0 + lump) - 0.5)));
  } else if (vKind == 10 || vKind == 14) {
    alb *= grit * (0.94 + 0.1 * m) * mix(0.5, 1.0, smoothstep(0.0, 0.07, min(e.x, e.y)));
    if (vKind == 14 && abs(vN.y) < 0.5) {
      float r = rune(uv, hash13(cell + 5.5));
      float pulse = 0.7 + 0.3 * sin(uTime * 0.9 + cell.x * 2.1 + cell.y);
      alb = mix(alb, vec3(0.02, 0.06, 0.07), r);
      emis += vec3(0.25, 1.0, 0.9) * r * pulse * 1.1;
    }
  } else if (vKind == 11) {
    alb *= 0.93 + 0.1 * h;
    emis += vec3(0.6, 0.7, 0.9) * step(0.985, h) * lum * 0.25;
  }

  vec3 col = alb * vLight + emis;
  if (vMark > 0.5) {
    // Marked for digging: a faint wash of amber, a little stronger along the joints, that just shows in
    // the dark. It does not move.
    vec3 amber = vec3(1.0, 0.62, 0.2);
    float edge = 1.0 - smoothstep(0.0, 0.05, min(e.x, e.y));
    col = mix(col, amber * (0.42 * lum + 0.05), 0.15 + 0.13 * edge) + amber * (0.008 + 0.014 * edge);
  }
  outColor = vec4(finish(fogged(col, vDist)), 1.0);
}
`;function Dm(r){return new yo({glslVersion:Ur,uniforms:je,vertexShader:e2,fragmentShader:n2,defines:r?{DETAIL:1}:{}})}const i2=`
${Us}
in vec3 position;
#ifdef BAKED
// Things that never move carry their light with them, and are packed small: the normal's fourth part is
// how metallic the place is, the colour's fourth how strongly it glows.
in vec4 normal;
in vec4 color;
in vec4 aLit;
#else
in vec3 normal;
in vec3 color;
in vec3 surf;
uniform vec3 uLit;
#endif
#ifdef INSTANCED
in mat4 instanceMatrix;
in vec3 instanceColor;
in vec3 iLit;
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform vec3 cameraPosition;
uniform float uGhost;
out vec3 vCol;
out vec3 vLight;
out vec3 vEmis;
out float vDist;
out float vY;
out vec3 vW;
out float vSee;
${Pm}
void main() {
  vec3 p = position;
  vSee = 0.0;
#ifdef BAKED
  // What grows says so in the fourth part of its light.
  vSee = aLit.w > 0.3 && aLit.w < 0.7 ? 1.0 : 0.0;
  vec3 nrm = normal.xyz;
  vec3 c = color.rgb * color.rgb;
  // What grows carries, where its metal would be, how far it sways in the wind.
  float metal = max(normal.w, 0.0), glow = color.a * 4.0, sway = max(-normal.w, 0.0);
#else
  vec3 nrm = normal;
  vec3 c = color;
  float metal = surf.y, glow = surf.z, sway = 0.0;
#endif
  mat4 mm = modelMatrix;
#ifdef INSTANCED
  mm = modelMatrix * instanceMatrix;
#endif
  vec4 w = mm * vec4(p, 1.0);
  // What burns, wavers.
  float flame = step(1.5, glow);
  float ph = floor(w.x) * 3.1 + floor(w.z) * 1.7;
  w.x += flame * sin(uTime * 9.0 + w.y * 9.0 + ph) * 0.035;
  w.z += flame * cos(uTime * 7.3 + w.y * 8.0 + ph) * 0.035;
  w.y += flame * sin(uTime * 12.0 + ph) * 0.02;
  float gust = sin(uTime * 0.9 + w.x * 0.11 + w.z * 0.07) * 0.6 + sin(uTime * 2.3 + w.x * 0.9 + w.z * 1.3) * 0.4;
  w.x += sway * gust * 0.16;
  w.z += sway * (0.5 * gust + 0.5 * sin(uTime * 1.7 + w.x * 0.6)) * 0.1;
  vec3 n = normalize(mat3(mm) * nrm);
  vec4 mv = viewMatrix * w;
  gl_Position = projectionMatrix * mv;
#ifdef BAKED
  vec3 lit = aLit.xyz;
#elif defined(INSTANCED)
  vec3 lit = iLit;
#else
  vec3 lit = uLit;
#endif
  vec3 l = lightAt(lit, n, w.xyz);
#ifdef INSTANCED
  c *= instanceColor;
#endif
  // Metal catches the light at a glancing angle.
  vec3 v = normalize(cameraPosition - w.xyz);
  float rim = pow(1.0 - abs(dot(n, v)), 3.0) * metal;
  vLight = l * (1.0 + rim * 1.6);
  vCol = c;
  vEmis = c * glow * (flame > 0.5 ? 0.85 + 0.15 * sin(uTime * 13.0 + ph) : 1.0);
  vDist = length(mv.xyz);
  vY = w.y;
  vW = w.xyz;
}
`,s2=`
${Us}
in vec3 vCol;
in vec3 vLight;
in vec3 vEmis;
in float vDist;
in float vY;
in vec3 vW;
in float vSee;
uniform float uGhost;
uniform vec3 cameraPosition;
out vec4 outColor;
${ml}
void main() {
  if (vY > uCut + 0.002) discard;
  if (vSee > 0.5 && uSee.w > 0.0) {
    // A tree between the eye and what it looks at is seen through, more so the nearer the middle of the
    // way it stands; and so is whatever grows right against the eye. Nothing at the far end of the way.
    vec3 ab = uSee.xyz - cameraPosition;
    float far = max(length(ab), 0.1);
    float along = clamp(dot(vW - cameraPosition, ab) / (far * far), 0.0, 1.0);
    // The way kept clear is a narrow cone from the eye: a window in the middle of the picture, no more. It
    // closes just before what is looked at, so that a tree standing there is left alone.
    float wide = min(uSee.w, 0.17 * along * far) * smoothstep(0.0, 3.0, (1.0 - along) * far);
    float keep = smoothstep(wide * 0.72, wide + 0.001, length(vW - (cameraPosition + ab * along)));
    keep = min(keep, smoothstep(1.8, 4.2, vDist));
    if (keep < 0.999 && keep <= fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;
  }
  vec3 col = vCol * vLight + vEmis;
  if (uGhost > 0.0) {
    // Something planned and not yet made: a pale shape that shows through the dark.
    vec3 g = mix(vec3(0.35, 0.8, 1.0), vCol, 0.25) * (0.3 + 0.12 * sin(uTime * 3.0));
    outColor = vec4(finish(g + col * 0.3), uGhost);
    return;
  }
  outColor = vec4(finish(fogged(col, vDist)), 1.0);
}
`;function sl(r={}){const t={};return r.baked&&(t.BAKED=1),r.instanced&&(t.INSTANCED=1),new yo({glslVersion:Ur,uniforms:{...je,uLit:{value:new B(1,0,0)},uGhost:{value:r.ghost??0}},vertexShader:i2,fragmentShader:s2,defines:t,transparent:!!r.ghost,depthWrite:!r.ghost})}const vs={uZenith:{value:new ee(.16,.32,.62)},uHorizon:{value:new ee(.62,.72,.82)},uSunCol:{value:new ee(1,.9,.7)},uNight:{value:0},uRidge:{value:new ee(.3,.36,.46)},uSkySun:{value:new B(.4,.8,.45).normalize()}},r2=`
precision highp float;
in vec3 position;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`,o2=`
${Us}
uniform vec3 uZenith, uHorizon, uSunCol, uRidge, uSkySun;
uniform float uNight;
in vec3 vDir;
out vec4 outColor;
${ml}
float vn(float x, float s) {
  float i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash12(vec2(i, s)), hash12(vec2(i + 1.0, s)), f);
}
float vn2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  vec3 d = normalize(vDir);
  float up = max(d.y, 0.0);
  vec3 col = mix(uHorizon, uZenith, pow(up, 0.5));
  float s = max(dot(d, uSkySun), 0.0);
  col += uSunCol * (pow(s, 900.0) * 6.0 + pow(s, 10.0) * 0.26 + pow(s, 3.0) * 0.05) * (1.0 - uNight);
  // The moon, opposite the sun, and the stars.
  float mo = max(dot(d, -uSkySun), 0.0);
  col += vec3(0.75, 0.82, 1.0) * (smoothstep(0.9993, 0.9996, mo) * 1.4 + pow(mo, 40.0) * 0.06) * uNight;
  vec3 g = floor(d * 190.0);
  float st = hash13(g);
  col += vec3(0.8, 0.88, 1.0) * step(0.9972, st) * (0.5 + 0.5 * sin(uTime * 2.0 + st * 900.0)) * uNight * smoothstep(0.02, 0.3, d.y);
  // Thin cloud, high up, drawn out by the wind.
  vec2 cp = d.xz / (d.y + 0.22) * vec2(0.55, 1.5) + vec2(uTime * 0.0035, 0.0);
  float cl = vn2(cp) * 0.55 + vn2(cp * 2.3 + 7.1) * 0.3 + vn2(cp * 5.1 + 3.3) * 0.15;
  cl = smoothstep(0.52, 0.86, cl) * smoothstep(0.03, 0.3, d.y);
  col = mix(col, mix(uHorizon, vec3(1.0), 0.6) * (0.35 + 0.65 * (1.0 - uNight)) + uSunCol * 0.2 * pow(s, 4.0) * (1.0 - uNight), cl * 0.55);
  // Low hills along the sky's edge, all the way round, pale with distance: there is one mountain here.
  float az = atan(d.x, -d.z);
  float r1 = 0.016 + 0.05 * (0.5 * vn(az * 5.0 + 3.0, 1.0) + 0.5 * vn(az * 13.0, 2.0));
  float r2 = 0.008 + 0.034 * (0.6 * vn(az * 9.0 + 11.0, 3.0) + 0.4 * vn(az * 27.0, 4.0));
  col = mix(col, mix(uRidge, uHorizon, 0.72), smoothstep(r1 + 0.004, r1, d.y));
  col = mix(col, mix(uRidge, uHorizon, 0.45), smoothstep(r2 + 0.004, r2, d.y));
  col = mix(col, uFogCol, smoothstep(0.014, -0.03, d.y));
  outColor = vec4(finish(col), 1.0);
}
`;function a2(){return new yo({glslVersion:Ur,uniforms:{...je,...vs},vertexShader:r2,fragmentShader:o2,side:hi,depthWrite:!1,depthTest:!0})}const l2=`
${Us}
in vec3 position;
/** Where the puff is, and how wide. */
in vec4 iPuff;
/** Its own number, how tall it is for its width, how thick, and where it is in its drift. */
in vec4 iLook;
uniform mat4 viewMatrix, projectionMatrix;
out vec2 vUv;
out float vSeed;
out float vThick;
out float vDist;
out float vSize;
void main() {
  vSize = iPuff.w;
  vec3 c = iPuff.xyz;
  // Cloud drifts; a small puff of mist keeps nearly to its place.
  float drift = min(1.0, iPuff.w / 26.0);
  c.x += sin(uTime * (0.013 + 0.05 * (1.0 - drift)) + iLook.w) * 7.0 * drift;
  c.z += cos(uTime * (0.009 + 0.04 * (1.0 - drift)) + iLook.w * 1.7) * 5.0 * drift;
  vec4 mv = viewMatrix * vec4(c, 1.0);
  mv.xy += position.xy * iPuff.w * vec2(1.0, iLook.y);
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  vSeed = iLook.x;
  vThick = iLook.z;
  vDist = length(mv.xyz);
}
`,c2=`
${Us}
in vec2 vUv;
in float vSeed;
in float vThick;
in float vDist;
in float vSize;
out vec4 outColor;
${ml}
float vn2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  vec2 p = vUv * 1.7 + vSeed * 19.0 + vec2(uTime * 0.006, 0.0);
  float n = vn2(p) * 0.6 + vn2(p * 2.4 + 5.0) * 0.4;
  // Round, with a ragged edge, and flatter underneath than on top.
  float r = length(vUv * vec2(1.0, vUv.y < 0.0 ? 1.35 : 1.0));
  float a = smoothstep(1.0, 0.3, r + (n - 0.5) * 0.75) * vThick;
  // Nothing of it right against the eye.
  a *= smoothstep(vSize * 0.2, vSize * 1.1, vDist);
  if (a < 0.004) discard;
  // Lit from above, shadowed underneath; it takes the colour of the hour.
  float top = clamp(vUv.y * 0.6 + 0.5 + (n - 0.5) * 0.5, 0.0, 1.0);
  vec3 col = vec3(0.95, 0.96, 0.98) * (uSun * (0.34 + 0.72 * top) + uSkyAmb * (0.75 + 0.3 * top));
  col = mix(uFogCol, col, exp(-vDist * uFogDen * 0.55));
  outColor = vec4(finish(col), a);
}
`;function h2(){return new yo({glslVersion:Ur,uniforms:je,vertexShader:l2,fragmentShader:c2,transparent:!0,depthWrite:!1,depthTest:!0,side:Vi})}const u2=`
${Us}
in vec3 position;
/** Across the water (-1..1), along it (in cells), what it is (0 falling, 1 a pool), and how far it has welled up. */
in vec4 aFlow;
uniform mat4 viewMatrix, projectionMatrix;
out vec4 vFlow;
out vec3 vWorld;
out float vDist;
void main() {
  vec4 mv = viewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vFlow = aFlow;
  vWorld = position;
  vDist = length(mv.xyz);
}
`,f2=`
${Us}
in vec4 vFlow;
in vec3 vWorld;
in float vDist;
out vec4 outColor;
${ml}
float wn2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  if (vWorld.y > uCut + 0.002) discard;
  float t = uTime;
  vec3 col;
  float a;
  if (vFlow.z < 0.5) {
    float u = vFlow.x, v = vFlow.y;
    // Streaks that run with the water, far longer than they are wide; white where it breaks.
    float s1 = wn2(vec2(u * 2.6 + 7.0, v * 0.2 - t * 1.7));
    float s2 = wn2(vec2(u * 8.0, v * 0.6 - t * 3.0));
    float foam = smoothstep(0.4, 0.82, s1 * 0.62 + s2 * 0.5);
    float side = 1.0 - smoothstep(0.62, 1.0, abs(u) + (s2 - 0.5) * 0.3);
    col = mix(vec3(0.16, 0.34, 0.46), vec3(0.9, 0.95, 1.0), foam);
    a = side * (0.6 + 0.4 * foam) * vFlow.w;
  } else {
    vec2 p = vFlow.xy;
    float r = length(p);
    float n = wn2(p * 3.0 + vec2(0.0, t * 0.12));
    // Rings going out from where the water comes down, and white water under it.
    float d = length(p - vec2(0.0, -0.55));
    float ring = smoothstep(0.72, 1.0, sin(d * 13.0 - t * 2.6) * 0.5 + 0.5) * smoothstep(1.1, 0.1, d);
    float churn = smoothstep(0.42, 0.0, d + (n - 0.5) * 0.2);
    // Deep and green-blue in the middle, clear and shallow at the rim.
    vec3 water = mix(vec3(0.022, 0.1, 0.13), vec3(0.09, 0.24, 0.24), smoothstep(0.35, 0.95, r));
    water += vec3(0.05, 0.08, 0.09) * smoothstep(0.55, 0.9, n);
    col = mix(water, vec3(0.8, 0.9, 0.95), clamp(ring * 0.5 + churn, 0.0, 1.0));
    a = smoothstep(1.0, 0.8, r + (n - 0.5) * 0.3) * mix(0.95, 0.7, smoothstep(0.6, 1.0, r));
  }
  if (a < 0.01) discard;
  // It takes the light of the hour, and the haze of the distance.
  col *= uSun * 0.72 + uSkyAmb * 0.9;
  col = mix(uFogCol, col, exp(-vDist * uFogDen));
  outColor = vec4(finish(col), a);
}
`;function d2(){return new yo({glslVersion:Ur,uniforms:je,vertexShader:u2,fragmentShader:f2,transparent:!0,depthWrite:!1,depthTest:!0,side:Vi})}const p2=`
precision highp float;
in vec3 position;
#ifdef INSTANCED
in mat4 instanceMatrix;
in vec4 iTint;
out vec4 vTint;
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vWorld;
out vec3 vLocal;
void main() {
  mat4 mm = modelMatrix;
#ifdef INSTANCED
  mm = modelMatrix * instanceMatrix;
  vTint = iTint;
#endif
  vec4 w = mm * vec4(position, 1.0);
  vWorld = w.xyz;
  vLocal = position;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`,m2=`
${Us}
uniform vec3 cameraPosition;
uniform vec4 uTint;
uniform float uStripe, uGrid;
in vec3 vWorld;
in vec3 vLocal;
#ifdef INSTANCED
in vec4 vTint;
#endif
out vec4 outColor;
void main() {
  if (vWorld.y > uCut + 0.03) discard;
  vec4 t = uTint;
#ifdef INSTANCED
  t = vTint;
#endif
  // Bands that stand still: enough to tell a mark from a shadow, and no more.
  float band = step(0.5, fract((vWorld.x + vWorld.y + vWorld.z) * 1.5));
  float a = t.a * mix(1.0, 0.8 + 0.2 * band, uStripe);
  // The lines between cells, so that what is marked can be counted.
  vec3 f = abs(fract(vWorld + 0.5) - 0.5);
  float wd = 0.009 + 0.0024 * distance(vWorld, cameraPosition);
  float lines = step(1.5, step(f.x, wd) + step(f.y, wd) + step(f.z, wd));
  a = mix(a, min(1.0, a * 1.6 + 0.16), lines * uGrid);
  outColor = vec4(pow(t.rgb, vec3(0.4545)) * (1.0 + 0.25 * lines * uGrid), a);
}
`;function cu(r,t={}){return new yo({glslVersion:Ur,uniforms:{...je,uTint:{value:new dn(...r)},uStripe:{value:t.stripe?1:0},uGrid:{value:t.grid?1:0}},vertexShader:p2,fragmentShader:m2,defines:t.instanced?{INSTANCED:1}:{},transparent:!0,depthWrite:!1,depthTest:t.depthTest??!0,side:t.side??Vi})}const ri=new ee(1,1,1),Ws=new Xe,Xs=new Xe,pn=new Xe,hc=new B,uc=new pr,H0=[[0,-1],[1,0],[0,1],[-1,0]];class Me{constructor(t,e,n,i){this.src=t,this.cap=e,this.mat=n,this.parent=i,this.lit=new po(new Float32Array(e*3),3),this.mesh=this.make()}mesh;lit;n=0;make(){const t=new tn;for(const n of["position","normal","color","surf"])t.setAttribute(n,this.src.getAttribute(n));this.lit.setUsage($c),t.setAttribute("iLit",this.lit);const e=new Pf(t,this.mat,this.cap);e.instanceMatrix.setUsage($c),e.frustumCulled=!1,e.count=0;for(let n=0;n<this.cap;n++)e.setColorAt(n,ri);return this.parent.add(e),e}begin(){this.n=0}reserve(t){t<=this.cap||(this.parent.remove(this.mesh),this.mesh.geometry.dispose(),this.mesh.dispose(),this.cap=Math.max(t,this.cap*2),this.lit=new po(new Float32Array(this.cap*3),3),this.mesh=this.make())}add(t,e,n,i,s=ri){if(this.n>=this.cap)return;const o=this.n++;this.mesh.setMatrixAt(o,t),this.mesh.setColorAt(o,s),this.lit.setXYZ(o,e,n,i)}end(){this.mesh.count=this.n,this.mesh.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0),this.lit.needsUpdate=!0}}class hu{constructor(t,e,n,i){this.cap=t;const s=new Mo(1,1,1);s.translate(.5,.5,.5),s.deleteAttribute("normal"),s.deleteAttribute("uv"),this.tint=new po(new Float32Array(t*4),4),this.tint.setUsage($c),s.setAttribute("iTint",this.tint),this.mesh=new Pf(s,e,t),this.mesh.frustumCulled=!1,this.mesh.count=0,this.mesh.renderOrder=i,n.add(this.mesh)}mesh;tint;n=0;begin(){this.n=0}add(t,e,n,i,s,o,a,l,c,h){if(this.n>=this.cap)return;const u=this.n++;pn.makeScale(i,s,o).setPosition(t,e,n),this.mesh.setMatrixAt(u,pn),this.tint.setXYZW(u,a,l,c,h)}end(){this.mesh.count=this.n,this.mesh.instanceMatrix.needsUpdate=!0,this.tint.needsUpdate=!0}}const fc=r=>r*r*(3-2*r),g2=[[fe,fi.rock,fi.rock],[Cn,fi.stone,fi.stone],[sn,fi.coal,fi.coalFull],[Wi,fi.ore,fi.oreFull],[Es,fi.gold,fi.goldFull],[yn,fi.iron,fi.iron],[$i,fi.wood,fi.wood]];function v2(r){let t=-1,e=0;for(const[n,i,s]of g2){const o=r[n]??0;o>e&&(e=o,t=o>3?s:i)}return t}const V0=[Math.PI/2,-Math.PI/2,0,Math.PI],W0=[1,-1,0,0],x2=[0,0,1,-1],X0=72,uu=(r,t)=>r<=0?0:r*3<=t?1:r*3<=t*2?2:3,q0=(r,t)=>{let e=-1;for(let n=0;n<t.length;n++)r>=t[n]&&(e=n);return e},_2=[1,2,3,5,9],M2=[1,2,4,7,12];function Y0(r){const t=uu(r.coal,Ue.hopper),n=(r.mode===1?r.rock>0||r.ore<=0:r.ore<=0&&r.rock>0)?uu(r.rock,Ue.rockHopper)+(r.rock>0?4:0):uu(r.ore,Ue.hopper),s=(r.mode===1?r.stone>0||r.iron<=0:r.iron<=0&&r.stone>0)?q0(r.stone,M2)+1+(r.stone>0?8:0):q0(r.iron,_2)+1;return t+n*8+s*64}function fu(r,t){return r===Ds||r===gr||r===He?t<=2?0:t<=5?1:t<=11?2:3:Math.min(3,Math.max(0,Math.ceil(t/Ks*4)-1))}class Im{constructor(t){this.world=t;const e=sl({instanced:!0}),n=yw(),i=this.group;this.body=new Me(n.body,36,e,i),this.gear=new Me(n.gear,36,e,i),this.head=new Me(n.head,36,e,i),this.hats=n.hats.map(u=>new Me(u,36,e,i)),this.beards=n.beards.map(u=>new Me(u,36,e,i)),this.arm=new Me(n.arm,72,e,i),this.hand=new Me(n.hand,72,e,i),this.leg=new Me(n.leg,72,e,i),this.pick=new Me(n.pick,36,e,i),this.hammer=new Me(n.hammer,36,e,i),this.axe=new Me(n.axe,36,e,i),this.pack=new Me(n.pack,36,e,i),this.pickBack=new Me(n.pickBack,36,e,i),this.ladderBack=new Me(n.ladderBack,72,e,i),this.loads=n.loads.map(u=>new Me(u,36,e,i)),this.lantern=new Me(n.lantern,36,e,i),this.hood=new Me(n.hood,4,e,i),this.figures=[this.body,this.gear,this.head,...this.hats,...this.beards,this.arm,this.hand,this.leg,this.pick,this.hammer,this.axe,this.pack,this.pickBack,this.ladderBack,...this.loads,this.lantern,this.hood];const s=Sw();this.vBody=new Me(s.body,8,e,i),this.vTrim=new Me(s.trim,8,e,i),this.vHead=new Me(s.head,8,e,i),this.vOvers=s.overs.map(u=>new Me(u,8,e,i)),this.vHairs=s.hairs.map(u=>new Me(u,8,e,i)),this.vFaces=s.faces.map(u=>new Me(u,8,e,i)),this.vHats=s.hats.map(u=>new Me(u,8,e,i)),this.vArm=new Me(s.arm,16,e,i),this.vHand=new Me(s.hand,16,e,i),this.vLeg=new Me(s.leg,16,e,i),this.vBoot=new Me(s.boot,16,e,i),this.rCloak=new Me(s.cloak,4,e,i),this.rCowl=new Me(s.cowl,4,e,i),this.rMask=new Me(s.mask,4,e,i),this.rCudgel=new Me(s.cudgel,4,e,i),this.rSack=new Me(s.sack,4,e,i);const o=F(1,1,1,{c:6973282,vary:.1});o.translate(.5,.5,.5),this.rocks=new Me(o,170,e,i);const a=oa();this.barrows=new Me(a.barrow,8,e,i),this.tables=new Me(a.table,8,e,i),this.awnings=new Me(a.awning,8,e,i),this.folk=[this.vBody,this.vTrim,this.vHead,...this.vOvers,...this.vHairs,...this.vFaces,...this.vHats,this.vArm,this.vHand,this.vLeg,this.vBoot,this.rCloak,this.rCowl,this.rMask,this.rCudgel,this.rSack,this.barrows,this.tables,this.awnings],this.benches=new Me(a.bench,4,e,i),this.forges=a.forge.map(u=>new Me(u,4,e,i));const l=a.forgeGoods;this.forgeGoods=[l.coal,l.ore,l.rock,l.bars,l.blocks].map(u=>u.map(f=>new Me(f,4,e,i))),this.yards=new Me(a.yard,4,e,i);for(let u=0;u<a.piles.length;u++)this.piles.push(a.piles[u].map(f=>new Me(f,16,e,i)));this.marks=new hu(4096,cu([1,1,1,1],{instanced:!0,stripe:!0}),i,5),this.preview=new hu(512,cu([1,1,1,1],{instanced:!0,grid:!0,depthTest:!1}),i,20),this.capMarks=new hu(8192,cu([1,1,1,1],{instanced:!0,stripe:!0}),i,6);const c=F(.98,.98,.98,{c:hr,vary:.08});c.translate(0,.5,0),this.blockGeo=Vn(c);const h=sl({baked:!0});for(let u=0;u<2;u++){const f=u===0?-1:1,d=Vn(a.gate[u]),p=new tn,g=new Float32Array(d.n*4),m=new Float32Array(d.n*4);for(let y=0;y<d.n;y++)g.set([d.nor[y*3],d.nor[y*3+1],d.nor[y*3+2],d.metal[y]],y*4),m.set([d.col[y*3],d.col[y*3+1],d.col[y*3+2],Math.min(1,d.glow[y]/4)],y*4);const v=new Fe(new Float32Array(d.n*4),4);v.setUsage($c),p.setAttribute("position",new Fe(d.pos,3)),p.setAttribute("normal",new Fe(g,4)),p.setAttribute("color",new Fe(m,4)),p.setAttribute("aLit",v);const _=new Gn(p,h);_.frustumCulled=!1,_.matrixAutoUpdate=!1,i.add(_),this.leaves.push({mesh:_,geo:d,lit:v,hx:f<0?At-1:At+2,side:f})}}group=new ao;body;gear;head;hats;beards;arm;hand;leg;pick;hammer;axe;pack;pickBack;ladderBack;loads;lantern;hood;figures;vBody;vTrim;vHead;vOvers;vHairs;vFaces;vHats;vArm;vHand;vLeg;vBoot;rCloak;rCowl;rMask;rCudgel;rSack;awnings;barrows;gait=new Map;tables;folk;benches;forges;forgeGoods;forgeSeen=0;yards;seenStruct=-1;structAge=0;hideKing=!1;facing=new Map;leaves=[];leafSwing=-1;leafAge=0;rocks;piles=[];marks;preview;capMarks;cut=null;capT=0;capSeen=new Set;ghost=null;ghostMat=sl({ghost:.62});blockGeo;seenPlan=-1;seenStore=-1;pileAge=0;eye=new B;heapAt=new B;lit=[0,0,0];drawGate(t,e){const n=t.gateSwing;if(this.leafAge+=e,n===this.leafSwing&&this.leafAge<.5)return;this.leafSwing=n,this.leafAge=0;const i=this.world,s=n*n*(3-2*n);for(const o of this.leaves){const a=o.side*s*1.95,l=Math.cos(a),c=Math.sin(a),h=ne+.08;o.mesh.matrix.makeRotationY(a).setPosition(o.hx,et,h),o.mesh.matrixWorldNeedsUpdate=!0;const u=o.geo,f=o.lit.array;for(let d=0;d<u.n;d++){const p=u.pos[d*3],g=u.pos[d*3+1],m=u.pos[d*3+2],v=u.nor[d*3],_=u.nor[d*3+1],y=u.nor[d*3+2],b=o.hx+p*l+m*c+(v*l+y*c)*1.2,w=et+g+_*.6,M=h-p*c+m*l+(-v*c+y*l)*1.2,x=i.lightAt(Math.floor(b),Math.max(et,Math.floor(w)),Math.floor(M));f[d*4]=fa(x)/gi,f[d*4+1]=Math.min(1,Oc(x)/ic),f[d*4+2]=Math.min(1,Bc(x)/ic),f[d*4+3]=1}o.lit.needsUpdate=!0}}lightAt(t,e,n){const i=this.world.lightAt(t,e,n),s=this.world.lightAt(t,e+1,n);this.lit[0]=Math.max(fa(i),fa(s))/gi,this.lit[1]=Math.min(1,Math.max(Oc(i),Oc(s))/ic),this.lit[2]=Math.min(1,Math.max(Bc(i),Bc(s))/ic)}part(t,e,n,i,s,o=ri,a=1,l=0,c=0){l!==0||c!==0?Xs.makeRotationFromEuler(uc.set(s,l,c,"YXZ")):Xs.makeRotationX(s),a!==1&&Xs.scale(hc.set(a,a,a)),Xs.setPosition(e,n,i),pn.multiplyMatrices(Ws,Xs),t.add(pn,this.lit[0],this.lit[1],this.lit[2],o)}turned(t,e,n){const i=this.facing.get(t);if(i===void 0)return this.facing.set(t,e),e;let s=e-i;s=Math.atan2(Math.sin(s),Math.cos(s));const o=Math.min(1,n*11),a=i+s*o;return this.facing.set(t,a),a}drawFigure(t,e,n,i,s,o,a,l,c,h,u,f,d,p,g,m,v=0,_=-1,y=0){this.lightAt(Math.floor(n),Math.floor(i+.3),Math.floor(s));const b=ww(e);let w=0,M=.06,x=.06,S=0,R=0,E=0,C=0,L=0,P=0,U=0,N=0,X=0;const I=_>=0?Mw[_]:null;let q=0;I&&!p&&v<.5&&(q=a===ta||a<=0?I.shoulder?2:1:a===gf?2:3);const Y=this.turned(t,o,m),J=Math.sin(g*1.7+t*2.3);if(p)Ws.makeRotationY(Y),Xs.makeRotationX(-Math.PI/2),Ws.multiply(Xs),i+=.2;else{if(a===ta){const H=Math.sin(c)*h;w=H*.74,M=.06+H*.52,x=.06-H*.52,i+=Math.abs(Math.cos(c))*.04*h,S=(.07+.07*Math.min(1,f/6))*h,R=Math.cos(c)*.045*h,C=-.05*h+Math.sin(c*2)*.02*h,E=Math.sin(g*.5+t)*.18,L=Math.cos(c*2)*.06*h,P=Math.sin(c)*.34*h}else if(a===gf){const H=Math.sin(c*.8);w=H*.5,M=-2.55+H*.4,x=-2.55-H*.4,C=-.3,P=H*.15}else if(a===Gc||a===ws){const H=l*(a===ws?1.15:1.55)%1,pt=H>.62?fc((H-.62)/.38):0;x=H<.62?-.8-1.75*fc(H/.62):-2.55+1.85*pt,M=-.55+(H>.62?.25:0),S=H>.62?.18*pt:.18*(1-fc(H/.62)),C=H>.62?.2*pt:-.22*fc(H/.62),L=H>.9?-.16*(1-(H-.9)/.1):0,w=.12,P=H>.62?.2*(1-pt):0,U=a===ws?3:1}else if(a===Cm)M=-2.7+J*.02,x=-2.7-J*.02,w=.16,C=.3,R=Math.sin(g*2.1+t)*.012;else if(a===eo||a===$a){const H=l*2.4%1;x=-1.25+Math.sin(H*Math.PI*2)*.5,M=-.95,S=.08,C=.12+Math.sin(H*Math.PI*2)*.05,U=2}else{const H=g*.33+t*1.9;E=Math.sin(H)*.5+Math.sin(H*2.7+t)*.22,C=Math.sin(H*1.3+1)*.07,R=Math.sin(g*.55+t*.7)*.03,M=.08+J*.025,x=.08-J*.025,P=Math.sin(g*1.1+t)*.04,u&&q===0&&(U=u,x=-.35+J*.03)}if(q===1&&I){const H=a===ta?Math.sin(c*2)*.03*h:J*.012;M=I.hold+H,x=I.hold+H,N=I.roll,X=-I.roll,S+=.05}else q===2&&I&&(I.shoulder?x=I.hold+J*.012:M=-2.35);Ws.makeRotationFromEuler(uc.set(S,Y,R,"YXZ"))}Ws.scale(hc.set(b.broad,b.tall,b.broad)),Ws.setPosition(n,i+J*.004+v*.98,s);const dt=b.cloth,it=b.hair,Mt=1+J*.012;this.part(this.body,0,0,0,0,dt,Mt),this.part(this.gear,0,0,0,0);const K=Hn.neckY*Mt;this.part(this.head,0,K,0,C,ri,1,E),d||this.part(this.hats[b.hat],0,K,0,C,b.hat===1?dt:ri,1,E),this.part(this.beards[b.beard],0,K,0,C+L,it,1,E);const ot=Hn.shoulderY*Mt;this.part(this.arm,-.315,ot,0,M,dt,1,0,N),this.part(this.arm,Hn.shoulderX,ot,0,x,dt,1,0,X),this.part(this.hand,-.315,ot,0,M,ri,1,0,N),this.part(this.hand,Hn.shoulderX,ot,0,x,ri,1,0,X),this.part(this.leg,-.115,Hn.hipY,0,w),this.part(this.leg,Hn.hipX,Hn.hipY,0,-w),U===1&&!p?this.part(this.pick,Hn.shoulderX,ot,0,x):U===2&&!p?this.part(this.hammer,Hn.shoulderX,ot,0,x):U===3&&!p&&this.part(this.axe,Hn.shoulderX,ot,0,x),this.part(this.pack,0,0,0,0),U!==1&&!p&&this.part(this.pickBack,0,0,0,0);for(let H=0;H<y&&H<2;H++)this.part(this.ladderBack,H*.03,0,-H*.065,0,ri,1,0,H*.13-.05);q===1?this.part(this.loads[_],0,0,0,0):q===2&&I?I.shoulder?this.part(this.loads[_],0,0,0,0):this.part(this.loads[_],-.37,1-I.y,-I.z,0):q===3&&I&&(Xs.makeRotationY(Y).setPosition(n,i,s),pn.makeTranslation(0,-I.y,-.6-I.z).premultiply(Xs),this.loads[_].add(pn,this.lit[0],this.lit[1],this.lit[2])),this.part(this.lantern,Hn.lampX,Hn.lampY,Hn.lampZ,P,ri,1,0,R*2),d&&this.part(this.hood,0,0,0,0)}drawDwarf(t,e,n,i){const s=t.ox+(t.rx-t.ox)*e,o=t.oz+(t.rz-t.oz)*e,a=t.oy+(t.ry-t.oy)*e,l=t.task?t.task.kind==="dig"?1:t.task.kind==="fell"?3:0:0;this.drawFigure(t.id,t.look,s,a,o,t.face+t.turn,t.act,t.swing,n*9.5+t.id*1.7,1,l,t.load,t.visitor,t.stun>0,n,i,t.lifted,v2(t.pack),t.pack[He]??0)}vpart(t,e,n,i,s,o=ri,a=0){this.part(t,e,n,i,s,o,1,a)}drawTrader(t,e,n,i,s){const o=e.ox+(e.rx-e.ox)*n,a=e.oz+(e.rz-e.oz)*n,l=e.oy+(e.ry-e.oy)*n;this.lightAt(Math.floor(o),Math.floor(l+.3),Math.floor(a));const c=e.raid,h=Ew(e.look,c),u=c?e.state!==6&&e.state!==8:e.state!==1,f=e.owx+(e.wx-e.owx)*n,d=e.owy+(e.wy-e.owy)*n,p=e.owz+(e.wz-e.owz)*n,g=Math.hypot(f-o,p-a),m=this.turned(e.id,!c&&u&&g>.4?Math.atan2(f-o,p-a):e.face,s),v=i*6.2+e.id*1.3,_=Math.sin(i*1.4+e.id*2.1),y=this.gait.get(e.id)??0,b=y+((e.md>0?1:0)-y)*Math.min(1,s*8);this.gait.set(e.id,b);const w=Math.max(-1.6,Math.min(1.6,d-l));let M=0,x=.05,S=.05,R=0,E=0,C=0;if(c){const N=i*.5+e.id*1.7;u?(M=Math.sin(v)*.55*b,x=M*.75,S=-M*.75,R=.07*b,E=Math.sin(N)*.25):e.state===8?(S=-.95+Math.sin(i*5.2+e.id)*.32,x=-.7+Math.sin(i*4.4+e.id*2)*.3,R=.24,C=.22,E=Math.sin(N*2)*.3):(E=Math.sin(N)*.7+Math.sin(N*2.3)*.2,C=-.12+Math.sin(N*.8)*.12,x=.06+_*.02,S=.06-_*.02)}else if(u)M=Math.sin(v)*(.5-Math.min(.2,Math.abs(w)*.14))*b,x=S=-.62,R=.1+w*(w<0?.13:.1),C=-.04;else{const N=i*.3+e.id*1.7;E=Math.sin(N)*.5+Math.sin(N*2.3)*.2,C=.06+Math.sin(N*1.1)*.05,S=-.5+Math.sin(N*.9)*.25,x=.08+_*.02}Ws.makeRotationFromEuler(uc.set(R,m,0,"YXZ")),Ws.scale(hc.set(h.broad,h.tall,h.broad)),Ws.setPosition(o,l+(u?Math.abs(Math.cos(v))*.035*b:0),a);const L=bw;this.vpart(this.vBody,0,0,0,0,h.cloth),this.vpart(this.vTrim,0,0,0,0),this.vpart(this.vHead,0,L.neckY,0,C,ri,E),c?(this.vpart(this.vFaces[0],0,L.neckY,0,C,h.hair,E),this.vpart(this.rMask,0,L.neckY,0,C,ri,E),this.vpart(this.rCowl,0,L.neckY,0,C,ri,E),this.vpart(this.rCloak,0,0,0,0),this.vpart(this.rCudgel,L.shoulderX,L.shoulderY,0,S),e.state===9&&t.robbed&&this.vpart(this.rSack,0,0,0,0)):(this.vpart(this.vHairs[h.locks],0,L.neckY,0,C,h.hair,E),this.vpart(this.vFaces[h.face],0,L.neckY,0,C,h.hair,E),h.hat>=0&&this.vpart(this.vHats[h.hat],0,L.neckY,0,C,ri,E),h.over>=0&&this.vpart(this.vOvers[h.over],0,0,0,0)),this.vpart(this.vArm,-.37,L.shoulderY,0,x,h.cloth),this.vpart(this.vArm,L.shoulderX,L.shoulderY,0,S,h.cloth),this.vpart(this.vHand,-.37,L.shoulderY,0,x),this.vpart(this.vHand,L.shoulderX,L.shoulderY,0,S),this.vpart(this.vLeg,-.14,L.hipY,0,M,h.legs),this.vpart(this.vLeg,L.hipX,L.hipY,0,-M,h.legs),this.vpart(this.vBoot,-.14,L.hipY,0,M),this.vpart(this.vBoot,L.hipX,L.hipY,0,-M);const P=Math.sin(m),U=Math.cos(m);if(!c){if(u){const N=Math.asin(Math.max(-.95,Math.min(.95,(.6696+l-d)/1.98)))-.405,X=Math.cos(N),I=Math.sin(N),q=.02+.7126-(.78*X+1.1*I),Y=1.2-1.1448-.78*I+1.1*X;pn.makeRotationFromEuler(uc.set(N,m,Math.sin(v)*.03*b,"YXZ")).setPosition(o+P*Y,l+q,a+U*Y),this.barrows.add(pn,this.lit[0],this.lit[1],this.lit[2])}else if(t.market){const N=t.stall(t.market,e.spot),X=Math.sin(N.face),I=Math.cos(N.face);pn.makeRotationY(N.face).setPosition(N.tx+.5+I*.5,t.market.y,N.tz+.5-X*.5),this.tables.add(pn,this.lit[0],this.lit[1],this.lit[2]),this.awnings.add(pn,this.lit[0],this.lit[1],this.lit[2],h.cloth),pn.makeRotationY(N.face+.1).setPosition(N.x+.5+I-X*.62,t.market.y,N.z+.5-X-I*.62),this.barrows.add(pn,this.lit[0],this.lit[1],this.lit[2])}}}drawKing(t,e,n){const i=t.king,s=i.pace>.08;this.drawFigure(-1,i.look,i.x+t.kingLx,i.y,i.z+t.kingLz,i.face+Math.PI,s?ta:-1,0,i.stride*4.6,Math.min(1,i.pace*1.2),0,0,!1,!1,e,n)}ghostOf(t,e,n,i,s){const o=oa(),a=this.world,l=()=>{for(let h=0;h<4;h++)if(ae[a.get(n+H0[h][0],i,s+H0[h][1])])return h;return-1},c=Em(e.id);switch(e.piece){case"block":return this.blockGeo;case"pillar":{const h=Xn(a.get(n,i-1,s))===Yn||t.builds.get(rt(n,i-1,s))?.piece==="pillar",u=Xn(a.get(n,i+1,s))===Yn||t.builds.get(rt(n,i+1,s))?.piece==="pillar";return(c?o.pillarFine:o.pillar)[h?0:1][u?0:1]}case"stairs":return(c?o.stairsFine:o.stairs)[fl(e.id)];case"bigpillar":{const h=u=>a.get(n,u,s)===e.id||t.builds.get(rt(n,u,s))?.id===e.id;return(c?o.pillarBigFine:o.pillarBig)[e.id&3][h(i-1)?0:1][h(i+1)?0:1]}case"ladder":{const h=[[0,-1],[1,0],[0,1],[-1,0]];for(let u=0;u<4;u++)if(ae[a.get(n+h[u][0],i,s+h[u][1])])return o.ladder[u];return o.ladderFree}case"torch":{const h=l();return h<0?o.torchFloor:o.torchWall[h]}default:{if(ae[a.get(n,i+1,s)])return o.lanternHang;const h=l();return h<0?o.lanternPost:o.lanternWall[h]}}}rebuildPlans(t){this.ghost&&(this.group.remove(this.ghost),this.ghost.geometry.dispose(),this.ghost=null);const e=[];let n=0;for(const[s,o]of t.builds){if(e.length>=1500)break;const a=Xt(s),l=Jt(s),c=qt(s),h=this.ghostOf(t,o,a,l,c);e.push({g:h,x:a+.5,y:l,z:c+.5,a:0}),n+=h.n}const i=oa();for(const s of t.structs.values()){if(s.built||s.kind==="market")continue;const o=hw(s.kind==="bench"?i.bench:s.kind==="furnace"?i.forge[0]:i.yard);e.push({g:o,x:s.x+s.sx/2,y:s.y,z:s.z+s.sz/2,a:V0[s.dir]}),n+=o.n}if(n>0){const s=new Float32Array(n*3),o=new Float32Array(n*3),a=new Float32Array(n*3),l=new Float32Array(n*3);let c=0;for(const{g:u,x:f,y:d,z:p,a:g}of e){const m=Math.cos(g),v=Math.sin(g);for(let _=0;_<u.n;_++,c++){const y=u.pos[_*3],b=u.pos[_*3+2],w=u.nor[_*3],M=u.nor[_*3+2];s[c*3]=y*m+b*v+f,s[c*3+1]=u.pos[_*3+1]+d,s[c*3+2]=-y*v+b*m+p,o[c*3]=w*m+M*v,o[c*3+1]=u.nor[_*3+1],o[c*3+2]=-w*v+M*m;for(let x=0;x<3;x++)a[c*3+x]=u.col[_*3+x]*u.col[_*3+x];l[c*3+1]=u.metal[_],l[c*3+2]=Math.min(1,u.glow[_])}}const h=new tn;h.setAttribute("position",new Fe(s,3)),h.setAttribute("normal",new Fe(o,3)),h.setAttribute("color",new Fe(a,3)),h.setAttribute("surf",new Fe(l,3)),this.ghost=new Gn(h,this.ghostMat),this.ghost.frustumCulled=!1,this.ghost.renderOrder=8,this.group.add(this.ghost)}}rebuildStructs(t){const e=[this.benches,...this.forges,this.yards],n=[0,0,0,0],i=s=>s.kind==="bench"?0:s.kind==="furnace"?s.lit?2:1:s.kind==="yard"?3:-1;for(const s of t.structs.values())s.built&&i(s)>=0&&n[i(s)]++;e.forEach((s,o)=>{s.reserve(n[o]),s.begin()});for(const s of this.forgeGoods)for(const o of s)o.reserve(n[1]+n[2]),o.begin();this.forgeSeen=0;for(const s of t.structs.values()){const o=i(s);if(!s.built||o<0)continue;const a=s.x+s.sx/2,l=s.z+s.sz/2;if(s.kind==="yard")this.lightAt(Math.floor(a),s.y,Math.floor(l));else{const c=(W0[s.dir]!==0?s.sx:s.sz)/2+.5;this.lightAt(Math.floor(a+W0[s.dir]*c),s.y,Math.floor(l+x2[s.dir]*c)),o===2&&(this.lit[1]=Math.max(this.lit[1],.75))}if(pn.makeRotationY(V0[s.dir]).setPosition(a,s.y,l),e[o].add(pn,this.lit[0],this.lit[1],this.lit[2]),s.kind==="furnace"){const c=Y0(s);this.forgeSeen=this.forgeSeen*31+c+1;const h=c&7,u=c>>3&7,f=c>>6,d=Math.max(this.lit[1],o===2?.75:0);h&&this.forgeGoods[0][h-1].add(pn,this.lit[0],d,this.lit[2]),u&3&&this.forgeGoods[u&4?2:1][(u&3)-1].add(pn,this.lit[0],d,this.lit[2]),f&7&&this.forgeGoods[f&8?4:3][(f&7)-1].add(pn,this.lit[0],d,this.lit[2])}}for(const s of e)s.end();for(const s of this.forgeGoods)for(const o of s)o.end()}rebuildCapMarks(t){const e=this.capMarks,n=this.cut;if(e.begin(),n!==null){const i=t.world,s=this.capSeen;s.clear(),i.dig.each((o,a,l)=>{if(a>=n||a<n-6)return;const c=o+l*256;s.has(c)||!Ki[i.get(o,n-1,l)]||!Ki[i.get(o,n,l)]||(s.add(c),e.add(o+.03,n+.012,l+.03,.94,.02,.94,1,.78,.22,a===n-1?.42:.26))})}e.end()}rebuildMarks(t){const e=this.marks;e.begin();for(const n of t.removals)e.add(Xt(n)+.04,Jt(n)+.04,qt(n)+.04,.92,.92,.92,1,.3,.2,.16);for(const n of t.fells.keys()){const i=Xt(n),s=Jt(n),o=qt(n);e.add(i+.14,s+.02,o+.14,.72,2.6,.72,.72,.95,.42,.11),e.add(i-.1,s+.01,o-.1,1.2,.05,1.2,.72,.95,.42,.3)}for(const n of t.structs.values())n.remove&&n.kind!=="market"&&e.add(n.x+.03,n.y+.02,n.z+.03,n.sx-.06,n.h-.1,n.sz-.06,1,.3,.2,.14);e.end()}heapsNear(t){const e=[],n=this.eye,i=X0*X0,s=[];for(const[o,a]of t.heaps){const l=Xt(o),c=Jt(o),h=qt(o),u=l+.5-n.x,f=c-n.y,d=h+.5-n.z;if(u*u+f*f+d*d>i)continue;s.length=0;for(let m=0;m<a.length&&m<this.piles.length;m++)a[m]>0&&s.push(m);s.sort((m,v)=>a[v]-a[m]);const p=Math.min(3,s.length),g=((l*73856093^c*19349663^h*83492791)>>>0)%628/100;for(let m=0;m<p;m++){const v=s[m],_=g+m*Math.PI*2/p,y=p===1?0:p===2?.21:.24;e.push({x:l+.5+Math.cos(_)*y,y:c,z:h+.5+Math.sin(_)*y,kind:v,stage:fu(v,a[v]),s:p===1?.8:p===2?.56:.5,a:g+m})}}return e}rebuildPiles(t){const e=this.piles.map(i=>i.map(()=>0));for(const i of t.piles.values())i.n>0&&i.kind>=0&&i.kind<e.length&&e[i.kind][fu(i.kind,i.n)]++;const n=this.heapsNear(t);for(const i of n)e[i.kind][i.stage]++;this.heapAt.copy(this.eye);for(let i=0;i<this.piles.length;i++)for(let s=0;s<4;s++)this.piles[i][s].reserve(e[i][s]),this.piles[i][s].begin();for(const[i,s]of t.piles){if(s.n<=0||s.kind<0||s.kind>=this.piles.length)continue;const o=Xt(i),a=Jt(i),l=qt(i);this.lightAt(o,a,l);const c=t.structAt.get(i);let h=o+.5,u=l+.5;if(c){const f=c.x+c.sx/2,d=c.z+c.sz/2;h=f+(h-f)*.86,u=d+(u-d)*.86}pn.makeScale(.92,.92,.92).setPosition(h,a,u),this.piles[s.kind][fu(s.kind,s.n)].add(pn,this.lit[0],this.lit[1],this.lit[2])}for(const i of n)this.lightAt(Math.floor(i.x),i.y,Math.floor(i.z)),pn.makeRotationY(i.a).scale(hc.set(i.s,i.s,i.s)).setPosition(i.x,i.y,i.z),this.piles[i.kind][i.stage].add(pn,this.lit[0],this.lit[1],this.lit[2]);for(const i of this.piles)for(const s of i)s.end()}setPreview(t,e,n,i,s=.3){const o=this.preview;o.begin();for(const a of t)a.tint?o.add(a.x,a.y,a.z,a.sx,a.sy,a.sz,a.tint[0],a.tint[1],a.tint[2],a.tint[3]):o.add(a.x,a.y,a.z,a.sx,a.sy,a.sz,e,n,i,s);o.end()}update(t,e,n,i){this.capT-=i,this.capT<=0&&(this.capT=.25,this.rebuildCapMarks(t));const s=this.figures;for(const h of s)h.begin();for(const h of t.dwarfs)this.drawDwarf(h,e,n,i);t.visitor&&this.drawDwarf(t.visitor,e,n,i),this.hideKing?this.facing.set(-1,t.king.face+Math.PI):this.drawKing(t,n,i);for(const h of s)h.end();for(const h of this.folk)h.begin();for(const h of t.traders)this.drawTrader(t,h,e,n,i);for(const h of this.folk)h.end();this.drawGate(t,i);const o=this.rocks;o.begin();for(const h of t.support.falling){const u=h.oy+(h.y-h.oy)*e;this.lightAt(h.x,Math.floor(u),h.z),pn.makeTranslation(h.x,u,h.z),o.add(pn,this.lit[0],this.lit[1],this.lit[2],h.id===Is?y2:h.id===Ns?w2:h.id===xr?b2:ri)}o.end(),this.structAge+=i;const a=t.structVersion!==this.seenStruct;(t.planVersion!==this.seenPlan||a)&&(this.seenPlan=t.planVersion,this.rebuildPlans(t),this.rebuildMarks(t));let l=0;for(const h of t.structs.values())h.built&&h.kind==="furnace"&&(l=l*31+Y0(h)+1);(a||this.structAge>2.5||l!==this.forgeSeen)&&(this.seenStruct=t.structVersion,this.structAge=0,this.rebuildStructs(t)),this.pileAge+=i;const c=t.heaps.size>0&&this.heapAt.distanceToSquared(this.eye)>144;(t.storeVersion!==this.seenStore||this.pileAge>2.5||c)&&(this.seenStore=t.storeVersion,this.pileAge=0,this.rebuildPiles(t))}}const y2=new ee(.12,.12,.14),w2=new ee(.85,.5,.36),b2=new ee(1.6,1.2,.4),qi=(r,t,e)=>r<t?t:r>e?e:r,S2=38,A2=60,$0=4,du=5,dc=.6,za=.13,K0=1.6,pc=6,Oo=4,E2=.4,Z0=6;function ms(r,t){const e=new Float32Array(r.length),n=new Float32Array(r.length);for(let i=0;i<Dt;i++){const s=i*lt;let o=0;for(let a=0;a<=t&&a<lt;a++)o+=r[s+a];for(let a=0;a<lt;a++)e[s+a]=o,a+t+1<lt&&(o+=r[s+a+t+1]),a-t>=0&&(o-=r[s+a-t])}for(let i=0;i<lt;i++){let s=0;for(let o=0;o<=t&&o<Dt;o++)s+=e[o*lt+i];for(let o=0;o<Dt;o++)n[o*lt+i]=s,o+t+1<Dt&&(s+=e[(o+t+1)*lt+i]),o-t>=0&&(s-=e[(o-t)*lt+i])}return n}function Zr(r,t,e){const n=qi(t-.5,0,lt-1.001),i=qi(e-.5,0,Dt-1.001),s=Math.floor(n),o=Math.floor(i),a=n-s,l=i-o,c=o*lt+s,h=r[c],u=r[c+1],f=r[c+lt],d=r[c+lt+1];return(h+(u-h)*a)*(1-l)+(f+(d-f)*a)*l}class T2{target=new B(128,et,150);yaw=.42;pitch=.42;dist=16;pushing=0;goal=new B(128,et,150);goalYaw=.42;goalPitch=.42;goalDist=16;clear=16;wantClear=16;raise=0;bodyX=0;bodyZ=0;bodyKnown=!1;goX=0;goZ=0;must=0;land=null;even=new Float32Array(0);high=new Float32Array(0);rock=new Float32Array(0);crest=new Float32Array(0);jump(t,e,n,i=this.goalDist){this.goal.set(t,e,n),this.target.set(t,e,n),this.dist=this.goalDist=this.clear=this.wantClear=i,this.raise=0,this.bodyKnown=!1}face(t,e){this.yaw=this.goalYaw=t,this.pitch=this.goalPitch=e}survey(t){const e=t.gen;if(this.land===e)return;this.land=e;const n=e.height,i=e.mount,s=lt*Dt,o=new Float32Array(s),a=new Float32Array(s).fill(1);for(let w=0;w<s;w++)i[w]&&n[w]>et+du&&(o[w]=1);const l=ms(o,2),c=ms(a,2);this.rock=new Float32Array(s);for(let w=0;w<s;w++)this.rock[w]=l[w]/c[w];const h=new Float32Array(s);for(let w=0;w<Dt;w++)for(let M=0;M<lt;M++){let x=0;for(let S=Math.max(0,w-1);S<=Math.min(Dt-1,w+1);S++)for(let R=Math.max(0,M-1);R<=Math.min(lt-1,M+1);R++)x=Math.max(x,n[S*lt+R]-et);h[w*lt+M]=x}const u=ms(h,1),f=ms(a,1);this.crest=new Float32Array(s);for(let w=0;w<s;w++)this.crest[w]=et+u[w]/f[w];const d=new Float32Array(s),p=new Float32Array(s);for(let w=0;w<s;w++)this.rock[w]>=.5||(d[w]=Math.min(n[w]-et,du+3),p[w]=1);const g=ms(ms(d,pc),pc),m=ms(ms(p,pc),pc);this.even=new Float32Array(s);for(let w=0;w<s;w++)this.even[w]=et+(m[w]>0?g[w]/m[w]:du);const v=new Float32Array(s),_=new Float32Array(s);for(let w=0;w<Dt;w++)for(let M=0;M<lt;M++){let x=-1;for(let S=Math.max(0,w-Oo);S<=Math.min(Dt-1,w+Oo);S++)for(let R=Math.max(0,M-Oo);R<=Math.min(lt-1,M+Oo);R++){const E=S*lt+R;p[E]&&d[E]>x&&(x=d[E])}x<0||(v[w*lt+M]=x,_[w*lt+M]=1)}const y=ms(v,Oo-1),b=ms(_,Oo-1);this.high=new Float32Array(s);for(let w=0;w<s;w++)this.high[w]=et+(b[w]>0?y[w]/b[w]:0)}room(){const t=Math.max(this.pitch,za),e=Math.cos(t),n=Math.sin(t),i=Math.sin(this.yaw)*e,s=Math.cos(this.yaw)*e,o=this.target;for(let a=.5;a<=this.dist+1.2;a+=.25){const l=o.x+i*a,c=o.z+s*a;if(!(l<1||c<1||l>=lt-1||c>=Dt-1)&&Zr(this.rock,l,c)>.5&&o.y+.6+n*a<Zr(this.crest,l,c)+1.2)return Math.max(1.2,a-1.2)}return this.dist}under(t,e,n=!1){const i=Math.max(this.pitch,za),s=Math.cos(i),o=this.target,a=o.x+Math.sin(this.yaw)*s*t,l=o.z+Math.cos(this.yaw)*s*t,c=o.y+.6+Math.sin(i)*t;let h=0,u=0;if(!n&&e>0&&this.bodyKnown){h=(a-this.bodyX)/e,u=(l-this.bodyZ)/e;const d=Math.hypot(h,u);d>70&&(h*=70/d,u*=70/d),this.goX+=(h-this.goX)*Math.min(1,e*8),this.goZ+=(u-this.goZ)*Math.min(1,e*8)}else this.goX=0,this.goZ=0;this.bodyX=a,this.bodyZ=l,this.bodyKnown=!0;let f=Zr(this.high,a,l);this.must=Math.max(0,f+K0-c);for(let d=1;d<=Z0;d++){const p=E2*d/Z0;f=Math.max(f,Zr(this.high,a+this.goX*p,l+this.goZ*p))}return Math.max(0,f+K0-c)}open(t,e,n){return e<2||n<2||e>lt-2||n>Dt-2?!1:(this.survey(t),Zr(this.rock,e,n)<.5)}lowGround(t,e,n){return this.open(t,e+dc,n)&&this.open(t,e-dc,n)&&this.open(t,e,n+dc)&&this.open(t,e,n-dc)}nearest(t,e,n){if(this.lowGround(t,e,n))return{x:e,z:n};let i=null,s=1/0;const o=Math.floor(e)+.5,a=Math.floor(n)+.5;for(let l=1;l<=160&&!(i&&l-1>Math.sqrt(s));l++)for(let c=-l;c<=l;c++)for(const[h,u]of[[c,-l],[c,l],[-l,c],[l,c]]){const f=o+h,d=a+u;if(!this.lowGround(t,f,d))continue;const p=(f-e)*(f-e)+(d-n)*(d-n);p<s&&(s=p,i={x:f,z:d})}return i}update(t,e,n,i,s,o,a=null){this.survey(n);const l=(e.key("ShiftLeft","ShiftRight")?2.2:1)*(10+this.goalDist*.62)*t;let c=0,h=0;(e.key("KeyW")||o&&e.key("ArrowUp"))&&(h+=1),(e.key("KeyS")||o&&e.key("ArrowDown"))&&(h-=1),(e.key("KeyD")||e.key("ArrowRight"))&&(c+=1),(e.key("KeyA")||e.key("ArrowLeft"))&&(c-=1);const u=Math.sin(this.goalYaw),f=Math.cos(this.goalYaw);let d=(-u*h+f*c)*l,p=(-f*h-u*c)*l;e.key("KeyQ")&&(this.goalYaw+=t*1.5),e.key("KeyE")&&(this.goalYaw-=t*1.5);const g=i!==null?.3:-1.05;if(e.down[2]&&(this.goalYaw-=e.dx*.0052,this.goalPitch+=e.dy*.0042),this.goalPitch=qi(this.goalPitch,g,1.45),e.down[1]){const _=this.dist*.0016/Math.max(.35,Math.sin(Math.max(this.pitch,za)));d+=(-f*e.dx-u*e.dy)*_,p+=(u*e.dx-f*e.dy)*_}const m=i!==null?A2:S2;if(s&&e.wheel!==0){const _=this.goalDist;if(this.goalDist=qi(this.goalDist*Math.exp(e.wheel*.17),$0,m),a&&this.goalDist<_){const y=(1-this.goalDist/_)*.6;d+=(a.x-this.goal.x)*y,p+=(a.z-this.goal.z)*y}}if(this.goalDist=qi(this.goalDist,$0,m),i!==null)this.goal.x=qi(this.goal.x+d,2,lt-2),this.goal.z=qi(this.goal.z+p,2,Dt-2),this.pushing=0;else{const _=this.goal;let y=!1;for(let w=1;w>.2&&d!==0;w/=2){if(this.lowGround(n,_.x+d*w,_.z)){_.x+=d*w;break}y=!0}for(let w=1;w>.2&&p!==0;w/=2){if(this.lowGround(n,_.x,_.z+p*w)){_.z+=p*w;break}y=!0}const b=Math.abs(_.x-Mi)<1.7&&_.z<ne+1.6&&p<0;this.pushing=y&&b?this.pushing+t:0,this.lowGround(n,_.x,_.z)||(_.x=Mi,_.z=ne+8)}this.goal.y=i!==null?i-1:Zr(this.even,this.goal.x,this.goal.z);const v=1-Math.exp(-t*11);if(this.target.x+=(this.goal.x-this.target.x)*v,this.target.z+=(this.goal.z-this.target.z)*v,this.target.y+=(this.goal.y-this.target.y)*(1-Math.exp(-t*3)),this.yaw+=(this.goalYaw-this.yaw)*v,this.pitch+=(this.goalPitch-this.pitch)*v,this.dist+=(this.goalDist-this.dist)*(1-Math.exp(-t*9)),i!==null?(this.wantClear=this.dist,this.raise=0):this.wantClear=this.room(),this.clear+=(this.wantClear-this.clear)*(1-Math.exp(-t*(this.wantClear<this.clear?12:3))),this.clear>this.dist&&(this.clear=this.dist),i===null){const _=this.under(Math.min(this.dist,this.clear),t);this.raise+=(_-this.raise)*(1-Math.exp(-t*(_>this.raise?7:2.5))),this.raise<this.must-1&&(this.raise=this.must-1)}}pose(t,e,n){const i=this.target;if(t!==null){const s=Math.max(this.pitch,.3),o=Math.cos(s);e.set(i.x+Math.sin(this.yaw)*o*this.dist,i.y+Math.sin(s)*this.dist,i.z+Math.cos(this.yaw)*o*this.dist),pu.set(-Math.sin(this.yaw)*o,-Math.sin(s),-Math.cos(this.yaw)*o)}else{const s=Math.max(this.pitch,za),o=Math.cos(s),a=Math.min(this.dist,this.clear),l=o*a,c=Math.sin(s)*a+this.raise;e.set(i.x+Math.sin(this.yaw)*l,i.y+.6+c,i.z+Math.cos(this.yaw)*l);const h=Math.atan2(c,l)-Math.max(0,za-this.pitch);pu.set(-Math.sin(this.yaw)*Math.cos(h),-Math.sin(h),-Math.cos(this.yaw)*Math.cos(h))}J0.lookAt(R2,pu,k2),n.setFromRotationMatrix(J0)}settle(t,e){if(this.survey(t),this.goalYaw=this.yaw,this.goalPitch=this.pitch,e!==null){this.clear=this.wantClear=this.dist,this.raise=0;return}this.target.y=this.goal.y=Zr(this.even,this.goal.x,this.goal.z),this.clear=this.wantClear=this.room(),this.raise=this.under(Math.min(this.dist,this.clear),0,!0)}apply(t,e){this.pose(e,t.position,t.quaternion),t.near=.4,t.updateProjectionMatrix(),t.updateMatrixWorld()}}const pu=new B,R2=new B,k2=new B(0,1,0),J0=new Xe,C2=new pr,Oa=.27,L2=1.3,sh=1.16,Q0=4.3,P2=7.6,D2=24;function j0(r,t,e,n,i,s){const o=r===0?i-t:r===1?t+1-i:r===2?s-n:n+1-s;return e+qi(o,0,1)}class I2{yaw=0;pitch=0;pos=new B(Mi,et,xh);lift=0;vy=0;vel=new de;grounded=!0;atDoor=!1;atMouth=!1;sky=!1;stride=0;pace=0;take(t,e){this.pos.set(t.x,t.y,t.z),this.yaw=t.face,this.pitch=0,this.vel.set(0,0),this.vy=0,this.lift=0,this.atDoor=!1,this.atMouth=!1,this.grounded=!0,this.blocked(e,this.pos.x,this.pos.y,this.pos.z)&&this.place(e,this.pos.x,this.pos.y,this.pos.z)}leave(t){t.x=this.pos.x,t.y=this.pos.y,t.z=this.pos.z,t.face=this.yaw,t.stride=this.stride,t.pace=this.pace}blocked(t,e,n,i){const s=Math.floor(n+.02),o=Math.floor(n+L2),a=Math.floor(e-Oa),l=Math.floor(e+Oa),c=Math.floor(i-Oa),h=Math.floor(i+Oa);for(let u=s;u<=o;u++)if(!(u>=Pe)){if(u<0)return!0;for(let f=c;f<=h;f++)for(let d=a;d<=l;d++){if(d<0||f<0||d>=lt||f>=Dt)return!0;const p=t.get(d,u,f);if(u>=t.gen.heightAt(d,f))return ge[p]&&(this.sky=!0),!0;if(ge[p]){if((p&127)===ul&&i+Oa>ne-.12)return!0;continue}if(!(As(p)&&n+.4>=j0(fl(p),d,u,f,e,i)))return!0}}return!1}floorUnder(t,e,n,i){const s=Math.floor(e),o=Math.floor(i);if(s<0||o<0||s>=lt||o>=Dt)return null;for(let a=Math.floor(n+.5);a>=Math.floor(n-.62)&&a>=0;a--){const l=t.get(s,a,o);if(ge[l])continue;const c=As(l)?j0(fl(l),s,a,o,e,i):a+1;return c>=n-.62&&c<=n+.56?c:null}return null}onLadder(t){const e=this.pos,n=Math.floor(e.x),i=Math.floor(e.z);return nn[t.get(n,Math.floor(e.y+.3),i)]===1||nn[t.get(n,Math.floor(e.y+1),i)]===1}place(t,e,n,i){for(let s=0;s<14;s++)for(let o=0;o<=s;o++)for(const a of o===0?[0]:[o,-o])for(let l=-s;l<=s;l++)for(let c=-s;c<=s;c++){if(Math.max(Math.abs(c),Math.abs(l),o)!==s)continue;const h=Math.floor(e)+c+.5,u=Math.floor(n)+a,f=Math.floor(i)+l+.5;if(!(u<1||this.blocked(t,h,u,f))&&!ge[t.get(Math.floor(h),u-1,Math.floor(f))]){this.pos.set(h,u,f),this.vy=0,this.lift=0;return}}this.pos.set(e,n,i)}update(t,e,n,i,s){i&&(e.locked||e.down[2])&&(this.yaw-=e.dx*.0026,this.pitch=qi(this.pitch-e.dy*.0026,-1.45,1.45)),e.key("ArrowLeft")&&(this.yaw+=t*2),e.key("ArrowRight")&&(this.yaw-=t*2);let o=0,a=0;(e.key("KeyW")||s&&e.key("ArrowUp"))&&(o+=1),(e.key("KeyS")||s&&e.key("ArrowDown"))&&(o-=1),e.key("KeyD")&&(a+=1),e.key("KeyA")&&(a-=1);const l=Math.hypot(o,a);l>1&&(o/=l,a/=l);const c=e.key("ShiftLeft","ShiftRight")?P2:Q0,h=Math.sin(this.yaw),u=Math.cos(this.yaw),f=(-h*o+u*a)*c,d=(-u*o-h*a)*c,p=Math.min(1,t*(this.grounded?14:4));this.vel.x+=(f-this.vel.x)*p,this.vel.y+=(d-this.vel.y)*p;const g=this.pos,m=this.onLadder(n);if(m){let x=0;e.key("Space")&&(x+=1),e.key("ControlLeft","KeyC")&&(x-=1),o>0&&(x+=this.pitch>-.6?1:-1),this.vy=qi(x,-1,1)*3.2}else this.grounded||(this.vy=Math.max(-30,this.vy-D2*t));const v=Math.max(Math.hypot(this.vel.x,this.vel.y),Math.abs(this.vy))*t,_=Math.max(1,Math.ceil(v/.12)),y=t/_;let b=0,w=!1;for(let x=0;x<_;x++){for(let E=0;E<2;E++){const C=E===0?g.x+this.vel.x*y:g.x,L=E===1?g.z+this.vel.y*y:g.z;if(!(C===g.x&&L===g.z))if(this.sky=!1,!this.blocked(n,C,g.y,L))b+=Math.abs(C-g.x)+Math.abs(L-g.z),g.x=C,g.z=L;else if((this.grounded||m)&&!this.blocked(n,C,Math.floor(g.y+.02)+1,L)&&!this.blocked(n,g.x,Math.floor(g.y+.02)+1,g.z)){const P=Math.floor(g.y+.02)+1;this.lift+=P-g.y,b+=Math.abs(C-g.x)+Math.abs(L-g.z),g.set(C,P,L)}else this.sky&&Math.abs(E===0?f:d)>.5&&(w=!0),E===0?this.vel.x=0:this.vel.y=0}if(m){const E=g.y+this.vy*y;this.sky=!1,this.blocked(n,g.x,E,g.z)?this.sky&&this.vy>0&&(w=!0):g.y=E,this.grounded=!0;continue}const S=this.vy<=0?this.floorUnder(n,g.x,g.y,g.z):null;if(S!==null&&(this.grounded||g.y-S<.08)&&!this.blocked(n,g.x,S,g.z)){Math.abs(S-g.y)>.2&&(this.lift+=S-g.y),g.y=S,this.vy=0,this.grounded=!0;continue}if(this.grounded){if(this.blocked(n,g.x,g.y-.06,g.z))continue;this.grounded=!1,this.vy=0}const R=g.y+this.vy*y;if(!this.blocked(n,g.x,R,g.z))g.y=R;else{if(this.vy<0){const E=Math.floor(R+.02)+1;E<=g.y+.001&&!this.blocked(n,g.x,E,g.z)&&(g.y=E),this.grounded=!0}this.vy=0}}this.blocked(n,g.x,g.y,g.z)&&this.place(n,g.x,g.y,g.z),g.y=qi(g.y,1,Pe+4),this.lift=qi(this.lift,-1.6,1.6)*Math.exp(-t*11);const M=b/Math.max(t,1e-4);this.pace+=(Math.min(1,M/Q0)-this.pace)*Math.min(1,t*10),this.stride+=b,this.atDoor=g.z>ne-.36&&Math.abs(g.x-Mi)<1.6&&g.y<et+1.5&&d>.5,this.atMouth=w&&!this.atDoor}pose(t,e){const n=Math.sin(this.stride*5.2)*.02*this.pace;t.set(this.pos.x,this.pos.y+sh-this.lift+n,this.pos.z),e.setFromEuler(C2.set(this.pitch,this.yaw,0,"YXZ"))}apply(t){this.pose(t.position,t.quaternion),t.near=.1,t.updateProjectionMatrix(),t.updateMatrixWorld()}}function N2(r,t,e,n){const i=Math.floor(t),s=Math.floor(n);return i<0||s<0||i>=lt||s>=Dt?!1:e<r.gen.heightAt(i,s)-1}const oi=da.x,xs=da.y,Sr=da.z,tp=oi*xs*Sr,Bo=oi,Jr=oi*xs,mu=8,gu=21,qs=8,vu=.7,Nm=1<<19,xu=Nm-1;class U2{tex;lv=new Uint8Array(tp);occ=new Uint8Array(tp);q=new Int32Array(Nm);world=null;ox=0;oy=0;oz=0;placed=!1;live=-1;wait=0;cost=0;reached=0;constructor(){this.tex=new Qp(this.lv,oi,xs,Sr),this.tex.format=ch,this.tex.type=Pi,this.tex.minFilter=ni,this.tex.magFilter=ni,this.tex.wrapS=this.tex.wrapT=this.tex.wrapR=bs,this.tex.unpackAlignment=1,this.tex.generateMipmaps=!1,this.tex.needsUpdate=!0,je.uLampVol.value=this.tex}setWorld(t){this.world=t,this.placed=!1,t.onChange((e,n,i,s,o)=>{if(t!==this.world||!this.placed)return;const a=e-this.ox,l=n-this.oy,c=i-this.oz;a<0||l<0||c<0||a>=oi||l>=xs||c>=Sr||(this.occ[a+l*Bo+c*Jr]=Qs[o])})}survey(){const t=this.world,e=this.occ;for(let n=0;n<Sr;n++){const i=this.oz+n;for(let s=0;s<xs;s++){const o=this.oy+s;let a=s*Bo+n*Jr;if(o>=Pe){e.fill(0,a,a+oi);continue}if(o<0||i<0||i>=Dt){e.fill(1,a,a+oi);continue}const l=(o&jt)<<10|(i&jt)<<5,c=((o>>se)*ve+(i>>se))*te;let h=0;for(;h<oi;){const u=this.ox+h;if(u<0||u>=lt){e[a++]=1,h++;continue}const f=Math.min(oi-h,bt-(u&jt),lt-u),d=c+(u>>se),p=t.chunks[d];if(!p)e.fill(t.kind[d]===rs?0:1,a,a+f);else{const g=p.blocks,m=l|u&jt;for(let v=0;v<f;v++)e[a+v]=Qs[g[m+v]]}a+=f,h+=f}}}this.live=t.live}qHead=0;qTail=0;seed(t,e,n,i){const s=this.lv,o=this.occ,a=this.q,l=t-this.ox-.5,c=e-this.oy-.5,h=n-this.oz-.5,u=Math.floor(l),f=Math.floor(c),d=Math.floor(h);for(let p=0;p<2;p++)for(let g=0;g<2;g++)for(let m=0;m<2;m++){const v=u+m,_=f+g,y=d+p;if(v<1||_<1||y<1||v>=oi-1||_>=xs-1||y>=Sr-1)continue;const b=v+_*Bo+y*Jr;if(o[b])continue;const w=Math.hypot(l-v,c-_,h-y),M=Math.round((i-w)*mu);M>s[b]&&(s[b]=M,a[this.qTail++&xu]=b)}}flood(){const t=this.lv,e=this.occ,n=this.q;let i=this.qHead,s=this.qTail,o=0;for(;i!==s;){const a=n[i++&xu],l=t[a];o++;const c=a%oi,h=(a/oi|0)%xs,u=a/Jr|0;if(c<1||h<1||u<1||c>=oi-1||h>=xs-1||u>=Sr-1)continue;const f=l-mu;for(let d=0;d<6;d++){const p=a+(d===0?1:d===1?-1:d===2?Bo:d===3?-Bo:d===4?Jr:-Jr);e[p]?t[p]<l&&(t[p]=l):f>0&&t[p]<f&&(t[p]=f,n[s++&xu]=p)}}this.qHead=this.qTail=0,this.reached=o}update(t,e,n,i,s,o){const a=this.world;if(!a)return;let l,c,h;n?(l=n.x,c=n.y+6,h=n.z):(e.getWorldDirection(mc),l=e.position.x+mc.x*16,c=e.position.y+mc.y*8+2,h=e.position.z+mc.z*16);const u=Math.round((l-oi/2)/qs)*qs,f=Math.round((c-xs/2)/qs)*qs,d=Math.round((h-Sr/2)/qs)*qs;if(!this.placed||Math.abs(u-this.ox)>qs||Math.abs(f-this.oy)>qs||Math.abs(d-this.oz)>qs?(this.ox=u,this.oy=f,this.oz=d,this.placed=!0,this.survey(),this.wait=0):a.live!==this.live&&this.survey(),this.wait-=o,this.wait>0)return;this.wait=this.cost>2.5?.1:this.cost>1.2?.05:.03;const g=performance.now();this.lv.fill(0);for(const v of t.dwarfs)this.seed(v.ox+(v.rx-v.ox)*s,v.oy+(v.ry-v.oy)*s+vu,v.oz+(v.rz-v.oz)*s,gu);const m=t.visitor;m&&this.seed(m.ox+(m.rx-m.ox)*s,m.oy+(m.ry-m.oy)*s+vu,m.oz+(m.rz-m.oz)*s,gu),i||this.seed(t.king.x,t.king.y+vu,t.king.z,gu),this.flood(),this.cost+=(performance.now()-g-this.cost)*.2,je.uLampOrg.value.set(this.ox,this.oy,this.oz),this.tex.needsUpdate=!0}at(t,e,n){const i=Math.floor(t)-this.ox,s=Math.floor(e)-this.oy,o=Math.floor(n)-this.oz;return i<0||s<0||o<0||i>=oi||s>=xs||o>=Sr?0:this.lv[i+s*Bo+o*Jr]/mu}}const mc=new B,Wn=bt+2,F2=Wn*Wn,ep=Wn*Wn*Wn,z2=.97,_u=.9,_n={rock:0,soil:1,grass:2,coal:3,iron:4,gold:5,crystal:6,magma:7,masonry:8,rubble:9,gate:10,snow:11,path:12,cap:13,rune:14,crag:15,rough:16},dl=[1,-1,0,0,0,0],Um=[0,0,1,-1,0,0],Fm=[0,0,0,0,1,-1],zm=[0,0,0,1,1,0],Om=[1,0,0,0,0,1],Bm=[0,1,1,0,0,0],Gm=[0,0,1,0,0,1],Hm=[0,1,0,0,1,0],Vm=[1,0,0,1,0,0],_h=(r,t,e)=>r+e*Wn+t*F2,O2=dl.map((r,t)=>_h(dl[t],Um[t],Fm[t])),B2=dl.map((r,t)=>_h(zm[t],Om[t],Bm[t])),G2=dl.map((r,t)=>_h(Gm[t],Hm[t],Vm[t])),np=[0,1,1,0],ip=[0,0,1,1];let ys=new Uint8Array(65536),_s=new Uint8Array(65536),so=new Uint8Array(65536);function H2(r){if(r<=ys.length)return;let t=ys.length;for(;t<r;)t*=2;const e=new Uint8Array(t),n=new Uint8Array(t),i=new Uint8Array(t);e.set(ys),n.set(_s),i.set(so),ys=e,_s=n,so=i}const gc=[[-232,92,96,106],[-160,100,98,100],[-90,112,100,88],[-30,118,106,90],[0,104,101,96],[70,98,96,94],[220,92,98,110],[420,72,80,102],[640,66,58,90],[840,54,44,64],[960,66,42,44],[1032,102,50,36]];let Un=0,jn=0,ti=0,Sn=0,rl=-1,xf=0,_f=0;function Qr(r,t,e){const n=Ee(r>>4,e>>4,5)*5+Ee(r>>3,e>>3,9)*2,i=et-t+n;let s=0;for(;s<gc.length-2&&i>gc[s+1][0];)s++;const o=gc[s],a=gc[s+1],l=Math.max(0,Math.min(1,(i-o[0])/(a[0]-o[0])));let c;if(i<0){const u=r*.06+e*.03+n*1.5|0;c=(.86+.24*Ee((t+u)/4|0,0,31))*(.93+.14*Ee(r>>1,e>>1,41))}else c=.9+.2*Ee(t+n|0,0,31);const h=c*(.94+.12*Ei(r,t,e,3));Un=(o[1]+(a[1]-o[1])*l)*h,jn=(o[2]+(a[2]-o[2])*l)*h,ti=(o[3]+(a[3]-o[3])*l)*h}function V2(r,t,e,n,i){rl=-1;const s=.93+.14*Ei(t,e,n,3);switch(r){case ur:case bo:case go:{const o=r!==go&&i===2;if(o&&r===ur){const a=.88+.24*Ee(t>>2,n>>2,13),l=Ee(t>>4,n>>4,17);Un=(64+22*l)*s*a,jn=(118+6*l)*s*a,ti=52*s,Sn=_n.grass}else o?(Un=124*s,jn=102*s,ti=76*s,Sn=_n.path):r===ur&&i!==3?(Un=80*s,jn=98*s,ti=52*s,Sn=_n.soil,rl=76*s,xf=128*s,_f=54*s):(Un=108*s,jn=82*s,ti=58*s,Sn=_n.soil);return}case ka:Qr(t,e,n),Sn=_n.rock,i===2?(Un=234*s,jn=238*s,ti=244*s,Sn=_n.snow):i!==3&&(Ei(t,e,n,7)<.86&&(Un=198*s,jn=210*s,ti=230*s,Sn=_n.snow),rl=226,xf=232,_f=240);return;case Is:Qr(t,e,n),Un*=.8,jn*=.8,ti*=.82,Sn=_n.coal;return;case Ns:Qr(t,e,n),Sn=_n.iron;return;case xr:Qr(t,e,n),Sn=_n.gold;return;case Or:Qr(t,e,n),Un*=.7,jn*=.82,ti*=.9,Sn=_n.crystal;return;case fr:Qr(t,e,n),Un*=.86,jn*=.84,ti*=.82,Sn=_n.rubble;return;case wo:Un=255,jn=134*s,ti=44,Sn=_n.magma;return;case Tn:Un=Math.min(255,(hr>>16)/_u),jn=Math.min(255,(hr>>8&255)/_u),ti=Math.min(255,(hr&255)/_u),Sn=_n.rough;return;case Tn|On:{const o=(.96+.08*Ei(t,e,n,3))/z2;Un=Math.min(255,(Qa>>16)*o),jn=Math.min(255,(Qa>>8&255)*o),ti=Math.min(255,(Qa&255)*o),Sn=_n.masonry;return}case jo:case Sa:Un=142*s,jn=138*s,ti=132*s,Sn=r===Sa?_n.rune:_n.gate;return;case yi:default:Qr(t,e,n),Sn=_n.rock,e<Uc+3&&(Un=Math.min(255,Un*1.5))}}const Wm=255/31,rh=255/30,vc=new Uint8Array(9),Go=new Uint16Array(9),Ho=[0,0,0,0],Vo=[0,0,0,0],Wo=[0,0,0,0],Xo=[0,0,0,0];function W2(r,t,e,n,i,s=null){let o=0;for(let a=0;a<bt;a++)for(let l=0;l<bt;l++){let c=_h(1,a+1,l+1),h=a<<10|l<<5;for(let u=0;u<bt;u++,c++,h++){const f=r[c];if(!ih[f])continue;const d=s!==null&&(s[h>>3]>>(h&7)&1)===1;for(let p=0;p<6;p++){const g=c+O2[p];if(Ki[r[g]])continue;(o+1)*16>ys.length&&H2((o+1)*16*2);const m=B2[p],v=G2[p];for(let E=-1,C=0;E<=1;E++)for(let L=-1;L<=1;L++,C++){const P=g+L*m+E*v;vc[C]=Ki[r[P]],Go[C]=t[P]}for(let E=0;E<4;E++){const C=np[E]*2-1,L=ip[E]*2-1,P=4+C,U=4+L*3,N=4+C+L*3,X=vc[P],I=vc[U];let q=Go[4],Y=q&31,J=q>>5&63,dt=q>>11,it=1;X||(q=Go[P],Y+=q&31,J+=q>>5&63,dt+=q>>11,it++),I||(q=Go[U],Y+=q&31,J+=q>>5&63,dt+=q>>11,it++);let Mt;if(X&&I)Mt=0;else{const K=vc[N];Mt=3-X-I-K,K||(q=Go[N],Y+=q&31,J+=q>>5&63,dt+=q>>11,it++)}Ho[E]=Y*Wm/it,Vo[E]=Math.min(255,J*rh/it),Wo[E]=Math.min(255,dt*rh/it),Xo[E]=Mt}V2(f,e+u,n+a,i+l,p),Sn===_n.rock&&(Go[4]&31)>=28&&(Sn=_n.crag);const _=Xo[0]*60+Ho[0]+Vo[0]+Wo[0],y=Xo[1]*60+Ho[1]+Vo[1]+Wo[1],b=Xo[2]*60+Ho[2]+Vo[2]+Wo[2],w=Xo[3]*60+Ho[3]+Vo[3]+Wo[3],M=y+w>_+b?1:0,x=u+(dl[p]>0?1:0),S=a+(Um[p]>0?1:0),R=l+(Fm[p]>0?1:0);for(let E=0;E<4;E++){const C=E+M&3,L=(o*4+E)*4,P=np[C],U=ip[C],N=S+P*Om[p]+U*Hm[p];ys[L]=x+P*zm[p]+U*Gm[p],ys[L+1]=N,ys[L+2]=R+P*Bm[p]+U*Vm[p],ys[L+3]=p,rl>=0&&N>a?(_s[L]=rl,_s[L+1]=xf,_s[L+2]=_f):(_s[L]=Un>255?255:Un,_s[L+1]=jn>255?255:jn,_s[L+2]=ti>255?255:ti),_s[L+3]=d?Sn+64:Sn,so[L]=Ho[C],so[L+1]=Vo[C],so[L+2]=Wo[C],so[L+3]=Xo[C]*85}o++}}}return{pos:ys.slice(0,o*16),col:_s.slice(0,o*16),lit:so.slice(0,o*16),quads:o}}const sp={low:{maxRatio:1,scale:.75,detail:!1,farOut:360,farIn:130,fogIn:.021,meshMs:3,dust:0,clouds:34},medium:{maxRatio:1.25,scale:1,detail:!0,farOut:460,farIn:220,fogIn:.0125,meshMs:5,dust:220,clouds:64},high:{maxRatio:2,scale:1,detail:!0,farOut:560,farIn:320,fogIn:.0085,meshMs:7,dust:500,clouds:96}},xc=Xi.light,Ba=new ee,Ga=(r,t,e,n)=>r.setRGB(t[0]+(e[0]-t[0])*n,t[1]+(e[1]-t[1])*n,t[2]+(e[2]-t[2])*n);class X2{constructor(t,e){this.canvas=t,this.quality=e,this.def=sp[e],this.renderer=new Ny({canvas:t,antialias:e!=="low",powerPreference:"high-performance",alpha:!1,stencil:!1}),this.renderer.setClearColor(0,1),this.renderer.autoClear=!0,this.renderer.sortObjects=!0,this.scene.matrixAutoUpdate=!1,this.sky=new Gn(new dh(1,24,14),a2()),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,this.scene.add(this.sky);const n=Dm(!1),i=2600,s=(o,a,l,c)=>{const h=new tn;h.setAttribute("aPos",new Fe(new Uint8Array([0,0,0,2,0,0,1,2,1,0,1,2,1,0,0,2]),4));const u=new Uint8Array(16),f=new Uint8Array(16);for(let p=0;p<4;p++)u.set([86,122,64,_n.grass],p*4),f.set([255,0,0,255],p*4);h.setAttribute("aCol",new Fe(u,4,!0)),h.setAttribute("aLit",new Fe(f,4,!0)),h.setIndex([0,1,2,0,2,3]);const d=new Gn(h,n);d.position.set(o,et,a),d.scale.set(l,1,c),d.frustumCulled=!1,this.skirt.add(d)};s(-i,-i,i,i*2+Dt),s(lt,-i,i,i*2+Dt),s(0,-i,lt,i),s(0,Dt,lt,i),this.scene.add(this.skirt),this.farHills(),this.clouds=this.makeClouds(),this.scene.add(this.clouds),this.resize()}renderer;scene=new m1;camera=new is(55,1,.12,1400);sky;skirt=new ao;clouds;falls=null;fallMat=d2();lamps=new U2;quality;def;open=1;dayPhase=Xi.start;daylight=1;farHills(){const t=sl(),e=[],n=[],i=[],s=[],o=7,a=22,l=(f,d,p,g,m)=>{const v=e.length/3,_=(Ee(m,3,5)-.5)*.5;for(let y=0;y<=o;y++){const b=y/o,w=g*Math.pow(Math.cos(b*Math.PI/2),1.6);for(let M=0;M<a;M++){const x=M/a*Math.PI*2,S=.82+.36*Ee(m*7+M,y,9)*b,R=Math.cos(x)*p*b*S*(1+_),E=Math.sin(x)*p*b*S;e.push(f+R,et-.5+w,d+E);const C=g/p*1.6*Math.sin(b*Math.PI/2),L=Math.hypot(C,1);n.push(Math.cos(x)*C/L,1/L,Math.sin(x)*C/L);const P=Ee(m*13+(M/2|0),y/2|0,11)<.42?.62:1,U=(.86+.24*Ee(m*3+M,y,13))*P;i.push(.13*U,.27*U,.085*U)}}for(let y=0;y<o;y++)for(let b=0;b<a;b++){const w=v+y*a+b,M=v+y*a+(b+1)%a,x=w+a,S=M+a;s.push(w,M,x,M,S,x)}};let c=0;for(let f=0;f<46;f++){const d=Ee(f,1,21)*Math.PI*2,p=150+520*Ee(f,2,21),g=lt/2+Math.cos(d)*(lt/2+p),m=Dt/2+Math.sin(d)*(Dt/2+p)*.9+60,v=70+150*Ee(f,3,21);g>-v&&g<lt+v&&m>-v&&m<Dt+v||(l(g,m,v,12+30*Ee(f,4,21),f+1),c++)}if(c===0)return;const h=new tn;h.setAttribute("position",new we(e,3)),h.setAttribute("normal",new we(n,3)),h.setAttribute("color",new we(i,3)),h.setAttribute("surf",new we(new Float32Array(e.length),3)),h.setIndex(s);const u=new Gn(h,t);u.frustumCulled=!1,this.skirt.add(u)}setLand(t){this.falls&&(this.scene.remove(this.falls),this.falls.geometry.dispose());const e=[],n=[],i=[],s=this.clouds.geometry.getAttribute("iPuff"),o=this.clouds.geometry.getAttribute("iLook"),a=.05;mf.forEach((c,h)=>{let u=0;for(let _=0;_<c.w;_++){const y=c.x+_,b=-1+2*_/c.w,w=-1+2*(_+1)/c.w;let M=c.z,x=t.heightAt(y,M);const S=[M,x];for(let C=0;C<80&&x>et&&M<Dt-2;C++){S.push(M+1,x);const L=Math.max(et,Math.min(x,t.heightAt(y,M+1)));L<x&&S.push(M+1,L),M++,x=L}u+=M;let R=0;const E=e.length/3;for(let C=0;C<S.length;C+=2){C>0&&(R+=Math.abs(S[C]-S[C-2])+Math.abs(S[C+1]-S[C-1]));const L=Math.min(1,R/3);if(e.push(y,S[C+1]+a,S[C]+a,y+1,S[C+1]+a,S[C]+a),n.push(b,R,0,L,w,R,0,L),C>0){const P=E+C-2;i.push(P,P+1,P+2,P+1,P+3,P+2)}}}u/=c.w;const f=c.x+c.w/2,d=u+2,p=5.4,g=3.7,m=et+.07,v=e.length/3;e.push(f-p,m,d-g,f+p,m,d-g,f+p,m,d+g,f-p,m,d+g),n.push(-1,-1,1,1,1,-1,1,1,1,1,1,1,-1,1,1,1),i.push(v,v+1,v+2,v,v+2,v+3);for(let _=0;_<3;_++){const y=h*3+_;s.setXYZW(y,f+(_-1)*1.7,et+2+1.5*_,u+.9+.4*_,5.5+1.2*_),o.setXYZW(y,3.1+y*1.7,.8,.46-.07*_,y*2.1)}}),s.needsUpdate=!0,o.needsUpdate=!0;const l=new tn;l.setAttribute("position",new we(e,3)),l.setAttribute("aFlow",new we(n,4)),l.setIndex(i),l.computeBoundingSphere(),this.falls=new Gn(l,this.fallMat),this.falls.renderOrder=20,this.scene.add(this.falls)}makeClouds(){const e=mf.length*3,n=new tn;n.setAttribute("position",new we([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),n.setIndex([0,1,2,0,2,3]);const i=new Float32Array(96*4),s=new Float32Array(96*4);for(let a=0;a<96;a++){const l=Ee(a,1,33),c=Ee(a,2,33),h=Ee(a,3,33),u=Ee(a,4,33),f=l*Math.PI*2;let d,p,g,m,v,_;const y=a<e?-1:(a-e)%8;if(y<0)d=g=0,p=-1e3,m=1,v=_=0;else if(y<5){const b=78+62*c,w=30+(1-b/Bf)*62+30*h;d=ua+Math.cos(f)*w*1.15,g=il+Math.sin(f)*w*(Math.sin(f)>0?1.25:.8),p=et+b,m=26+30*u,v=.36+.2*h,_=.5+.3*c}else if(y<7){const b=150+260*h;d=ua+Math.cos(f)*b,g=il+40+Math.sin(f)*b,p=et+120+120*c,m=50+60*u,v=.3+.16*c,_=.45+.3*u}else{const b=95+150*h;d=ua+Math.cos(f)*b*1.2,g=il+60+Math.abs(Math.sin(f))*b,p=et+5+9*c,m=36+40*u,v=.16+.08*c,_=.2+.14*u}i.set([d,p,g,m],a*4),s.set([l*10+a,v,_,c*6.283],a*4)}n.setAttribute("iPuff",new po(i,4)),n.setAttribute("iLook",new po(s,4));const o=new Pf(n,h2(),96);return o.frustumCulled=!1,o.renderOrder=30,o.count=this.def.clouds,o}setQuality(t){this.quality=t,this.def=sp[t],this.clouds.count=this.def.clouds,this.resize()}resize(){const t=this.canvas.clientWidth||window.innerWidth,e=this.canvas.clientHeight||window.innerHeight,n=Math.min(window.devicePixelRatio||1,this.def.maxRatio)*this.def.scale;this.renderer.setPixelRatio(n),this.renderer.setSize(t,e,!1),this.camera.aspect=t/Math.max(1,e),this.camera.updateProjectionMatrix()}frame(t,e,n,i,s){je.uTime.value=t,this.open+=(n-this.open)*Math.min(1,e*3);const o=this.open,a=this.dayPhase,c=a<xc?a/xc*Math.PI:Math.PI+(a-xc)/(1-xc)*Math.PI,h=vs.uSkySun.value.set(Math.cos(c)*.82,Math.sin(c)*.86,Math.sin(c)*.42+.3).normalize(),u=h.y,f=Pc.smoothstep(u,-.1,.22),d=Pc.smoothstep(u,-.25,.05)*(1-Pc.smoothstep(u,.1,.5));this.daylight=f,je.uDay.value=f,u>-.02?je.uSunDir.value.copy(h):je.uSunDir.value.copy(h).multiplyScalar(-1),je.uSunDir.value.y<.12&&je.uSunDir.value.setY(.12).normalize(),Ga(je.uSun.value,[.085,.12,.21],[1.06,.93,.7],f),je.uSun.value.lerp(Ba.setRGB(1.3,.62,.3),d*.7),Ga(je.uSkyAmb.value,[.04,.055,.1],[.27,.34,.45],f),Ga(vs.uZenith.value,[.006,.01,.03],[.1,.24,.5],f),Ga(vs.uHorizon.value,[.03,.045,.085],[.5,.62,.68],f),vs.uHorizon.value.lerp(Ba.setRGB(.98,.54,.32),d*.75),vs.uZenith.value.lerp(Ba.setRGB(.24,.2,.42),d*.5),vs.uSunCol.value.setRGB(1,.86-d*.3,.62-d*.35),vs.uNight.value=1-f,Ga(vs.uRidge.value,[.012,.018,.035],[.17,.27,.3],f);const p=this.def;Ba.copy(vs.uHorizon.value),je.uFogCol.value.setRGB(.0025,.003,.005).lerp(Ba,o),je.uFogDen.value=i!==null?.0012:p.fogIn+(.00135-p.fogIn)*o,this.camera.far=1400,i!==null?je.uAmbient.value.setRGB(.085,.092,.115):je.uAmbient.value.setRGB(.011,.013,.019),je.uCut.value=i===null?1e9:i,this.skirt.visible=i===null||i>=et,this.sky.visible=i===null,this.clouds.visible=i===null&&o>.02,i!==null&&this.renderer.setClearColor(131587,1);const g=this.camera.position;s?je.uWisp.value.set(s.x,s.y,s.z,26*(1-o*f*.9)):je.uWisp.value.set(g.x,g.y,g.z,0),je.uWispCol.value.setRGB(1.25,.74,.34),this.sky.position.copy(g),this.sky.scale.setScalar(900),this.sky.updateMatrixWorld()}render(){this.renderer.render(this.scene,this.camera)}}const jr=Wn*Wn,q2=new zr(new B(bt/2,bt/2,bt/2),bt*.92),Y2=new zr(new B(bt/2,bt/2+3,bt/2),bt*1.06),Xm=new Uint16Array(16384*6);for(let r=0;r<16384;r++)Xm.set([r*4,r*4+1,r*4+2,r*4,r*4+2,r*4+3],r*6);let _c=new Uint32Array(0);function rp(r){if(r<=16384)return new Fe(Xm.subarray(0,r*6),1);if(_c.length<r*6){_c=new Uint32Array(r*6);for(let t=0;t<r;t++)_c.set([t*4,t*4+1,t*4+2,t*4,t*4+2,t*4+3],t*6)}return new Fe(_c.subarray(0,r*6),1)}let ea=new Float32Array(16384),sr=new Int8Array(16384),ro=new Uint8Array(16384),oo=new Uint8Array(16384);function $2(r){if(r*4<=sr.length)return;let t=sr.length;for(;t<r*4;)t*=2;const e=new Float32Array(t/4*3),n=new Int8Array(t),i=new Uint8Array(t),s=new Uint8Array(t);e.set(ea),n.set(sr),i.set(ro),s.set(oo),ea=e,sr=n,ro=i,oo=s}const op=[0,1,0,-1],ap=[-1,0,1,0];class Hf{constructor(t,e,n){this.world=t,this.lib=e,this.rockMat=Dm(n),this.propMat=sl({baked:!0}),this.group.matrixAutoUpdate=!1}group=new ao;entries=new Map;pb=new Uint8Array(ep);pl=new Uint16Array(ep);rockMat;propMat;caps=new Map;capDirty=new Set;cut=null;far=460;quads=0;drawn=0;get pending(){return this.world.dirty.size}gather(t){const e=this.world,n=this.pb,i=this.pl,s=t.cx*bt,o=t.cy*bt,a=t.cz*bt;for(let l=0;l<Wn;l++){const c=o+l-1;for(let h=0;h<Wn;h++){const u=a+h-1,f=l*jr+h*Wn;if(c<0||c>=Pe||u<0||u>=Dt){const g=c<0?wo:c>=Pe?ye:yi,m=c>=Pe?gi:0;for(let v=0;v<Wn;v++)n[f+v]=g,i[f+v]=m;continue}const d=((c>>5)*ve+(u>>5))*te+t.cx,p=e.chunks[d];if(p){const g=(c&31)<<10|(u&31)<<5,m=p.blocks,v=p.light;for(let _=0;_<bt;_++)n[f+1+_]=m[g+_],i[f+1+_]=v[g+_]}else{const g=e.kind[d]===rs,m=g?ye:yi,v=g?gi:0;for(let _=0;_<bt;_++)n[f+1+_]=m,i[f+1+_]=v}n[f]=e.get(s-1,c,u),i[f]=e.lightAt(s-1,c,u),n[f+Wn-1]=e.get(s+bt,c,u),i[f+Wn-1]=e.lightAt(s+bt,c,u)}}}modelFor(t,e,n,i){const s=this.pb,o=this.lib,a=t&127,l=()=>{for(let c=0;c<4;c++)if(ih[s[e+op[c]+ap[c]*Wn]])return c;for(let c=0;c<4;c++)if(ae[s[e+op[c]+ap[c]*Wn]])return c;return-1};switch(a){case ai:{const c=l();return c<0?o.ladderFree:o.ladder[c]}case Ri:case ba:{const c=l(),h=a===Ri;return c<0?h?o.torchFloor:o.torchFloorOut:(h?o.torchWall:o.torchWallOut)[c]}case os:case ir:{const c=a===os;if(ae[s[e+jr]])return c?o.lanternHang:o.lanternHangOut;const h=l();return h>=0?(c?o.lanternWall:o.lanternWallOut)[h]:c?o.lanternPost:o.lanternPostOut}case vh:return o.fire;case Ci:{const c=this.world.gen.flora[i*lt+n];return c>=1&&c<16?o.tree[Math.min(o.tree.length-1,c-1)]:null}case Li:{const c=this.world.gen.flora[i*lt+n];return c>=16?o.bush[(c-16)%o.bush.length]:null}default:{const c=Em(a);return Xn(a)===Yn?(c?o.pillarFine:o.pillar)[Xn(s[e-jr])===Yn?0:1][Xn(s[e+jr])===Yn?0:1]:As(a)?(c?o.stairsFine:o.stairs)[fl(a)]:ja(a)?(c?o.pillarBigFine:o.pillarBig)[a&3][Xn(s[e-jr]&127)===Xn(a)?0:1][Xn(s[e+jr]&127)===Xn(a)?0:1]:null}}}meshModels(t,e){const n=this.pb,i=this.pl;let s=0;for(let a=0;a<bt;a++)for(let l=0;l<bt;l++){let c=(a+1)*jr+(l+1)*Wn+1;for(let h=0;h<bt;h++,c++){const u=n[c];if(u===ye||ih[u]||!(u&127)||(u&127)===5)continue;const f=this.modelFor(u,c,t+h,e+l);if(!f)continue;$2(s+f.n);const d=i[c],p=fa(d)*Wm,g=Math.min(255,Oc(d)*rh),m=Math.min(255,Bc(d)*rh);let v=h+.5,_=l+.5,y=1,b=0,w=1;const M=u&127;if(M===Ci||M===Li){const x=t+h,S=e+l,R=Ee(x,S,91)*Math.PI*2;y=Math.cos(R),b=Math.sin(R),w=.82+.36*Ee(x,S,93);const E=M===Ci?.18:.3;v+=(Ee(x,S,95)-.5)*2*E,_+=(Ee(x,S,97)-.5)*2*E}for(let x=0;x<f.n;x++,s++){const S=f.pos[x*3],R=f.pos[x*3+2],E=f.nor[x*3],C=f.nor[x*3+2];ea[s*3]=(S*y+R*b)*w+v,ea[s*3+1]=f.pos[x*3+1]*w+a,ea[s*3+2]=(R*y-S*b)*w+_,sr[s*4]=(E*y+C*b)*127,sr[s*4+1]=f.nor[x*3+1]*127,sr[s*4+2]=(C*y-E*b)*127,sr[s*4+3]=f.metal[x]*127,ro[s*4]=f.col[x*3]*255,ro[s*4+1]=f.col[x*3+1]*255,ro[s*4+2]=f.col[x*3+2]*255,ro[s*4+3]=Math.min(255,f.glow[x]*63.75),oo[s*4]=p,oo[s*4+1]=g,oo[s*4+2]=m,oo[s*4+3]=M===Ci||M===Li?128:255}}}if(s===0)return null;const o=new tn;return o.setAttribute("position",new Fe(ea.slice(0,s*3),3)),o.setAttribute("normal",new Fe(sr.slice(0,s*4),4,!0)),o.setAttribute("color",new Fe(ro.slice(0,s*4),4,!0)),o.setAttribute("aLit",new Fe(oo.slice(0,s*4),4,!0)),o.boundingSphere=Y2,o}remesh(t){let e=this.entries.get(t.index);if(e||(e={rock:null,props:null,version:0,cy:t.cy},this.entries.set(t.index,e)),e.version===t.version)return;e.version=t.version,this.gather(t);const n=t.cx*bt,i=t.cy*bt,s=t.cz*bt,o=W2(this.pb,this.pl,n,i,s,this.world.dig.count[t.index]?this.world.dig.bits[t.index]:null);if(e.rock&&(this.quads-=e.rock.userData.quads,e.rock.geometry.dispose(),this.group.remove(e.rock),e.rock=null),o.quads>0){const l=new tn;l.setAttribute("aPos",new Fe(o.pos,4)),l.setAttribute("aCol",new Fe(o.col,4,!0)),l.setAttribute("aLit",new Fe(o.lit,4,!0)),l.setIndex(rp(o.quads)),l.boundingSphere=q2;const c=new Gn(l,this.rockMat);c.position.set(n,i,s),c.matrixAutoUpdate=!1,c.updateMatrix(),c.userData.quads=o.quads,this.quads+=o.quads,this.group.add(c),e.rock=c}e.props&&(e.props.geometry.dispose(),this.group.remove(e.props),e.props=null);const a=this.meshModels(n,s);if(a){const l=new Gn(a,this.propMat);l.position.set(n,i,s),l.matrixAutoUpdate=!1,l.updateMatrix(),this.group.add(l),e.props=l}this.cut!==null&&i<=this.cut&&i+bt>=this.cut-1&&this.capDirty.add(t.cz*te+t.cx)}flush(){for(const t of this.world.dirty){const e=this.world.chunks[t];e&&this.remesh(e)}this.world.dirty.clear(),this.flushCaps()}update(t,e,n,i){const s=this.world.dirty;if(s.size>0){const c=performance.now(),h=Array.from(s),u=new Float32Array(h.length);for(let d=0;d<h.length;d++){const p=h[d],g=p%te*bt+16-t,m=(p/te|0)%ve*bt+16-n,v=(p/(te*ve)|0)*bt+16-e;u[d]=g*g+v*v+m*m}let f=0;for(;f<h.length;){let d=-1,p=1/0;for(let v=0;v<h.length;v++)u[v]<p&&(p=u[v],d=v);if(d<0)break;u[d]=1/0;const g=h[d];s.delete(g);const m=this.world.chunks[g];if(m&&this.remesh(m),f++,performance.now()-c>i)break}}this.flushCaps();const o=this.far*this.far,a=this.cut;let l=0;for(const[c,h]of this.entries){const u=c%te*bt+16-t,f=(c/te|0)%ve*bt+16-n,d=h.cy*bt+16-e,p=u*u+d*d+f*f<o&&(a===null||h.cy*bt<=a);h.rock&&(h.rock.visible=p,p&&l++),h.props&&(h.props.visible=p)}this.drawn=l}setCut(t){if(t!==this.cut){this.cut=t;for(const e of this.caps.values())e.geometry.dispose(),this.group.remove(e);if(this.caps.clear(),this.capDirty.clear(),t!==null)for(let e=0;e<te*ve;e++)this.capDirty.add(e)}}flushCaps(){if(this.capDirty.size===0||this.cut===null)return;const t=this.cut,e=this.world,n=Math.min(ha-1,Math.max(0,t-1>>5)),i=Math.min(ha-1,t>>5);for(const s of this.capDirty){const o=s%te,a=s/te|0,l=this.caps.get(s);l&&(l.geometry.dispose(),this.group.remove(l),this.caps.delete(s));const c=e.chunks[(n*ve+a)*te+o],h=e.chunks[(i*ve+a)*te+o],u=[];if(!c&&!h)e.kind[(n*ve+a)*te+o]!==rs&&e.kind[(i*ve+a)*te+o]!==rs&&u.push(0,0,bt,bt);else{const _=o*bt,y=a*bt;let b=[],w=[];for(let M=0;M<=bt;M++){const x=[];if(M<bt){let R=-1;for(let E=0;E<=bt;E++){const C=E<bt&&Ki[e.get(_+E,t-1,y+M)]===1&&Ki[e.get(_+E,t,y+M)]===1;C&&R<0&&(R=E),!C&&R>=0&&(x.push(R,E),R=-1)}}if(!(x.length===b.length&&x.every((R,E)=>R===b[E]))){for(let R=0;R<w.length;R+=3)u.push(w[R],w[R+2],w[R+1],M);w=[];for(let R=0;R<x.length;R+=2)w.push(x[R],x[R+1],M);b=x}}}if(u.length===0)continue;const f=u.length/4,d=new Uint8Array(f*16),p=new Uint8Array(f*16),g=new Uint8Array(f*16);for(let _=0;_<f;_++){const y=u[_*4],b=u[_*4+1],w=u[_*4+2],M=u[_*4+3],x=[y,b,y,M,w,M,w,b];for(let S=0;S<4;S++){const R=(_*4+S)*4;d[R]=x[S*2],d[R+1]=0,d[R+2]=x[S*2+1],d[R+3]=2,p[R+3]=_n.cap,g[R+3]=255}}const m=new tn;m.setAttribute("aPos",new Fe(d,4)),m.setAttribute("aCol",new Fe(p,4,!0)),m.setAttribute("aLit",new Fe(g,4,!0)),m.setIndex(rp(f)),m.boundingSphere=new zr(new B(16,0,16),23);const v=new Gn(m,this.rockMat);v.position.set(o*bt,t,a*bt),v.matrixAutoUpdate=!1,v.updateMatrix(),this.group.add(v),this.caps.set(s,v)}this.capDirty.clear()}dispose(){for(const t of this.entries.values())t.rock?.geometry.dispose(),t.props?.geometry.dispose();for(const t of this.caps.values())t.geometry.dispose();this.entries.clear(),this.caps.clear(),this.group.clear(),this.rockMat.dispose(),this.propMat.dispose()}}const K2="dragon-sickness",Mf="games",gl="main",Mh=5;function lp(r){const t=[];let e=0;for(;e<r.length;){const n=r[e];let i=1;for(;e+i<r.length&&r[e+i]===n&&i<255;)i++;t.push(i,n),e+=i}return Uint8Array.from(t)}function cp(r,t){let e=0;for(let n=0;n+1<r.length&&e<t.length;n+=2){const i=r[n],s=r[n+1];t.fill(s,e,Math.min(t.length,e+i)),e+=i}}function Z2(r,t){const e=r.world,n=[];for(const s of e.chunks)s&&s.modified&&n.push({i:s.index,d:lp(s.blocks)});const i=[];for(let s=0;s<Pr;s++)e.dig.count[s]&&i.push({i:s,d:lp(e.dig.bits[s])});return{v:Mh,when:Date.now(),seed:r.seed,time:r.time,nextKnock:r.nextKnock,unlocked:r.unlocked,deepest:r.deepest,dug:r.dug,reach:r.reach,felled:r.felled,branch:r.branch,gateShut:r.gateShut,hour:r.hour,days:r.days,gateKept:r.gateKept,robbed:r.robbed,king:{name:r.king.name,look:r.king.look,x:r.king.x,y:r.king.y,z:r.king.z,face:r.king.face},camera:t,chunks:n,marks:i,dwarfs:r.dwarfs.map(s=>({name:s.name,look:s.look,x:s.x,y:s.y,z:s.z,pack:[...s.pack]})),piles:[...r.piles].map(([s,o])=>[s,o.kind,o.n,o.closing?1:0]),heaps:[...r.heaps].map(([s,o])=>[s,...o]),fells:[...r.fells],builds:[...r.builds].map(([s,o])=>[s,o.piece,o.id]),carve:[...r.carve],structs:[...r.structs.values()].map(s=>({kind:s.kind,x:s.x,y:s.y,z:s.z,dir:s.dir,built:s.built,remove:s.remove,ore:s.ore,coal:s.coal,iron:s.iron,t:s.t,on:s.on,open:s.open,mode:s.mode,rock:s.rock,stone:s.stone})),orders:[...r.orders],lights:[...r.lights].map(([s,o])=>[s,o.kind,o.fuel,o.burn,o.lit?1:0]),removals:[...r.removals],rigged:[...r.rigged],unrig:r.unrigging,traders:r.traders.filter(s=>!s.raid&&s.state===1).map(s=>[s.spot,Math.round(s.t*10)/10,s.look]),raidAt:r.raidDue}}function J2(r){const t=new Gf(r.seed,!1),e=t.world;for(const i of r.chunks){const s=e.materialize(i.i);cp(i.d,s.blocks),s.modified=!0}e.relightAll();const n=new Uint8Array(bt*bt*bt>>3);for(const i of r.marks){cp(i.d,n);const s=i.i%te*bt,o=(i.i/te|0)%ve*bt,a=(i.i/(te*ve)|0)*bt;for(let l=0;l<n.length;l++)if(n[l])for(let c=0;c<8;c++){if(!(n[l]>>c&1))continue;const h=l*8+c;e.dig.set(s+(h&31),a+(h>>10),o+(h>>5&31),!0)}}t.time=r.time,t.nextKnock=Math.max(r.nextKnock,r.time+30),t.unlocked=r.unlocked,t.deepest=r.deepest,t.dug=r.dug,t.reach=r.reach??(r.unlocked?10:0),t.felled=r.felled??0,t.branch=r.branch===!0,t.gateShut=r.gateShut,t.gateSwing=r.gateShut?0:1,t.hour=r.hour??t.hour,t.days=r.days??0,t.gateKept=r.gateKept===!0,t.robbed=r.robbed===!0,Object.assign(t.king,r.king);for(const i of r.dwarfs){const s=t.nav.stands(i.x,i.y,i.z)?[i.x,i.y,i.z]:t.nav.nearestStand(i.x,i.y,i.z,12)??[i.x,i.y,i.z],o=new Array(Ce).fill(0);for(let a=0;a<Ce;a++)o[a]=i.pack[a]??0;t.restoreDwarf(i.name,i.look,s[0],s[1],s[2],o)}for(const i of r.structs)t.restoreStruct(i.kind,i.x,i.y,i.z,i.dir,i.built,i.remove,i.ore,i.coal,i.iron,i.t,i.on,i.mode??0,i.rock??0,i.stone??0).open=i.open;for(const[i,s,o,a]of r.piles)t.restorePile(i,s,o,a===1);for(const[i,...s]of r.heaps??[])t.restoreHeap(i,s);for(const[i,s]of r.fells??[])t.restoreFell(i,s);for(const[i,s,o]of r.builds)t.restorePlan(i,s,o);for(const[i,s]of r.carve)t.carve.set(i,s);for(let i=0;i<Ce;i++)t.orders[i]=r.orders[i]??0;for(const[i,s,o,a,l]of r.lights)t.restoreLight(i,{kind:s,fuel:o,burn:a,lit:l===1});for(const i of r.removals)e.dig.has(Xt(i),Jt(i),qt(i))&&t.removals.add(i);t.restoreRigged(r.rigged??[],r.unrig??-1);for(const i of r.traders??[])t.restoreTrader(i[0],i[1],i[2]);return t.raidDue=r.raidAt??-1,t.resetClaims(),t.events.length=0,t}function Q2(){return new Promise((r,t)=>{const e=indexedDB.open(K2,1);e.onupgradeneeded=()=>e.result.createObjectStore(Mf),e.onsuccess=()=>r(e.result),e.onerror=()=>t(e.error??new Error("could not open the store"))})}function vl(r,t){return Q2().then(e=>new Promise((n,i)=>{const s=e.transaction(Mf,r),o=t(s.objectStore(Mf));s.oncomplete=()=>{e.close(),n(o.result)},s.onabort=s.onerror=()=>{e.close(),i(s.error??new Error("the store refused"))}}))}async function j2(r,t){try{return await vl("readwrite",e=>e.put(Z2(r,t),gl)),!0}catch{return!1}}async function tb(){try{const r=await vl("readonly",t=>t.get(gl));return!r||r.v!==Mh?null:{game:J2(r),camera:r.camera,when:r.when}}catch{return null}}async function eb(){try{const r=await vl("readonly",t=>t.get(gl));return!!r&&r.v!==Mh}catch{return!1}}async function nb(){try{const r=await vl("readonly",t=>t.get(gl));return r&&r.v===Mh?r.when:null}catch{return null}}async function ib(){try{await vl("readwrite",r=>r.delete(gl))}catch{}}const Vc=[1,.66,.2],hp=[.78,.74,1],Mc=[.36,.86,1],Mu=[1,.8,.4],na=[.42,.95,.5],Js=[1,.32,.22],sb=[.85,.85,.9],rb=[.72,.95,.42],up="Scroll, or press the up and down arrows, for how far; then click.",Ti=[{name:"Dig",hint:"Cut into the rock: on the level, or a flight of steps up or down.",tools:[{id:"dig",name:"Flat",hint:`Drag across rock and let go. ${up}`,colour:Vc,how:"in"},{id:"up",name:"Up stairs",hint:"Drag across a wall (or a floor) and let go. Scroll up for more steps climbing; then click.",colour:hp,how:"steps"},{id:"down",name:"Down stairs",hint:"Drag across a wall or a floor and let go. Scroll down for more steps going down; then click.",colour:hp,how:"steps"}]},{name:"Build",hint:"Blocks, pillars to hold the roof, and stairs: of rock as it was dug, dark and rough - or of stone, which is rock burnt pale in the furnace and dressed smooth.",material:!0,tools:[{id:"block",name:"Block",hint:`Drag across a wall or a floor and let go. ${up}`,piece:"block",colour:Mc,how:"out"},{id:"pillar",name:"Pillar",hint:"Click a floor: one pillar is planned there, up to the roof.",piece:"pillar",colour:Mc,how:"pillar"},{id:"bigpillar",name:"Great pillar",hint:"Click a floor: one pillar two cells by two is planned up to the roof. It holds the roof twice as far out.",piece:"bigpillar",colour:Mc,how:"pillar"},{id:"stairs",name:"Stairs",hint:"Drag across a floor and let go: a flight is built that climbs away from you - or point at a ledge, and it climbs up to it. Scroll up for more steps; then click.",piece:"stairs",colour:Mc,how:"flight"}]},{name:"Construct",hint:"The bigger works, all of them under the mountain: a bench, a furnace, the market, a stockpile.",tools:[{id:"bench",name:"Workbench",hint:"Click a floor under the mountain, turn it with the wheel, and click again. Torches, lanterns and ladders are made at it.",struct:"bench",colour:na,how:"works"},{id:"furnace",name:"Furnace",hint:"Click a floor under the mountain, turn it with the wheel, and click again. It makes a bar of iron of one ore and one coal, every half minute.",struct:"furnace",colour:na,how:"works"},{id:"market",name:"Market",hint:"Click the floor of a hall dug for it under the mountain - 20 by 20, and 5 high - turn it with the wheel, and click again. Traders come in by the gate once its wall stands.",struct:"market",colour:na,how:"works"},{id:"yard",name:"Stockpile",hint:"Click a floor under the mountain, turn it with the wheel, and click again. What lies about is carried here.",struct:"yard",colour:na,how:"works"}]},{name:"Place",hint:"What is made at the workbench: lights, and ladders.",tools:[{id:"torch",name:"Torch",hint:"Click a wall or a floor. Burns coal; the dwarfs keep it fed.",piece:"torch",colour:Mu,how:"cell"},{id:"lantern",name:"Lantern",hint:"Click a wall, a floor or a roof. Brighter, and burns half the coal.",piece:"lantern",colour:Mu,how:"cell"},{id:"ladder",name:"Ladder",hint:"Click a wall, or drag up it: each ladder takes a dwarf one cell higher.",piece:"ladder",colour:Mu,how:"wall"}]},{name:"Clear",hint:"Take down what was built, or take an order back.",tools:[{id:"remove",name:"Take down",hint:"Drag across what was built or placed, to have it taken away.",colour:Js,how:"in"},{id:"cancel",name:"Cancel orders",hint:"Drag across anything marked or planned, to take the order back.",colour:sb,how:"both"}]},{name:"Gather",hint:"What grows out of doors: trees are felled for wood.",tools:[{id:"fell",name:"Fell trees",hint:`Click a tree, or drag across the ground out of doors: every tree in it is felled. A tree takes a dwarf a minute, and gives ${Ir.wood} wood.`,colour:rb,how:"area"}]}],Ys=r=>{for(const t of Ti)for(const e of t.tools)if(e.id===r)return e;return null},ob=r=>Ti.findIndex(t=>t.tools.some(e=>e.id===r)),Ha=(r,t,e)=>r<t?t:r>e?e:r,ab=6,fp=3.6,Va=.8,js=.012,tr=.004,dp=[0,2,1,3],pp=[0,2,1,3];function qo(r,t,e,n,i,s,o,a,l){const c={x:n,y:i,z:s,sx:o-n+1,sy:a-i+1,sz:l-s+1};return r!==0?(c.x=r>0?o+1+tr:n-tr-js,c.sx=js):t!==0?(c.y=t>0?a+1+tr:i-tr-js,c.sy=js):(c.z=e>0?l+1+tr:s-tr-js,c.sz=js),c}const lb=r=>({x:r.x0,y:r.y0,z:r.z0,sx:r.x1-r.x0+1,sy:r.y1-r.y0+1,sz:r.z1-r.z0+1});class qm{constructor(t,e,n,i,s){this.game=t,this.actors=e,this.cam=n,this.input=i,this.canvas=s}tool="none";group=-1;phase=0;hover=null;thing=null;label="";tip="";onApply=null;cut=null;fine=!1;anchor=null;cx=0;cy=0;cz=0;depth=1;wheel=0;runDir=0;toWall=!1;ledgeX=0;ledgeZ=0;frontOnly=!1;turn=0;baseDir=0;setX=0;setZ=0;wallX=0;wallZ=0;tree=null;rx=0;ry=0;rt=-1;px=0;py=0;dragged=!1;pdir=new B;origin=new B;dir=new B;boxes=[];get busy(){return this.phase>0}get choosingDepth(){return this.phase===2}get def(){return Ys(this.tool)}setTool(t){this.cancel(),this.tool=this.tool===t?"none":t,this.turn=0,this.tool!=="none"?this.group=ob(t):this.group>=0&&Ti[this.group].tools.length===1&&(this.group=-1)}openGroup(t){this.cancel(),this.tool="none",this.group=t>=0&&t<Ti.length?t:-1,this.group>=0&&Ti[this.group].tools.length===1&&(this.tool=Ti[this.group].tools[0].id)}cancel(){this.phase=0,this.anchor=null,this.label="",this.tip=""}back(){if(this.phase>0)this.cancel();else if(this.tool!=="none")this.tool="none",this.group>=0&&Ti[this.group].tools.length===1&&(this.group=-1);else if(this.group>=0)this.group=-1;else return!1;return!0}ray(){const t=this.canvas.getBoundingClientRect(),e=this.input.locked?0:this.input.x/Math.max(1,t.width)*2-1,n=this.input.locked?0:-(this.input.y/Math.max(1,t.height))*2+1;this.origin.copy(this.cam.position),this.dir.set(e,n,.5).unproject(this.cam).sub(this.origin).normalize()}pick(){this.ray();const t=this.origin,e=this.dir,n=this.game.world,i=n.raycast(t.x,t.y,t.z,e.x,e.y,e.z,500,this.tool==="remove"||this.tool==="cancel",this.cut??1/0),s=Ys(this.tool)?.how;if(this.wallX=this.wallZ=0,this.tree=null,s==="area"){const o=this.treeUnder(i?i.t:160);if(o)return this.tree=o,{x:o.x,y:o.y-1,z:o.z,nx:0,ny:1,nz:0,t:o.t,id:n.get(o.x,o.y-1,o.z)}}else if(this.tool==="cancel"&&this.game.fells.size>0&&this.cut===null){const o=this.treeUnder(i?i.t:160,!0);if(o)return{x:o.x,y:o.y,z:o.z,nx:0,ny:1,nz:0,t:o.t,id:n.get(o.x,o.y,o.z)}}if(i&&i.ny===0&&(s==="works"||s==="pillar"||s==="flight")){const o=i.x+i.nx,a=i.z+i.nz;let l=i.y;for(;l>i.y-8&&l>2&&!ae[n.get(o,l-1,a)];)l--;if(ae[n.get(o,l-1,a)])return this.wallX=i.nx,this.wallZ=i.nz,{x:o,y:l-1,z:a,nx:0,ny:1,nz:0,t:i.t,id:n.get(o,l-1,a)}}return i}treeUnder(t,e=!1){const n=this.game,i=n.world.gen,s=this.origin,o=this.dir;let a=null,l=-1,c=-1;const h=Math.min(t,220);for(let u=0;u<=h;u+=.5){const f=Math.floor(s.x+o.x*u),d=Math.floor(s.z+o.z*u);if(!(f===l&&d===c)){l=f,c=d;for(let p=-1;p<=1;p++)for(let g=-1;g<=1;g++){const m=f+g,v=d+p;if(m<1||v<1||m>=lt-1||v>=Dt-1)continue;const _=i.heightAt(m,v);if(!n.treeAt(m,_,v)||e&&!n.fells.has(rt(m,_,v)))continue;const[y,b]=this.pass(m+.5,_,_+fp,v+.5);y<Va&&b<=h&&(!a||b<a.t)&&(a={x:m,y:_,z:v,t:b})}if(a&&u>a.t+2)break}}return a}trees(t,e,n,i){const s=this.game,o=s.world.gen,a=[];for(let l=Math.max(1,e);l<=Math.min(Dt-2,i);l++)for(let c=Math.max(1,t);c<=Math.min(lt-2,n);c++){const h=o.heightAt(c,l);!s.treeAt(c,h,l)||s.fells.has(rt(c,h,l))||a.length<400&&a.push({x:c+.5-Va/2,y:h,z:l+.5-Va/2,sx:Va,sy:fp,sz:Va})}return a}setDown(t,e,n){const i=this.game;if(t==="market")return i.fitStruct(t,e.x,e.y+1,e.z,n,ab);const s=i.checkStruct(t,e.x,e.y+1,e.z,n);if(s.why&&(this.wallX!==0||this.wallZ!==0)){const o=zn[t];for(let a=1;a<Math.max(o.w,o.d);a++){const l=e.x+this.wallX*a,c=e.z+this.wallZ*a,h=i.checkStruct(t,l,e.y+1,c,n);if(!h.why)return{site:h,x:l,z:c}}}return{site:s,x:e.x,z:e.z}}pass(t,e,n,i){const s=this.origin,o=this.dir,a=o.x*o.x+o.z*o.z,l=a>1e-6?Math.max(0,((t-s.x)*o.x+(i-s.z)*o.z)/a):0,c=s.y+o.y*l;return[Math.hypot(s.x+o.x*l-t,c-Ha(c,e,n),s.z+o.z*l-i),l]}find(t){const e=this.game,n=t?t.t+.6:500;let i=null,s=n;for(const a of e.traders){if(a.raid)continue;let[l,c]=this.pass(a.rx,a.ry+.2,a.ry+2.5,a.rz),h=l<.6;if(!h&&a.state===1&&e.market){const u=e.stall(e.market,a.spot);[l,c]=this.pass(u.tx+.5,e.market.y+.2,e.market.y+1.3,u.tz+.5),h=l<.8}h&&c<s&&(i=a,s=c)}if(i)return{trader:i,struct:null};if(!t)return null;const o=e.structAt.get(rt(t.x,t.y,t.z));return o&&o.built?{trader:null,struct:o}:null}frontDir(){const t=this.dir,e=Math.abs(t.x)>=Math.abs(t.z)?t.x>0?1:0:t.z>0?3:2;return dp[pp[e]+this.turn&3]}quad(t){const e=this.origin,n=this.dir,i=e.x+n.x*t.t,s=e.z+n.z*t.t;return{x:i-t.x>=.5?t.x:t.x-1,z:s-t.z>=.5?t.z:t.z-1}}quadOk(t,e,n){const i=this.game,s=i.world;for(let o=0;o<4;o++){const a=t+(o&1),l=n+(o>>1),c=s.get(a,e,l);if(!(Ke(c)&&(c&127)===0||s.dig.has(a,e,l))||!ae[s.get(a,e-1,l)]||i.structAt.has(rt(a,e,l)))return!1}return!0}roofOver(t,e,n){const i=this.game.world;let s=e;for(;s-e<12&&s<Pe-2&&!ae[i.get(t,s+1,n)]&&(i.get(t,s+1,n)&127)!==Gi;)s++;return s-e>=12?e+2:s}press(t){if(t===2){this.input.locked?this.back():(this.rx=this.input.x,this.ry=this.input.y,this.rt=performance.now());return}if(t!==0||this.tool==="none")return;if(this.phase===2){this.apply();return}const e=this.pick();if(!e||!this.begins(e))return;const n=Ys(this.tool);if(this.anchor=e,this.cx=e.x,this.cy=e.y,this.cz=e.z,this.depth=1,this.wheel=0,this.px=this.input.x,this.py=this.input.y,this.pdir.copy(this.dir),this.dragged=!1,n.how==="works"){const i=this.frontDir(),{site:s,x:o,z:a}=this.setDown(n.struct,e,i);if(s.why){this.onApply?.(0,this.tool,s.why),this.anchor=null;return}this.anchor={...e,x:o,z:a},this.cx=o,this.cz=a,this.baseDir=i,this.setX=s.x,this.setZ=s.z,this.phase=2;return}if(this.tool==="bigpillar"){const i=this.quad(e);this.cx=i.x,this.cz=i.z}(n.how==="steps"||n.how==="flight")&&(this.runDir=Math.abs(this.dir.x)>=Math.abs(this.dir.z)?this.dir.x>=0?0:1:this.dir.z>=0?2:3,this.toWall=n.how==="flight"&&(this.wallX!==0||this.wallZ!==0),this.ledgeX=this.wallX,this.ledgeZ=this.wallZ,this.toWall&&(this.runDir=this.wallX!==0?this.wallX>0?1:0:this.wallZ>0?3:2)),this.phase=1}begins(t){const e=Ys(this.tool),n=t.id&127;return!(Ke(t.id)&&(n===Fr||n===mr)&&this.tool!=="remove"&&this.tool!=="cancel"||(e.how==="works"||e.how==="pillar"||e.how==="flight")&&t.ny!==1||e.how==="area"&&(t.ny!==1||!this.game.world.gen.outdoors(t.x,t.y+1,t.z))||e.how==="steps"&&t.ny===-1||e.how==="wall"&&t.ny!==0)}release(t){if(t===2){this.rt>=0&&performance.now()-this.rt<400&&Math.hypot(this.input.x-this.rx,this.input.y-this.ry)<5&&this.back(),this.rt=-1;return}if(t!==0||this.phase!==1||!this.anchor)return;const e=Ys(this.tool);if(e.how==="cell"||e.how==="pillar"||e.how==="wall"||e.how==="area"){this.apply();return}if(this.frontOnly=!1,this.tool==="remove"||this.tool==="cancel"){const n=this.anchor;if(Ke(n.id))this.frontOnly=!0;else if(this.tool==="remove"){const i=this.game;this.eachFront((s,o,a)=>{const l=i.world.get(s,o,a)&127;(i.structAt.has(rt(s,o,a))||l===Ri||l===ba||l===os||l===ir||l===ai)&&(this.frontOnly=!0)})}if(this.frontOnly){this.apply();return}}this.phase=2,this.wheel=0,this.depth=this.startDepth()}startDepth(){const t=this.anchor;return this.tool==="stairs"&&this.toWall?this.ledge():(this.tool==="dig"||this.tool==="cancel")&&this.cut!==null&&t.ny===1&&t.y===this.cut-1?3:1}ledge(){const t=this.anchor,e=this.game.world,n=t.x-this.ledgeX,i=t.z-this.ledgeZ;for(let s=1;s<=10;s++)if(ae[e.get(n,t.y+s,i)]&&!ae[e.get(n,t.y+s+1,i)]&&!ae[e.get(n,t.y+s+2,i)])return s;return 1}flight(){const t=this.anchor,e=Math.min(t.x,this.cx),n=Math.max(t.x,this.cx),i=Math.min(t.z,this.cz),s=Math.max(t.z,this.cz),o=this.runDir,a=aa[o],l=la[o],c=-l,h=a,u=this.phase===2?Math.max(1,this.depth):1;let f=a!==0?this.toWall?t.x:a>0?e:n:c>0?e:n,d=l!==0?this.toWall?t.z:l>0?i:s:h>0?i:s;return this.toWall&&(f-=a*(u-1),d-=l*(u-1)),{ax:f,az:d,width:a!==0?s-i+1:n-e+1,y0:t.y+1,dir:o,n:u}}eachFront(t){const e=this.anchor,n=Math.min(e.x,this.cx)+e.nx,i=Math.max(e.x,this.cx)+e.nx,s=Math.min(e.y,this.cy)+e.ny,o=Math.max(e.y,this.cy)+e.ny,a=Math.min(e.z,this.cz)+e.nz,l=Math.max(e.z,this.cz)+e.nz;for(let c=s;c<=o;c++)for(let h=a;h<=l;h++)for(let u=n;u<=i;u++)t(u,c,h)}dragTo(){const t=this.anchor;this.ray();const e=this.origin,n=this.dir,i=t.nx!==0?t.x+(t.nx>0?1:0):t.ny!==0?t.y+(t.ny>0?1:0):t.z+(t.nz>0?1:0),s=t.nx!==0?n.x:t.ny!==0?n.y:n.z,o=t.nx!==0?e.x:t.ny!==0?e.y:e.z;if(Math.abs(s)<1e-4)return;const a=(i-o)/s;if(a<=0||a>600)return;const l=e.x+n.x*a,c=e.y+n.y*a,h=e.z+n.z*a,u=nu-1;t.nx===0&&(this.cx=Ha(Math.floor(l),Math.max(0,t.x-u),Math.min(lt-1,t.x+u))),t.ny===0&&(this.cy=Ha(Math.floor(c),Math.max(1,t.y-u),Math.min(Pe-2,t.y+u))),t.nz===0&&(this.cz=Ha(Math.floor(h),Math.max(0,t.z-u),Math.min(Dt-1,t.z+u)))}slope(){const t=this.anchor,e=Math.min(t.x,this.cx),n=Math.max(t.x,this.cx),i=Math.min(t.y,this.cy),s=Math.max(t.y,this.cy),o=Math.min(t.z,this.cz),a=Math.max(t.z,this.cz),l=t.ny!==0,c=l?this.runDir:t.nx!==0?t.nx>0?1:0:t.nz>0?3:2,h=aa[c],u=la[c],f=-u,d=h,p=h>0?e:h<0?n:0,g=u>0?o:u<0?a:0,m=h!==0?l?p:t.x:f>0?e:n,v=u!==0?l?g:t.z:d>0?o:a,_=h!==0?a-o+1:n-e+1;return{ax:m,az:v,width:_,y0:l?t.y+1:i,h:l?2:Math.max(2,s-i+1),dir:c}}site(){const t=this.anchor,e=Ys(this.tool),n=dp[pp[this.baseDir]+(this.depth%4+4)%4&3],i=zn[e.struct];let s=t.x,o=t.z;if(i.w===i.d){const a=i.w-1>>1;s=n===0?this.setX+i.d-1:n===1?this.setX:this.setX+a,o=n===2?this.setZ+i.d-1:n===3?this.setZ:this.setZ+a}return{site:this.game.checkStruct(e.struct,s,t.y+1,o,n),dir:n,x:s,z:o}}work(){const t=this.anchor,e=Ys(this.tool),n=[],i=Math.min(t.x,this.cx),s=Math.max(t.x,this.cx),o=Math.min(t.y,this.cy),a=Math.max(t.y,this.cy),l=Math.min(t.z,this.cz),c=Math.max(t.z,this.cz),h=this.depth,u=(m,v,_)=>({x0:m.x0+t.nx*Math.min(v,_),x1:m.x1+t.nx*Math.max(v,_),y0:m.y0+t.ny*Math.min(v,_),y1:m.y1+t.ny*Math.max(v,_),z0:m.z0+t.nz*Math.min(v,_),z1:m.z1+t.nz*Math.max(v,_)}),f=m=>({x0:Math.min(m.x0,m.x1),x1:Math.max(m.x0,m.x1),y0:Math.min(m.y0,m.y1),y1:Math.max(m.y0,m.y1),z0:Math.min(m.z0,m.z1),z1:Math.max(m.z0,m.z1)}),d={x0:i,y0:o,z0:l,x1:s,y1:a,z1:c},p=t.ny!==0?`${s-i+1} × ${c-l+1}`:`${t.nx!==0?c-l+1:s-i+1} × ${a-o+1}`,g=(s-i+1)*(a-o+1)*(c-l+1);if(this.tip=this.phase===2?"Scroll, or press ↑ ↓, for how far · click to mark · right-click takes it back":"",e.how==="steps"){const m=this.slope(),v=this.phase===2?this.tool==="up"?h:-h:0;for(const y of Lm(m.ax,m.az,m.width,m.y0,m.h,m.dir,v))n.push(y.step?{...y.open,y0:y.step.y0}:y.open);const _=`${m.width} wide × ${m.h} high`;this.phase!==2?this.label=`${e.name} · ${_}`:(this.label=`${e.name} · ${h} step${h===1?"":"s"} · ${_}`,this.tip=`Scroll ${this.tool==="up"?"up":"down"} (or press ${this.tool==="up"?"↑":"↓"}) for more steps · click to mark · right-click takes it back`)}else if(e.how==="flight"){const m=this.flight(),v=aa[m.dir],_=la[m.dir],y=-_*(m.width-1),b=v*(m.width-1);for(let M=0;M<m.n;M++){const x=m.ax+v*M,S=m.az+_*M;n.push({x0:Math.min(x,x+y),y0:m.y0,z0:Math.min(S,S+b),x1:Math.max(x,x+y),y1:m.y0+M,z1:Math.max(S,S+b)})}const w=this.fine?"stone":"rock";this.phase!==2?this.label=`Stairs of ${w} · ${m.width} wide`:(this.label=`Stairs of ${w} · ${m.n} step${m.n===1?"":"s"} · ${m.width} wide`,this.tip="Scroll up (or press ↑) for more steps · click to mark · right-click takes it back")}else if(e.how==="area"){const m=this.trees(i,l,s,c).length;n.push({x0:i,y0:t.y+1,z0:l,x1:s,y1:t.y+1,z1:c}),this.label=m===0?`${e.name} · no tree stands there`:`${e.name} · ${m} ${m===1?"tree":"trees"} · ${m*Ir.wood} wood`}else if(this.tool==="pillar"){let m=0;this.eachFront((v,_,y)=>{const b=this.roofOver(v,_,y);n.push({x0:v,y0:_,z0:y,x1:v,y1:b,z1:y}),m+=b-_+1}),this.label=`Pillar of ${this.fine?"stone":"rock"} · ${m} high`}else if(this.tool==="bigpillar"){const m=this.cx,v=this.cz,_=t.y+1;let y=1/0;for(let b=0;b<4;b++)y=Math.min(y,this.roofOver(m+(b&1),_,v+(b>>1)));n.push({x0:m,y0:_,z0:v,x1:m+1,y1:y,z1:v+1}),this.label=`Great pillar of ${this.fine?"stone":"rock"} · ${y-_+1} high`}else if(e.how==="wall"&&!this.frontOnly){const m=f(u(d,1,1)),v=this.game,_=v.world,y=(w,M,x)=>{const S=_.get(w,M,x);return Ke(S)&&(S&127)===ye&&!v.builds.has(rt(w,M,x))&&!v.structAt.has(rt(w,M,x))};let b=0;for(let w=m.x0;w<=m.x1;w++)for(let M=m.z0;M<=m.z1;M++){let x=m.y0;for(;x>m.y0-12&&x>2&&y(w,x-1,M);)x--;n.push({x0:w,y0:x,z0:M,x1:w,y1:m.y1,z1:M}),b+=m.y1-x+1}this.label=b>1?`${e.name} × ${b}`:e.name}else if(e.how==="cell"||e.how==="wall"||this.frontOnly)n.push(this.frontOnly&&Ke(t.id)?d:u(d,1,1)),this.label=e.name;else if(e.how==="in")n.push(f(u(d,0,-(h-1)))),this.label=this.phase===2?`${e.name==="Flat"?"Dig":e.name} ${p} × ${h} deep · ${g*h} cells`:`${e.name==="Flat"?"Dig":e.name} ${p}`;else if(e.how==="out"){n.push(f(u(d,1,h)));const m=`${e.name} of ${this.fine?"stone":"rock"}`;this.label=this.phase===2?`${m} ${p} × ${h} · ${g*h} blocks`:`${m} ${p}`}else n.push(f(h>=0?u(d,1,-(h-1)):u(d,0,-h+1))),this.label=this.phase===2?`${e.name} ${p} × ${Math.abs(h)+1}`:`${e.name} ${p}`;this.boxes=n}apply(){if(!this.anchor)return;const t=this.game,e=Ys(this.tool);let n=0,i="";if(e.how==="works"){const{dir:s,x:o,z:a}=this.site();i=t.planStruct(e.struct,o,this.anchor.y+1,a,s),n=i?0:1}else if(this.tool==="bigpillar"&&!this.quadOk(this.cx,this.anchor.y+1,this.cz))i="A great pillar wants a clear, level floor two cells by two";else switch(this.work(),this.tool){case"dig":for(const s of this.boxes)n+=t.markDig(s);break;case"remove":for(const s of this.boxes)n+=t.markRemove(s);break;case"cancel":for(const s of this.boxes)n+=t.cancel(s);break;case"fell":for(const s of this.boxes)n+=t.markFell(s);n===0&&(i="No tree stands there that is not marked already");break;case"up":case"down":{const s=this.slope();n=t.planSlope(s.ax,s.az,s.width,s.y0,s.h,s.dir,this.tool==="up"?this.depth:-this.depth);break}case"stairs":{const s=this.flight();n=t.planFlight(s.ax,s.az,s.width,s.y0,s.dir,s.n,this.fine),n===0&&(i="There is no room for a step there");break}case"block":case"pillar":case"bigpillar":for(const s of this.boxes)n+=t.planBuild(this.tool,s,0,this.fine);break;case"torch":case"lantern":case"ladder":for(const s of this.boxes)n+=t.planBuild(this.tool,s);break}this.onApply?.(n,this.tool,i),this.cancel()}key(t){if(t==="Escape")return this.back();if(this.phase===2&&(t==="ArrowUp"||t==="ArrowDown"))return this.wheel+=(t==="ArrowUp"?1:-1)*(this.input.key("ShiftLeft","ShiftRight")?5:1),!0;if(t==="Enter"&&this.phase===2)return this.apply(),!0;if(t==="KeyR"&&this.def?.how==="works"&&this.phase===0)return this.turn=this.turn+(this.input.key("ShiftLeft","ShiftRight")?3:1)&3,!0;if(t==="Digit0"||t==="Numpad0"||t==="Backquote"||t==="Backspace")return this.phase===0&&this.tool==="none"&&this.group<0?!1:(this.openGroup(-1),!0);const e=/^(?:Digit|Numpad)([1-9])$/.exec(t);if(!e)return!1;const n=Number(e[1])-1;if(this.group<0)return n>=Ti.length?!1:(this.openGroup(n),!0);const i=Ti[this.group].tools;return n<i.length&&this.tool!==i[n].id?this.setTool(i[n].id):n===i.length&&Ti[this.group].material&&this.phase===0&&(this.fine=!this.fine),!0}worksShapes(t,e,n,i,s){const o=[],a=i?t.h:js,l=i?t.y:t.y+tr,c=t.bad,h=c.length>0&&c.length<t.sx*t.sz*2;if(h?o.push({x:t.x,y:l,z:t.z,sx:t.sx,sy:a,sz:t.sz,tint:[Vc[0],Vc[1],Vc[2],i?.08:.14]}):o.push({x:t.x,y:l,z:t.z,sx:t.sx,sy:a,sz:t.sz,tint:[s[0],s[1],s[2],i?.13:.24]}),h){let _=0;for(;_<c.length&&o.length<300;){const y=c[_],b=c[_+1];let w=1;for(;_+w*2<c.length&&c[_+w*2+1]===b&&c[_+w*2]===y+w;)w++;o.push({x:y,y:t.y+tr*3,z:b,sx:w,sy:js,sz:1,tint:[Js[0],Js[1],Js[2],.5]}),_+=w*2}}const u=e>=2?t.sx:t.sz,f=n==="market"?hn.gap:n==="yard"?1.24:u,d=(u-f)/2,p=.16,g=t.y+tr*2,m=i?Math.min(t.h,2):js,v=[Math.min(1,s[0]+.3),Math.min(1,s[1]+.3),Math.min(1,s[2]+.3),.55];return e===0?o.push({x:t.x+t.sx-p,y:g,z:t.z+d,sx:p,sy:m,sz:f,tint:v}):e===1?o.push({x:t.x,y:g,z:t.z+d,sx:p,sy:m,sz:f,tint:v}):e===2?o.push({x:t.x+d,y:g,z:t.z+t.sz-p,sx:f,sy:m,sz:p,tint:v}):o.push({x:t.x+d,y:g,z:t.z,sx:f,sy:m,sz:p,tint:v}),o}update(){const t=Ys(this.tool),e=this.input.over||this.input.locked;if(!t){this.actors.setPreview([],0,0,0),this.hover=e?this.pick():null,this.thing=e?this.find(this.hover):null,this.label="",this.tip="";return}this.thing=null;const[n,i,s]=t.colour;if(this.phase===0){const d=e?this.pick():null;if(this.hover=d,this.label="",this.tip="",!d){this.actors.setPreview([],0,0,0);return}if(!this.begins(d)){this.actors.setPreview([qo(d.nx,d.ny,d.nz,d.x,d.y,d.z,d.x,d.y,d.z)],.5,.5,.5,.12);return}if(t.how==="works"){const p=this.frontDir(),{site:g}=this.setDown(t.struct,d,p),m=zn[t.struct];this.label=g.why?`${t.name} · ${g.why}`:`${t.name} · ${m.w} wide × ${m.d} deep × ${m.h} high`,this.tip=g.why?"":"Click to set it down · then the wheel turns it",this.actors.setPreview(this.worksShapes(g,p,t.struct,!1,g.why?Js:na),n,i,s,.24);return}if(t.how==="area"){const p=this.tree;p&&!this.game.fells.has(rt(p.x,p.y,p.z))?(this.label=`${t.name} · ${Ir.wood} wood`,this.tip="Click to mark this tree · or drag across the ground for all that stand there",this.actors.setPreview(this.trees(p.x,p.z,p.x,p.z),n,i,s,.2)):(p&&(this.label=`${t.name} · this one is marked already`),this.actors.setPreview([qo(0,1,0,d.x,d.y,d.z,d.x,d.y,d.z)],n,i,s,.26));return}if(this.tool==="bigpillar"){const p=this.quad(d),g=this.quadOk(p.x,d.y+1,p.z);g||(this.label="Great pillar · it wants a clear, level floor two cells by two"),this.actors.setPreview([qo(0,1,0,p.x,d.y,p.z,p.x+1,d.y,p.z+1)],g?n:Js[0],g?i:Js[1],g?s:Js[2],.26);return}this.actors.setPreview([qo(d.nx,d.ny,d.nz,d.x,d.y,d.z,d.x,d.y,d.z)],n,i,s,.26);return}const o=this.anchor;if(!o)return;if(this.phase===1){if(this.input.down[0])t.how==="area"?(this.dragged||(this.ray(),(Math.hypot(this.input.x-this.px,this.input.y-this.py)>6||this.dir.angleTo(this.pdir)>.012)&&(this.dragged=!0)),this.dragged&&this.dragTo()):t.how!=="pillar"&&this.dragTo();else if(this.release(0),this.phase===0)return}if(this.phase===1){this.work();const d=Math.min(o.x,this.cx),p=Math.max(o.x,this.cx),g=Math.min(o.y,this.cy),m=Math.max(o.y,this.cy),v=Math.min(o.z,this.cz),_=Math.max(o.z,this.cz),y=this.tool==="bigpillar"?qo(0,1,0,this.cx,o.y,this.cz,this.cx+1,o.y,this.cz+1):qo(o.nx,o.ny,o.nz,d,g,v,p,m,_);if(t.how==="area"){const b=[{...y,tint:[n,i,s,.14]}];for(const w of this.trees(d,v,p,_))b.push(w);this.actors.setPreview(b,n,i,s,.22);return}this.actors.setPreview([y],n,i,s,.3);return}this.wheel-=this.input.notch*(this.input.key("ShiftLeft","ShiftRight")?5:1);const a=this.wheel<0?Math.ceil(this.wheel-.001):Math.floor(this.wheel+.001);if(t.how==="works"){this.depth=a;const{site:d,dir:p}=this.site(),g=zn[t.struct];this.label=d.why?`${t.name} · ${d.why}`:`${t.name} · ${g.w} wide × ${g.d} deep × ${g.h} high`,this.tip="Scroll, or press ↑ ↓, to turn it · click to build it there · right-click takes it back",this.actors.setPreview(this.worksShapes(d,p,t.struct,!0,d.why?Js:na),n,i,s,.2);return}const l=this.startDepth(),c=this.tool==="down"?-1:1,h=t.how==="both"?-nu:1,u=nu,f=l+a*c;this.depth=Ha(f,h,u),f<h&&(this.wheel=(h-l)*c),f>u&&(this.wheel=(u-l)*c),this.work(),this.actors.setPreview(this.boxes.map(lb),n,i,s,.17)}describe(){const t=this.thing;if(t?.trader)return t.trader.state===1?"A trader from the valley · click to trade":"A trader from the valley, on the road";if(t?.struct){const l=t.struct;if(l.kind==="furnace"){const c=l.mode===1,h=l.lit?`burning ${c?"rock into stone":"ore into iron"}`:l.on?`lit, and waiting for ${c?"rock":"ore"} and coal`:"banked",u=c?`${l.rock} rock, ${l.coal} coal, ${l.stone} stone`:`${l.ore} ore, ${l.coal} coal, ${l.iron} ${l.iron===1?"bar":"bars"}`;return`Furnace · ${h} · ${u} · click to see to it`}return l.kind==="bench"?"Workbench · click to say what is to be made":"Stockpile"}const e=this.hover;if(!e)return"";const n=e.id,i=dw[n&127]??(Ke(n)?"":"Rock"),s=et-e.y,o=s>0?`${s} below the gate`:s<0?`${-s} above the gate`:"level with the gate",a=this.game.world.dig.has(e.x,e.y,e.z)?" · marked":"";return`${i||"Open"} · ${o}${a}`}}const yc=["#6f6e6c","#1c1d22","#8a4a2c","#7b8390","#f6b21a","#8a6642","#e8842a","#ffd27a","#a5825a","#bdb7ab"],cb=[fe,Cn,sn,Wi,yn,Es,$i],hb=[Ds,gr,He],to=["rock","coal","ore","iron","gold","wood","torches","lanterns","ladders","stone"];function st(r,t="",e=""){const n=document.createElement(r);return t&&(n.className=t),e&&(n.textContent=e),n}class bn{constructor(t,e=!1){this.e=t,this.html=e}last="";set(t){t!==this.last&&(this.last=t,this.html?this.e.innerHTML=t:this.e.textContent=t)}}const yf=r=>r.map(([t,e])=>`${e} ${fw[t]}`).join(" · ");function ub(r,t){return r.piece?yf(Zo(r.piece,t?On:0))+(r.id==="bigpillar"?" a quarter":r.id==="stairs"?" a step":""):r.struct?yf(zn[r.struct].cost):""}const mp=`
<b>Out of doors</b> — <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Q</kbd><kbd>E</kbd> or right-drag turn and tilt · middle-drag slides the ground · wheel zooms to the cursor · bring the camera up close to the gate to go in - or, if the king walked out of a tunnel of his own, up close to that<br>
<b>Under the mountain</b> — you are the king: the mouse turns his head (click the view; <kbd>Esc</kbd> frees the mouse) · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk · <kbd>Shift</kbd> run · walk out of the gate, or of any tunnel that opens to the sky, to leave · <kbd>L</kbd> lantern<br>
<b>Tools</b> — a number opens a group, a number picks from it: <kbd>1</kbd><kbd>1</kbd> dig flat, <kbd>1</kbd><kbd>2</kbd> stairs up, <kbd>2</kbd><kbd>1</kbd> block, <kbd>2</kbd><kbd>4</kbd> stairs, <kbd>2</kbd><kbd>5</kbd> of rock or of stone, <kbd>3</kbd><kbd>4</kbd> stockpile … · <kbd>6</kbd> fell trees · <kbd>0</kbd> back to the groups · right-click one step back<br>
<b>Marking</b> — drag across a face and let go, then <b>scroll</b> or <kbd>↑</kbd><kbd>↓</kbd> for how far, and click · <kbd>Enter</kbd> also sets it, and welcomes one who knocks<br>
<b>Click</b> with nothing in hand: a furnace, to bank or light it and to have it burn ore into iron or rock into stone · a workbench, to order from it · a trader, to trade<br>
<kbd>G</kbd> shut or open the gate, with the king at it · <kbd>K</kbd> have the dwarfs keep it by night (raiders rob a market whose gate stands open) · <kbd>X</kbd> cut the mountain open to plan in · <kbd>Tab</kbd> king or camera · <kbd>P</kbd> pause · <kbd>-</kbd><kbd>=</kbd> speed`;class fb{constructor(t,e){this.root=t,this.link=e,this.says=st("div"),this.says.id="says",t.append(this.says);const n=st("div");n.id="top";const i=st("div");i.id="topr";const s=(H,pt)=>{const at=st("span","res"),Et=st("i");Et.style.background=yc[H];const re=st("b","","0");at.title=co[H],at.append(Et,re,st("span","",to[H])),pt.append(at),this.res[H]=new bn(re)},o=st("div","p");for(const H of cb)s(H,o);this.made=st("div","p"),this.made.title="Made at the workbench";for(const H of hb)s(H,this.made);n.append(o,this.made);const a=st("div","p stat"),l=st("button","","");this.folkN=new bn(l),l.title="Who is doing what",l.onclick=()=>{e.press(),this.folk.classList.toggle("hide"),this.menu.classList.add("hide")};const c=st("span");this.depth=new bn(c,!0),a.append(l,c);const h=st("div");h.id="botr",h.append(a);const u=st("div");u.id="botl";const f=st("div","p"),d=st("span","clock");this.clock=new bn(d,!0),f.append(d),u.append(f);const p=st("div","p");for(const[H,pt,at]of[[0,"❚❚","Pause (P)"],[1,"1×","Plain speed"],[2,"2×","Twice as fast"],[4,"4×","Four times as fast"]]){const Et=st("button","",pt);Et.title=at,Et.onclick=()=>{e.press(),e.setSpeed(H)},Et.dataset.n=String(H),this.speedBtns.push(Et),p.append(Et)}h.append(p);const g=st("div","p");this.camBtn=st("button"),this.camText=new bn(this.camBtn,!0),this.camBtn.onclick=()=>{e.press(),e.toggleCamera()},this.cutBox=st("span");const m=st("button");this.cutText=new bn(m,!0),m.title="Cut the mountain open at a level, to look in from above (X)",m.onclick=()=>{e.press(),e.setCut(e.cut===null?this.defaultCut():null)};const v=st("button","","▲"),_=st("button","","▼");v.title="Cut one level higher (PgUp)",_.title="Cut one level lower (PgDn)",v.onclick=H=>e.setCut((e.cut??this.defaultCut())+(H.shiftKey?10:1)),_.onclick=H=>e.setCut((e.cut??this.defaultCut())-(H.shiftKey?10:1)),this.cutBox.append(m,v,_),this.cutBox.style.display="inline-flex",this.cutBox.style.gap="4px";const y=st("button","","☰");y.title="Settings and help",y.onclick=()=>{e.press(),this.menu.classList.toggle("hide"),this.folk.classList.add("hide")},this.gateBtn=st("button"),this.gateText=new bn(this.gateBtn,!0),this.gateBtn.onclick=()=>{e.press(),e.toggleGate()},this.keepBtn=st("button"),this.keepText=new bn(this.keepBtn,!0),this.keepBtn.title="Have the dwarfs keep the gate (K): at nightfall the nearest of them runs to shut it, and one opens it at daybreak. Otherwise the king has to go there himself.",this.keepBtn.onclick=()=>{e.press(),e.toggleKeep()},f.append(this.gateBtn,this.keepBtn),g.append(this.camBtn,this.cutBox,y),i.append(g),t.append(n,i,h,u);const b=st("div","p");b.id="tools",this.toolRows=st("div","rows");const w=st("div","hint");this.hint=new bn(w),b.append(this.toolRows,w),t.append(b),this.guide=st("div","p"),this.guide.id="guide",this.guideText=new bn(this.guide,!0),this.warn=st("div","p hide"),this.warn.id="warn",this.warnText=new bn(this.warn),this.label=st("div","p hide"),this.label.id="label";const M=st("div","big"),x=st("div","small");this.labelBig=new bn(M),this.labelSmall=new bn(x),this.label.append(M,x),this.toasts=st("div"),this.toasts.id="toasts",t.append(this.guide,this.warn,this.label,this.toasts),this.knock=st("div","p hide"),this.knock.id="knock";const S=st("p");this.knockText=new bn(S,!0);const R=st("div","row"),E=st("button","on"),C=st("button","","Turn away");E.append("Welcome ",st("kbd","","Enter")),E.onclick=()=>{e.press(),e.game.answer(!0)},C.onclick=()=>{e.press(),e.game.answer(!1)},R.append(E,C);const L=st("div","bar");this.knockBar=st("i"),L.append(this.knockBar),this.knock.append(st("h3","","A knock at the gate"),S,R,L),t.append(this.knock),this.cross=st("div","hide"),this.cross.id="cross",this.look=st("div","p hide","Click the view to look round with the mouse"),this.look.id="look",t.append(this.cross,this.look),this.bench=st("div","p panel hide"),this.bench.id="bench",this.bench.append(this.panelHead("The workbench","The dwarfs make what plans call for by themselves. Ask here for more, to keep in the stores.")),Ai.forEach((H,pt)=>{const at=st("div","line"),Et=st("div","what");Et.append(st("b","",H.name),st("small","",`${yf(H.cost)} each`));const re=st("span","state");this.benchRows[pt]=new bn(re,!0);const kt=st("span","btns");for(const[Bt,Ot,zt]of[["−",-1,"One fewer"],["+1",1,"One more"],["+5",5,"Five more"]]){const ce=st("button","",Bt);ce.title=zt,ce.onclick=()=>{e.press(),e.game.order(H.out,Ot),this.slow=0},kt.append(ce)}at.append(Et,re,kt),this.bench.append(at)}),t.append(this.bench),this.forge=st("div","p panel hide"),this.forge.id="forge",this.forge.append(this.panelHead("The furnace","It burns coal: ore into bars of iron, or rock into stone - pale, and what the finer pieces are built of. The dwarfs see to it before any other work."));const P=st("div","have");this.forgeState=new bn(P,!0),this.forge.append(P);const U=(H,pt,at,Et)=>{const re=st("div","line"),kt=st("div","what");kt.append(st("b","",H),st("small","",pt));const Bt=st("span","btns");for(const[Ot,zt,ce]of Et){const le=st("button","",Ot);le.title=zt,le.onclick=()=>{e.press(),this.forgeOf&&ce(this.forgeOf),this.slow=0},at.push(le),Bt.append(le)}re.append(kt,Bt),this.forge.append(re)};U("The fire","lit, or banked to rest",this.forgeFire,[["Lit","Light it: it burns while it has coal and something to burn",H=>{H.on||e.game.toggleFurnace(H)}],["Banked","Bank the fire: nothing is burnt, and the dwarfs leave it be",H=>{H.on&&e.game.toggleFurnace(H)}]]),U("It burns","one or the other",this.forgeMode,[["Ore into iron",`One ore and one coal make a bar, every ${Ue.smelt} seconds`,H=>e.game.setFurnaceMode(H,0)],["Rock into stone",`One coal burns ${Ue.rockBatch} rock into ${Ue.rockBatch} stone, every ${Ue.smelt} seconds`,H=>e.game.setFurnaceMode(H,1)]]);const N=st("div","say hold");this.forgeHold=new bn(N,!0),this.forge.append(N),t.append(this.forge),this.trade=st("div","p panel hide"),this.trade.id="trade",this.trade.append(this.panelHead("The market","The traders take rock, coal and iron for gold, and sell cut wood."));const X=st("div","have");this.tradeHave=new bn(X,!0),this.trade.append(X),df.forEach((H,pt)=>{const at=st("div","line"),Et=st("div","what");Et.append(st("b","",`${H.n} ${to[H.give]}`),st("span","arrow","→"),st("b","",`${H.m} ${to[H.get]}`));const re=st("span","btns"),kt=[];for(const[Bt,Ot]of[["×1",1],["×5",5],["All",1e5]]){const zt=st("button","",Bt);zt.onclick=()=>{e.press();const ce=e.game.trade(pt,Ot);this.tradeSay.set(ce.done>0?`Done: ${H.n*ce.done} ${to[H.give]} for ${H.m*ce.done} ${to[H.get]}.${Ot<1e5&&ce.why?" "+ce.why+".":""}`:ce.why+"."),this.slow=0},kt.push(zt),re.append(zt)}this.tradeRows.push(kt),at.append(Et,re),this.trade.append(at)});const I=st("div","say");this.tradeSay=new bn(I),this.trade.append(I),t.append(this.trade),this.menu=st("div","p hide"),this.menu.id="menu",this.menu.append(st("h4","","Picture"));const q=st("div","row");for(const H of["low","medium","high"]){const pt=st("button","",H[0].toUpperCase()+H.slice(1));pt.onclick=()=>{e.press(),e.setQuality(H)},this.qBtns.set(H,pt),q.append(pt)}const Y=st("p");this.fps=new bn(Y),this.menu.append(q,st("p","","Low is meant for a laptop without a graphics card of its own."),Y),this.menu.append(st("h4","","Sound and light"));const J=st("div","row");this.soundBtn=st("button"),this.soundBtn.onclick=()=>e.setSound(!e.sound),this.lampBtn=st("button"),this.lampBtn.title="The lantern you carry under the mountain (L)",this.lampBtn.onclick=()=>e.setLamp(!e.lamp),J.append(this.soundBtn,this.lampBtn),this.menu.append(J),this.menu.append(st("h4","","Game"));const dt=st("div","row"),it=st("button","","Save now"),Mt=st("button","","New game");it.onclick=()=>{e.press(),e.save()},Mt.onclick=()=>{window.confirm("Leave this mountain and start a new one? The saved game is replaced.")&&e.newGame()},dt.append(it,Mt),this.menu.append(dt,st("p","","The game is kept in this browser, and saved by itself every minute.")),this.menu.append(st("h4","","Keys"));const K=st("p");K.innerHTML=mp,this.menu.append(K),t.append(this.menu),this.folk=st("div","p hide"),this.folk.id="folk";const ot=st("div");this.folkList=new bn(ot,!0),this.folk.append(st("h4","","The dwarfs"),ot),t.append(this.folk),t.addEventListener("click",H=>{const pt=H.target?.closest("button");pt&&pt.blur()})}res=[];made;folkN;depth;camBtn;camText;gateBtn;gateText;keepBtn;keepText;clock;look;cutBox;cutText;speedBtns=[];toolRows;toolBtns=new Map;hint;guide;guideText;warn;warnText;label;labelBig;labelSmall;toasts;knock;knockText;knockBar;cross;menu;folk;folkList;fps;qBtns=new Map;soundBtn;lampBtn;bench;benchRows=[];trade;tradeRows=[];tradeHave;tradeSay;forge;forgeOf=null;forgeState;forgeHold;forgeFire=[];forgeMode=[];says;bubbles=new Map;meters=new Map;title=null;slow=0;lastTool=null;lastGroup=-2;lastFine=!1;panelHead(t,e){const n=st("div","head"),i=st("button","x","✕");i.title="Close (Esc)",i.onclick=()=>{this.link.press(),this.closePanel()};const s=st("h3","",t);n.append(s,i);const o=st("div");return o.append(n,st("p","about",e)),o}drawTools(t){const e=this.toolRows;e.replaceChildren(),this.toolBtns.clear();const n=this.link.marker;if(t<0){Ti.forEach((o,a)=>{const l=st("button");l.append(st("kbd","",String(a+1)),st("span","",o.name),st("small","",o.tools.map(c=>c.name).join(" · "))),l.title=o.hint,l.onclick=()=>{this.link.press(),this.link.marker.openGroup(a)},e.append(l)});return}const i=Ti[t],s=st("button","back");if(s.append(st("kbd","","0"),st("span","",`‹ ${i.name}`)),s.title="Back to the groups (0, or right-click)",s.onclick=()=>{this.link.press(),this.link.marker.openGroup(-1)},e.append(s),i.tools.forEach((o,a)=>{const l=st("button");l.append(st("kbd","",String(a+1)),st("span","",o.name));const c=ub(o,!!i.material&&n.fine);c&&l.append(st("small","",c)),l.title=o.hint,l.onclick=()=>{this.link.press(),this.link.marker.setTool(o.id)},l.classList.toggle("on",n.tool===o.id),this.toolBtns.set(o.id,l),e.append(l)}),i.material){const o=st("button","of"+(n.fine?" fine":"")),a=st("i");a.style.background=yc[n.fine?Cn:fe];const l=st("span","",n.fine?"Of stone":"Of rock");l.prepend(a),o.append(st("kbd","",String(i.tools.length+1)),l,st("small","",n.fine?"pale and dressed · rock burnt in the furnace":"dark and rough · as it was dug")),o.title="What these are built of: rock as it was dug, or stone - rock that has been through the furnace. Press to change.",o.onclick=()=>{this.link.press(),n.fine=!n.fine},e.append(o)}}defaultCut(){return et+3}toast(t,e="",n=6){const i=st("div","p toast "+e,t);for(this.toasts.prepend(i);this.toasts.children.length>5;)this.toasts.lastChild?.remove();window.setTimeout(()=>i.classList.add("out"),n*1e3),window.setTimeout(()=>i.remove(),n*1e3+700)}sayings(t){const e=new Set;for(const n of t){e.add(n.id);let i=this.bubbles.get(n.id);i||(i={e:st("div","bubble"),text:""},this.says.append(i.e),this.bubbles.set(n.id,i)),i.text!==n.text&&(i.text=n.text,i.e.textContent=n.text),i.e.style.transform=`translate(${Math.round(n.x)}px, ${Math.round(n.y)}px) translate(-50%, -100%)`}for(const[n,i]of this.bubbles)e.has(n)||(i.e.remove(),this.bubbles.delete(n))}bars(t){if(t.length===0&&this.meters.size===0)return;const e=new Set;for(const n of t){e.add(n.id);let i=this.meters.get(n.id);if(!i){const o=st("div","meter"),a=st("i");o.append(a),this.says.append(o),i={e:o,fill:a,part:-1},this.meters.set(n.id,i)}const s=Math.round(Math.max(0,Math.min(1,n.part))*100);s!==i.part&&(i.part=s,i.fill.style.width=`${s}%`),i.e.style.transform=`translate(${Math.round(n.x)}px, ${Math.round(n.y)}px) translate(-50%, -50%)`}for(const[n,i]of this.meters)e.has(n)||(i.e.remove(),this.meters.delete(n))}openBench(){this.closePanel(),this.bench.classList.remove("hide"),this.slow=0}openTrade(){this.closePanel(),this.trade.classList.remove("hide"),this.tradeSay.set(""),this.slow=0}openFurnace(t){this.closePanel(),this.forgeOf=t,this.forge.classList.remove("hide"),this.slow=0}closePanel(){const t=this.panelOpen;return this.bench.classList.add("hide"),this.trade.classList.add("hide"),this.forge.classList.add("hide"),this.forgeOf=null,t}get panelOpen(){return!this.bench.classList.contains("hide")||!this.trade.classList.contains("hide")||!this.forge.classList.contains("hide")}showTitle(t,e,n){this.title?.remove();const i=this.title=st("div");i.id="title";const s=st("div","card");s.append(st("h1","","Dragon-sickness"),st("div","sub","dig deep · build under the mountain")),s.append(st("p","","Five dwarfs on the road, what they could carry, and a gate with nothing behind it but rock.")),s.append(st("p","","Mark out a tunnel and they will cut it. Leave pillars, or the roof comes down. Ten cells in, you go under the mountain yourself: as their king, on your own feet.")),e&&t===null&&s.append(st("p","small","The game saved here is from an earlier version and cannot be read: the dwarfs work by other rules now. This begins a new one."));const o=st("div","row");if(t!==null){const c=st("button","on","Go on");c.title="Saved "+new Date(t).toLocaleString(),c.onclick=()=>this.closeTitle(()=>n(!0)),o.append(c)}const a=st("button",t===null?"on":"",t===null?"Begin":"New mountain");a.onclick=()=>{t!==null&&!window.confirm("Start a new mountain? The saved game is replaced once the new one is saved.")||this.closeTitle(()=>n(!1))},o.append(a),s.append(o);const l=st("div","keys");l.innerHTML=mp,s.append(l),i.append(s),this.root.append(i)}closeTitle(t){this.title?.remove(),this.title=null,t()}get titleOpen(){return this.title!==null}nextStep(t){const e=this.link,n=i=>{for(const s of t.structs.values())if(s.kind===i)return!0;return!1};return t.dug===0&&t.world.dig.total===0?"Press <kbd>1</kbd> for <em>Dig</em>, then <kbd>1</kbd> for <em>Flat</em>, and drag across the rock inside the gate. Let go, <em>scroll</em> (or press <kbd>↑</kbd>) for depth, and click.":t.unlocked?e.seenInside?e.mode==="king"&&t.time<400&&t.builds.size===0&&t.lights.size===0?"You are the king. Mark work as before; <em>walk out of doors</em> to look from outside again.":t.dug>40&&t.piles.size===0&&!n("yard")?"What is dug lies where it was set down. A <em>Stockpile</em> under the mountain gathers it: <em>Construct</em> <kbd>3</kbd>, then <kbd>4</kbd>, on a floor four cells by four.":t.lights.size===0&&t.builds.size===0&&t.total[Ds]>0?"It is dark in there, and you have torches: <em>Place</em> <kbd>4</kbd>, <em>Torch</em> <kbd>1</kbd>, and click a wall.":!n("bench")&&t.dug>90?"A <em>Workbench</em> — <kbd>3</kbd>, then <kbd>1</kbd> — makes torches and lanterns of iron, and ladders of wood.":!n("furnace")&&t.total[Wi]>0?"There is ore in the stores. A <em>Furnace</em> — <kbd>3</kbd>, then <kbd>2</kbd> — makes iron of ore and coal.":t.total[$i]<4&&t.felled===0&&t.fells.size===0&&t.dug>120?"Wood comes from the trees out of doors: <em>Gather</em> <kbd>6</kbd>, then click a tree or drag across a stand of them.":!t.market&&t.total[fe]>=150?"Rock to spare? A <em>Market</em> — <kbd>3</kbd>, then <kbd>3</kbd>, in a hall dug for it under the mountain, 20 by 20 and 5 high — brings traders who pay gold for it, and sell wood.":"":"The way in is open. Bring the camera up close to the gate, or press <kbd>Tab</kbd>: you go in as the king.":`The dwarfs are cutting. <em>${Math.min(10,t.reach)} of 10</em> cells in — then you can go inside.`}update(t){const e=this.link,n=e.game,i=e.marker,s=i.label,o=i.tool==="none"||i.phase===0&&!i.tip?i.describe():i.tip;if(this.labelBig.set(s),this.labelSmall.set(o),this.label.classList.toggle("hide",!s&&!o),this.cross.classList.toggle("hide",!e.locked),this.look.classList.toggle("hide",!(e.mode==="king"&&!e.locked&&e.canLock&&!this.titleOpen&&!this.panelOpen)),(i.group!==this.lastGroup||i.fine!==this.lastFine)&&(this.lastGroup=i.group,this.lastFine=i.fine,this.lastTool=null,this.drawTools(i.group)),i.tool!==this.lastTool){this.lastTool=i.tool;for(const[g,m]of this.toolBtns)m.classList.toggle("on",g===i.tool);this.hint.set(i.def?.hint??(i.group>=0?Ti[i.group].hint+" Press a number to take a tool in hand.":"Press a number to open a group of tools. With nothing in hand, click a furnace, a workbench or a trader."))}if(n.knocking&&(this.knockBar.style.width=`${Math.max(0,n.knockTime/Gt.knockWait*100)}%`),this.slow-=t,this.slow>0)return;this.slow=.2;for(let g=0;g<Ce;g++)this.res[g].set(String(n.total[g]));this.made.classList.toggle("hide",!n.hasBench&&n.total[Ds]+n.total[gr]+n.total[He]===0),this.folkN.set(`${n.dwarfs.length} / ${Gt.max} dwarfs`),this.depth.set(`<span>deepest</span><b>${n.deepest}</b>`);for(const g of this.speedBtns)g.classList.toggle("on",Number(g.dataset.n)===e.speed);this.camBtn.disabled=!n.unlocked,this.camText.set(n.unlocked?e.mode==="orbit"?"Be the king <kbd>Tab</kbd>":"Camera <kbd>Tab</kbd>":`🔒 Go inside · ${Math.min(10,n.reach)}/10`),this.camBtn.title=n.unlocked?"Change between the camera and the king, wherever he stands (Tab)":"Opens when the dwarfs have dug ten cells into the mountain",this.gateText.set(n.gateShut?"Open the gate <kbd>G</kbd>":"Shut the gate <kbd>G</kbd>");const a=n.kingAtGate;this.gateBtn.classList.toggle("far",!a),this.gateBtn.title=a?"Shut the gate, or open it (G). The dwarfs push through it either way; daylight, the king, traders and raiders do not.":"The king has to be at the gate to shut it or open it (G).",this.keepText.set(n.gateKept?"Gate kept by night <kbd>K</kbd>":"Gate not kept <kbd>K</kbd>"),this.keepBtn.classList.toggle("on",n.gateKept);const l=n.night,c=l?(n.hour-Xi.light)/(1-Xi.light):n.hour/Xi.light,h=Math.max(0,Math.ceil(((l?1:Xi.light)-n.hour)*Xi.len/60));this.clock.set(`<span title="${l?`Night ${n.days+1}: day breaks in about ${h} min`:`Day ${n.days+1}: night falls in about ${h} min`}">${l?"☾":"☀"} ${l?"Night":"Day"} ${n.days+1}<i style="--p:${Math.round(c*100)}%"></i></span>`),this.cutBox.style.display=e.mode==="orbit"?"inline-flex":"none";const u=e.cut;this.cutText.set(u===null?"Cut open <kbd>X</kbd>":`Cut at ${u-1-et>=0?"+":"−"}${Math.abs(u-1-et)}`);const f=this.nextStep(n);this.guideText.set(f),this.guide.classList.toggle("hide",!f||this.titleOpen);const d=n.baffled,p=n.lacking;if(this.warn.classList.toggle("hide",d===0&&p===0),p!==0){const g=[];for(let v=0;v<Ce;v++)p&1<<v&&g.push(co[v].toLowerCase());const m=g.length>1?`${g.slice(0,-1).join(", ")} and ${g[g.length-1]}`:g[0];this.warnText.set(`What is planned waits for ${m}: there is not enough of it.`)}else d>0&&this.warnText.set(`${d} ${d===1?"dwarf finds":"dwarfs find"} no way to what is marked or planned. They reach only a cell from where they stand, and two up: give them steps, a ladder (4, then 3), or a way round.`);this.knock.classList.toggle("hide",!n.knocking),n.knocking&&n.visitor&&this.knockText.set(`<b>${n.visitor.name}</b> has come up the road and asks to join you.`);for(const[g,m]of this.qBtns)m.classList.toggle("on",g===e.quality);if(this.soundBtn.textContent=e.sound?"Sound: on":"Sound: off",this.lampBtn.textContent=e.lamp?"Your lantern: lit":"Your lantern: out",this.menu.classList.contains("hide")||this.fps.set(`${Math.round(e.fps)} frames a second`),this.folk.classList.contains("hide")||this.folkList.set(n.dwarfs.map(g=>`<div><b>${g.name}</b><span>${n.describe(g)}${g.load>0?" · carrying "+g.load:""}</span></div>`).join("")),this.bench.classList.contains("hide")||(n.hasBench||this.bench.classList.add("hide"),Ai.forEach((g,m)=>{const v=n.craftWant(m),_=n.orders[g.out];this.benchRows[m].set(`<b>${n.total[g.out]}</b> in store${v>0?` · <em>${v}</em> to make`:""}${_>0?` (${_} asked for)`:""}`)})),!this.forge.classList.contains("hide")){const g=this.forgeOf;if(!g||n.structs.get(g.id)!==g||!g.built||g.remove)this.closePanel();else{const m=g.mode===1,v=m?g.rock:g.ore,_=m?g.stone:g.iron,y=Math.max(1,Math.ceil(Ue.smelt-g.t)),b=v===0&&g.coal===0?`${m?"rock":"ore"} and coal`:v===0?m?"rock":"ore":"coal";this.forgeState.set(g.on?g.lit?`<span class="who"><b class="lit">Burning.</b> ${m?`${Math.min(Ue.rockBatch,g.rock)} stone`:"A bar of iron"} in ${y} s.</span>`:_>=Ue.plate?'<span class="who">Lit, but its plate is full: it waits to be cleared.</span>':`<span class="who">Lit, and waiting for ${b}.</span>`:'<span class="who">Banked: the fire is covered, and nothing is burnt.</span>'),this.forgeFire[0].classList.toggle("on",g.on),this.forgeFire[1].classList.toggle("on",!g.on),this.forgeMode[0].classList.toggle("on",!m),this.forgeMode[1].classList.toggle("on",m);const w=(M,x,S)=>`<span class="res${x===0?" none":""}"><i style="background:${yc[M]}"></i><b>${x}</b>${S>0?`/${S}`:""} ${to[M]}</span>`;this.forgeHold.set(`<div class="row"><em>In it</em>${w(sn,g.coal,Ue.hopper)}${w(Wi,g.ore,Ue.hopper)}${w(fe,g.rock,Ue.rockHopper)}</div><div class="row"><em>On its plate</em>${w(yn,g.iron,0)}${w(Cn,g.stone,0)}</div>`)}}if(!this.trade.classList.contains("hide")){const g=n.traders.filter(m=>m.state===1).length;this.tradeHave.set([fe,sn,yn,Es,$i].map(m=>`<span class="res"><i style="background:${yc[m]}"></i><b>${n.total[m]}</b> ${to[m]}</span>`).join("")+`<div class="who">${g===0?"No trader is at a table just now.":g===1?"One trader is at a table.":`${g} traders are at their tables.`}</div>`),df.forEach((m,v)=>{const _=g>0&&n.spare(m.give)>=m.n;for(const y of this.tradeRows[v])y.disabled=!_})}}}class db{constructor(t){this.el=t;const e=n=>{const i=n.target;return!!i&&(i.tagName==="INPUT"||i.tagName==="TEXTAREA"||i.tagName==="SELECT")};window.addEventListener("keydown",n=>{e(n)||((n.code==="Tab"||n.code==="Space"||n.code==="Enter"||n.code==="NumpadEnter"||n.code==="Backspace"||n.code.startsWith("Arrow")||n.code==="PageUp"||n.code==="PageDown")&&n.preventDefault(),n.repeat?(n.code==="PageUp"||n.code==="PageDown"||n.code==="BracketLeft"||n.code==="BracketRight"||n.code==="ArrowUp"||n.code==="ArrowDown")&&this.onKey?.(n.code,n):(this.keys.add(n.code),this.onKey?.(n.code,n)))}),window.addEventListener("keyup",n=>this.keys.delete(n.code)),window.addEventListener("blur",()=>{this.keys.clear(),this.down.fill(!1)}),window.addEventListener("pointermove",n=>{const i=t.getBoundingClientRect();if(this.locked)Math.abs(n.movementX)<400&&Math.abs(n.movementY)<400&&(this.dx+=n.movementX,this.dy+=n.movementY),this.x=i.width/2,this.y=i.height/2;else{const s=n.clientX-i.left,o=n.clientY-i.top;this.dx+=s-this.x,this.dy+=o-this.y,this.x=s,this.y=o}this.over=n.target===t||this.locked}),t.addEventListener("pointerleave",()=>this.over=!1),t.addEventListener("pointerdown",n=>{if(n.button>2)return;const i=t.getBoundingClientRect();this.locked||(this.x=n.clientX-i.left,this.y=n.clientY-i.top),this.over=!0,this.down[n.button]=!0;try{t.setPointerCapture(n.pointerId)}catch{}this.onPress?.(n.button),n.preventDefault()}),t.addEventListener("pointerup",n=>{n.button>2||(this.down[n.button]=!1,this.onRelease?.(n.button))}),t.addEventListener("pointercancel",()=>this.down.fill(!1)),t.addEventListener("contextmenu",n=>n.preventDefault()),t.addEventListener("wheel",n=>{this.wheel+=Math.sign(n.deltaY)*Math.min(3,Math.max(1,Math.abs(n.deltaY)/100));const i=n.deltaMode===1?n.deltaY*33:n.deltaMode===2?n.deltaY*100:n.deltaY;this.notch+=Math.abs(i)>=50?Math.sign(i):i/100,n.preventDefault()},{passive:!1}),document.addEventListener("pointerlockchange",()=>{this.locked=document.pointerLockElement===t,this.locked&&(this.refusals=0)}),document.addEventListener("pointerlockerror",()=>{this.refusals++})}keys=new Set;x=0;y=0;dx=0;dy=0;wheel=0;notch=0;down=[!1,!1,!1];over=!1;locked=!1;refusals=0;get lockFailed(){return this.refusals>=3}onPress=null;onRelease=null;onKey=null;key(...t){for(const e of t)if(this.keys.has(e))return!0;return!1}lock(t){if(t&&!this.locked)try{this.el.requestPointerLock()?.catch?.(()=>{})}catch{this.refusals=3}else!t&&this.locked&&document.exitPointerLock()}endFrame(){this.dx=0,this.dy=0,this.wheel=0,this.notch=0}}const Oe=new URLSearchParams(location.search),Ts=document.getElementById("view"),Vf=document.getElementById("ui");function pb(){const r={quality:"medium",sound:!0,lamp:!0};try{const e=JSON.parse(localStorage.getItem("dragon-sickness-prefs")??"{}");(e.quality==="low"||e.quality==="medium"||e.quality==="high")&&(r.quality=e.quality),typeof e.sound=="boolean"&&(r.sound=e.sound),typeof e.lamp=="boolean"&&(r.lamp=e.lamp)}catch{}const t=Oe.get("quality");return(t==="low"||t==="medium"||t==="high")&&(r.quality=t),r}const er=pb();function yu(){try{localStorage.setItem("dragon-sickness-prefs",JSON.stringify(er))}catch{}}const We=new X2(Ts,er.quality),Bn=new db(Ts),Ne=new uw;Ne.on=er.sound;const _e=new T2,qn=new I2,Wf=Oe.has("nolock");let Qt=new Gf(Number(Oe.get("seed")??7)),xi=new Hf(Qt.world,oa(),We.def.detail),ls=new Im(Qt.world),Rn=new qm(Qt,ls,We.camera,Bn,Ts);We.scene.add(xi.group,ls.group);let Ym=1,wu=0,gp=!1;const Ft={game:Qt,marker:Rn,mode:"orbit",cut:null,speed:1,quality:er.quality,sound:er.sound,lamp:er.lamp,locked:!1,canLock:!Wf,seenInside:!1,fps:60,setSpeed(r){r>0&&(Ym=r),Ft.speed=r},toggleCamera:$f,toggleGate:Kf,toggleKeep:Qm,setCut:ci,setQuality(r){er.quality=Ft.quality=r,yu(),We.setQuality(r),mb()},setSound(r){er.sound=Ft.sound=r,yu(),Ne.start(),Ne.setOn(r)},setLamp(r){er.lamp=Ft.lamp=r,yu()},save(){qf(!0)},newGame(){ib().then(()=>{Km(new Gf(Math.floor(Math.random()*1e9)),null),Yt.toast("A new mountain.","good")})},press(){Ne.start(),Ne.click()}},Yt=new fb(Vf,Ft);function $m(){Rn.onApply=(r,t,e)=>{r>0?Ne.click():e?Yt.toast(e+".","bad",4):t!=="none"&&Yt.toast(t==="cancel"?"Nothing there to take back.":"Nothing there that this can be done to.","",3)}}$m();function mb(){We.scene.remove(xi.group),xi.dispose(),xi=new Hf(Qt.world,oa(),We.def.detail),xi.setCut(Ft.cut),We.scene.add(xi.group);for(const r of Qt.world.chunks)r&&Qt.world.dirty.add(r.index)}function Xf(){_e.jump(At+.5,et,ne+9.5,17),_e.face(.34,.2),_e.settle(Qt.world,null)}function Km(r,t){We.scene.remove(xi.group,ls.group),xi.dispose(),Qt=r,xi=new Hf(r.world,oa(),We.def.detail),ls=new Im(r.world),Rn=new qm(r,ls,We.camera,Bn,Ts),We.scene.add(xi.group,ls.group),We.lamps.setWorld(r.world),We.setLand(r.world.gen),Ft.game=r,Ft.marker=Rn,$m();for(const e of r.world.chunks)e&&r.world.dirty.add(e.index);if(Fn=null,Bn.lock(!1),Yt.closePanel(),Ft.mode="orbit",Ft.seenInside=!1,Ni=null,ci(null),Xf(),qn.take(r.king,r.world),t){Ft.seenInside=t.seenInside;const e=t.orbit;_e.jump(e[0],e[1],e[2],e[5]),_e.face(e[3],e[4]),qn.pitch=t.pitch,t.mode==="king"&&r.unlocked?Ft.mode="king":(ci(t.cut),t.mouth&&t.mouth.length===2&&(Ni={x:t.mouth[0],z:t.mouth[1]}))}}function gb(){return{mode:Ft.mode,cut:Ft.cut,orbit:[_e.target.x,_e.target.y,_e.target.z,_e.yaw,_e.pitch,_e.dist],pitch:qn.pitch,seenInside:Ft.seenInside,mouth:Ni&&Ft.mode==="orbit"?[Ni.x,Ni.z]:null}}const vb=!Oe.has("play")&&!Oe.has("demo");let vp=!1;async function qf(r){if(!vb&&!r)return;const t=await j2(Qt,gb());t&&r&&Yt.toast("Saved.","good",2.5),!t&&(r||!vp)&&Yt.toast("This browser would not keep the game.","bad"),vp=!t}function ci(r){const t=r===null?null:Math.max(3,Math.min(Pe,Math.round(r)));Ft.cut=t,Rn.cut=t,ls.cut=t,xi.setCut(t)}let Fn=null,ol=0,xp=!1,Ni=null,_p=-100;function Yf(r){if(!Ni)return!0;const t=_e.target,e=Qt.king,n=Math.min(Math.hypot(t.x-Ni.x,t.z-Ni.z),Math.hypot(t.x-e.x,t.z-e.z));return r?n<tu.near&&_e.dist<tu.zoom:n<tu.tab}function Mp(r){const t=performance.now()/1e3;t-_p<6||(_p=t,Yt.toast(r,"",7))}const gs=new B,Yo=new xo,yp=new B;function pa(r,t=null){const e=We.camera;Fn={t:0,dur:r,pos:e.position.clone(),quat:e.quaternion.clone(),then:t}}const oh=document.createElement("div");oh.id="shade";Vf.append(oh);function Zm(r){oh.classList.add("on"),window.setTimeout(()=>{r(),oh.classList.remove("on")},170)}function Jm(){const r=Qt.king;return Math.hypot(r.x-Mi,r.z-xh)<3.5&&Math.abs(r.y-et)<1.5}function ah(r){if(!Qt.unlocked||Ft.mode==="king"||Fn)return;const t=Qt.world,e=Qt.king;if(Ni){if(r){Mp("The king is not at the gate. He waits in the mouth of the tunnel he walked out of: bring the camera up close to it.");return}if(!Yf(!1)){Mp("The king waits in the mouth of the tunnel he walked out of. Bring the camera up close to it to be him again.");return}}Rn.cancel(),Yt.closePanel();const n=r||Ft.cut===null&&Jm(),i=()=>{n&&(e.x=Mi,e.y=et,e.z=xh,e.face=0),qn.take(e,t),Ft.mode="king",Ft.seenInside=!0,Ni=null},s=We.camera.position,o=e.x-s.x,a=e.y+sh-s.y,l=e.z-s.z,c=Math.hypot(o,a,l),h=!n&&Ft.cut===null&&c>.6&&c<70&&!t.raycast(s.x,s.y,s.z,o/c,a/c,l/c,c-.7);n?(i(),pa(.95)):h?(i(),pa(Math.max(.8,Math.min(1.6,.6+c/40)))):Ft.cut!==null&&e.y+sh<Ft.cut?(i(),pa(.6,()=>ci(null))):Zm(()=>{i(),ci(null)}),Wf||Bn.lock(!0)}function lh(r,t=!1){if(Ft.mode!=="king"||Fn)return;const e=Qt.world,n=Qt.king;if(qn.leave(n),Bn.lock(!1),Rn.cancel(),Yt.closePanel(),Ft.mode="orbit",t){const i=-Math.sin(qn.yaw),s=-Math.cos(qn.yaw),o=_e.nearest(e,n.x+i*4,n.z+s*4)??{x:Mi,z:ne+8};let a=o.x-n.x,l=o.z-n.z;const c=Math.hypot(a,l);c<2.5?(a=i,l=s):(a/=c,l/=c);const h=n.y-et;_e.face(Math.atan2(a,l),h>8?Math.max(-.9,.2-Math.atan2(h,c+12)):.32),_e.jump(o.x,et,o.z,12),_e.settle(e,null),ci(null),ol=1.6,Ni={x:o.x,z:o.z},pa(Math.min(2.2,1+c/50)),xp||(xp=!0,Yt.toast("Out of doors the king stays where he is, and the camera goes on. Bring it back up close to him to be him again.","",8))}else if(r||Jm()){let i=qn.yaw-Math.PI;i=Math.atan2(Math.sin(i),Math.cos(i)),i=Math.PI+Math.max(-.75,Math.min(.75,i));const s=-Math.sin(i);_e.face(i,.3),_e.jump(Math.max(Mi-5,Math.min(Mi+5,Mi+s*8)),et,ne+8.6,8),ci(null),ol=1.6,pa(1)}else N2(e,n.x,n.y,n.z)?(_e.jump(n.x,n.y,n.z,20),_e.face(_e.yaw,Math.max(_e.pitch,.95)),ci(Math.floor(n.y)+3),pa(.6)):Zm(()=>{Xf(),ci(null)})}function $f(){Qt.unlocked&&(Ft.mode==="orbit"?ah(!1):lh(!1))}function Kf(){Qt.workGate()||Yt.toast(Ft.mode==="king"?"The king is not at the gate. He has to go there to shut it or open it - or have the dwarfs keep it (K).":"The king stands too far from the gate to shut it or open it. Be the king (Tab) and go there - or have the dwarfs keep it (K).","bad",7)}function Qm(){Qt.keepGate(!Qt.gateKept),Yt.toast(Qt.gateKept?"The dwarfs keep the gate: at nightfall the nearest of them runs to shut it, and one opens it at daybreak.":"Nobody keeps the gate: it is as the king leaves it.","",7)}function wp(){Bn.lock(!1)}function xb(){const r=Rn.thing;if(!r)return!1;if(r.trader)return r.trader.state===1?(Yt.openTrade(),wp()):Yt.toast(r.trader.state===0?"That trader is still on the way to a table.":"That trader has packed up and is going home.","",3),Ne.click(),!0;const t=r.struct;if(!t)return!1;if(t.kind==="furnace")Yt.openFurnace(t);else if(t.kind==="bench")Yt.openBench();else return!1;return wp(),Ne.click(),!0}Bn.onPress=r=>{if(Ne.start(),!Yt.titleOpen){if(Ft.mode==="king"&&!Bn.locked&&!Wf&&!Bn.lockFailed&&r===0&&Rn.phase===0){Yt.closePanel(),Bn.lock(!0);return}r===0&&Rn.tool==="none"&&xb()||Rn.press(r)}};Bn.onRelease=r=>{Yt.titleOpen||Rn.release(r)};Bn.onKey=(r,t)=>{if(Yt.titleOpen)return;Ne.start();const e=r==="NumpadEnter"?"Enter":r;if(e==="Escape"&&Yt.closePanel()||Rn.key(e))return;const n=t.shiftKey?10:1;switch(e){case"Enter":Qt.knocking&&Qt.answer(!0);break;case"Tab":$f();break;case"KeyX":Ft.mode==="orbit"&&ci(Ft.cut===null?et+3:null);break;case"PageUp":case"BracketRight":Ft.mode==="orbit"&&ci((Ft.cut??et+3)+n);break;case"PageDown":case"BracketLeft":Ft.mode==="orbit"&&ci((Ft.cut??et+3)-n);break;case"KeyP":Ft.setSpeed(Ft.speed===0?Ym:0);break;case"Minus":case"NumpadSubtract":Ft.setSpeed(Ft.speed>=4?2:1);break;case"Equal":case"NumpadAdd":Ft.setSpeed(Ft.speed<=1?2:4);break;case"KeyG":Kf();break;case"KeyK":Qm();break;case"KeyL":Ft.setLamp(!Ft.lamp);break}};let bp=-100,Sp=-100;function $s(r,t,e){const n=Ft.mode==="king"?qn.pos:_e.target,i=Math.hypot(r+.5-n.x,t+.5-n.y,e+.5-n.z)+(Ft.mode==="orbit"?_e.dist*.35:0);return Math.max(0,1-i/46)}function _b(r){switch(r.type){case"dig":Ne.pick($s(r.x,r.y,r.z));break;case"built":Ne.place($s(r.x,r.y,r.z));break;case"fall":r.first&&(Ne.rumble($s(r.x,r.y,r.z)),Qt.time-bp>12&&(bp=Qt.time,Yt.toast("The roof is coming down! Rock needs something under it within four cells: leave walls, or build pillars.","bad",9)));break;case"land":Ne.thud($s(r.x,r.y,r.z));break;case"cavern":Ne.chime(),Yt.toast("The dwarfs have broken through into a cavern.","good");break;case"knock":Ne.knock();break;case"join":Ne.chime(),Yt.toast(`${r.name} has joined you.`,"good");break;case"left":Yt.toast(`${r.name} has gone back down the road.`);break;case"unlock":Ne.chime(),Yt.toast("Ten cells in: you can go inside. Bring the camera up close to the gate, or press Tab.","good",10);break;case"gate":if(Ne.thud($s(At,et,ne)*.9+.1),r.by==="raiders")break;r.by?Yt.toast(r.shut?`${r.by} has shut the gate for the night.`:`${r.by} has opened the gate: it is day.`,"",5):Yt.toast(r.shut?"The gate is shut. The dwarfs still push through it; nobody else comes in or goes out.":"The gate stands open.","",4);break;case"dusk":r.market?(Ne.warn(),Yt.toast(Qt.gateShut?"Night falls. There are those who rob markets by night: the gate is shut, and should stay so until morning.":r.kept?"Night falls, and there are those who rob markets by night. A dwarf is running to shut the gate.":"Night falls, and there are those who rob markets by night. Shut the gate (G, at the gate) - or have the dwarfs keep it (K).",Qt.gateShut?"":"bad",10)):Yt.toast("Night falls.","",4);break;case"dawn":Yt.toast(r.robbed?"Day breaks. No trader will come today: word of the robbery has gone down the valley.":"Day breaks.",r.robbed?"bad":"",r.robbed?9:4);break;case"raid":r.what==="come"?(Ne.warn(),Yt.toast(Qt.gateShut?"Raiders are coming up the road. The gate is shut.":"Raiders are coming up the road - and the gate stands open!","bad",9)):r.what==="shut"?Yt.toast("The raiders stand before a shut gate.","",6):r.what==="in"?(Ne.warn(),Yt.toast("The raiders are in at the gate, and making for the market!","bad",8)):r.what==="robbed"?Yt.toast("The market has been robbed. The traders have fled, and none will come tomorrow.","bad",10):r.what==="opened"?Yt.toast("The raiders have thrown the gate open on their way out.","bad",7):Yt.toast("The raiders have gone off empty-handed.","good",7);break;case"smelt":Ne.hiss(.35);break;case"works":{Ne.place(Math.max(.4,$s(r.x,r.y,r.z)));const t={yard:"A stockpile is fenced and ready: what lies about is carried into it.",bench:"The workbench is built. Click it, with nothing in hand, to order torches, lanterns and ladders.",furnace:"The furnace is built. It burns by itself when it has ore and coal; click it to bank it."};t[r.kind]&&Yt.toast(t[r.kind],"good",8);break}case"razed":Yt.toast(`The ${zn[r.kind].name.toLowerCase()} has been taken down.`,"",4);break;case"furnace":Ne.hiss(Math.max(.3,$s(r.x,r.y,r.z))),r.what==="mode"?Yt.toast(r.mode?"The furnace is set to burn rock into stone.":"The furnace is set to smelt ore into iron.","",4):Yt.toast(r.on?`The furnace is lit: it burns when it has ${r.mode?"rock":"ore"} and coal.`:"The furnace is banked: it burns nothing until it is lit again.","",4);break;case"craft":Ne.place(.25);break;case"market":r.open?(Ne.chime(),Yt.toast("The market wall stands. Traders will come along the road and in by the gate: click one, with nothing in hand, to trade.","good",10)):Yt.toast("The market is no more.","",4);break;case"trader":r.came&&Qt.traders.filter(t=>t.state<2).length<=1&&Yt.toast("A trader has come along the road with a barrow.","",5);break;case"trade":Ne.chime(),Yt.toast(`${r.n} ${co[r.give].toLowerCase()} for ${r.m} ${co[r.get].toLowerCase()}.`,"good",3);break;case"hint":r.what==="bench"?Yt.toast("Torches, lanterns and ladders are made at a workbench, and there is none: Construct (3), then Workbench (1).","bad",10):r.what==="wood"?Yt.toast("The dwarfs want ladders, and there is no wood to make them of. Fell trees for it (6), or buy it of the traders at a market.","bad",10):r.what==="yard"?Yt.toast("There is no stockpile: what is dug is set down where the dwarfs stand. A Stockpile under the mountain (3, then 4) gathers it.","",10):r.what==="gate"?Yt.toast("A trader found the gate shut and turned back. None comes in while it is shut.","bad",8):Yt.toast("The traders find no way to the market. They are twice as tall as a dwarf: they want a way three cells high from the gate to its way in.","bad",10);break;case"chop":Ne.chop($s(r.x,r.y,r.z));break;case"felled":Ne.thud(Math.max(.25,$s(r.x,r.y,r.z))),Qt.felled===1&&Yt.toast(`A tree is down: ${Ir.wood} wood lies where it stood.`,"good",6);break;case"out":Qt.time-Sp>40&&(Sp=Qt.time,Yt.toast("A light has burned out for want of coal.","bad"));break;case"full":Ne.warn(),Yt.toast("The stockpiles are full: what is dug is set down on the floor until there is room. Another Stockpile (3, then 4) makes some.","bad",8);break;case"depth":Ne.chime(),Yt.toast(`${r.depth} levels under the gate.`,"good");break}}let Ap=performance.now(),$o=0,bu=0,wc=60;function jm(r){requestAnimationFrame(jm);const t=Math.min(.1,Math.max(.001,(r-Ap)/1e3));Ap=r,wc+=(1/t-wc)*.05,Ft.fps=wc;const e=Yt.titleOpen,n=Qt.world;if(Qt.kingIn=!e&&Ft.mode==="king",!e){$o+=t*Ft.speed;let h=0;for(;$o>=no&&h<10;)if(Qt.tick(no),$o-=no,h++,Qt.events.length){for(const u of Qt.events)_b(u);Qt.events.length=0}$o>no*2&&($o=0),bu+=t,bu>60&&(bu=0,qf(!1))}const i=Math.min(1,$o/no);let s=1;const o=We.camera;if(ol>0&&(ol-=t),e){const h=r/1e3*.02;gs.set(ua+Math.sin(h)*34,et+7,226+Math.cos(h)*10),yp.set(ua,et+Bf*.47,il+40),Tp.lookAt(gs,yp,bb),Yo.setFromRotationMatrix(Tp),o.near=.4}else if(Ft.mode==="orbit"){if(!Fn){const h=Rn.hover;if(Su.x=h?h.x+.5:0,Su.z=h?h.z+.5:0,_e.update(t,Bn,n,Ft.cut,!Rn.busy,!Rn.choosingDepth,h&&Bn.over&&(Ft.cut!==null||h.y<et+9)?Su:null),Ft.cut===null&&Qt.unlocked&&ol<=0&&!Rn.busy){const u=_e.target,f=Math.abs(u.x-Mi)<2.8&&u.z<ne+3.4,d=Math.cos(_e.yaw)>.35&&o.position.z>ne+.5;f&&d&&_e.dist<6.2||_e.pushing>.28?ah(!0):Ni&&Yf(!0)&&ah(!1)}}_e.pose(Ft.cut,gs,Yo),o.near=.4,Ft.cut!==null&&(s=0)}if(!e&&Ft.mode==="king")if(Fn||(qn.update(t,Bn,n,!0,!Rn.choosingDepth),qn.leave(Qt.king),qn.atDoor?lh(!0):qn.atMouth&&lh(!1,!0)),Ft.mode==="king"){qn.pose(gs,Yo),o.near=.1;const h=Math.floor(gs.x),u=Math.floor(gs.y),f=Math.floor(gs.z);s=n.inWorld(h,u,f)?fa(n.lightAt(h,u,f))/gi:1}else _e.pose(Ft.cut,gs,Yo),o.near=.2;if(Fn&&!e){Fn.t+=t/Fn.dur;const h=Math.min(1,Fn.t),u=h*h*(3-2*h);if(o.position.lerpVectors(Fn.pos,gs,u),o.quaternion.slerpQuaternions(Fn.quat,Yo,u),o.near=.1,Fn.t>=1){const f=Fn.then;Fn=null,f?.()}}else e&&(Fn=null),o.position.copy(gs),o.quaternion.copy(Yo);o.updateProjectionMatrix(),o.updateMatrixWorld();const a=Qt.king;ls.hideKing=!e&&Math.hypot(o.position.x-a.x,o.position.y-(a.y+sh),o.position.z-a.z)<.8,Ft.locked=Bn.locked,Ft.mode==="orbit"&&Ft.cut===null?e?je.uSee.value.set(o.position.x,o.position.y,o.position.z-1,.01):je.uSee.value.set(_e.target.x,_e.target.y+1,_e.target.z,2.2+_e.dist*.09):je.uSee.value.w=0,e||Rn.update(),wb(e,i),yb(!e&&!!Ni&&Ft.mode==="orbit"&&!Fn);const l=Ft.mode==="king"&&!Fn;We.dayPhase=Qt.hour,We.frame(r/1e3,t,s,Ft.cut,Ft.lamp&&l?o.position:null),We.lamps.update(Qt,o,Ft.mode==="king"?null:_e.target,l,i,t);const c=We.def;xi.far=Ft.cut!==null?c.farOut:c.farIn+(c.farOut-c.farIn)*We.open,xi.update(o.position.x,o.position.y,o.position.z,c.meshMs),ls.eye.copy(o.position),ls.update(Qt,i,r/1e3,t),We.render(),Yt.update(t),Ne.ambience(1-We.open),Bn.endFrame(),!e&&!gp&&Ft.quality!=="low"&&(wu=wc<24?wu+t:0,wu>6&&(gp=!0,Ft.setQuality(Ft.quality==="high"?"medium":"low"),Yt.toast("The picture has been made plainer to keep it smooth. It can be changed back under ☰.","",9)))}const rr=document.createElement("div");rr.id="kingmark";rr.innerHTML="<i></i><span></span>";Vf.append(rr);const Mb=rr.querySelector("span");let Ep=null;const bc=new B,Sc={left:320,right:95,top:100,bottom:74};function yb(r){if(rr.classList.toggle("on",r),!r)return;const t=We.camera,e=Qt.king,n=Ts.clientWidth,i=Ts.clientHeight;bc.set(e.x,e.y+1.9,e.z).project(t);let s=bc.x,o=bc.y;const a=bc.z>1;a&&(s=-s,o=-o);const l=Math.min(Sc.left,n*.3),c=n-Sc.right,h=Sc.top,u=i-Sc.bottom,f=(l+c)/2,d=(h+u)/2;let p=(s*.5+.5)*n-f,g=(-o*.5+.5)*i-d;const m=Math.max(Math.abs(p)/((c-l)/2),Math.abs(g)/((u-h)/2)),v=a||m>1;if(v){const _=m>1e-6?1/m:1;p*=_,g*=_}v!==Ep&&(Ep=v,rr.classList.toggle("off",v),Mb.textContent=v?"The king waits that way":"The king waits here"),rr.classList.toggle("near",Yf(!1)),rr.style.transform=`translate(${(f+p).toFixed(1)}px, ${(d+g).toFixed(1)}px)`,rr.style.setProperty("--turn",`${Math.atan2(g,p).toFixed(3)}rad`)}const Su={x:0,z:0},pi=new B;function wb(r,t){const e=[];if(!r){const i=We.camera,s=Ts.clientWidth,o=Ts.clientHeight;for(const a of Qt.dwarfs){if(a.sayT<=0||!a.say||(pi.set(a.ox+(a.rx-a.ox)*t,a.oy+(a.ry-a.oy)*t+1.42+a.lifted,a.oz+(a.rz-a.oz)*t),pi.distanceToSquared(i.position)>30*30)||(pi.project(i),pi.z>1||pi.z<-1))continue;const l=(pi.x*.5+.5)*s,c=(-pi.y*.5+.5)*o;l<40||l>s-40||c<50||c>o-20||e.push({id:a.id,text:a.say,x:l,y:c})}}Yt.sayings(e);const n=[];if(!r&&Qt.fells.size>0){const i=We.camera,s=i.position,o=Qt.world,a=Ts.clientWidth,l=Ts.clientHeight,c=(h,u,f,d,p)=>{pi.set(u,f,d);const g=pi.distanceTo(s);if(g>90||g<.5||o.raycast(s.x,s.y,s.z,(u-s.x)/g,(f-s.y)/g,(d-s.z)/g,g-.6)||(pi.project(i),pi.z>1||pi.z<-1))return;const m=(pi.x*.5+.5)*a,v=(-pi.y*.5+.5)*l;m<30||m>a-30||v<40||v>l-20||n.push({id:h,x:m,y:v,part:p})};for(const[h,u]of Qt.fells){const f=Qt.felling(h);if(u<=0&&!(f.who&&f.who.act===ws))continue;const d=h&255,p=h>>8&255,g=Math.floor(h/65536);c(h,d+.5,g+2.5,p+.5,f.part);const m=f.who;m&&m.act===ws&&c(-1-m.id,m.ox+(m.rx-m.ox)*t,m.oy+(m.ry-m.oy)*t+1.5,m.oz+(m.rz-m.oz)*t,f.part)}}Yt.bars(n)}window.addEventListener("resize",()=>We.resize());document.addEventListener("visibilitychange",()=>{document.hidden&&!Yt.titleOpen&&qf(!1)});const Tp=new Xe,bb=new B(0,1,0);Xf();We.lamps.setWorld(Qt.world);We.setLand(Qt.world.gen);function Sb(){const r=Oe.get("demo");if(r&&_w(Qt,r,Number(Oe.get("run")??0)),Oe.has("day")&&(Qt.hour=Number(Oe.get("day"))),(Oe.has("yaw")||Oe.has("pitch"))&&_e.face(Number(Oe.get("yaw")??_e.yaw),Number(Oe.get("pitch")??_e.pitch)),Oe.has("dist")||Oe.has("x")||Oe.has("z")){const t=Number(Oe.get("x")??At+.5),e=Number(Oe.get("z")??ne+9.5);_e.jump(t,et,e,Number(Oe.get("dist")??17)),_e.settle(Qt.world,null)}if(Oe.has("cut")&&ci(Number(Oe.get("cut"))),Oe.has("speed")&&Ft.setSpeed(Number(Oe.get("speed"))),Oe.get("view")==="king"){Qt.unlocked=!0;const t=Qt.king;Oe.has("kx")&&(t.x=Number(Oe.get("kx")),t.y=Number(Oe.get("ky")),t.z=Number(Oe.get("kz"))),Oe.has("kyaw")?t.face=Number(Oe.get("kyaw")):t.face=0,qn.take(t,Qt.world),qn.pitch=Number(Oe.get("kpitch")??0),Ft.mode="king",Ft.seenInside=!0,ci(null)}}Oe.has("play")||Oe.has("demo")?Sb():Promise.all([nb(),eb()]).then(([r,t])=>{Yt.showTitle(r,t,e=>{Ne.start(),e&&tb().then(n=>{n?Km(n.game,n.camera):Yt.toast("The saved game could not be read. This is a new one.","bad")})})});requestAnimationFrame(jm);window.dbg={get game(){return Qt},get marker(){return Rn},get view(){return xi},get actors(){return ls},stage:We,orbit:_e,king:qn,link:Ft,hud:Yt,input:Bn,setCut:ci,toggleCamera:$f,toggleGate:Kf,enterKing:ah,leaveKing:lh};

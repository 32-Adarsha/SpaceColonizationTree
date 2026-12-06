import{B as e,C as t,F as n,H as r,I as i,M as a,N as o,O as s,P as c,S as l,_ as u,b as d,c as f,g as p,h as m,j as h,k as g,l as _,m as v,n as y,o as ee,s as b,u as te,v as x,w as S,z as ne}from"../chunks/BoSTRHU0.js";import{a as re}from"../chunks/CyBrkroM.js";import"../chunks/xihTtKlq.js";var C=function(e){return e[e.Triangles=0]=`Triangles`,e[e.Lines=1]=`Lines`,e[e.LineStritp=2]=`LineStritp`,e[e.Points=3]=`Points`,e}({}),w=class e{static instance;gl;constructor(e){let t=e.getContext(`webgl2`);if(!t)throw Error(`Webgl2 Not Supported`);this.gl=t}static getInstance(t){if(!e.instance){if(!t)throw Error(`Canvas is required when creating the renderer for the first time`);e.instance=new e(t)}return e.instance}drawArrays(e,t){e.bind(),this.gl.drawArrays(this.gl.TRIANGLES,0,t),e.unbind()}clear(e=0,t=0,n=0,r=1){this.gl.clearColor(e,t,n,r),this.gl.clear(this.gl.COLOR_BUFFER_BIT|this.gl.DEPTH_BUFFER_BIT)}enableDepthTest(){this.gl.enable(this.gl.DEPTH_TEST)}setViewport(e,t,n,r){this.gl.viewport(e,t,n,r)}getPrimitivesType(e){switch(e){case C.Triangles:return this.gl.TRIANGLES;case C.Lines:return this.gl.LINES;case C.LineStritp:return this.gl.LINE_STRIP;case C.Points:return this.gl.POINTS;default:throw Error(`Unsuppoprted Primitive Type`)}}drawElements(e,t=C.Triangles){e.bind(),this.gl.drawElements(this.getPrimitivesType(t),e.getIndexCount(),e.getIndexType(),0),e.unbind()}},ie=class{gl;program;uniformLocation;constructor(e,t){this.uniformLocation=new Map,this.gl=w.getInstance().gl;let n=this.gl.createProgram();if(!n)throw Error(`Failed to create webgl shader program`);let r=this.compileShader(this.gl.VERTEX_SHADER,e),i=this.compileShader(this.gl.FRAGMENT_SHADER,t);if(this.gl.attachShader(n,r),this.gl.attachShader(n,i),this.gl.linkProgram(n),!this.gl.getProgramParameter(n,this.gl.LINK_STATUS)){let e=this.gl.getProgramInfoLog(n);throw this.gl.deleteProgram(n),Error(`Program Linking Failed : ${e}`)}this.gl.deleteShader(r),this.gl.deleteShader(i),this.program=n}compileShader(e,t){let n=this.gl.createShader(e);if(!n)throw Error(`Failed to create shader`);if(this.gl.shaderSource(n,t),this.gl.compileShader(n),!this.gl.getShaderParameter(n,this.gl.COMPILE_STATUS)){let e=this.gl.getShaderInfoLog(n);throw this.gl.deleteShader(n),Error(`shader compilation failed : ${e}`)}return n}use(){this.gl.useProgram(this.program)}setFloat(e,t){let n=this.getUniformLocation(e);n&&this.gl.uniform1f(n,t)}setInt(e,t){let n=this.getUniformLocation(e);n&&this.gl.uniform1i(n,t)}getUniformLocation(e){if(this.uniformLocation.has(e))return this.uniformLocation.get(e)??null;let t=this.gl.getUniformLocation(this.program,e);return t&&this.uniformLocation.set(e,t),t}setVec2(e,t,n){let r=this.getUniformLocation(e);r&&this.gl.uniform2f(r,t,n)}setVec3(e,t,n,r){let i=this.getUniformLocation(e);i&&this.gl.uniform3f(i,t,n,r)}setVec4(e,t,n,r,i){let a=this.getUniformLocation(e);a&&this.gl.uniform4f(a,t,n,r,i)}setMat4(e,t){let n=this.getUniformLocation(e);n&&this.gl.uniformMatrix4fv(n,!1,t)}setTexture(e,t,n=0){t.bind(n),this.setInt(e,n)}},T=function(e){return e[e.Repeat=WebGL2RenderingContext.REPEAT]=`Repeat`,e[e.ClampToEdge=WebGL2RenderingContext.CLAMP_TO_EDGE]=`ClampToEdge`,e[e.MirroredRepeat=WebGL2RenderingContext.MIRRORED_REPEAT]=`MirroredRepeat`,e}({}),ae=class e{gl;texture;constructor(e=T.Repeat){this.gl=w.getInstance().gl;let t=this.gl.createTexture();if(!t)throw Error(`Failed to create WebGL texture`);this.texture=t,this.bind(),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MAG_FILTER,this.gl.LINEAR),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_S,e),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_T,e),this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,1,1,0,this.gl.RGBA,this.gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]))}bind(e=0){this.gl.activeTexture(this.gl.TEXTURE0+e),this.gl.bindTexture(this.gl.TEXTURE_2D,this.texture)}setImage(e){let t=this.gl;this.bind(),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR)}loadUrl(e){return new Promise((t,n)=>{let r=new Image;r.crossOrigin=`anonymous`,r.onload=()=>{this.setImage(r),t()},r.onerror=()=>n(Error(`Failed to load texture: ${e}`)),r.src=e})}static async fromUrl(t,n=T.Repeat){let r=new e(n);return await r.loadUrl(t),r}dispose(){this.gl.deleteTexture(this.texture)}},E=class{static identity(){let e=new Float32Array(16);return e[0]=1,e[5]=1,e[10]=1,e[15]=1,e}static perspective(e,t,n,r){let i=1/Math.tan(e/2),a=new Float32Array(16);if(a[0]=i/t,a[5]=i,a[11]=-1,r!=null&&r!==1/0){let e=1/(n-r);a[10]=(r+n)*e,a[14]=2*r*n*e}else a[10]=-1,a[14]=-2*n;return a}static multiply(e,t){let n=new Float32Array(16);for(let r=0;r<4;r++){let i=e[r],a=e[r+4],o=e[r+8],s=e[r+12];n[r]=i*t[0]+a*t[1]+o*t[2]+s*t[3],n[r+4]=i*t[4]+a*t[5]+o*t[6]+s*t[7],n[r+8]=i*t[8]+a*t[9]+o*t[10]+s*t[11],n[r+12]=i*t[12]+a*t[13]+o*t[14]+s*t[15]}return n}static fromRotationTranslationScale(e,t,n,r,i,a,o,s,c){let l=new Float32Array(16),u=Math.cos(e),d=Math.sin(e),f=Math.cos(t),p=Math.sin(t),m=Math.cos(n),h=Math.sin(n);return l[0]=f*m*o,l[1]=f*h*o,l[2]=-p*o,l[3]=0,l[4]=(d*p*m-u*h)*s,l[5]=(d*p*h+u*m)*s,l[6]=d*f*s,l[7]=0,l[8]=(u*p*m+d*h)*c,l[9]=(u*p*h-d*m)*c,l[10]=u*f*c,l[11]=0,l[12]=r,l[13]=i,l[14]=a,l[15]=1,l}static lookAt(e,t,n,r,i,a,o=0,s=1,c=0){let l=new Float32Array(16),u=e-r,d=t-i,f=n-a,p=Math.hypot(u,d,f);p<=1e-5&&(f=1,p=1),u/=p,d/=p,f/=p;let m=s*f-c*d,h=c*u-o*f,g=o*d-s*u;p=Math.hypot(m,h,g),p<=1e-5&&(m=1,p=1),m/=p,h/=p,g/=p;let _=d*g-f*h,v=f*m-u*g,y=u*h-d*m;return l[0]=m,l[1]=_,l[2]=u,l[3]=0,l[4]=h,l[5]=v,l[6]=d,l[7]=0,l[8]=g,l[9]=y,l[10]=f,l[11]=0,l[12]=-(m*e+h*t+g*n),l[13]=-(_*e+v*t+y*n),l[14]=-(u*e+d*t+f*n),l[15]=1,l}},oe=class{position;scale;rotation;visible=!0;alpha=1;zIndex=0;name=``;parent=null;children=[];constructor(e=0,t=0,n=0){this.position=new Float32Array([e,t,n]),this.scale=new Float32Array([1,1,1]),this.rotation=new Float32Array([0,0,0])}setPosition(e,t,n=0){this.position[0]=e,this.position[1]=t,this.position[2]=n}getPosition(){return this.position}setScale(e,t,n=1){this.scale[0]=e,this.scale[1]=t,this.scale[2]=n}getScale(){return this.scale}setRotation(e,t,n){this.rotation[0]=e,this.rotation[1]=t,this.rotation[2]=n}getRotation(){return this.rotation}getModelMatrix(){return E.fromRotationTranslationScale(this.rotation[0],this.rotation[1],this.rotation[2],this.position[0],this.position[1],this.position[2],this.scale[0],this.scale[1],this.scale[2])}getWorldMatrix(){let e=this.getModelMatrix();return this.parent?E.multiply(this.parent.getWorldMatrix(),e):e}addChild(e){e.parent&&e.parent.removeChild(e),e.parent=this,this.children.push(e)}removeChild(e){let t=this.children.indexOf(e);t!==-1&&(this.children.splice(t,1),e.parent=null)}},D=class{gl;buffer;constructor(){this.gl=w.getInstance().gl;let e=this.gl.createBuffer();if(!e)throw Error(`Failed to create vertex buffer`);this.buffer=e}bind(){this.gl.bindBuffer(this.gl.ARRAY_BUFFER,this.buffer)}setData(e){this.bind(),this.gl.bufferData(this.gl.ARRAY_BUFFER,e,this.gl.STATIC_DRAW)}},O=class{gl;buffer;count=0;type;constructor(){this.gl=w.getInstance().gl;let e=this.gl.createBuffer();if(!e)throw Error(`Failed to create index buffer`);this.buffer=e,this.type=this.gl.UNSIGNED_SHORT}bind(){this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER,this.buffer)}setData(e){this.bind(),this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER,e,this.gl.STATIC_DRAW),this.count=e.length,this.type=e instanceof Uint32Array?this.gl.UNSIGNED_INT:this.gl.UNSIGNED_SHORT}},k=class{gl;vao;indexCount=0;indexType=0;constructor(){this.gl=w.getInstance().gl;let e=this.gl.createVertexArray();if(!e)throw Error(`Failed to create vertex array`);this.vao=e}bind(){this.gl.bindVertexArray(this.vao)}unbind(){this.gl.bindVertexArray(null)}addBuffer(e,t){this.bind(),e.bind();let n=t.getStride();for(let e=0;e<t.attributes.length;e++){let r=t.attributes[e],i=t.getOffset(e);this.gl.enableVertexAttribArray(r.location),this.gl.vertexAttribPointer(r.location,r.size,this.gl.FLOAT,!1,n,i)}this.unbind()}setIndexBuffer(e){this.bind(),e.bind(),this.indexCount=e.count,this.indexType=e.type,this.unbind()}getIndexCount(){return this.indexCount}getIndexType(){return this.indexType}},A=class{attributes;constructor(e){this.attributes=e}getStride(){let e=0;for(let t of this.attributes)e+=t.size;return e*Float32Array.BYTES_PER_ELEMENT}getOffset(e){let t=0;for(let n=0;n<e;n++)t+=this.attributes[n].size*Float32Array.BYTES_PER_ELEMENT;return t}},j=class{kd;ka;ks;shininess;map;constructor(e=[.8,.8,.8],t=[.1,.1,.1],n=[.5,.5,.5],r=32,i=null){this.kd=e instanceof Float32Array?e:new Float32Array(e),this.ka=t instanceof Float32Array?t:new Float32Array(t),this.ks=n instanceof Float32Array?n:new Float32Array(n),this.shininess=r,this.map=i}},se=class extends oe{geometry;material;vertexArray=null;vertexBuffer=null;indexBuffer=null;constructor(e,t=0,n=0,r=0,i){super(t,n,r),this.geometry=e,this.material=i instanceof j?i:Array.isArray(i)?new j(i):new j([.2,.6,1])}get color(){return this.material.kd}setupBuffers(e){let t=e??new A(this.geometry.hasUV?[{location:0,size:3},{location:1,size:3},{location:2,size:2}]:[{location:0,size:3},{location:1,size:3}]);return this.vertexBuffer||=new D,this.vertexBuffer.setData(this.geometry.vertices),this.indexBuffer||=new O,this.indexBuffer.setData(this.geometry.indices),this.vertexArray||=new k,this.vertexArray.addBuffer(this.vertexBuffer,t),this.vertexArray.setIndexBuffer(this.indexBuffer),this.vertexArray}getVertexArray(e){return this.vertexArray||this.setupBuffers(e),this.vertexArray}setGeometry(e){this.geometry=e,this.vertexBuffer&&this.indexBuffer&&(this.vertexBuffer.setData(e.vertices),this.indexBuffer.setData(e.indices),this.vertexArray&&this.vertexArray.setIndexBuffer(this.indexBuffer))}setColor(e,t,n){this.material.kd[0]=e,this.material.kd[1]=t,this.material.kd[2]=n}draw(e,t,n=C.Triangles,r){if(!this.visible)return;t&&(t.setMat4(`uModel`,this.getWorldMatrix()),t.setVec3(`uKd`,this.material.kd[0],this.material.kd[1],this.material.kd[2]),t.setVec3(`uKa`,this.material.ka[0],this.material.ka[1],this.material.ka[2]),t.setVec3(`uKs`,this.material.ks[0],this.material.ks[1],this.material.ks[2]),t.setFloat(`uShininess`,this.material.shininess),this.material.map?(this.material.map.bind(0),t.setInt(`uHasTexture`,1),t.setInt(`uTexture`,0)):t.setInt(`uHasTexture`,0));let i=this.getVertexArray(r);e.drawElements(i,n)}},ce=class{target;position=[0,0,0];fov=Math.PI/4;near=.1;far=150;distance;angleX;angleY;constructor(e=[0,3,0],t=11,n=.18,r=.35){this.target=e,this.distance=t,this.angleX=n,this.angleY=r,this.updatePosition()}updatePosition(){let[e,t,n]=this.target,r=Math.cos(this.angleX);this.position=[e-this.distance*r*Math.sin(this.angleY),t+this.distance*Math.sin(this.angleX),n+this.distance*r*Math.cos(this.angleY)]}getProjectionMatrix(e){return E.perspective(this.fov,e,this.near,this.far)}getViewMatrix(){return E.lookAt(...this.position,...this.target,0,1,0)}attachControls(e){let t=!1,n=0,r=0,i=i=>{i.target===e&&(t=!0,n=i.clientX,r=i.clientY)},a=e=>{t&&(this.angleY+=(e.clientX-n)*.008,this.angleX=Math.max(-1.52,Math.min(1.52,this.angleX+(e.clientY-r)*.008)),n=e.clientX,r=e.clientY,this.updatePosition())},o=()=>{t=!1},s=t=>{t.target===e&&(t.preventDefault(),this.distance=Math.max(1.5,Math.min(45,this.distance+t.deltaY*.008)),this.updatePosition())};return window.addEventListener(`mousemove`,a),window.addEventListener(`mouseup`,o),e.addEventListener(`mousedown`,i),e.addEventListener(`wheel`,s,{passive:!1}),()=>{window.removeEventListener(`mousemove`,a),window.removeEventListener(`mouseup`,o),e.removeEventListener(`mousedown`,i),e.removeEventListener(`wheel`,s)}}};function M(e,t){let n=e[0]-t[0],r=e[1]-t[1],i=e[2]-t[2];return n*n+r*r+i*i}function N(e){let t=Math.hypot(e[0],e[1],e[2]);return t<1e-8?null:[e[0]/t,e[1]/t,e[2]/t]}function P(e,t,n=.5){let r=[],i=(t*.4)**2,a=0;for(;r.length<e&&a<200;){a++;let o=Math.random()*2*Math.PI,s=t*Math.sqrt(Math.random()),c=e===1?[0,0,0]:[s*Math.cos(o),0,s*Math.sin(o)];if(!r.every(e=>M(e.position,c)>=i))continue;let l=N([t>0?c[0]/t*n:0,1,t>0?c[2]/t*n:0])??[0,1,0];r.push({position:c,direction:l,parent:-1,children:[],radius:0})}return r}function F(e,t=[0,0,0]){let n=Math.floor(e.getVolume()*e.density),{min:r,max:i}=e.getBounds(),a=n*100,o=[],s=0;for(;o.length<n&&s<a;){s++;let n=[r[0]+Math.random()*(i[0]-r[0]),r[1]+Math.random()*(i[1]-r[1]),r[2]+Math.random()*(i[2]-r[2])];e.isPointInside(n)&&o.push([n[0]+t[0],n[1]-r[1]+t[1],n[2]+t[2]])}return o}var I={Sphere:class{center;radius;density;constructor(e=[0,0,0],t=2.5,n=4){this.center=e,this.radius=t,this.density=n}setDensity(e){this.density=e}setCenter(e){this.center=e}setParams(e){this.radius=e}generateAttractionPoints(e=[0,0,0]){return F(this,e)}isPointInside(e){let t=e[0]-this.center[0],n=e[1]-this.center[1],r=e[2]-this.center[2];return t*t+n*n+r*r<=this.radius**2}getVolume(){return 4/3*Math.PI*this.radius**3}getBounds(){let[e,t,n]=this.center,r=this.radius;return{min:[e-r,t-r,n-r],max:[e+r,t+r,n+r]}}},Ellipsoid:class{center;radii;density;constructor(e=[0,0,0],t=[2.5,3,2.5],n=4){this.center=e,this.radii=t,this.density=n}setDensity(e){this.density=e}setCenter(e){this.center=e}setParams(e){this.radii=e}generateAttractionPoints(e=[0,0,0]){return F(this,e)}isPointInside(e){let t=(e[0]-this.center[0])/this.radii[0],n=(e[1]-this.center[1])/this.radii[1],r=(e[2]-this.center[2])/this.radii[2];return t*t+n*n+r*r<=1}getVolume(){let[e,t,n]=this.radii;return 4/3*Math.PI*e*t*n}getBounds(){let[e,t,n]=this.center,[r,i,a]=this.radii;return{min:[e-r,t-i,n-a],max:[e+r,t+i,n+a]}}},Cone:class{center;radius;height;density;constructor(e=[0,0,0],t=2.5,n=4,r=4){this.center=e,this.radius=t,this.height=n,this.density=r}setDensity(e){this.density=e}setCenter(e){this.center=e}setParams(e,t){this.radius=e,this.height=t}generateAttractionPoints(e=[0,0,0]){return F(this,e)}isPointInside(e){let t=e[0]-this.center[0],n=e[1]-this.center[1],r=e[2]-this.center[2],i=this.height/2;if(n<-i||n>i)return!1;let a=(n+i)/this.height,o=this.radius*(1-a);return t*t+r*r<=o*o}getVolume(){return 1/3*Math.PI*this.radius**2*this.height}getBounds(){let[e,t,n]=this.center,r=this.radius,i=this.height/2;return{min:[e-r,t-i,n-r],max:[e+r,t+i,n+r]}}},Cylinder:class{center;radius;height;density;constructor(e=[0,0,0],t=2,n=3.5,r=4){this.center=e,this.radius=t,this.height=n,this.density=r}setDensity(e){this.density=e}setCenter(e){this.center=e}setParams(e,t){this.radius=e,this.height=t}generateAttractionPoints(e=[0,0,0]){return F(this,e)}isPointInside(e){let t=e[0]-this.center[0],n=e[1]-this.center[1],r=e[2]-this.center[2];return Math.abs(n)<=this.height/2&&t*t+r*r<=this.radius**2}getVolume(){return Math.PI*this.radius**2*this.height}getBounds(){let[e,t,n]=this.center,r=this.radius,i=this.height/2;return{min:[e-r,t-i,n-r],max:[e+r,t+i,n+r]}}},Box:class{center;width;height;depth;density;constructor(e=[0,0,0],t=3.5,n=3.5,r=3.5,i=4){this.center=e,this.width=t,this.height=n,this.depth=r,this.density=i}setDensity(e){this.density=e}setCenter(e){this.center=e}setParams(e,t,n){this.width=e,this.height=t,this.depth=n}generateAttractionPoints(e=[0,0,0]){return F(this,e)}isPointInside(e){let t=e[0]-this.center[0],n=e[1]-this.center[1],r=e[2]-this.center[2];return Math.abs(t)<=this.width/2&&Math.abs(n)<=this.height/2&&Math.abs(r)<=this.depth/2}getVolume(){return this.width*this.height*this.depth}getBounds(){let[e,t,n]=this.center,r=this.width/2,i=this.height/2,a=this.depth/2;return{min:[e-r,t-i,n-a],max:[e+r,t+i,n+a]}}},Hemisphere:class{center;radius;density;constructor(e=[0,0,0],t=2.8,n=4){this.center=e,this.radius=t,this.density=n}setDensity(e){this.density=e}setCenter(e){this.center=e}setParams(e){this.radius=e}generateAttractionPoints(e=[0,0,0]){return F(this,e)}isPointInside(e){let t=e[0]-this.center[0],n=e[1]-this.center[1]+this.radius/2,r=e[2]-this.center[2];return n>=0&&t*t+n*n+r*r<=this.radius**2}getVolume(){return 2/3*Math.PI*this.radius**3}getBounds(){let[e,t,n]=this.center,r=this.radius;return{min:[e-r,t-r/2,n-r],max:[e+r,t+r/2,n+r]}}}},L=class{attractionPoints;nodes;rootIndices;growthStep=.1;influenceRadius=1;killRadius=.2;tipRadius=.015;maxIterations=500;maxTrunkSteps=100;constructor(e,t,n){this.attractionPoints=e,this.nodes=t,this.rootIndices=this.nodes.map((e,t)=>t),n&&this.configure(n)}configure(e){e.growthStep!==void 0&&(this.growthStep=e.growthStep),e.influenceRadius!==void 0&&(this.influenceRadius=e.influenceRadius),e.killRadius!==void 0&&(this.killRadius=e.killRadius),e.tipRadius!==void 0&&(this.tipRadius=e.tipRadius),e.maxIterations!==void 0&&(this.maxIterations=e.maxIterations),e.maxTrunkSteps!==void 0&&(this.maxTrunkSteps=e.maxTrunkSteps)}getNodes(){return this.nodes}DistanceSquared(e,t){let n=e[0]-t[0],r=e[1]-t[1],i=e[2]-t[2];return n*n+r*r+i*i}Normalize(e){let t=Math.hypot(e[0],e[1],e[2]);return t<1e-8?null:[e[0]/t,e[1]/t,e[2]/t]}AddNode(e,t,n=-1){let r=this.nodes.length;return this.nodes.push({position:e,direction:t,parent:n,children:[],radius:0}),n!==-1&&this.nodes[n].children.push(r),r}ExtendTrunks(e=.2){if(this.attractionPoints.length===0)return this.nodes;let t=this.influenceRadius**2;for(let n of this.rootIndices){let r=n;for(let i=0;i<=this.maxTrunkSteps;i++){let a=this.nodes[r],o=null,s=1/0;for(let e of this.attractionPoints){let t=this.DistanceSquared(e,a.position);t<s&&(s=t,o=e)}if(o===null||s<=t)break;if(i===this.maxTrunkSteps){console.warn(`Root ${n} did not reach the canopy`);break}let c=this.Normalize([o[0]-a.position[0],o[1]-a.position[1],o[2]-a.position[2]]);if(!c)break;let l=e,u=this.Normalize([a.direction[0]*(1-l)+c[0]*l,a.direction[1]*(1-l)+c[1]*l,a.direction[2]*(1-l)+c[2]*l])??c,d=[a.position[0]+u[0]*this.growthStep,a.position[1]+u[1]*this.growthStep,a.position[2]+u[2]*this.growthStep];r=this.AddNode(d,u,r)}}return this.nodes}FindClosestNode(e){let t=-1,n=1/0;for(let r=0;r<this.nodes.length;r++){let i=this.DistanceSquared(e,this.nodes[r].position);i<n&&(n=i,t=r)}return{index:t,distanceSquared:n}}AssignAttractionPoints(){let e=new Map,t=this.influenceRadius**2,n=this.killRadius**2;for(let r of this.attractionPoints){let{index:i,distanceSquared:a}=this.FindClosestNode(r);if(i===-1||a<=n||a>t)continue;let o=e.get(i);o?o.push(r):e.set(i,[r])}return e}CalculateGrowthDirection(e,t){let n=this.nodes[e].position,r=[0,0,0];for(let e of t){let t=this.Normalize([e[0]-n[0],e[1]-n[1],e[2]-n[2]]);t&&(r[0]+=t[0],r[1]+=t[1],r[2]+=t[2])}return this.Normalize(r)}GrowBranches(e){let t=[];for(let[n,r]of e){let e=this.nodes[n],i=this.CalculateGrowthDirection(n,r);if(!i)continue;let a=[e.position[0]+i[0]*this.growthStep,e.position[1]+i[1]*this.growthStep,e.position[2]+i[2]*this.growthStep];e.children.some(e=>this.DistanceSquared(a,this.nodes[e].position)<1e-12)||t.push({position:a,direction:i,parent:n})}for(let e of t)this.AddNode(e.position,e.direction,e.parent);return t.length>0}RemoveReachedPoints(e=0){let t=this.killRadius**2;this.attractionPoints=this.attractionPoints.filter(n=>{for(let r=e;r<this.nodes.length;r++)if(this.DistanceSquared(n,this.nodes[r].position)<=t)return!1;return!0})}CalculateRadius(){for(let e=this.nodes.length-1;e>=0;e--){let t=this.nodes[e];if(t.children.length===0){t.radius=this.tipRadius;continue}let n=0;for(let e of t.children){let t=this.nodes[e].radius;n+=t*t}t.radius=Math.sqrt(n)}}Colonize(){this.RemoveReachedPoints();for(let e=0;e<this.maxIterations&&this.attractionPoints.length!==0;e++){let e=this.AssignAttractionPoints(),t=this.nodes.length;if(!this.GrowBranches(e))break;this.RemoveReachedPoints(t)}return this.CalculateRadius(),this.nodes}},R=class{nodes;constructor(e){this.nodes=e.map(e=>({...e,position:[...e.position],direction:[...e.direction],children:[...e.children]}))}Normalize(e){let t=Math.hypot(...e);return!Number.isFinite(t)||t<1e-8?null:[e[0]/t,e[1]/t,e[2]/t]}IsFixedNode(e){return e.parent===-1||e.children.length===0||e.children.length>1}Smooth(e=5,t=.5){for(let n=0;n<e;n++){let e=this.nodes.map(e=>[...e.position]),n=[];for(let r=0;r<this.nodes.length;r++){let i=this.nodes[r],a=e[r];if(this.IsFixedNode(i)){n.push(a);continue}let o=e[i.parent],s=e[i.children[0]],c=[(o[0]+s[0])*.5,(o[1]+s[1])*.5,(o[2]+s[2])*.5],l=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t];n.push(l)}for(let e=0;e<this.nodes.length;e++)this.nodes[e].position=n[e]}return this.RecalculateDirections(),this.nodes}RecalculateDirections(){for(let e of this.nodes){if(e.parent===-1){if(e.children.length===1){let t=this.nodes[e.children[0]];e.direction=this.Normalize([t.position[0]-e.position[0],t.position[1]-e.position[1],t.position[2]-e.position[2]])??e.direction}continue}let t=this.nodes[e.parent];e.direction=this.Normalize([e.position[0]-t.position[0],e.position[1]-t.position[1],e.position[2]-t.position[2]])??e.direction}}CalculateTapering(e=.005){for(let t=this.nodes.length-1;t>=0;t--){let n=this.nodes[t];if(n.children.length===0)continue;let r=0;for(let t of n.children){let i=this.nodes[t],a=Math.hypot(i.position[0]-n.position[0],i.position[1]-n.position[1],i.position[2]-n.position[2]),o=i.radius+e*a;r+=o*o}n.radius=Math.sqrt(r)}return this.nodes}};function z(e){let t=[],n=[];for(let t=0;t<e.length;t++)e[t].parent===-1&&n.push([t]);for(;n.length>0;){let r=n.pop(),i=r.length>1,a=r[r.length-1];for(;e[a].children.length>0;){let t=e[a].children,i=t[0];for(let n of t)e[n].radius>e[i].radius&&(i=n);for(let e of t)e!==i&&n.push([a,e]);r.push(i),a=i}r.length>=2&&t.push({nodeIndices:r,isSideBranch:i})}return t}var B=class e{nodes;stride=8;constructor(e){this.nodes=e}static ExtractBranchPaths=z;Normalize(e){let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]}CrossProduct(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}CalculateTangent(e,t){let n=e.nodeIndices,r=this.nodes[n[t]],i=t>0?this.nodes[n[t-1]]:r,a=t<n.length-1?this.nodes[n[t+1]]:r;return this.Normalize([a.position[0]-i.position[0],a.position[1]-i.position[1],a.position[2]-i.position[2]])}CalculateFrame(e){let t=Math.abs(e[1])>.99?[1,0,0]:[0,1,0],n=this.Normalize(this.CrossProduct(t,e));return{tangent:e,normal:n,binormal:this.Normalize(this.CrossProduct(e,n))}}GenerateRing(e,t,n,r,i,a=0,o=0){let s=e.length/this.stride;for(let s=0;s<i;s++){let c=s/i,l=c*2*Math.PI+a,u=Math.cos(l),d=Math.sin(l),f=[u*r.normal[0]+d*r.binormal[0],u*r.normal[1]+d*r.binormal[1],u*r.normal[2]+d*r.binormal[2]];e.push(t[0]+n*f[0],t[1]+n*f[1],t[2]+n*f[2],f[0],f[1],f[2],c,o)}return s}ConnectRings(e,t,n,r){for(let i=0;i<r;i++){let a=(i+1)%r,o=t+i,s=t+a,c=n+i,l=n+a;e.push(o,s,c,s,l,c)}}GenerateNormals(e,t,n,r,i){let a=n[0],o=n.length*r,s=new Float64Array(o*3),c=t=>{let n=t*this.stride;return[e[n],e[n+1],e[n+2]]};for(let e=i;e<t.length;e+=3){let n=t[e],r=t[e+1],i=t[e+2],o=c(n),l=c(r),u=c(i),d=this.CrossProduct([l[0]-o[0],l[1]-o[1],l[2]-o[2]],[u[0]-o[0],u[1]-o[1],u[2]-o[2]]);for(let e of[n,r,i]){let t=(e-a)*3;s[t]+=d[0],s[t+1]+=d[1],s[t+2]+=d[2]}}for(let t=0;t<o;t++){let n=t*3,r=this.Normalize([s[n],s[n+1],s[n+2]]),i=(a+t)*this.stride+3;e[i]=r[0],e[i+1]=r[1],e[i+2]=r[2]}}static Generate(t,n=8,r=e.ExtractBranchPaths(t),i=1){return new e(t).generateMesh(n,r,i)}generateMesh(e,t,n){let r=[],i=[];for(let a of t){let t=[],o=i.length,s=null,c=0;for(let o=0;o<a.nodeIndices.length;o++){let l=this.nodes[a.nodeIndices[o]],u=o===0&&a.isSideBranch?this.nodes[a.nodeIndices[1]].radius:l.radius;if(o>0){let e=this.nodes[a.nodeIndices[o-1]],t=Math.hypot(l.position[0]-e.position[0],l.position[1]-e.position[1],l.position[2]-e.position[2]),r=2*Math.PI*Math.max(u,.02);c+=t/r*n}let d=c,f=this.CalculateTangent(a,o),p=this.CalculateFrame(f),m=0;if(s){let e=s.normal[0]*p.normal[0]+s.normal[1]*p.normal[1]+s.normal[2]*p.normal[2],t=s.normal[0]*p.binormal[0]+s.normal[1]*p.binormal[1]+s.normal[2]*p.binormal[2];m=Math.atan2(t,e)}let h=Math.cos(m),g=Math.sin(m);s={tangent:f,normal:[h*p.normal[0]+g*p.binormal[0],h*p.normal[1]+g*p.binormal[1],h*p.normal[2]+g*p.binormal[2]],binormal:p.binormal};let _=this.GenerateRing(r,l.position,u,p,e,m,d);t.push(_),o>0&&this.ConnectRings(i,t[o-1],_,e)}this.GenerateNormals(r,i,t,e,o)}return{vertices:new Float32Array(r),indices:new Uint32Array(i),hasUV:!0}}};function V(e,t=z(e)){if(e.length===0)return{vertices:new Float32Array,indices:new Uint32Array,hasUV:!1};let n=new Float32Array(e.length*6);for(let t=0;t<e.length;t++){let r=e[t],i=t*6;n[i]=r.position[0],n[i+1]=r.position[1],n[i+2]=r.position[2],n[i+3]=0,n[i+4]=0,n[i+5]=0}let r=[];for(let e of t){let t=e.nodeIndices;for(let e=1;e<t.length;e++)r.push(t[e-1],t[e])}return{vertices:n,indices:new Uint32Array(r),hasUV:!1}}var H=class{getGeometry(){return{vertices:new Float32Array([-.5,0,0,0,1,0,0,0,.5,0,0,0,1,0,1,0,.5,0,1,0,1,0,1,1,-.5,0,1,0,1,0,0,1]),indices:new Uint32Array([0,1,2,0,2,3]),hasUV:!0}}};function U(e,t,n,r,i,a,o,s,c){let l=t*r-n*i,u=t*i+n*r,d=e*a-l*o,f=e*o+l*a;return[d*s+u*c,f,-d*c+u*s]}function W(e,t={},n=new H){let r=t.leafSize??.26,i=t.leafScaleX??1,a=t.leafScaleZ??1,o=Math.max(0,Math.floor(t.leavesPerTip??5)),s=n.getGeometry(),c=[],l=[];for(let t of e){if(t.children.length!==0||t.parent===-1)continue;let[e,n,u]=t.position,d=Math.random()*Math.PI*2;for(let t=0;t<o;t++){let f=(Math.random()-.5)*1.4,p=d+t/o*Math.PI*2+(Math.random()-.5)*.8,m=(Math.random()-.5)*1.4,h=Math.cos(f),g=Math.sin(f),_=Math.cos(p),v=Math.sin(p),y=Math.cos(m),ee=Math.sin(m),b=c.length/8;for(let t=0;t<s.vertices.length;t+=8){let[o,l,d]=U(s.vertices[t]*r*i,s.vertices[t+1]*r,s.vertices[t+2]*r*a,h,g,y,ee,_,v),[f,p,m]=U(s.vertices[t+3],s.vertices[t+4],s.vertices[t+5],h,g,y,ee,_,v);c.push(o+e,l+n,d+u,f,p,m,s.vertices[t+6],s.vertices[t+7])}for(let e=0;e<s.indices.length;e++)l.push(b+s.indices[e])}}return{vertices:new Float32Array(c),indices:new Uint32Array(l),hasUV:s.hasUV}}var G={density:4,offsetX:0,offsetY:3.5,offsetZ:0,growthStep:.25,influenceRadius:1.8,killRadius:.4,tipRadius:.03,maxIterations:200,rootCount:1,rootRadius:0,spread:.3,steeringStrength:.5,maxTrunkSteps:20,smoothIterations:5,smoothStrength:.5,taperRate:2.2,ringSegments:8,leafSize:.26,leafScaleX:1,leafScaleZ:1,leavesPerTip:5};function le(e,t={}){let n={...G};for(let[e,r]of Object.entries(t))r!==void 0&&(n[e]=r);e.setDensity(n.density);let r=new L(e.generateAttractionPoints([n.offsetX,n.offsetY,n.offsetZ]),P(n.rootCount,n.rootRadius,n.spread),n);r.ExtendTrunks(n.steeringStrength);let i=new R(r.Colonize());n.smoothIterations>0&&n.smoothStrength>0&&i.Smooth(n.smoothIterations,n.smoothStrength);let a=i.CalculateTapering(n.taperRate),o=B.ExtractBranchPaths(a);return{skeletonGeometry:V(a,o),branchGeometry:B.Generate(a,n.ringSegments,o),leafGeometry:W(a,{leafSize:n.leafSize,leafScaleX:n.leafScaleX,leafScaleZ:n.leafScaleZ,leavesPerTip:n.leavesPerTip})}}var ue=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;

void main() {
  gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
}`,de=`#version 300 es
precision highp float;

out vec4 fragColor;

void main() { fragColor = vec4(0.86, 0.91, 0.96, 1.0); }`,fe=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aTexCoord;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;

out vec3 vNormal;
out vec2 vUv;

void main() {
  vNormal = mat3(uModel) * aNormal;
  vUv = aTexCoord;
  gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
}`,pe=`#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uBarkAlbedo;

void main() {
  vec3 bark = texture(uBarkAlbedo, vUv).rgb;
  float light = 0.25 + 0.75 * max(dot(normalize(vNormal), normalize(vec3(0.5, 1.0, 0.4))), 0.0);
  fragColor = vec4(bark * light, 1.0);
}`,me=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aTexCoord;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;

out vec3 vNormal;
out vec2 vUv;

void main() {
  vNormal = mat3(uModel) * aNormal;
  vUv = aTexCoord;
  gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
}`,he=`#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uLeafAlbedo;

void main() {
  vec4 albedoSample = texture(uLeafAlbedo, vUv);
  if (albedoSample.a < 0.5) discard;
  vec3 albedo = albedoSample.rgb;
  float light = 0.4 + 0.6 * abs(dot(normalize(vNormal), normalize(vec3(0.5, 0.8, 0.4))));
  fragColor = vec4(albedo * light, 1.0);
}`,ge=class e{static ExtractTriangle(t,n,r=8){let i=[];if(n&&n.length>0){let a=Math.floor(n.length/3);for(let o=0;o<a;++o){let a=n[o*3+0]*r,s=n[o*3+1]*r,c=n[o*3+2]*r,l=[t[a+0],t[a+1],t[a+2]],u=[t[s+0],t[s+1],t[s+2]],d=[t[c+0],t[c+1],t[c+2]],f=r>=6,p=f?[t[a+3],t[a+4],t[a+5]]:[0,1,0],m=f?[t[s+3],t[s+4],t[s+5]]:[0,1,0],h=f?[t[c+3],t[c+4],t[c+5]]:[0,1,0],g=r>=8,_=g?[t[a+6],t[a+7]]:[0,0],v=g?[t[s+6],t[s+7]]:[0,0],y=g?[t[c+6],t[c+7]]:[0,0];i.push(e._makeTriangle(o,l,u,d,p,m,h,_,v,y))}}else{let n=r*3,a=Math.floor(t.length/n);for(let o=0;o<a;++o){let a=o*n,s=[t[a+0],t[a+1],t[a+2]],c=[t[a+r+0],t[a+r+1],t[a+r+2]],l=[t[a+r*2+0],t[a+r*2+1],t[a+r*2+2]],u=r>=6,d=u?[t[a+3],t[a+4],t[a+5]]:[0,1,0],f=u?[t[a+r+3],t[a+r+4],t[a+r+5]]:[0,1,0],p=u?[t[a+r*2+3],t[a+r*2+4],t[a+r*2+5]]:[0,1,0],m=r>=8,h=m?[t[a+6],t[a+7]]:[0,0],g=m?[t[a+r+6],t[a+r+7]]:[0,0],_=m?[t[a+r*2+6],t[a+r*2+7]]:[0,0];i.push(e._makeTriangle(o,s,c,l,d,f,p,h,g,_))}}return i}static _makeTriangle(e,t,n,r,i,a,o,s,c,l){let u=.001;return{index:e,v0:t,v1:n,v2:r,n0:i,n1:a,n2:o,uv0:s,uv1:c,uv2:l,min:[Math.min(t[0],n[0],r[0])-u,Math.min(t[1],n[1],r[1])-u,Math.min(t[2],n[2],r[2])-u],max:[Math.max(t[0],n[0],r[0])+u,Math.max(t[1],n[1],r[1])+u,Math.max(t[2],n[2],r[2])+u],center:[(t[0]+n[0]+r[0])/3,(t[1]+n[1]+r[1])/3,(t[2]+n[2]+r[2])/3]}}static Build(t,n=1){let r=[1/0,1/0,1/0],i=[-1/0,-1/0,-1/0];for(let e=0;e<t.length;++e){let n=t[e];r[0]=Math.min(n.min[0],r[0]),r[1]=Math.min(n.min[1],r[1]),r[2]=Math.min(n.min[2],r[2]),i[0]=Math.max(n.max[0],i[0]),i[1]=Math.max(n.max[1],i[1]),i[2]=Math.max(n.max[2],i[2])}if(t.length<=n)return{min:r,max:i,triangleIndex:t.length>0?t[0].index:0};let a=i[0]-r[0],o=i[1]-r[1],s=i[2]-r[2],c=0;o>a&&o>s&&(c=1),s>o&&s>a&&(c=2),t.sort((e,t)=>e.center[c]-t.center[c]);let l=Math.floor(t.length/2);return{min:r,max:i,left:e.Build(t.slice(0,l),n),right:e.Build(t.slice(l),n)}}static flattenBVH(e){let t=[],n=new Map;function r(e){n.set(e,t.length),t.push(e),e.left&&r(e.left),e.right&&r(e.right)}r(e);let i=new Float32Array(t.length*8);for(let e=0;e<t.length;e++){let r=t[e],a=e*8,o=r.triangleIndex!==void 0;i[a+0]=r.min[0],i[a+1]=r.min[1],i[a+2]=r.min[2],i[a+3]=o?-1:n.get(r.left)??-1,i[a+4]=r.max[0],i[a+5]=r.max[1],i[a+6]=r.max[2],i[a+7]=o?r.triangleIndex:n.get(r.right)??-1}return i}static packTriangles(e){let t=new Float32Array(e.length*6*4);for(let n=0;n<e.length;n++){let r=e[n],i=r.index*24;t[i+0]=r.v0[0],t[i+1]=r.v0[1],t[i+2]=r.v0[2],t[i+3]=r.uv0[0],t[i+4]=r.v1[0],t[i+5]=r.v1[1],t[i+6]=r.v1[2],t[i+7]=r.uv0[1],t[i+8]=r.v2[0],t[i+9]=r.v2[1],t[i+10]=r.v2[2],t[i+11]=r.uv1[0],t[i+12]=r.n0[0],t[i+13]=r.n0[1],t[i+14]=r.n0[2],t[i+15]=r.uv1[1],t[i+16]=r.n1[0],t[i+17]=r.n1[1],t[i+18]=r.n1[2],t[i+19]=r.uv2[0],t[i+20]=r.n2[0],t[i+21]=r.n2[1],t[i+22]=r.n2[2],t[i+23]=r.uv2[1]}return t}static uploadFloat32Texture(e,t,n){e.getExtension(`EXT_color_buffer_float`);let r=2048,i=Math.ceil(n.length/4/r),a=r*i*4,o=n.length<a?new Float32Array(a):n;o!==n&&o.set(n),t.bind(0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,r,i,0,e.RGBA,e.FLOAT,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}static uploadToGPU(t,n,r,i=8,a,o){let s=e.ExtractTriangle(n,r,i);if(s.length===0)return null;let c=e.Build(s,1),l=e.flattenBVH(c),u=e.packTriangles(s),d=a??new ae(T.ClampToEdge);d.bind(5),e.uploadFloat32Texture(t,d,l);let f=o??new ae(T.ClampToEdge);return f.bind(6),e.uploadFloat32Texture(t,f,u),{bvhTexture:d,triTexture:f}}},_e=`#version 300 es
precision highp float;

layout(location = 0) in vec2 aPosition;
out vec2 vUv;

void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
}`,ve=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;

uniform vec3 uCamPos;
uniform vec3 uCamTarget;
uniform float uCamFov;

uniform int uHasBVH;
uniform int uBarkTriCount;
uniform sampler2D uBVHTexture;
uniform sampler2D uTriTexture;
uniform vec3 uMeshCenter;
uniform int uMeshSmooth;
uniform float uShininess;

uniform sampler2D uBarkAlbedo;
uniform sampler2D uLeafAlbedo;

uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSunAmbient;
uniform int uEnableShadows;

const float EPSILON = 0.001;
const int BVH_STACK_SIZE = 64;

struct HitInfo {
  bool hit;
  float t;
  int triIdx;
  float u;
  float v;
  vec2 uv;
  int isLeaf;
};

vec4 fetchTexel(sampler2D tex, int linearIndex) {
  int row = linearIndex / 2048;
  int col = linearIndex - row * 2048;
  return texelFetch(tex, ivec2(col, row), 0);
}

void readBVHNode(int nodeIdx, out vec3 bMin, out vec3 bMax, out int leftIdx,
                 out int payload) {
  int base = nodeIdx * 2;
  vec4 t0 = fetchTexel(uBVHTexture, base);
  vec4 t1 = fetchTexel(uBVHTexture, base + 1);
  bMin = t0.xyz;
  bMax = t1.xyz;
  leftIdx = int(round(t0.w));
  payload = int(round(t1.w));
}

void readTriangle(int triIdx, out vec3 v0, out vec3 v1, out vec3 v2,
                  out vec3 n0, out vec3 n1, out vec3 n2,
                  out vec2 uv0, out vec2 uv1, out vec2 uv2) {
  int base = triIdx * 6;
  vec4 t0 = fetchTexel(uTriTexture, base + 0);
  vec4 t1 = fetchTexel(uTriTexture, base + 1);
  vec4 t2 = fetchTexel(uTriTexture, base + 2);
  vec4 t3 = fetchTexel(uTriTexture, base + 3);
  vec4 t4 = fetchTexel(uTriTexture, base + 4);
  vec4 t5 = fetchTexel(uTriTexture, base + 5);

  v0 = t0.xyz; v1 = t1.xyz; v2 = t2.xyz;
  n0 = t3.xyz; n1 = t4.xyz; n2 = t5.xyz;
  uv0 = vec2(t0.w, t1.w);
  uv1 = vec2(t2.w, t3.w);
  uv2 = vec2(t4.w, t5.w);
}

bool intersectAABB(vec3 ro, vec3 invRd, vec3 bMin, vec3 bMax, float tMax) {
  vec3 t0 = (bMin - ro) * invRd;
  vec3 t1 = (bMax - ro) * invRd;
  vec3 tNear = min(t0, t1);
  vec3 tFar = max(t0, t1);
  float tEnter = max(EPSILON, max(tNear.x, max(tNear.y, tNear.z)));
  float tExit = min(tMax, min(tFar.x, min(tFar.y, tFar.z)));
  return tExit >= tEnter;
}

bool intersectTriangle(vec3 ro, vec3 rd, int triIdx, vec3 v0, vec3 v1, vec3 v2,
                       vec2 uv0, vec2 uv1, vec2 uv2, inout HitInfo best) {
  vec3 e1 = v1 - v0, e2 = v2 - v0;
  vec3 h = cross(rd, e2);
  float det = dot(e1, h);
  if (abs(det) < 1e-7) return false;

  float invDet = 1.0 / det;
  vec3 s = ro - v0;
  float u = dot(s, h) * invDet;
  if (u < 0.0 || u > 1.0) return false;

  vec3 q = cross(s, e1);
  float v = dot(rd, q) * invDet;
  if (v < 0.0 || u + v > 1.0) return false;

  float t = dot(e2, q) * invDet;
  if (t < EPSILON || t >= best.t) return false;

  vec2 hitUv = (1.0 - u - v) * uv0 + u * uv1 + v * uv2;
  int isLeaf = triIdx >= uBarkTriCount ? 1 : 0;
  if (isLeaf == 1 && textureLod(uLeafAlbedo, hitUv, 0.0).a < 0.5)
    return false;

  best.hit = true;
  best.t = t;
  best.triIdx = triIdx;
  best.u = u;
  best.v = v;
  best.uv = hitUv;
  best.isLeaf = isLeaf;
  return true;
}

void intersectGroundPlane(vec3 ro, vec3 rd, inout HitInfo best) {
  if (abs(rd.y) < 1e-6) return;
  float t = -ro.y / rd.y;
  if (t < EPSILON || t >= best.t) return;

  vec3 p = ro + t * rd;
  if (abs(p.x) > 4.0 || abs(p.z) > 4.0) return;

  best.hit = true;
  best.t = t;
  best.triIdx = -1;
  best.uv = vec2(0.0);
  best.isLeaf = 2;
}

bool traverseBVH(vec3 ro, vec3 rd, bool shadowOnly, inout HitInfo best) {
  if (uHasBVH == 0) return false;

  vec3 localRo = ro - uMeshCenter;
  vec3 invRd = 1.0 / mix(rd, vec3(1e-8), equal(rd, vec3(0.0)));

  int stack[BVH_STACK_SIZE];
  int stackTop = 0;
  stack[0] = 0;

  while (stackTop >= 0) {
    int nodeIdx = stack[stackTop--];

    vec3 bMin, bMax;
    int leftIdx, payload;
    readBVHNode(nodeIdx, bMin, bMax, leftIdx, payload);

    if (!intersectAABB(localRo, invRd, bMin, bMax, best.t))
      continue;

    if (leftIdx < 0) {
      vec3 v0, v1, v2, n0, n1, n2;
      vec2 uv0, uv1, uv2;
      readTriangle(payload, v0, v1, v2, n0, n1, n2, uv0, uv1, uv2);
      if (intersectTriangle(localRo, rd, payload, v0, v1, v2, uv0, uv1, uv2, best) &&
          shadowOnly) {
        return true;
      }
    } else if (stackTop + 2 < BVH_STACK_SIZE) {
      stack[++stackTop] = payload;
      stack[++stackTop] = leftIdx;
    }
  }
  return best.hit;
}

vec3 computeHitNormal(HitInfo hit, vec3 rd) {
  if (hit.isLeaf == 2) return vec3(0.0, 1.0, 0.0);

  vec3 v0, v1, v2, n0, n1, n2;
  vec2 uv0, uv1, uv2;
  readTriangle(hit.triIdx, v0, v1, v2, n0, n1, n2, uv0, uv1, uv2);

  vec3 normal = normalize(cross(v1 - v0, v2 - v0));
  if (dot(normal, rd) > 0.0) {
    normal = -normal;
    n0 = -n0; n1 = -n1; n2 = -n2;
  }

  if (uMeshSmooth == 1) {
    vec3 smoothN = (1.0 - hit.u - hit.v) * n0 + hit.u * n1 + hit.v * n2;
    if (length(smoothN) > 1e-5) {
      vec3 interpN = normalize(smoothN);
      if (dot(interpN, rd) < 0.0) normal = interpN;
    }
  }

  return normal;
}

vec3 traceSample(vec2 uv, vec3 forward, vec3 right, vec3 up, float halfWidth, float halfHeight) {
  vec2 ndc = uv * 2.0 - 1.0;
  vec3 ro = uCamPos;
  vec3 rd = normalize(forward + right * (ndc.x * halfWidth) + up * (ndc.y * halfHeight));

  HitInfo hit;
  hit.hit = false;
  hit.t = 1e20;
  traverseBVH(ro, rd, false, hit);
  intersectGroundPlane(ro, rd, hit);

  if (!hit.hit) return vec3(0.0);

  vec3 hitPoint = ro + hit.t * rd;
  vec3 N = computeHitNormal(hit, rd);

  vec3 L = normalize(uSunDir);
  vec3 H = normalize(L - rd);

  float shadow = 1.0;
  if (uEnableShadows == 1 && dot(N, L) > 0.0) {
    HitInfo shadowHit;
    shadowHit.hit = false;
    shadowHit.t = 50.0;
    if (traverseBVH(hitPoint + N * (EPSILON * 2.0), L, true, shadowHit))
      shadow = 0.0;
  }

  vec3 albedo = vec3(0.35, 0.36, 0.34);
  float specScale = 0.0;
  if (hit.isLeaf == 0) {
    albedo = textureLod(uBarkAlbedo, hit.uv, 1.5).rgb;
    specScale = 0.03;
  } else if (hit.isLeaf == 1) {
    albedo = textureLod(uLeafAlbedo, hit.uv, 0.5).rgb;
    specScale = 0.05;
  }

  vec3 ambient = albedo * uSunAmbient;
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, H), 0.0), uShininess) * specScale;
  return ambient + shadow * ((albedo * diff + vec3(spec)) * uSunColor);
}

void main() {
  vec3 forward = normalize(uCamTarget - uCamPos);
  vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, forward);

  float aspect = uResolution.x / uResolution.y;
  float halfHeight = tan(uCamFov * 0.5);
  float halfWidth = aspect * halfHeight;
  vec2 texel = 1.0 / uResolution;

  vec3 color = vec3(0.0);
  color += traceSample(vUv + vec2(-0.25, -0.25) * texel, forward, right, up, halfWidth, halfHeight);
  color += traceSample(vUv + vec2( 0.25, -0.25) * texel, forward, right, up, halfWidth, halfHeight);
  color += traceSample(vUv + vec2(-0.25,  0.25) * texel, forward, right, up, halfWidth, halfHeight);
  color += traceSample(vUv + vec2( 0.25,  0.25) * texel, forward, right, up, halfWidth, halfHeight);

  fragColor = vec4(color * 0.25, 1.0);
}`,ye=class{renderer;shader;vao;vbo;bvhTexture=null;triTexture=null;barkTriCount=0;barkAlbedoTexture=null;leafAlbedoTexture=null;shadows=!0;sunlight={direction:[1.5,2.5,1.5],color:[1,.95,.88],intensity:1.2,ambient:[.25,.25,.28]};mesh={enabled:!0,shininess:32,center:[0,0,0],smooth:!0};constructor(e){this.renderer=e??w.getInstance(),this.shader=new ie(_e,ve);let t=new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]);this.vbo=new D,this.vbo.setData(t),this.vao=new k,this.vao.addBuffer(this.vbo,new A([{location:0,size:2}]))}setTextures(e,t){this.barkAlbedoTexture=e,this.leafAlbedoTexture=t}uploadTree(e,t,n,r,i=8){let a=e.length/i,o=new Float32Array(e.length+n.length);o.set(e,0),o.set(n,e.length);let s=new Uint32Array(t.length+r.length);s.set(t,0);for(let e=0;e<r.length;e++)s[t.length+e]=r[e]+a;this.barkTriCount=Math.floor(t.length/3),this.uploadBVH(o,s,i)}uploadBVH(e,t,n=8){let r=ge.uploadToGPU(this.renderer.gl,e,t,n,this.bvhTexture,this.triTexture);r&&(this.bvhTexture=r.bvhTexture,this.triTexture=r.triTexture,this.mesh.enabled=!0)}render(e,t,n){let r=this.renderer.gl;this.shader.use(),this.shader.setVec2(`uResolution`,t,n),this.shader.setVec3(`uCamPos`,...e.position),this.shader.setVec3(`uCamTarget`,...e.target),this.shader.setFloat(`uCamFov`,e.fov);let i=this.mesh.enabled&&this.bvhTexture!==null?1:0;this.shader.setInt(`uHasBVH`,i),this.shader.setInt(`uBarkTriCount`,this.barkTriCount),this.shader.setVec3(`uMeshCenter`,...this.mesh.center),this.shader.setInt(`uMeshSmooth`,+!!this.mesh.smooth),this.shader.setFloat(`uShininess`,this.mesh.shininess),this.barkAlbedoTexture&&this.shader.setTexture(`uBarkAlbedo`,this.barkAlbedoTexture,0),this.leafAlbedoTexture&&this.shader.setTexture(`uLeafAlbedo`,this.leafAlbedoTexture,1),i&&(this.shader.setTexture(`uBVHTexture`,this.bvhTexture,5),this.shader.setTexture(`uTriTexture`,this.triTexture,6));let{direction:a,color:o,intensity:s,ambient:c}=this.sunlight;this.shader.setVec3(`uSunDir`,...a),this.shader.setVec3(`uSunColor`,o[0]*s,o[1]*s,o[2]*s),this.shader.setVec3(`uSunAmbient`,...c),this.shader.setInt(`uEnableShadows`,+!!this.shadows),r.disable(r.DEPTH_TEST),this.renderer.drawArrays(this.vao,6)}dispose(){this.bvhTexture?.dispose(),this.triTexture?.dispose(),this.bvhTexture=null,this.triTexture=null,this.mesh.enabled=!1}},be=d(`<div class="error-box svelte-1uha8ag"> </div>`),xe=d(`<button type="button"> </button>`),Se=d(`<label class="input-row svelte-1uha8ag"><span>Radius</span> <input type="number" min="0.5" max="6" step="0.1" class="svelte-1uha8ag"/></label>`),Ce=d(`<label class="input-row svelte-1uha8ag"><span>Radius X</span> <input type="number" min="0.5" max="6" step="0.1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Radius Y</span> <input type="number" min="0.5" max="6" step="0.1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Radius Z</span> <input type="number" min="0.5" max="6" step="0.1" class="svelte-1uha8ag"/></label>`,1),we=d(`<label class="input-row svelte-1uha8ag"><span>Radius</span> <input type="number" min="0.5" max="6" step="0.1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Height</span> <input type="number" min="1" max="10" step="0.1" class="svelte-1uha8ag"/></label>`,1),Te=d(`<label class="input-row svelte-1uha8ag"><span>Width</span> <input type="number" min="0.5" max="8" step="0.1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Height</span> <input type="number" min="0.5" max="8" step="0.1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Depth</span> <input type="number" min="0.5" max="8" step="0.1" class="svelte-1uha8ag"/></label>`,1),Ee=d(`<div class="viewport svelte-1uha8ag"><canvas class="svelte-1uha8ag"></canvas> <aside class="controls-panel svelte-1uha8ag"><header class="panel-header svelte-1uha8ag"><h1 class="svelte-1uha8ag">Tree Controls</h1></header> <div class="panel-body svelte-1uha8ag"><!> <section class="section svelte-1uha8ag"><h2 class="svelte-1uha8ag">View Mode</h2> <div class="mode-grid svelte-1uha8ag"></div></section> <section class="section svelte-1uha8ag"><h2 class="svelte-1uha8ag">Leaf</h2> <div class="canopy-grid svelte-1uha8ag"></div> <label class="input-row svelte-1uha8ag"><span>Scale X</span> <input type="number" min="0.1" max="5" step="0.05" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Scale Z</span> <input type="number" min="0.1" max="5" step="0.05" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Leaves Per Tip</span> <input type="number" min="0" max="20" step="1" class="svelte-1uha8ag"/></label></section> <section class="section svelte-1uha8ag"><h2 class="svelte-1uha8ag">Canopy</h2> <div class="canopy-grid svelte-1uha8ag"></div> <!> <label class="input-row svelte-1uha8ag"><span>Density</span> <input type="number" min="1" max="60" step="1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Offset Y</span> <input type="number" min="0" max="8" step="0.1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Offset X</span> <input type="number" min="-4" max="4" step="0.1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Offset Z</span> <input type="number" min="-4" max="4" step="0.1" class="svelte-1uha8ag"/></label></section> <section class="section svelte-1uha8ag"><h2 class="svelte-1uha8ag">Growth</h2> <label class="input-row svelte-1uha8ag"><span>Growth Step</span> <input type="number" min="0.04" max="0.5" step="0.01" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Influence Radius</span> <input type="number" min="0.2" max="4.0" step="0.05" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Kill Radius</span> <input type="number" min="0.05" max="1.5" step="0.05" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Tip Radius</span> <input type="number" min="0.001" max="0.04" step="0.001" class="svelte-1uha8ag"/></label></section> <section class="section svelte-1uha8ag"><h2 class="svelte-1uha8ag">Roots &amp; Trunk</h2> <label class="input-row svelte-1uha8ag"><span>Root Count</span> <input type="number" min="1" max="20" step="1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Root Radius</span> <input type="number" max="3" step="0.1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Spread</span> <input type="number" min="0" max="2" step="0.05" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Steering Strength</span> <input type="number" min="0" max="1" step="0.05" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Max Trunk Steps</span> <input type="number" min="10" max="300" step="5" class="svelte-1uha8ag"/></label></section> <section class="section svelte-1uha8ag"><h2 class="svelte-1uha8ag">Smoothing &amp; Tapering</h2> <label class="input-row svelte-1uha8ag"><span>Iterations</span> <input type="number" min="0" max="20" step="1" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Strength</span> <input type="number" min="0" max="1" step="0.05" class="svelte-1uha8ag"/></label> <label class="input-row svelte-1uha8ag"><span>Taper Rate</span> <input type="number" min="0" max="0.03" step="0.001" class="svelte-1uha8ag"/></label></section></div></aside></div>`);function K(l,d){e(d,!0);let E,oe=new ce,D=i(`Sphere`),O=i(2.5),k=i(2.5),A=i(2),j=i(2.5),M=i(2.5),N=i(4.5),P=i(2.2),F=i(4),L=i(4),R=i(4),z=i(4),B=i(2.8),V=i(12),H=i(0),U=i(2.2),W=i(0),G=i(.15),ge=i(1.2),_e=i(.25),ve=i(.006),K=i(1),q=i(1),De=i(.5),Oe=i(.2),ke=i(100),J=i(`RayTrace`),Ae=i(`Default`),je=i(1),Me=i(1),Ne=i(5),Pe=i(.5),Fe=i(.005),Ie=i(5),Le=i(null),Y=null,X=null,Z=null,Q=null,$=null,Re=i(!1),ze=null,Be=[`Sphere`,`Ellipsoid`,`Cone`,`Cylinder`,`Box`,`Hemisphere`];function Ve(){switch(S(D)){case`Sphere`:return new I.Sphere([0,0,0],S(O));case`Ellipsoid`:return new I.Ellipsoid([0,0,0],[S(k),S(A),S(j)]);case`Cone`:return new I.Cone([0,0,0],S(M),S(N));case`Cylinder`:return new I.Cylinder([0,0,0],S(P),S(F));case`Box`:return new I.Box([0,0,0],S(L),S(R),S(z));case`Hemisphere`:return new I.Hemisphere([0,0,0],S(B))}}function He(){n(Le,null);try{let e=S(K)>1&&S(q)<=0?.5:S(q);e!==S(q)&&n(q,e,!0);let{skeletonGeometry:t,branchGeometry:r,leafGeometry:i}=le(Ve(),{density:S(V),offsetX:S(H),offsetY:S(U),offsetZ:S(W),growthStep:S(G),influenceRadius:S(ge),killRadius:S(_e),tipRadius:S(ve),maxIterations:500,rootCount:S(K),rootRadius:e,spread:S(De),steeringStrength:S(Oe),maxTrunkSteps:S(ke),smoothIterations:S(Ne),smoothStrength:S(Pe),taperRate:S(Fe),ringSegments:8,leafSize:.26,leafScaleX:S(je),leafScaleZ:S(Me),leavesPerTip:S(Ie)});Y?.setGeometry(t),X?.setGeometry(r),Z?.setGeometry(i),Q?.uploadTree(r.vertices,r.indices,i.vertices,i.indices,8)}catch(e){n(Le,e instanceof Error?e.message:String(e),!0)}}y(()=>{let e=w.getInstance(E);e.enableDepthTest();let t=new ie(ue,de),r=new ie(fe,pe),i=new ie(me,he);Q=new ye(e);let a=new ae(T.Repeat);$=new ae(T.ClampToEdge),a.loadUrl(`${re}/textures/bark/bark_albedo.jpg`),Q.setTextures(a,$),Y=new se({vertices:new Float32Array,indices:new Uint32Array,hasUV:!1}),Y.setupBuffers(),X=new se({vertices:new Float32Array,indices:new Uint32Array,hasUV:!0}),X.setupBuffers(),Z=new se({vertices:new Float32Array,indices:new Uint32Array,hasUV:!0}),Z.setupBuffers(),n(Re,!0),He();let o,s=()=>{e.clear(0,0,0,1);let n=e.gl,c=E.width/Math.max(1,E.height),l=oe.getProjectionMatrix(c),u=oe.getViewMatrix();S(J)===`RayTrace`&&Q&&Q.render(oe,E.width,E.height),n.enable(n.DEPTH_TEST),n.depthFunc(n.LESS),S(J)===`Mesh`&&X&&X.geometry.indices.length>0&&(r.use(),r.setMat4(`uProjection`,l),r.setMat4(`uView`,u),r.setTexture(`uBarkAlbedo`,a,0),X.draw(e,r,C.Triangles)),S(J)===`Mesh`&&Z&&Z.geometry.indices.length>0&&$&&(n.disable(n.CULL_FACE),i.use(),i.setMat4(`uProjection`,l),i.setMat4(`uView`,u),i.setTexture(`uLeafAlbedo`,$,0),Z.draw(e,i,C.Triangles)),S(J)===`Skeleton`&&Y&&Y.geometry.indices.length>0&&(t.use(),t.setMat4(`uProjection`,l),t.setMat4(`uView`,u),Y.draw(e,t,C.Lines)),o=requestAnimationFrame(s)},c=()=>{let t=window.devicePixelRatio||1;E.width=window.innerWidth*t,E.height=window.innerHeight*t,e.setViewport(0,0,E.width,E.height)},l=oe.attachControls(E);return window.addEventListener(`resize`,c),c(),o=requestAnimationFrame(s),()=>{l(),window.removeEventListener(`resize`,c),cancelAnimationFrame(o),ze&&clearTimeout(ze),a.dispose(),$?.dispose(),$=null,Q?.dispose()}}),g(()=>{S(Re)&&$&&$.loadUrl(`${re}/textures/leaf/${{Default:`default_leaf.png`,"Fall Leaf":`autumn_leaf.png`,Bramble:`bramble_leaf.png`,Bamboo:`bamboo_leaf.png`}[S(Ae)]}`)}),g(()=>{S(D),S(O),S(k),S(A),S(j),S(M),S(N),S(P),S(F),S(L),S(R),S(z),S(B),S(V),S(H),S(U),S(W),S(G),S(ge),S(_e),S(ve),S(K),S(q),S(De),S(Oe),S(ke),S(Ne),S(Pe),S(Fe),S(je),S(Me),S(Ie),S(Re)&&(ze&&clearTimeout(ze),ze=setTimeout(()=>{He()},20))});var Ue=Ee(),We=h(Ue);ee(We,e=>E=e,()=>E);var Ge=c(We,2),Ke=c(h(Ge),2),qe=h(Ke),Je=e=>{var t=be(),n=o(t,!0);s(()=>u(n,S(Le))),x(e,t)};p(qe,e=>{S(Le)&&e(Je)});var Ye=c(qe,2),Xe=c(h(Ye),2);v(Xe,20,()=>[`Mesh`,`Skeleton`,`RayTrace`],m,(e,r)=>{var i=xe();let a;var c=o(i,!0);s(()=>{a=te(i,1,`canopy-pill svelte-1uha8ag`,null,a,{active:S(J)===r}),u(c,r)}),t(`click`,i,()=>n(J,r,!0)),x(e,i)}),r(Xe),r(Ye);var Ze=c(Ye,2),Qe=c(h(Ze),2);v(Qe,20,()=>[`Default`,`Fall Leaf`,`Bramble`,`Bamboo`],m,(e,r)=>{var i=xe();let a;var c=o(i,!0);s(()=>{a=te(i,1,`canopy-pill svelte-1uha8ag`,null,a,{active:S(Ae)===r}),u(c,r)}),t(`click`,i,()=>n(Ae,r,!0)),x(e,i)}),r(Qe);var $e=c(Qe,2),et=c(h($e),2);f(et),r($e);var tt=c($e,2),nt=c(h(tt),2);f(nt),r(tt);var rt=c(tt,2),it=c(h(rt),2);f(it),r(rt),r(Ze);var at=c(Ze,2),ot=c(h(at),2);v(ot,21,()=>Be,m,(e,r)=>{var i=xe();let a;var c=o(i,!0);s(()=>{a=te(i,1,`canopy-pill svelte-1uha8ag`,null,a,{active:S(D)===S(r)}),u(c,S(r))}),t(`click`,i,()=>n(D,S(r),!0)),x(e,i)}),r(ot);var st=c(ot,2),ct=e=>{var t=Se(),i=c(h(t),2);f(i),r(t),b(i,()=>S(O),e=>n(O,e)),x(e,t)},lt=e=>{var t=Ce(),i=a(t),o=c(h(i),2);f(o),r(i);var s=c(i,2),l=c(h(s),2);f(l),r(s);var u=c(s,2),d=c(h(u),2);f(d),r(u),b(o,()=>S(k),e=>n(k,e)),b(l,()=>S(A),e=>n(A,e)),b(d,()=>S(j),e=>n(j,e)),x(e,t)},ut=e=>{var t=we(),i=a(t),o=c(h(i),2);f(o),r(i);var s=c(i,2),l=c(h(s),2);f(l),r(s),b(o,()=>S(M),e=>n(M,e)),b(l,()=>S(N),e=>n(N,e)),x(e,t)},dt=e=>{var t=we(),i=a(t),o=c(h(i),2);f(o),r(i);var s=c(i,2),l=c(h(s),2);f(l),r(s),b(o,()=>S(P),e=>n(P,e)),b(l,()=>S(F),e=>n(F,e)),x(e,t)},ft=e=>{var t=Te(),i=a(t),o=c(h(i),2);f(o),r(i);var s=c(i,2),l=c(h(s),2);f(l),r(s);var u=c(s,2),d=c(h(u),2);f(d),r(u),b(o,()=>S(L),e=>n(L,e)),b(l,()=>S(R),e=>n(R,e)),b(d,()=>S(z),e=>n(z,e)),x(e,t)},pt=e=>{var t=Se(),i=c(h(t),2);f(i),r(t),b(i,()=>S(B),e=>n(B,e)),x(e,t)};p(st,e=>{S(D)===`Sphere`?e(ct):S(D)===`Ellipsoid`?e(lt,1):S(D)===`Cone`?e(ut,2):S(D)===`Cylinder`?e(dt,3):S(D)===`Box`?e(ft,4):S(D)===`Hemisphere`&&e(pt,5)});var mt=c(st,2),ht=c(h(mt),2);f(ht),r(mt);var gt=c(mt,2),_t=c(h(gt),2);f(_t),r(gt);var vt=c(gt,2),yt=c(h(vt),2);f(yt),r(vt);var bt=c(vt,2),xt=c(h(bt),2);f(xt),r(bt),r(at);var St=c(at,2),Ct=c(h(St),2),wt=c(h(Ct),2);f(wt),r(Ct);var Tt=c(Ct,2),Et=c(h(Tt),2);f(Et),r(Tt);var Dt=c(Tt,2),Ot=c(h(Dt),2);f(Ot),r(Dt);var kt=c(Dt,2),At=c(h(kt),2);f(At),r(kt),r(St);var jt=c(St,2),Mt=c(h(jt),2),Nt=c(h(Mt),2);f(Nt),r(Mt);var Pt=c(Mt,2),Ft=c(h(Pt),2);f(Ft),r(Pt);var It=c(Pt,2),Lt=c(h(It),2);f(Lt),r(It);var Rt=c(It,2),zt=c(h(Rt),2);f(zt),r(Rt);var Bt=c(Rt,2),Vt=c(h(Bt),2);f(Vt),r(Bt),r(jt);var Ht=c(jt,2),Ut=c(h(Ht),2),Wt=c(h(Ut),2);f(Wt),r(Ut);var Gt=c(Ut,2),Kt=c(h(Gt),2);f(Kt),r(Gt);var qt=c(Gt,2),Jt=c(h(qt),2);f(Jt),r(qt),r(Ht),r(Ke),r(Ge),r(Ue),s(()=>_(Ft,`min`,S(K)>1?.1:0)),b(et,()=>S(je),e=>n(je,e)),b(nt,()=>S(Me),e=>n(Me,e)),b(it,()=>S(Ie),e=>n(Ie,e)),b(ht,()=>S(V),e=>n(V,e)),b(_t,()=>S(U),e=>n(U,e)),b(yt,()=>S(H),e=>n(H,e)),b(xt,()=>S(W),e=>n(W,e)),b(wt,()=>S(G),e=>n(G,e)),b(Et,()=>S(ge),e=>n(ge,e)),b(Ot,()=>S(_e),e=>n(_e,e)),b(At,()=>S(ve),e=>n(ve,e)),b(Nt,()=>S(K),e=>n(K,e)),b(Ft,()=>S(q),e=>n(q,e)),b(Lt,()=>S(De),e=>n(De,e)),b(zt,()=>S(Oe),e=>n(Oe,e)),b(Vt,()=>S(ke),e=>n(ke,e)),b(Wt,()=>S(Ne),e=>n(Ne,e)),b(Kt,()=>S(Pe),e=>n(Pe,e)),b(Jt,()=>S(Fe),e=>n(Fe,e)),x(l,Ue),ne()}l([`click`]);export{K as component};
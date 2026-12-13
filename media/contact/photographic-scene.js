(function(){"use strict";const vertex=`varying vec2 vUv;
    void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}`;const fragment=`precision highp float;
    varying vec2 vUv;
    uniform sampler2D uFrameA,uClean,uDepth,uCar,uHouse;
    uniform vec2 uCover,uMove;
    uniform float uCarDepth,uHouseDepth,uTime;
    float linearData(float x){return x<=0.04045?x/12.92:pow((x+0.055)/1.055,2.4);}
    float depthAt(vec2 uv){return linearData(texture2D(uDepth,uv).r);}
    float carAt(vec2 uv){return linearData(texture2D(uCar,uv).r);}
    float houseAt(vec2 uv){return linearData(texture2D(uHouse,uv).r);}
    vec3 film(vec2 uv){return texture2D(uFrameA,uv).rgb;}
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+1.0),f.x),f.y);
    }
    float cloud(vec2 p){return noise(p)*0.57+noise(p*2.03+17.4)*0.28+noise(p*4.11+31.8)*0.15;}
    float chimneySmoke(vec2 uv){

      vec2 p=(uv-vec2(0.8021,0.8194))*vec2(1.777778,1.0);
      float h=p.y/0.125;
      if(h<=0.0||h>=1.0||abs(p.x)>0.065)return 0.0;
      float wind=-h*0.022+sin(h*9.0-uTime*0.21)*0.005*h;
      float width=0.0022+pow(h,0.82)*0.018;
      float across=(p.x-wind)/width;
      if(abs(across)>3.0)return 0.0;
      float billow=cloud(vec2(across*1.5,h*7.0-uTime*0.24));
      float body=exp(-across*across*1.45);
      return body*(0.30+0.70*billow)*smoothstep(0.0,0.024,h)*(1.0-smoothstep(0.55,1.0,h))*0.40;
    }
    vec3 foregroundFireflies(vec2 uv){
      vec3 light=vec3(0.0);if(uv.y>0.43)return light;
      for(int i=0;i<18;i++){
        float seed=float(i)+1.0;
        float a=hash(vec2(seed,2.7)),b=hash(vec2(seed,8.2));
        float phase=seed*2.39996;
        vec2 position=vec2(0.47+a*0.49,0.035+b*b*0.255);
        position+=vec2(sin(uTime*(0.21+a*0.13)+phase)*0.0035+sin(uTime*0.63+phase)*0.001,sin(uTime*(0.31+b*0.14)+phase)*0.0028);
        float near=1.0-b;
        vec2 delta=(uv+uMove*(0.025+depthAt(position))-position)*vec2(1.777778,1.0);
        float radius=mix(0.00085,0.00165,near);
        float distance2=dot(delta,delta)/(radius*radius);
        if(distance2<160.0){
          float pulse=0.08+0.92*pow(0.5+0.5*sin(uTime*(0.65+a*0.8)+phase),3.0);
          float glow=exp(-distance2*2.2)*0.90+exp(-distance2/22.0)*0.12+exp(-distance2/85.0)*0.014;
          vec3 tint=mix(vec3(0.83,0.94,0.64),vec3(0.65,0.87,0.83),a);
          light+=tint*glow*pulse;
        }
      }
      return light;
    }
    vec3 hillsideOrbs(vec2 uv){
      vec3 light=vec3(0.0);
      for(int i=0;i<2;i++){
        float seed=float(i);
        vec2 anchor=i==0?vec2(.665,.53):vec2(.885,.47);
        vec2 position=anchor+vec2(sin(uTime*.13+seed*2.1)*.002,sin(uTime*.17+seed)*.0015);
        vec2 delta=(uv+uMove*(.025+depthAt(anchor))-position)*vec2(1.777778,1.0);
        float d=dot(delta,delta)/(.0015*.0015);
        float glow=exp(-d*1.8)*.85+exp(-d/15.0)*.11+exp(-d/65.0)*.018;
        light+=vec3(.76,.93,.83)*glow*(.82+.18*sin(uTime*.65+seed*2.3));
      }
      return light;
    }
    void main(){
      vec2 center=(vUv-0.5)*uCover+0.5;
      vec2 terrainUV=center+uMove*(0.025+depthAt(center));
      float terrainAlpha=1.0-clamp(carAt(terrainUV)+houseAt(terrainUV),0.0,1.0);
      vec3 color=mix(texture2D(uClean,terrainUV).rgb,film(terrainUV),terrainAlpha);
      vec2 houseUV=center+uMove*(0.025+uHouseDepth);
      color=mix(color,vec3(0.39,0.43,0.40),chimneySmoke(houseUV));
      color=mix(color,film(houseUV),houseAt(houseUV));
      vec2 carUV=center+uMove*(0.025+uCarDepth);
      color=mix(color,film(carUV),carAt(carUV));
      float unoccluded=1.0-clamp(carAt(carUV)+houseAt(houseUV),0.0,1.0);
      color+=(foregroundFireflies(center)+hillsideOrbs(center))*unoccluded;
      gl_FragColor=vec4(clamp(color,0.0,1.0),1.0);
    }`;window.__CONTACT_PHOTO_SHADERS={vertex,fragment};class ContactPhotographicScene{constructor({page,world,canvas,paused}){Object.assign(this,{page,world,canvas,paused});this.aim={x:0,y:0};this.smooth={x:0,y:0};this.elapsed=0;this.frame=0;this.visible=false;this.ready=false;world.addEventListener("pointermove",event=>{if(this.paused)return;const rect=world.getBoundingClientRect();this.aim.x=Math.max(-1,Math.min(1,((event.clientX-rect.left)/rect.width-.5)*2));this.aim.y=Math.max(-1,Math.min(1,((event.clientY-rect.top)/rect.height-.5)*2))});world.addEventListener("pointerleave",()=>{this.aim.x=0;this.aim.y=0});this.tick=this.tick.bind(this)}async loadAsset(){if(window.__CONTACT_PHOTOGRAPHIC)return window.__CONTACT_PHOTOGRAPHIC;return new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="media/contact/photographic-data.js";script.onload=()=>window.__CONTACT_PHOTOGRAPHIC?resolve(window.__CONTACT_PHOTOGRAPHIC):reject(Error("Photographic scene data missing"));script.onerror=()=>reject(Error("Photographic scene could not load"));document.head.appendChild(script)})}async start(){const asset=await this.loadAsset();const T=await window.__three();this.meta=asset.meta;const load=uri=>new Promise((resolve,reject)=>new T.TextureLoader().load(uri,texture=>{texture.colorSpace=T.NoColorSpace;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;resolve(texture)},void 0,reject));const keys=["beauty","clean","depth","car","house"];const textures=await Promise.all(keys.map(key=>load(asset.images[key])));this.textures=Object.fromEntries(keys.map((key,i)=>[key,textures[i]]));const lightweight=window.matchMedia("(max-width: 700px)").matches||navigator.deviceMemory&&navigator.deviceMemory<=4||navigator.connection&&navigator.connection.saveData;this.lightweight=lightweight;this.frames=[this.textures.beauty];this.renderer=new T.WebGLRenderer({canvas:this.canvas,alpha:false,antialias:false,powerPreference:"low-power"});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));this.renderer.toneMapping=T.NoToneMapping;this.renderer.outputColorSpace=T.LinearSRGBColorSpace;this.scene=new T.Scene;this.camera=new T.OrthographicCamera(-1,1,1,-1,0,2);this.camera.position.z=1;this.uniforms={uFrameA:{value:this.textures.beauty},uClean:{value:this.textures.clean},uDepth:{value:this.textures.depth},uCar:{value:this.textures.car},uHouse:{value:this.textures.house},uCover:{value:new T.Vector2(1,1)},uMove:{value:new T.Vector2(0,0)},uCarDepth:{value:this.meta.carDepth},uHouseDepth:{value:this.meta.houseDepth},uTime:{value:0}};this.material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:this.uniforms,depthTest:false,depthWrite:false,toneMapped:false});this.scene.add(new T.Mesh(new T.PlaneGeometry(2,2),this.material));this.resize=()=>{const width=this.page.clientWidth,height=this.page.clientHeight;if(!width||!height)return;const sourceLimit=Math.min(this.meta.width/width,this.meta.height/height);this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,sourceLimit));this.renderer.setSize(width,height,false);const aspect=width/height,imageAspect=this.meta.width/this.meta.height;this.uniforms.uCover.value.set(Math.min(1,aspect/imageAspect)/1.045,Math.min(1,imageAspect/aspect)/1.045);if(this.ready&&this.visible)this.wake()};this.resize();this.observer=new ResizeObserver(this.resize);this.observer.observe(this.page);this.canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();this.ready=false;this.stop();this.world.classList.remove("ready")});this.canvas.addEventListener("webglcontextrestored",()=>{this.ready=true;this.world.classList.add("ready");this.wake()});this.ready=true;window.__CONTACT_DEBUG={mode:"Blender renders with layered depth parallax",renderer:this.renderer,scene:this.scene,camera:this.camera,depth:this.meta,sceneController:this};delete asset.images;delete asset.frames;if(!lightweight)this.checkFilm()}async checkFilm(){if(this.video||this.checkingFilm||!this.visible||this.lightweight)return;this.checkingFilm=true;try{const response=await fetch("media/contact/native-film.json",{cache:"no-store"});if(!response.ok)return;const film=await response.json();if(!film.ready)return;const v=document.createElement("video");v.muted=true;v.loop=true;v.playsInline=true;v.preload="auto";v.setAttribute("aria-hidden","true");this.video=v;v.src=film.video;v.addEventListener("loadeddata",()=>{this.videoTexture=new THREE.VideoTexture(v);this.videoTexture.colorSpace=THREE.NoColorSpace;this.videoTexture.minFilter=THREE.LinearFilter;this.videoTexture.magFilter=THREE.LinearFilter;this.videoTexture.generateMipmaps=false;this.uniforms.uFrameA.value=this.videoTexture;if(this.visible&&!this.paused)v.play().catch(()=>{});this.wake()},{once:true});v.addEventListener("error",()=>{this.uniforms.uFrameA.value=this.textures.beauty;v.pause();if(this.videoTexture)this.videoTexture.dispose();this.video=null});v.load()}catch(e){}finally{this.checkingFilm=false;if(!this.video&&this.visible){clearTimeout(this.filmTimer);this.filmTimer=setTimeout(()=>this.checkFilm(),15e3)}}}setVisible(value){this.visible=value;if(value){this.checkFilm();if(this.video&&!this.paused)this.video.play().catch(()=>{});this.wake()}else{if(this.video)this.video.pause();clearTimeout(this.filmTimer);this.stop()}}toScreen(px,py,depth){const W=this.meta.width||2560,H=this.meta.height||1440,c=this.uniforms.uCover.value,m=this.uniforms.uMove.value;const el=this.renderer.domElement,w=el.clientWidth,h=el.clientHeight,k=.025+depth;const u=px/W-m.x*k,v=1-py/H-m.y*k;return[((u-.5)/c.x+.5)*w,(1-((v-.5)/c.y+.5))*h]}setPaused(value){this.paused=value;if(this.video){if(value)this.video.pause();else if(this.visible)this.video.play().catch(()=>{})}this.wake()}stop(){if(this.frame){cancelAnimationFrame(this.frame);this.frame=0}}wake(){if(this.ready&&this.visible&&!this.frame){this.lastTime=performance.now();this.frame=requestAnimationFrame(this.tick)}}tick(time){this.frame=0;if(!this.ready||!this.visible||document.hidden)return;const dt=Math.min(.05,Math.max(0,(time-this.lastTime)/1e3));this.lastTime=time;if(!this.paused){this.elapsed+=dt;const ease=1-Math.exp(-dt*3);this.smooth.x+=(this.aim.x-this.smooth.x)*ease;this.smooth.y+=(this.aim.y-this.smooth.y)*ease;this.uniforms.uMove.value.set(this.smooth.x*.012+Math.sin(this.elapsed*.11)*8e-4,-this.smooth.y*.006+Math.sin(this.elapsed*.09)*4e-4)}this.uniforms.uTime.value=this.elapsed;this.renderer.render(this.scene,this.camera);if(this.onFrame)this.onFrame(this);if(!this.paused)this.frame=requestAnimationFrame(this.tick)}}window.ContactPhotographicScene=ContactPhotographicScene})();

/* Final image: soft bloom from very bright pixels, tone mapping, a slight vignette,
   and fine dither so the dark steel does not show colour bands. */
export function makePost(THREE,renderer){
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),scene=new THREE.Scene();
  const quad=new THREE.Mesh(new THREE.BufferGeometry(),null);quad.frustumCulled=false;scene.add(quad);
  quad.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
  const vs='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  const mat=(fs,u,extra={})=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,...extra});
  const T=()=>({value:null}),half={type:THREE.HalfFloatType,depthBuffer:false};
  const down=mat(`uniform sampler2D t;uniform vec2 px;uniform float first;varying vec2 v;
    vec3 s(vec2 o){return min(texture2D(t,v+o*px).rgb,vec3(24.));}
    void main(){vec3 c=s(vec2(0))*.25+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625;
      if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(1.5,3.6,l);}
      gl_FragColor=vec4(c,1.);}`,{t:T(),px:{value:new THREE.Vector2()},first:{value:0}});
  const up=mat(`uniform sampler2D t;uniform vec2 px;varying vec2 v;
    vec3 s(vec2 o){return texture2D(t,v+o*px).rgb;}
    void main(){gl_FragColor=vec4((s(vec2(0))*4.+(s(vec2(1,0))+s(vec2(-1,0))+s(vec2(0,1))+s(vec2(0,-1)))*2.+s(vec2(1,1))+s(vec2(-1,1))+s(vec2(1,-1))+s(vec2(-1,-1)))/16.,1.);}`,
    {t:T(),px:{value:new THREE.Vector2()}},{blending:THREE.AdditiveBlending,transparent:true});
  const out=mat(`uniform sampler2D t,b,a;uniform float bloom,shade;varying vec2 v;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){vec3 c=texture2D(t,v).rgb;if(shade>0.)c*=mix(1.,texture2D(a,v).r,shade*(1.-smoothstep(.35,1.4,max(c.r,max(c.g,c.b)))));c+=texture2D(b,v).rgb*bloom;
      vec2 e=v-.5;c*=1.-dot(e,e)*.55;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+71.)-1.)/255.;}`,{t:T(),b:T(),a:T(),bloom:{value:.16},shade:{value:0}},{toneMapped:true});
  /* contact shade: how much of the nearby space is filled with steel. Read from the depth picture at half size */
  const near=mat(`uniform sampler2D d;uniform mat4 inv;uniform vec2 px;uniform float scale;varying vec2 v;
    vec3 at(vec2 q){vec4 p=inv*vec4(q*2.-1.,texture2D(d,q).r*2.-1.,1.);return p.xyz/p.w;}
    void main(){vec3 p=at(v);if(-p.z>45.){gl_FragColor=vec4(1.,1.,0.,1.);return;}
      vec3 a=at(v+vec2(px.x,0.))-p,b=p-at(v-vec2(px.x,0.)),c=at(v+vec2(0.,px.y))-p,e=p-at(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
      float r=.42,s=min(r*scale/-p.z,.12),t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.;
      for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,g=t+float(i)*2.39996;vec2 q=v+vec2(cos(g)*px.x/px.y,sin(g))*s*f;vec3 h=at(q)-p;float l=length(h);o+=max(0.,dot(h/max(l,1e-4),n)-.12)*(1.-smoothstep(r*.5,r*1.6,l));}
      gl_FragColor=vec4(clamp(1.-o*.26,0.,1.),-p.z/64.,0.,1.);}`,{d:T(),inv:{value:null},px:{value:new THREE.Vector2()},scale:{value:1}});
  const soft=mat(`uniform sampler2D t;uniform vec2 px;varying vec2 v;
    void main(){vec2 c=texture2D(t,v).rg;float s=c.r*1.,w=1.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 q=texture2D(t,v+(vec2(x,y)+.5)*px*1.).rg;float k=max(0.,1.-abs(q.g-c.g)*90.);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`,{t:T(),px:{value:new THREE.Vector2()}});
  let main,chain=[],on=true,shade=null,contact=true;
  const pass=(m,target)=>{quad.material=m;renderer.setRenderTarget(target);renderer.render(scene,cam);};
  return {
    get target(){return main;},
    silent:false,                                      // true: draw everything except the last step to the screen (warm-up)
    /* switch the two effects without making new pictures, so a phone does not stall */
    use(b,c){on=b;contact=c;},
    size(w,h,samples,bloom,deep){
      contact=deep;
      main?.depthTexture?.dispose();main?.dispose();shade?.forEach(r=>r.dispose());shade=null;chain.forEach(c=>c.dispose());on=bloom;
      main=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples});
      if(deep){main.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);shade=[0,1].map(()=>new THREE.WebGLRenderTarget(w>>1,h>>1,{type:THREE.HalfFloatType,depthBuffer:false}));}
      chain=[];for(let i=0,a=w,b=h;i<5&&on;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);chain.push(new THREE.WebGLRenderTarget(a,b,half));}
    },
    /* list: [scene, camera] pairs. They share one depth buffer, so rooms join without a seam */
    render(...list){
      const auto=renderer.autoClear;renderer.setRenderTarget(main);renderer.autoClear=true;renderer.clear();renderer.autoClear=false;
      for(let i=0;i<list.length;i+=2)renderer.render(list[i],list[i+1]);
      if(on){
        chain.forEach((r,i)=>{const src=i?chain[i-1]:main;down.uniforms.t.value=src.texture;down.uniforms.px.value.set(1/src.width,1/src.height);down.uniforms.first.value=i?0:1;pass(down,r);});
        for(let i=chain.length-1;i>0;i--){up.uniforms.t.value=chain[i].texture;up.uniforms.px.value.set(1/chain[i].width,1/chain[i].height);pass(up,chain[i-1]);}
      }
      out.uniforms.shade.value=0;
      if(shade&&contact){const c=list[1];near.uniforms.d.value=main.depthTexture;near.uniforms.inv.value=c.projectionMatrixInverse;near.uniforms.px.value.set(2/main.width,2/main.height);near.uniforms.scale.value=c.projectionMatrix.elements[5]*.5;pass(near,shade[0]);
        soft.uniforms.t.value=shade[0].texture;soft.uniforms.px.value.set(2/main.width,2/main.height);pass(soft,shade[1]);out.uniforms.a.value=shade[1].texture;out.uniforms.shade.value=1;}
      if(this.silent){renderer.setRenderTarget(null);renderer.autoClear=auto;return;}
      out.uniforms.t.value=main.texture;out.uniforms.b.value=on?chain[0].texture:null;out.uniforms.bloom.value=on?.16:0;
      pass(out,null);renderer.autoClear=auto;
    }};
}

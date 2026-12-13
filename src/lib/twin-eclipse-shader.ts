// Astra × Ozzy, Twin Eclipse. Approved hybrid.glsl with the study palette supplied by CSS.
export const eclipsePalette = {
  ice: "--eclipse-ice",
  mint: "--eclipse-mint",
  glassBase: "--eclipse-glass-base",
  stripLight: "--eclipse-strip-light",
  mintNight: "--eclipse-mint-night",
  mintDay: "--eclipse-mint-day",
  cobaltNight: "--eclipse-cobalt-night",
  cobaltDay: "--eclipse-cobalt-day",
  reflection: "--eclipse-reflection",
  rimMint: "--eclipse-rim-mint",
  rimCobalt: "--eclipse-rim-cobalt",
  discBase: "--eclipse-disc-base",
  flareTint: "--eclipse-flare-tint",
  star: "--eclipse-star",
  comparisonGlass: "--eclipse-comparison-glass",
  dayLift: "--eclipse-day-lift",
} as const;

export const fragmentShader = `precision highp float;
varying vec2 uv;
uniform float time,energy,day,diam,texels;
uniform int style;
uniform vec2 mouse;
const float TAU=6.283185307;
uniform vec3 ${Object.keys(eclipsePalette).join(", ")};
float amp,dt,px,tiny,detail;
mat2 spin(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
float sat(float v){return clamp(v,0.,1.);}
float bell(float v){return exp(-v*v);}
float shine(vec3 n,vec3 l,float sharp){return pow(sat(dot(n,normalize(l))),sharp);}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float halo(float d,float w){return exp(-abs(d)/max(px*.55,w));}
vec3 sphere(vec2 p){return vec3(p,sqrt(max(.00001,1.-dot(p,p))));}
vec3 glass(vec2 p,vec3 tint){
 vec3 n=sphere(p);float r=length(p);
 float fr=pow(1.-n.z,2.35);
 vec3 col=glassBase+tint*(.018+.15*fr+.078*shine(n,vec3(-.6,.8,.12),5.));
 vec3 refl=reflect(vec3(0.,0.,-1.),n);
 float strip=bell((refl.y-.79+.22*refl.x+.17*mouse.x)/.108)*smoothstep(-.2,.66,refl.z)*(1.-smoothstep(-.3,.5,refl.x));
 col+=stripLight*.28*strip;
 col+=tint*(.18+.3*day)*halo(r-.969,.014);
 col+=ice*.68*shine(n,vec3(-.44+.15*mouse.x,.68+.12*mouse.y,.61),158.);
 col+=ice*.23*shine(n,vec3(.41,-.87,.22),28.);
 return col;
}
float puddle(vec2 q, float sep) {
 float d1=length((q-vec2(sep,.044))*vec2(1.,.93))-.355;
 float d2=length((q+vec2(.91*sep,.045))*vec2(1.,.94))-.402;
 float k=.301+.04*amp;
 float h=max(k-abs(d1-d2),0.)/k;
 return min(d1,d2)-.25*k*h*h;
}

vec3 liquid(vec2 q,float a,float scale,vec2 lightPos,out float dist){
 float joined=.5-.5*cos(a);
 float wave=sin(a+.7);
 float turn=.64+.51*sin(a)+.1*sin(a*2.)+.12*mouse.x;
 mat2 tilt=spin(-turn);
 q=tilt*q/scale;
 vec2 l=tilt*lightPos;
 q.y+=.038*sin(5.2*q.x+2.*a)+.025*cos(a+6.*q.x);
 q.x+=.013*sin(6.*q.y-2.*a);
 float sep=.413+.094*cos(a)-.019*joined-.027*amp;
 float d=puddle(q,sep);dist=d*scale;
 vec2 o=vec2(.003,0.);
 vec2 grad=vec2(puddle(q+o,sep)-puddle(q-o,sep),puddle(q+o.yx,sep)-puddle(q-o.yx,sep))/.006;
 vec3 n=normalize(vec3(grad*.56*smoothstep(0.,.145,d+.373),sqrt(max(.001,-d*3.68))+.061));
 n.xy+=vec2(.084*sin(7.*q.y+2.*a),.105*sin(6.*q.x-2.*a));
 n=normalize(n);
 float blend=smoothstep(-.224,.225,q.x+.109*sin(4.1*q.y+a)+.035*wave);
 vec3 teal=mix(mintNight,mintDay,day);
 vec3 cobalt=mix(cobaltNight,cobaltDay,day);
 vec3 tint=mix(teal,cobalt,blend);

 vec3 coat=tint*(.29+.31*n.z+.4*shine(n,vec3(.28,-.65,.31),5.));
 float rim=pow(max(0.,1.-n.z),2.);
 coat+=ice*(.81*shine(n,vec3(-.39,.6,.7),33.)+.31*shine(n,vec3(.44,.4,.8),109.));
 vec3 rr=reflect(vec3(0.,0.,-1.),n);
 float caustic=bell((dot(rr.xy,l)-.79-.123*cos(5.*rr.z+2.*a))/.104);
 coat+=mix(tint,ice,.46)*caustic*(.18+.14*joined)*smoothstep(-.49,.49,rr.z)*detail;
 float reflectLight=shine(n,vec3(l*.82,.69),18.);
 coat+=reflection*reflectLight*(.37+.45*joined);
 coat+=ice*shine(n,vec3(l,.34),29.)*(.33+.42*joined);
 coat+=tint*(.56*halo(d,.048)+.27*bell(length(q)/.15)*joined);
 coat+=mix(tint,ice,.42)*rim*.74;
 float w=px*.89/scale;
 vec3 foam=mix(tint,ice,.6)*halo(d,.013+.009*tiny);
 vec3 ambient=tint*(.42*halo(d,.098)+.09*halo(d,.25));
 return mix(ambient,coat,1.-smoothstep(-w,w,d))+.88*foam;
}
vec3 eclipse(vec2 p,float a,bool hybrid) {
 float r=length(p);float angle=atan(p.y,p.x);
 float total=.5-.5*cos(a);
 float phi=.77+.32*sin(a-.1)+.068*sin(2.*a)+.12*mouse.x;
 vec2 dir=vec2(cos(phi),sin(phi));
 float rad=hybrid?.801+.035*tiny:.675;
 float edge=r-rad-detail*(.0045*sin(9.*angle+3.*a)+.0027*sin(21.*angle-2.*a));
 float shift=(hybrid?.141:.205)*(1.-.94*total)*(1.-.53*tiny);
 float moonR=rad-(hybrid?.031:.048)-.016*tiny;
 vec2 center=-dir*shift+.019*mouse;
 vec2 mp=p-center;
 float d=length(mp)-moonR;
 float disk=smoothstep(-px,px,d);
 vec3 shell=glass(p,mint)*.61;
 float rays=.51+.20*sin(25.*angle+2.*sin(angle*7.)+2.*a)+.16*sin(41.*angle-a)+.082*sin(92.*angle+3.*a);
 vec3 hue=mix(rimMint,rimCobalt,sat(.43+.48*cos(angle+1.96)+day*.3));
 float intensity=.65+.33*total;
 vec3 corona=hue*halo(edge,.091)*(.57+.46*rays*detail)*intensity;
 corona+=hue*halo(edge,.048)*(.43+.15*total);
 corona+=mix(hue,ice,.62)*halo(edge,.012+.007*tiny)*(.73+.26*total);
 corona+=hue*(1.-smoothstep(-.009,.008+px,edge))*(.44+.61*halo(d,.044)+.105*sin(angle*13.+2.*a));
 corona+=ice*halo(d,.011)*(1.-smoothstep(.01,.04,edge));
 vec3 night=discBase+hue*.185*halo(d,.045);
 vec3 field=mix(night,shell+corona,disk);
 if(hybrid){
  float dist;
  float sc=mix(.695,.821,total)-.06*tiny;
  vec3 fluid=liquid(mp-.018*mouse,a,sc,dir,dist);
  float clearance=1.-smoothstep(-.118-.036*tiny,-.029-.047*tiny,d);
  field+=fluid*clearance;
  field+=hue*.08*halo(d,.16)*clearance;
  field+=ice*.24*halo(d+.028,.006)*detail*shine(vec3(mp/moonR,.0),vec3(dir,.0),5.)*(1.-disk);
 }
 vec2 q=spin(-.21)*(p-dir*rad);
 float flare=.47+.5*total*total;
 field+=flareTint*bell(length(q)/(.132+.062*flare))*.58;
 float s=.092+.074*flare;
 field+=star*1.73*bell(length(q)/(.032+.022*flare+.094*tiny));
 field+=star*detail*(halo(q.x,.006)*halo(q.y,s)+halo(q.y,.005)*halo(q.x,s*1.45))*1.31;
 field+=star*detail*.25*bell(length(q)/.097);
 field+=ice*.17*shine(sphere(p),vec3(-.45,.7,.55),180.);
 return field;
}
void main(){
 vec2 p=uv;float r=length(p);if(r>1.){gl_FragColor=vec4(0.);return;}
 px=1.6/texels;detail=smoothstep(20.,92.,diam);tiny=1.-smoothstep(17.,54.,diam);
 float a=TAU*time/12.;
 amp=energy;dt=time;vec3 col;
 if(style==1){
  float dist;
  col=glass(p,comparisonGlass)+.96*liquid(p-.055*mouse,a,1.,vec2(.68,.73),dist);
 }else col=eclipse(p,a,style==2);
 col=mix(col,vec3(.94*col.r+.056*col.g,.68*col.g+.24*col.r,col.b+.19*col.g),day);
 col+=dayLift*day;
 col+=ice*halo(r-.976,.007)*(.26+.13*day)*(.68-.32*p.x+.22*p.y);
 col+=.011*(hash(floor(gl_FragCoord.xy))-.5);
 gl_FragColor=vec4(clamp(col,0.,1.),1.-smoothstep(1.-px*1.35,1.,r));
}
`;

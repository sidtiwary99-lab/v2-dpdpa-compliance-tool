// Orthographic 3D renderer. Each part is a transformed ellipsoid. Solve the
// camera ray against its quadric, then shade the nearest surface per pixel.
export function ghost(canvas,dog){
 const n=192,s=n/128,ctx=canvas.getContext('2d');
 canvas.width=canvas.height=n;
 const img=ctx.createImageData(n,n),pixels=img.data,depth=new Float32Array(n*n);
 const {cos,sin,sqrt,min,max,ceil,floor}=Math;
 const coat=dog?[206,209,238]:[55,53,85],ear=dog?[91,88,125]:coat;
 const iris=[121,110,224],ink=[11,10,23],white=[253,252,255],pale=[170,171,220];
 function part(x,y,z,rx,ry,rz,color,roll=0,shine=0){
   const a=cos(roll),b=sin(roll),u=cos(yaw),v=sin(yaw),l=cos(pitch),m=sin(pitch);
   const dz=u*z-v*x;
   const X=(64+u*x+v*z)*s,Y=(54+l*y-m*dz)*s,Z=(m*y+l*dz)*s;
   // R = Rx(pitch) Ry(yaw) Rz(roll)
   const ax=u*a,ay=l*b+m*v*a,az=m*b-l*v*a;
   const bx=-u*b,by=l*a-m*v*b,bz=m*a+l*v*b;
   const cx=v,cy=-m*u,cz=l*u;
   const A=1/(rx*rx*s*s),B=1/(ry*ry*s*s),C=1/(rz*rz*s*s);
   const xx=A*ax*ax+B*bx*bx+C*cx*cx,xy=A*ax*ay+B*bx*by+C*cx*cy,xz=A*ax*az+B*bx*bz+C*cx*cz;
   const yy=A*ay*ay+B*by*by+C*cy*cy,yz=A*ay*az+B*by*bz+C*cy*cz,zz=A*az*az+B*bz*bz+C*cz*cz;
   const w=s*sqrt((rx*ax)**2+(ry*bx)**2+(rz*cx)**2),h=s*sqrt((rx*ay)**2+(ry*by)**2+(rz*cy)**2);
   const left=max(0,floor(X-w)),right=min(n,ceil(X+w)),bottom=min(n,ceil(Y+h));
   for(let j=max(0,floor(Y-h));j<bottom;j++){
     const dy=j-Y;
     for(let i=left;i<right;i++){
       const dx=i-X,idx=j*n+i,k=idx*4;
       const t=dx*xz+dy*yz,D=t*t-zz*(dx*dx*xx+2*dx*dy*xy+dy*dy*yy-1);
       if(D<0)continue;
       const nz=sqrt(D),q=(nz-t)/zz;
       if(q+Z<depth[idx])continue;
       depth[idx]=q+Z;
       const nx=xx*dx+xy*dy+xz*q,ny=xy*dx+yy*dy+yz*q;
       const inv=1/sqrt(nx*nx+ny*ny+nz*nz);
       const diffuse=max(0,(-.43*nx-.66*ny+.61*nz)*inv);
       const spec=max(0,(-.24*nx-.36*ny+.901*nz)*inv);
       const rim=(1-nz*inv)**3;
       const light=shine===2?1.2:.56+.55*diffuse;
       const glint=spec**(shine?30:12)*(shine?98:24)+rim*(shine?42:138);
       pixels[k]=color[0]*light+glint;pixels[k+1]=color[1]*light+glint;
       pixels[k+2]=color[2]*light+glint*1.31;pixels[k+3]=255;
     }
   }
 }
 let yaw=0,pitch=0;
 return function render(time,look,up,angry,talking,fighting){
   pixels.fill(0);depth.fill(-Infinity);
   const t=time*.001+(dog?1.5:0);
   yaw=look*.4+.045*sin(2*t);pitch=up*.22+.04*cos(2*t);
   const blink=angry?1:max(.08,min(1,Math.abs((t+1)%3.7-1.7)*12));
   const mouth=talking?2+3*Math.abs(sin(t*12)):0;
   // Body, tail, collar and paws
   const w=sin(t*(dog?6:2));
   part(31,36,-7,8,24,8,ear,.42+w*.45);
   part(0,36,-3,28,28,22,coat);
   part(0,41,13,17,17,8,dog?white:[101,99,143]);
   part(0,30,1,27,6,21,dog?[95,85,160]:pale);
   part(0,35,22,5,5,4,dog?iris:white,0,1);
   for(const d of [-1,1]){
     part(d*16,54,13,12,8,12,coat);
     part(d*24,37-(angry||fighting?13:0)+sin(t*3+d)*2,19,9,12,10,coat,d*.38);
   }
   const idle=sin(t*2.6);
   pitch+=.045*idle+(talking?.045*sin(t*10):0);
   if(angry||fighting)yaw+=.13*sin(t*18);
   if(!dog&&angry){
    for(let k=-4;k<=4;k++){
      const a=k*.37;
      for(let j=0;j<7;j++)part((37+j*2.7)*sin(a),-(29+j*2.6)*cos(a),-3,9-j*1.24,9-j*.85,7-j*.75,pale,a);
    }
   }
   for(const d of [-1,1]){
     if(dog)part(d*39,-1-(angry?10:0),1,14,29,14,ear,d*((angry?1:.27)+.09*sin(t*3)));
     else {
       for(let j=0;j<=16;j+=.5){
         const x=d*(24+j*.69),y=-18-j*1.72;
         part(x,y,0,18-j*.94,8-j*.28,13-j*.62,coat,d*.24);
         if(j<14)part(x,y,7-j*.24,11-j*.7,6-j*.31,9-j*.5,[156,145,201],d*.24);
       }
     }
   }
   part(0,0,0,42,35,35,coat);
   for(const d of [-1,1]){
     part(d*22,9,14,18,17,17,coat);
     part(d*25,12,29,6,2.3,2,[177,158,220]);
     const x=d*17;
     part(x,-3,31,12.2,14*blink,6,ink,0,1);
     part(x,-3,34,11,12.4*blink,5,dog?iris:[201,192,255],0,2);
     part(x,-3,36,8.5,10.6*blink,5,ink,0,1);
     if(blink>.5){
      part(x-3,-7,41,3.1,3.1,1.7,white,0,2);
      part(x+3,1,41,1.4,1.4,1,white,0,2);
     }
     if(angry||fighting)part(x,-12,40,13,2.75,2.5,dog?ink:white,-d*.45);
     else if(dog)part(x,-19,26,6,2,3,ear,d*.18);
     if(!dog)for(const j of [-1,1])part(d*37,14+j*4,25,13,.84,1,pale,d*j*.2);
   }
   part(0,17,33,8,4+mouth,4,ink);
   if(dog||mouth)part(0,20+mouth,36,5,4+mouth,3,[181,156,222]);
   for(const d of [-1,1])part(d*6,13,33,10,7,5,dog?white:[138,132,181]);
   part(0,9,39,dog?7:4.4,dog?5:3.2,4,dog?ink:[206,192,247],0,1);
   ctx.putImageData(img,0,0);
 };
}

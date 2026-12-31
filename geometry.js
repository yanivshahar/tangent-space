// Units are radians and lengths on the unit sphere unless labelled otherwise.
const {sin, cos, PI, hypot, abs, atan2, min, max, round} = Math;
const tau = 2 * PI, degree = PI / 180, up = [0,0,1];
const scale = (a,s) => a.map(v => v*s);
const add = (a,b) => a.map((v,i) => v+b[i]);
const step = (p,v,s) => add(p,scale(v,s));
const dot = (a,b) => a.reduce((sum,v,i) => sum+v*b[i],0);
const turn = (x,y,a) => add(scale(x,cos(a)),scale(y,sin(a)));
const clamp = (v,a,b) => max(a,min(b,v));
const radial = a => [sin(a),-cos(a),0];
const east = a => [cos(a), sin(a),0];
const point = (a,b) => turn(radial(a),up,b);
const north = (a,b) => turn(up,radial(a),-b);

// s measures arc length on a sheet bent with curvature k.
// The half-angle form keeps the flat limit numerically stable.
function cylinder(k,s,z=0) {
 return k ? [sin(k*s)/k,2*sin(k*s/2)**2/k,z] : [s,0,z];
}
function field(k,s,r) {
 const e = east(k*s), n = radial(k*s), a = r*s;
 const V = turn(e,up,a);
 const tangent = scale(turn(up,e,-a),r);
 const ambient = step(tangent,n,-k*cos(a));
 return {V,tangent,ambient,n};
}

// Components of a fixed or co-rotating unit vector in an orthonormal polar frame.
function polar(t,spin) {
 const u = (spin-1)*t;
 return {v:[cos(u),sin(u)], rate:spin-1, correction:1};
}

// On a cylinder the unrolled frame is parallel. At s = 0 we compare
// V(h) and V(0) in that frame before dividing by h.
function quotient(h) {
 return h ? [-2*sin(h/2)**2/h,sin(h)/h] : [0,1];
}

// East / north is oriented. Its east vector turns north at sin(latitude)
// per unit longitude, so the transported heading cancels that rotation.
function latitude(a,b,initial=0) {
 const angle=initial-a*sin(b);
 return {p:point(a,b), V:turn(east(a),north(a,b),angle), angle};
}

// East at the start is constant along the first meridian. At the pole
// its components in the outgoing frame are (cos(width), -sin(width)).
function route(t,width,viaPole) {
 const a=-width/2, b=width/2;
 if(!viaPole) return latitude(a+t*width,0);
 if(t<=.5) return {p:point(a,t*PI),V:east(a)};
 return {p:point(b,(1-t)*PI),V:turn(east(b),north(b,(1-t)*PI),-width)};
}

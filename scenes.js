const topics=['Covariant derivative','Parallel transport'];
const number = n => (abs(n)<.0005 ? 0 : n).toFixed(2).replace('-','−');
const degrees = n => round(n)+'°';
const percent = n => round(n)+'%';
const bend = ['Bend',0,100,100,percent];
const progress = ['Journey',0,100,100,percent];
const scenes=[
 {
  id:'covariant-derivative', name:'Bend the sheet', title:'Bend the <em>sheet</em>',
  guide:'Flatten the cylinder. The mint arrows follow a line on the sheet. How much of their change lies <em>in</em> the sheet?',
  description:'A sheet rolls into a cylinder. The gold arrow is the ordinary derivative. The pink arrow is its tangent projection.',
  alternate:'The arrows now turn on the sheet. Flatten it again. Which part of the gold derivative is still there?',
  control:bend, modes:['Follow the line','Turn on the sheet'],
  read:(x,y,m)=>`<b>|dV/ds| = ${number(hypot(x/100,m))}</b> &nbsp; <strong>|DₛV| = ${m}</strong>`,
  result:(x,y,m)=>m ? 'The pink part survives even on a flat sheet. The field itself turns one radian per unit length.' :
   x ? 'All the change points normal to the surface. A walker on the sheet sees no turn.' : 'The sheet is flat. Both derivatives vanish. Roll it up and watch which one changes.',
  notes:`<p>At each point of a curve c, the arrow V(s) belongs to a different plane T<sub>c(s)</sub>M. In space we can still take its ordinary derivative. The surface keeps only the tangent part.</p>
  <div class="eq">DₛV = dV/ds − ⟨dV/ds, n⟩ n</div>
  <p>Here n is the unit normal. This projection gives the Levi-Civita connection for the induced metric. It preserves the product rule for inner products because normal terms pair to zero with tangent vectors. It has zero torsion because the ambient difference dY(X) − dX(Y) is already the tangent bracket [X,Y]. Those two properties characterize the connection.</p>
  <details><summary>Compute the two fields</summary><p>Write e for the unit tangent along the horizontal line and Z for the vertical unit vector. At bend k we have e′ = −kn and Z′ = 0. Both are parallel on the sheet.</p>
  <p>Following the line gives V = e. In the second mode V = cos(s)e + sin(s)Z. The central arrow is at s = 0, so V′ = −kn + Z and DₛV = Z. Rolling changes k while preserving all distances measured along the sheet locally.</p></details>`,
  source:'Example 5.3 · Induced connection, Proposition 4.1'
 },
 {
  id:'moving-frame',name:'A moving frame',title:'A moving <em>frame</em>',
  guide:'Drag the point around the circle. The mint vector stays fixed while the two polar axes rotate beneath it. Watch its components.',
  description:'A unit vector on a flat plane, with dashed projections onto moving radial and angular unit axes.',
  control:['Angle',0,360,53,degrees],modes:['Fixed vector','Follow radius'],
  read:(x,y,m)=>{
   const {v,rate,correction}=polar(x*degree,m);
   return `<em>V = (${v.map(number).join(', ')})</em><sub> r, θ</sub>
    <div class="rates"><b>${rate||0}<small>Components</small></b> + <span>${correction}<small>Frame</small></span> = <strong>${m}<small>Total turn</small></strong></div>`;
  },
  result:(x,y,m)=>m ? 'The components stay fixed. The frame turns, so the vector turns with it.' : 'The components turn backward exactly as fast as the frame turns forward. The two rates cancel.',
  alternate:'Now the mint vector rides the radial axis. Does a constant pair of components mean zero derivative?',
  notes:`<p>In the plane, choose the orthonormal frame eᵣ = (cos θ, sin θ) and e<sub>θ</sub> = (−sin θ, cos θ). Its derivatives are eᵣ′ = e<sub>θ</sub> and e<sub>θ</sub>′ = −eᵣ.</p>
  <p>Write V = a eᵣ + b e<sub>θ</sub>. The product rule gives</p>
  <div class="eq">D<sub>θ</sub>V = (a′ − b)eᵣ + (b′ + a)e<sub>θ</sub>.</div>
  <p>The three numbers show radians of turn per radian traveled. For a unit arrow at angle α relative to eᵣ, the two terms in its angular speed are α′ and 1. Its derivative is (α′ + 1) times the arrow rotated by a quarter turn.</p>
  <details><summary>Where the Christoffel symbols enter</summary><p>A connection ∇ differentiates fields along directions. It is linear over functions in the direction and obeys ∇<sub>X</sub>(fY) = X(f)Y + f∇<sub>X</sub>Y. In a coordinate basis ∇<sub>i</sub>∂<sub>j</sub> = Γᵏᵢⱼ ∂<sub>k</sub>. Along c this yields</p>
  <div class="eq">(DₜV)ᵏ = (Vᵏ)′ + Γᵏᵢⱼ ċⁱ Vʲ.</div>
  <p>The diagram uses unit axes. The coordinate vector ∂<sub>θ</sub> = r e<sub>θ</sub> has length r. In the coordinate basis Γʳ<sub>θθ</sub> = −r and Γ<sup>θ</sup><sub>rθ</sub> = Γ<sup>θ</sup><sub>θr</sub> = 1/r, even on this flat plane.</p></details>`,
  source:'Covariant derivative, Theorem 5.1 · Polar coordinates, Example 3.2'
 },
 {
  id:'difference',name:'Bring it back',title:'Bring it <em>back</em>',
  guide:'Press play to carry the gold arrow into the mint arrow’s plane. Compare their tips, then shrink the gap h.',
  description:'Two arrows on a cylinder and a face-on view of their common tangent plane. The scaled difference approaches the pink derivative.',
  control:['Gap h',0,1.6,1.25,number],
  read:x=>`<b>${x?'ΔV / h':'Limit'} = (${quotient(x).map(number).join(', ')})</b>`,
  result:x=>x ? 'In the plane below, the dotted copy has arrived back at the start. The gold quotient approaches the pink derivative.' : 'At the limit, the two arrows coincide. Their rate of separation is exactly one unit upward.',
  notes:`<p>Use the turning field from the sheet. Unroll it and the parallel axes e, Z stay fixed. Parallel transport along the line keeps the components in these axes unchanged.</p>
  <p>At s = 0 we have V = (1, 0). At s = h we have (cos h, sin h) in the new plane. Transport back, subtract in the original plane and divide by h.</p>
  <div class="eq">((cos h − 1)/h, sin h/h) → (0, 1)</div>
  <p>The same idea works on any manifold with a connection. Let P carry vectors along the curve in the indicated direction.</p>
  <div class="eq">DₜV = lim<sub>h→0</sub> [P<sub>t+h→t</sub> V(t+h) − V(t)] / h</div>
  <details><summary>Why this always works</summary><p>Transport a basis to get a parallel frame Eᵢ. Writing V = aⁱEᵢ, the product rule leaves only (aⁱ)′Eᵢ since DₜEᵢ = 0. Transport back keeps the coefficients aⁱ(t+h) and restores the original basis. The limit is ordinary differentiation of each coefficient.</p></details>`,
  source:'Remark 6.6 · Lee, Introduction to Riemannian Manifolds, Theorem 4.34'
 },
 {
  id:'parallel-transport',name:'Along the equator',title:'Along the <em>equator</em>',
  guide:'Turn the compass and press play. The arrow stays tangent with zero covariant derivative. Which headings also stay fixed in space?',
  description:'A parallel vector travels along the equator. A small compass shows its heading in the local east and north frame.',
  control:[...progress.slice(0,3),24,percent],extra:['Heading',-180,180,32,degrees],
  read:(x,y)=>`<em>DₜV = 0</em> &nbsp; · &nbsp; |V| = 1`,
  result:(x,y)=>abs(y)===90?'This vector points along the polar axis. Even in the surrounding space it stays fixed.':
   y===0?'The arrow is the velocity of a unit-speed trip along the equator. That makes the equator a geodesic.':'The east–west part bends with the sphere. The north–south part stays fixed. After one lap the arrow returns unchanged.',
  notes:`<p>Given an initial vector v, parallel transport solves DₜV = 0 with V(0) = v. The resulting map P<sub>0→t</sub> sends v to V(t).</p>
  <p>On the unit equator with longitude t, let E be unit east, N the fixed north axis and c the position. Then E′ = −c is normal and N′ = 0. Both axes are parallel, so for any starting angle α,</p>
  <div class="eq">V(t) = cos α E(t) + sin α N.</div>
  <p>At 2π both axes return. The transport map around the equator is the identity on the entire tangent plane.</p>
  <details><summary>Why one initial arrow is enough</summary><p>In coordinates the parallel equation is (Vᵏ)′ = −Γᵏᵢⱼ ċⁱ Vʲ. This linear ODE has a unique solution for each starting vector. Solve in consecutive charts and use uniqueness on overlaps. Reversing a segment gives the inverse map and adjoining segments composes maps.</p>
  <p>The Levi-Civita connection is metric-compatible. For parallel V and W, ⟨V,W⟩′ = ⟨DₜV,W⟩ + ⟨V,DₜW⟩ = 0. This explains length and angle preservation. A general affine connection need not preserve them.</p></details>`,
  source:'Parallel transport, Theorem 6.2 and Proposition 6.4 · Metric compatibility, Proposition 1.2'
 },
 {
  id:'latitude',name:'A loop with a twist',title:'A loop with<br> <em>a twist</em>',
  guide:'Drag the loop up or down. The arrow starts east and stays parallel. Try a full lap at 30° latitude, then return to the equator.',
  description:'An eastward loop on a sphere. The local compass measures the changing angle of the transported vector relative to east.',
  control:progress,extra:['Latitude',0,60,30,degrees],
  read:(x,y)=>`<em>Heading</em> &nbsp; ${degrees(-360*x/100*sin(y*degree))} &nbsp; · &nbsp; DₜV = 0`,
  result:(x,y)=>!y?'At the equator the east and north axes are parallel. The heading stays fixed.':
  x<100?'The compass frame turns in the tangent plane. The arrow compensates by turning clockwise relative to east.':
  y===30?'Back at the same point, the arrow now points west. This net rotation around a loop is called holonomy.':'The endpoint is identical to the start. The final heading records how the loop changed the vector.',
  notes:`<p>At fixed latitude β, use longitude t as the parameter. Projecting the ordinary derivative of the east axis E onto north N gives DₜE = sin β N. Likewise DₜN = −sin β E.</p>
  <p>If V = cos α E + sin α N, its tangent turning rate is α′ + sin β. A parallel arrow cancels the spin of this frame.</p>
  <div class="eq">α′ = −sin β &nbsp; ⇒ &nbsp; α(t) = −t sin β</div>
  <p>One lap changes heading by −360° sin β. The compass displays orientation modulo a full turn. The number keeps track of the entire rotation.</p>
  <details><summary>Why area appears</summary><p>On the unit sphere the area north of the loop is 2π(1 − sin β). This differs from the final angle in radians by exactly 2π. So the rotation agrees with the enclosed area modulo a full turn. At the equator a hemisphere has area 2π, giving the identity.</p></details>`,
  source:'Lee, Introduction to Riemannian Manifolds, Chapters 4 and 9'
 },
 {
  id:'routes',name:'Two routes',title:'Two <em>routes</em>',
  guide:'Send the same eastward arrow from A to B twice. Mint takes the equator. Gold goes over the pole. Change the angle between the meridians.',
  description:'Two parallel vectors follow different great-circle paths. At B their angle equals the longitude span of the spherical triangle.',
  control:progress,extra:['Span',0,120,90,degrees],
  read:(x,y)=>x===100?`At B &nbsp; <b>${y}° apart</b>`:'<em>DₜV = 0</em> &nbsp; on both paths',
  result:(x,y)=>x!==100?'Start with identical arrows. At the pole the gold arrow keeps its direction as the path turns. Compare them when they meet at B.':
   y?'The difference survives even though both arrows stayed parallel. Return along the equator to turn the comparison into a loop.':'With zero span the gold path retraces itself. The inverse transport undoes the outward trip.',
  notes:`<p>Along a great circle, the unit tangent has only normal acceleration. The fixed perpendicular to that great circle’s plane is also tangent to the sphere and parallel. These two arrows give a parallel frame.</p>
  <p>Mint travels east along the equator, so it arrives pointing east. Gold stays perpendicular to the first meridian and is constant in space all the way to the pole.</p>
  <p>At the pole, the outgoing meridian’s east axis differs from the incoming one by the longitude span δ. The same gold arrow therefore has components (cos δ, −sin δ) in the outgoing east and north frame. They stay constant down to B.</p>
  <div class="eq">⟨V<sub>mint</sub>, V<sub>gold</sub>⟩ = cos δ</div>
  <details><summary>What does the corner change?</summary><p>The path velocity jumps, but the transported vector is continuous. Compose transport on each segment. Going over the pole and then back west along the equator rotates the starting vector by −δ. Reverse the loop to get +δ. The unsigned area of this unit-sphere triangle is δ radians times one square unit.</p></details>`,
  source:'Piecewise smooth transport · Lee, Introduction to Riemannian Manifolds, Corollary 4.33'
 }
];

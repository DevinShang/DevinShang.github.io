// Vector artwork for the site. These are illustrations, independent of paper data.
const series = (count, fn) => Array.from({length: count}, (_, i) => fn(i)).join('');
const dot = (x, y, r, color, alpha = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${alpha}"/>`;
const line = (d, color, opacity = 1, width = 1, attr = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}" ${attr}/>`;
const grid = (step, color) => `<defs>
  <pattern id="dots" width="${step}" height="${step}" patternUnits="userSpaceOnUse">${dot(1,1,.75,color,.33)}</pattern>
  </defs><rect width="100%" height="100%" fill="url(#dots)"/>`;
const print = (base, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 210">
 <rect width="480" height="210" fill="${base}"/>${inner}</svg>`;

// An isometric routing plane surrounds the hero. Animate only the short signals.
export function traces() {
  const wires = [
    'M-31 105H-166L-207 64H-300','M-31 115H-171L-210 76H-267L-292 101H-338',
    'M-31 125H-177L-209 93H-247','M-31 135H-192L-214 113H-295',
    'M-31 145H-227L-252 120H-272','M-31 157H-232L-256 181H-365',
    'M-31 169H-190L-217 196H-284','M-31 181H-157L-187 211H-250',
    'M-31 193H-151L-183 225H-239L-280 266H-410',
    'M-31 205H-145L-183 243H-225','M-31 218H-118L-151 251H-174L-202 279H-290',
    'M-31 230H-110L-171 291H-284','M-31 241H-100L-141 282H-155',
    'M-31 253H-95L-148 306H-186L-220 340',
    'M-31 266H-90L-149 325H-161','M-31 278H-81L-125 322V359',
    'M-31 289H-74L-103 318V347','M-31 301H-67L-86 320V388',
    'M-31 313H-59L-70 324V360L-98 388'
  ];
  const planes = series(2, side => {
    const color = 'currentColor';
    return `<g transform="translate(400,52) scale(${side ? -1 : 1},1)">` +
      wires.map((d,i) => {
        const bronze = (i + side * 2) % 7 === 0;
        const c = bronze ? '#b98746' : color;
        const pos = d.match(/([HV]|L)(-?\d+)(?: (\d+))?$/);
        const sub = [...d.matchAll(/(-?\d+) (\d+)/g)].at(-1);
        const x = pos[1] === 'H' ? pos[2] : sub[1];
        const y = pos[1] === 'V' ? pos[2] : sub[2];
        return line(d,c,bronze ? .56 : .27,.95) +
          ((i+side)%3 === 1 ? line(d,c,.85,1.8,`pathLength="100" class="signal" style="animation-delay:-${i*0.73}s"`) : '') +
          dot(x,y,bronze ? 3.4 : 2.6,c,bronze ? .85 : .54);
      }).join('') + '</g>';
  });
  return `<svg aria-hidden="true" class="traces" viewBox="0 0 800 480" fill="none">
    <defs><pattern id="mesh" patternUnits="userSpaceOnUse" width="50" height="26">
       ${line('M0 13 25 0 50 13 25 26Z','currentColor',.14,.75)}
       ${dot(25,0,1,'currentColor',.25)}
    </pattern></defs>
    <rect width="800" height="480" fill="url(#mesh)"/>
    ${planes}
    ${[[95,105],[215,62],[565,60],[696,150],[300,419],[564,402],[702,305],[88,338]].map(([x,y])=>line(`M${x-5} ${y}h10m-5 -5v10`,'currentColor',.55,1.2)).join('')}
    </svg>`;
}

function floorplan() {
  // A tiled floorplan with repeating cell rows, memory banks and metal buses.
  const colors = ['#61c1a0','#408e79','#b6f1cb','#4dbd99','#e3bf72','#387e66'];
  const blocks = [
    [0,0,102,80],[0,84,102,72],[106,0,72,156],[0,170,178,42],
    [191,0,52,52],[247,0,110,52],[191,57,80,99],[276,57,81,99],
    [191,170,112,42],[309,170,48,42],[370,0,67,212],[441,0,98,52],
    [441,56,98,54],[441,114,98,98]
  ];
  let seed=316;
  function random(n) { seed=(seed*16807)%2147483647; return seed%n; }
  const cells = blocks.map(([x,y,w,h],i)=>{
    const c = colors[(i*3+1)%5];
    const bars = series(Math.floor((h-6)/5), j => {
      const count = 2+random(4);
      return line(`M4 ${5+j*5}h${w-8}`, colors[random(6)],.84,3.5,
        `stroke-dasharray="${i%4 === 2 ? '2 1' : series(count,()=> (1+random(17))+' 1.4 ')}"`);
    });
    return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="#103c32" stroke="${c}"/>${bars}</g>`;
  }).join('');
  const buses = [180,359].map((x,i)=>series(4,j=>
    line(`M${x+3*j} -20v${95+3*j}l${30+3*i} 30V250`,'#fbdca1',.92,1.05))).join('');
  return print('#0b2e25',`
    <defs><pattern id="tile" width="555" height="228" patternUnits="userSpaceOnUse">
      ${cells}${buses}
      ${series(4,i => line(`M0 ${158+i*2.9}H155l30 30H288l30 -30H555`,'#9ae2c4',1,1.1))}
      ${series(5,i => line(`M0 ${214+i*2.9}H555`,'#75c9ab',.9,1.1))}
    </pattern>
    <linearGradient id="shade" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#071e1a" stop-opacity=".64"/><stop offset=".55" stop-color="#093932" stop-opacity="0"/><stop offset="1" stop-color="#092c26" stop-opacity=".46"/></linearGradient></defs>
    <g transform="matrix(.92 -.46 .86 .46 -126 123)">
      <rect x="-600" y="-480" width="1600" height="1000" fill="url(#tile)"/>
    </g><rect width="480" height="210" fill="url(#shade)"/>`);
}

function signals() {
  const code = [
    ['module',' counter ('],['  input',' logic clk, rst,'],['  output',' logic [7:0] q'],['',');'],['',''],
    ['always_ff',' @(posedge clk)'],['  if',' (rst)'],['','    q <= 0;'],['  else',''],['','    q <= q + 1;'],['endmodule','']
  ];
  return print('#122344',`
    ${grid(12,'#a2c8ec')}
    <defs><radialGradient id="aura"><stop stop-color="#295fa0"/><stop offset="1" stop-color="#122344" stop-opacity="0"/></radialGradient>
      <linearGradient id="fade"><stop stop-color="#102344"/><stop offset=".85" stop-color="#102344" stop-opacity="0"/></linearGradient>
    </defs>
    <ellipse cx="355" cy="103" rx="200" ry="194" fill="url(#aura)" opacity=".7"/>
    ${series(7,i=>{
      const y = 4+i*34;
      const d = `M140 ${y+10}h${48+(i%4)*24}` + series(6,j=>`v-19h${24+12*((i*j)%3)}v19h${24+(i%2)*12}`);
      return line(d,'#45caff',.18,6) + line(d,i===3 ? '#ffcc88' : (i%2 ? '#a2dfef' : '#54b8f9'),.96,1.7) +
        dot(188+(i%4)*24,y-9,3,'#e1f5ff');
    })}
    <rect width="335" height="210" fill="url(#fade)"/>
    <g font-family="monospace" font-size="13">${code.map(([k,v],i)=>`<text x="30" y="${25+i*16}" fill="#cfe8ff" xml:space="preserve"><tspan fill="#82d4ff" font-weight="bold">${k}</tspan>${v.replace('<','&lt;')}</text>`).join('')}</g>`);
}

function routing() {
  const gold='#f4ae5d', cream='#ffe5b4';
  const tree = [
    'M-5 104H123V64H203V20H246','M123 104V175H182V200H248','M123 104H240V84H283V40H347V16H421',
    'M283 84H318V110H397V68H429','M240 104V145H297V185H320','M297 145H377V170H425V189H500',
    'M397 110H475','M123 64H68V29H28','M123 175H60V198H-4','M203 64V104','M347 40H372',
    'M182 175V142H146','M68 29H168','M60 175V132H88','M377 145H446'
  ];
  const pts=[[68,29],[123,104],[123,64],[203,64],[203,20],[240,104],[182,175],[123,175],[283,84],[347,40],[397,110],[297,145],[377,145],[60,175]];
  const pads=[[246,20],[248,200],[421,16],[429,68],[320,185],[475,110],[28,29],[372,40],[146,142],[168,29],[88,132],[446,145]];
  return print('#3b251e',`
    ${grid(12,'#e4ad7d')}
    ${series(24,i=>line(`M-5 ${i*11}h${22+i*14}v${(i%3-1)*100+63}H490`,'#d28c59',.14,.95))}
    ${tree.map(d=>line(d,gold,.1,9) + line(d,gold,.95,2.2)).join('')}
    ${pts.map(([x,y])=> dot(x,y,5.2,'#6e4226')+dot(x,y,3.3,cream)).join('')}
    ${pads.map(([x,y])=>dot(x,y,10,gold,.16)+`<rect x="${x-4}" y="${y-4}" width="8" height="8" fill="${cream}"/>`).join('')}
    ${dot(240,104,23,gold,.12)}${dot(240,104,12,gold,.33)}${dot(240,104,6,cream)}`);
}
export const covers = { siliconbench: floorplan(), rtlcoder: signals(), fabo: routing() };

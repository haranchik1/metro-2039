function createWinter(isPreview) {
  let disposed=false, suspended=false, repairFrame=0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mounted = new Map(), queue = [];
  const pick = a=>a[Math.floor(Math.random()*a.length)];
  const clamp = t=>Math.min(1,Math.max(0,t));
  const ease = t=>t*t*(3-2*t);
  const mix = (a,b,t)=>a+(b-a)*t;
  const catArt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 232" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<defs>
 <linearGradient id="fur" x2=".28" y2="1">
  <stop stop-color="#ffde8c"/><stop offset=".38" stop-color="#ffac4a"/><stop offset=".75" stop-color="#ef6b2c"/><stop offset="1" stop-color="#ac3824"/>
 </linearGradient>
 <radialGradient id="face" cx=".65" cy=".31" r=".73">
  <stop stop-color="#ffd779"/><stop offset=".51" stop-color="#ffac4e"/><stop offset=".89" stop-color="#ed7028"/><stop offset="1" stop-color="#c04824"/>
 </radialGradient>
 <linearGradient id="milk" x2=".2" y2="1">
  <stop stop-color="#fffef4"/><stop offset=".54" stop-color="#fff1d6"/><stop offset="1" stop-color="#ffc68c"/>
 </linearGradient>
 <linearGradient id="wool" x2=".15" y2="1">
  <stop stop-color="#fffef3"/><stop offset=".6" stop-color="#fff6ef"/><stop offset="1" stop-color="#e6c4b3"/>
 </linearGradient>
 <linearGradient id="ear" x2=".25" y2="1">
  <stop stop-color="#a62a39"/><stop offset=".45" stop-color="#ff8271"/><stop offset="1" stop-color="#ffcea1"/>
 </linearGradient>
 <linearGradient id="berry" x1=".2" y1=".1" x2=".52" y2=".98">
  <stop stop-color="#ff7250"/><stop offset=".31" stop-color="#f3303b"/><stop offset=".75" stop-color="#bd1233"/><stop offset="1" stop-color="#830e31"/>
 </linearGradient>
 <linearGradient id="knit" x2=".16" y2="1">
  <stop stop-color="#69efbc"/><stop offset=".38" stop-color="#15ab8d"/><stop offset="1" stop-color="#075047"/>
 </linearGradient>
 <linearGradient id="iris" x2=".1" y2="1">
  <stop stop-color="#15313c"/><stop offset=".57" stop-color="#127573"/><stop offset=".82" stop-color="#59e3b6"/><stop offset="1" stop-color="#ebffac"/>
 </linearGradient>
 <radialGradient id="gold" cx=".34" cy=".28" r=".72">
  <stop stop-color="#fffcd0"/><stop offset=".35" stop-color="#ffdd60"/><stop offset=".72" stop-color="#ef8625"/><stop offset=".87" stop-color="#b2521b"/><stop offset="1" stop-color="#ffd675"/>
 </radialGradient>
 <radialGradient id="pink"><stop stop-color="#f78473"/><stop offset="1" stop-color="#ff8560" stop-opacity="0"/></radialGradient>
 <radialGradient id="pupil" cx=".7" cy=".2" r=".8"><stop stop-color="#37445b"/><stop offset=".56" stop-color="#181022"/><stop offset="1" stop-color="#272035"/></radialGradient>
 <g id="eye">
  <path d="M-18-2Q-17-21 0-21Q15-21 17-6Q21 17 1 18Q-17 18-18-2" fill="#fff8ea"/>
  <ellipse rx="15.7" ry="18.3" cy="-1.5" fill="url(#iris)" stroke="#421e26" stroke-width="2.5"/>
  <path d="M-12 7Q-4 20 10 10M-10 10L-8 7M-6 13L-5 11M4 14L3 10" stroke="#adffe3" stroke-width="1.6"/>
  <g class="look"><ellipse cx="1.8" cy="-4" rx="12.5" ry="14.5" fill="url(#pupil)"/>
  <ellipse cx="-3" cy="-10" rx="5.6" ry="4.8" fill="white" transform="rotate(-23 -3 -10)"/>
  <path d="M8 0L9 3L12 4L9 5L8 8L7 5L4 4L7 3Z" fill="#fffbe1"/>
  <circle cx="-9" cy="-3" r="1.85" fill="#fff"/></g>
  <path d="M-17 2Q-19-18-27-17Q-22-20-17-17L-19-23Q-16-19-12-19C0-28 18-20 17-4Q12-21-2-18Q-14-16-17 2" fill="#341926"/>
 </g>
 <g id="paw">
  <path d="M-17-6C-25 2-19 12-12 13Q-6 18 1 15Q9 18 14 12Q24 10 19-2Q17-12 7-12Q-6-17-17-6" fill="url(#milk)" stroke="#74332b" stroke-width="2.8"/>
  <path d="M-11 12Q-14 8-10 4M3 15Q0 10 4 6" stroke="#cb865e" stroke-width="2.2"/>
  <path d="M-13-3Q-8-10 1-9" stroke="#fff" stroke-width="3"/>
 </g>
 <g id="snowstar" stroke="#fff1ba" stroke-width="2">
  <path d="M0-9V9M-8-4L8 4M8-4L-8 4M-3-7L0-4L3-7M-3 7L0 4L3 7"/>
 </g>
</defs>
<g class="rig">
 <g class="tail">
  <path d="M99 177C64 185 50 163 55 140L49 145C57 118 53 97 30 90L33 97Q19 88 9 98L15 102Q-1 113 11 135L13 127C19 137 9 159 24 173L22 164Q34 194 54 196L48 192Q62 208 95 199Z" fill="url(#fur)" stroke="#542328" stroke-width="4"/>
  <path d="M16 141Q32 155 53 142L48 153Q31 164 16 152M21 166Q38 178 55 160L58 169Q50 186 32 181M47 191Q65 187 65 174L76 180Q76 195 60 199" fill="#b44024"/>
  <path d="M13 127L11 132Q2 114 19 102L12 99Q22 92 37 102L33 94Q55 105 51 125L44 118Q45 125 39 137L34 127L27 139L23 128L17 132Z" fill="url(#milk)"/>
  <path d="M11 118Q13 107 26 105M35 102Q46 107 47 114" stroke="#fff" stroke-width="3.5"/>
  <path d="M24 156Q26 161 33 163M37 183L44 186M48 133L46 139" stroke="#ffcd70" stroke-width="3"/>
 </g>
 <g class="leg farBack"><path d="M86 173L99 211L123 214L129 180Z" fill="#b54a26" stroke="#542328" stroke-width="3"/><use href="#paw" transform="translate(116 209) scale(.84)"/></g>
 <g class="leg farFront"><path d="M152 155Q174 195 184 209L205 205L194 158Z" fill="#de8545" stroke="#542328" stroke-width="3"/><use href="#paw" transform="translate(198 207) scale(.93)"/></g>
 <path d="M80 204Q56 189 66 161L61 165Q63 130 98 127Q109 122 112 112L119 120Q161 104 181 137Q201 163 173 199Q151 220 80 204Z" fill="url(#fur)" stroke="#582128" stroke-width="4"/>
 <path d="M80 138Q99 129 105 158Q93 144 74 146M68 155Q88 148 95 162L69 166M108 133Q124 142 123 163L112 153Z" fill="#bd4322"/>
 <path d="M126 148Q151 131 187 151Q196 169 183 183L184 177Q172 203 144 210L147 203Q131 213 110 201Q129 198 122 181L130 187Q123 171 126 148" fill="url(#milk)"/>
 <g class="leg nearBack">
  <path d="M96 158Q70 156 68 184L66 178Q61 212 91 213L108 204Q116 193 104 185Q111 174 103 166" fill="url(#fur)" stroke="#753029" stroke-width="3"/>
  <path d="M72 179Q85 174 92 182L69 188M71 194L86 193L77 201" fill="#bb4322"/>
  <use href="#paw" transform="translate(98 211)"/>
 </g>
 <g class="scarfEnd">
  <path d="M132 145C100 115 77 155 50 129L42 151Q66 172 88 158T127 162Z" fill="url(#knit)" stroke="#183d38" stroke-width="3.2"/>
  <path d="M62 139L55 157M70 141L64 159" stroke="#f7de80" stroke-width="3.6"/>
  <path d="M46 134L38 131M44 141L35 137M42 147L33 144M42 153L36 151" stroke="#43b697" stroke-width="4"/>
  <path d="M81 149L89 144M94 143L101 141" stroke="#8ffee0" stroke-width="2.3"/>
 </g>
 <path d="M104 123Q138 109 189 130Q203 140 193 151Q199 158 189 165Q156 181 110 158Q98 155 100 144Q91 135 104 123" fill="url(#knit)" stroke="#163738" stroke-width="3.4"/>
 <path d="M101 142Q145 166 192 150Q158 173 101 142" fill="#005646"/>
 <path d="M103 150Q133 170 180 163" stroke="#7edfb6" stroke-width="2" stroke-dasharray="3 5"/>
 <path d="M122 136L115 157M130 139L123 161" stroke="#ffd973" stroke-width="4"/>
 <path class="sleeve" d="M134 178Q126 201 138 214Q151 223 168 208Q169 191 160 181" fill="url(#milk)" stroke="#72312b" stroke-width="3.3"/>
 <g class="bell">
  <path d="M174 160Q168 150 161 155L164 165" stroke="#ffde71" stroke-width="3.5"/>
  <circle cx="167" cy="169" r="12" fill="url(#gold)" stroke="#723723" stroke-width="2.6"/>
  <path d="M156 168Q169 173 178 167M167 176V181" stroke="#873815" stroke-width="2"/><circle cx="167" cy="175" r="2.8" fill="#753025"/>
  <ellipse cx="162" cy="164" rx="3.5" ry="2.3" fill="#fff"/>
 </g>
 <g class="head">
  <path d="M181 62Q198 29 223 28Q231 31 226 75L229 70Q232 84 216 97Z" fill="url(#fur)" stroke="#532027" stroke-width="4"/>
  <path d="M197 61Q205 43 220 36Q224 47 218 80Z" fill="url(#ear)"/>
  <path d="M209 73L215 53L216 62L223 55L218 76" fill="#ffe3ad"/>
  <path d="M89 93C82 66 109 41 153 43Q209 39 223 86L226 82L226 95L233 92L228 102L238 103L230 111L235 113Q228 127 211 132L216 134Q191 151 160 149Q129 154 105 139L108 144L87 129L89 135L76 117L82 116L71 104L81 105L76 94L87 98Z" fill="url(#face)" stroke="#5d2425" stroke-width="4"/>
  <path d="M87 80Q110 75 118 89L87 86M87 92L111 96L85 102M222 87L211 90L224 81M225 96L213 97L222 91M140 63L155 60L153 78Q144 74 140 63M160 61L174 57L169 83Q161 78 160 61M178 58L191 55Q193 70 181 75" fill="#ba3f1e"/>
  <path d="M84 109L95 111L90 104Q108 107 113 114Q137 133 157 106Q166 89 174 84Q176 104 187 110Q201 117 213 106L211 110L231 104L224 112L231 112Q222 126 199 131L209 132Q195 146 159 147Q131 150 105 135L106 139L89 124L89 129L81 118L89 118Z" fill="url(#milk)"/>
  <path d="M101 114Q129 139 151 117Q167 101 184 114Q201 123 215 113Q204 140 168 140Q111 141 101 114" fill="#fff8e6"/>
  <ellipse cx="118" cy="118" rx="20" ry="10" fill="url(#pink)"/>
  <ellipse cx="212" cy="113" rx="16" ry="9" fill="url(#pink)"/>
  <path d="M112 116l3-3m3 5l3-4m86 2l3-4m2 4l3-4" stroke="#ed8869" stroke-width="1.8"/>
  <path d="M120 79Q125 72 135 76M191 71Q196 67 201 72" stroke="#9a3b26" stroke-width="3.2"/>
  <g class="eyes">
    <use href="#eye" transform="translate(137 100) rotate(-5)"/>
    <use href="#eye" transform="translate(199 96) rotate(1) scale(-.86 .94)"/>
  </g>
  <path class="smile" opacity="0" d="M121 104Q136 84 151 102M186 99Q201 82 212 98" stroke="#411a23" stroke-width="5.5"/>
  <path d="M164 111Q169 107 177 110Q180 112 172 117Q168 118 164 111" fill="#f98074" stroke="#682731" stroke-width="2.3"/>
  <path d="M167 111L170 111" stroke="#ffe9d2" stroke-width="1.9"/>
  <path d="M162 121Q171 125 181 120Q178 132 172 132Q167 131 162 121" fill="#762338"/>
  <path d="M168 128Q172 123 177 126Q173 134 168 128" fill="#ff9e9b"/>
  <path d="M155 118Q160 128 171 118Q180 125 186 116" stroke="#5b2227" stroke-width="2.8"/>
  <g fill="#a15238"><circle cx="146" cy="120" r="1.45"/><circle cx="151" cy="125" r="1.25"/><circle cx="140" cy="124" r="1.3"/><circle cx="195" cy="118" r="1.3"/><circle cx="190" cy="122" r="1.2"/></g>
  <g stroke="#fff1cb" stroke-width="1.9">
   <path d="M124 121Q92 110 62 115M123 126Q84 126 63 137M123 130Q95 136 83 149M216 115Q236 109 252 110M211 119Q231 118 249 125M208 123Q229 129 236 137"/>
  </g>
  <g class="hat">
   <path d="M104 63Q86 35 76 58L58 54C61 17 99 3 128 9Q164 -1 191 24Q205 37 207 54L134 70Z" fill="url(#berry)" stroke="#60122d" stroke-width="4"/>
   <path d="M72 43Q78 26 102 25Q127 24 131 12Q121 31 109 33L94 41Q92 35 72 43M153 13Q177 18 186 37Q175 27 153 26" fill="#ff8760" opacity=".68"/>
   <path d="M78 44Q90 19 129 43Q105 38 108 58L92 50L87 41ZM172 46Q199 35 192 27L204 44" fill="#961131"/>
   <path d="M91 24Q103 14 122 15M143 11Q155 10 164 16" stroke="#ffb377" stroke-width="3"/>
   <use href="#snowstar" transform="translate(148 30) rotate(-16)"/>
   <circle cx="127" cy="30" r="2.6" fill="#fff6c1"/><circle cx="166" cy="22" r="2" fill="#fff6c1"/>
   <path d="M102 59Q112 46 125 48Q131 40 145 43Q154 36 166 39Q178 33 187 38Q203 32 209 45Q216 50 209 58Q202 65 190 62Q181 67 173 63Q163 69 155 66Q147 73 135 71Q129 77 116 75Q102 83 97 71Z" fill="url(#wool)" stroke="#743131" stroke-width="3.4"/>
   <path d="M112 58Q121 50 130 53M137 50L147 48M161 45L170 45M186 43Q198 39 202 45" stroke="#fff" stroke-width="4.4"/>
   <path d="M130 71L135 65M155 65L158 60M173 62L176 57M191 60L195 56" stroke="#e0b8a4" stroke-width="2.4"/>
   <g class="pom"><path d="M58 44Q62 35 72 40Q81 36 86 46L90 44L90 54Q98 62 89 67L92 69Q87 80 78 78Q71 84 63 78Q54 80 53 72Q43 68 48 58L43 58Q45 46 58 44" fill="url(#wool)" stroke="#6d302a" stroke-width="3"/>
   <path d="M53 56Q55 49 62 51Q66 43 74 46M56 66L60 69" stroke="white" stroke-width="4"/></g>
  </g>
  <g class="ear">
   <path d="M92 94Q79 84 82 67L79 73Q73 47 81 34Q90 25 125 61L129 71" fill="url(#fur)" stroke="#602329" stroke-width="4"/>
   <path d="M90 85Q78 61 86 42Q101 45 115 68" fill="url(#ear)" stroke="#b64729" stroke-width="2"/>
   <path d="M95 85L87 62L96 69L95 55L105 68L106 62L111 76L100 85L102 81Z" fill="#ffe0af"/>
   <path d="M85 37Q97 33 119 61" stroke="#ffde84" stroke-width="3"/>
  </g>
 </g>
 <g class="nearFront">
  
  <g class="mitten" transform="translate(154 212)"><use href="#paw"/><g class="pads" opacity="0" fill="#f58280">
   <path d="M-7 7C-11 1-1-4 2-3Q11 0 9 7Q6 10 1 8Q-5 10-7 7"/>
   <ellipse cx="-12" cy="-2" rx="3.2" ry="3.8"/><ellipse cx="-4" cy="-7" rx="3.2" ry="4"/><ellipse cx="6" cy="-7" rx="3.1" ry="4"/><ellipse cx="13" cy="-1" rx="2.8" ry="3.4"/>
  </g></g>
 </g>
</g>
</svg>
`;
  const sheet = `
    :host{all:initial;position:absolute;inset:0;display:block;overflow:hidden;isolation:isolate;
      z-index:9;pointer-events:none;user-select:none;direction:ltr;border-radius:inherit}
    *{box-sizing:border-box;pointer-events:none}
    .wire{position:absolute;inset:0 0 auto;width:100%;height:25px;overflow:visible}
    .bulb{all:unset;position:absolute;display:block;top:0;left:0;width:24px;height:23px;
      border-radius:12px;cursor:pointer;pointer-events:auto;-webkit-app-region:no-drag;
      transform:translateX(-50%);outline-offset:-1px;touch-action:manipulation}
    .bulb:focus-visible{outline:1px dashed #fff9bd}
    .jewel{position:absolute;width:18px;height:23px;left:calc(50% - 9px);top:var(--y);transform-origin:9px 1px;
      transform:rotate(var(--angle));transition:transform .19s cubic-bezier(.2,.9,.22,1.5)}
    .bulb:not(.out) .jewel::after{content:"";position:absolute;inset:0;background:var(--glass) center/contain no-repeat}
    .jewel svg{display:block;width:100%;height:100%;overflow:visible}
    .jewel::before{content:"";position:absolute;inset:-14px -17px -22px;z-index:-1;
      background:radial-gradient(ellipse, var(--light) 0%,transparent 63%);
      opacity:.53}
    .bulb:not(.out):hover .jewel{transform:rotate(-10deg) scale(1.24)}
    .bulb.out{cursor:default}
    .out .jewel::before{display:none}
    .cat{position:absolute;left:0;top:0;z-index:3;width:64px;height:53.03px;will-change:transform,opacity}
    .cat svg{width:100%;height:100%;display:block;overflow:visible}
    .spark{position:absolute;left:0;top:0;z-index:4;width:4px;height:6px;transform-origin:center;
       clip-path:polygon(0 0,100% 18%,46% 100%);background:var(--piece)}
    .spark.star{width:9px;height:9px;background:#fff8bc;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)}
    .snow{position:absolute;inset:0;overflow:hidden}
    .flake{position:absolute;top:-9px;left:var(--left);width:var(--size);height:var(--size);
      background:#e7fbff;border-radius:50%;opacity:var(--opacity);
      animation:drift var(--period) linear var(--offset) infinite}
    @keyframes drift{
      0%{transform:translate3d(0,0,0);opacity:0}
      15%{opacity:var(--opacity)}
      31%{transform:translate3d(var(--wind),calc(var(--depth) * .31),0)}
      63%{transform:translate3d(calc(var(--wind) * -.34),calc(var(--depth) * .63),0)}
      86%{opacity:var(--opacity)}
      100%{transform:translate3d(calc(var(--wind) * 1.27),var(--depth),0);opacity:0}}
    .bulb:hover .jewel::before{opacity:.78}
    @media(prefers-reduced-motion:reduce){*,*::before{animation:none!important;transition:none!important}.snow{display:none}}
  `;
  // Socket, glass wall, curved filament, reflected windows and a lower caustic.
  const palette=[
    ["#fff5ac","#ffc241","#eb7412","#92380a"],["#fff9de","#ffd675","#ff9e1c","#b95e1f"],
    ["#ffbf9a","#ff6954","#f6243d","#98132c"],["#fff6b3","#ffc94d","#ef7d1c","#c04414"],
    ["#d3ffef","#66efc2","#08b893","#055358"],["#ffeaa0","#ffb435","#ff8523","#a53b12"],
    ["#e8faff","#98e1ff","#459dd7","#204888"],["#fff6ac","#ffd86e","#e7811a","#8b4514"]
  ];
  const shell="M6 5Q6 7 4 9C-.3 14 3.6 21 9 21C14.4 21 18.3 14 14 9Q12 7 12 5Z";
  // Each profile pairs the remaining silhouette with fractures in that glass.
  const breaks=[
    ["M6 5H12L14 9L12 13L9 10L7 16L5 11L3 12L4 9Z","M7 6L8 9L6 11M10 6L9 8L12 13"],
    ["M6 5H12L14 9Q17 14 14 18L12 14L10 16L11 11L6 9L4 10Z","M10 6L9 9L13 11L12 14M13 11L15 12"],
    ["M6 5H12L13 8L10 7L8 11L7 8L4 9Z","M7 5L8 8L10 7"],
    ["M6 5H12L15 11L11 10L9 14L12 15L8 16L7 20Q1 17 3 12Z","M4 10L6 14L5 17M6 14L9 14L8 10L10 7"],
    ["M6 5H12Q18 12 14 18L12 17L11 20L9 15L13 12L8 10L4 15L3 12Z","M9 5L10 8L8 10M13 12L14 9M11 14L14 16"],
    ["M6 5H12L14 9L11 8L9 12L7 10L6 14L4 17Q1 12 6 5","M9 6L7 10L4 10M6 14L4 12"],
    [shell,"M9 6L11 10L8 13L5 9M8 13L13 15L15 12M8 13L6 16L8 20M6 16L3 15M13 15L12 19"]
  ];
  // Share one vector image per palette color. Only broken glass needs live paths.
  const glassCache=new Map();
  function glass(lamp,pattern=-1){
    if(pattern<0){
      if(lamp.jewel.firstChild)lamp.jewel.replaceChildren();
      if(lamp.tint===lamp.colors)return;
      lamp.tint=lamp.colors;
      let art=glassCache.get(lamp.tint);
      if(!art){
        art='url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(glassArt(lamp,-1))+'")';
        glassCache.set(lamp.tint,art);
      }
      lamp.jewel.style.setProperty("--glass",art);
    }else lamp.jewel.innerHTML=glassArt(lamp,pattern);
  }
  function glassArt(lamp,pattern){
    const [a,b,c,d]=lamp.colors, key=lamp.id, url=name=>"url(#"+key+name+")";
    const bulb=pattern<0?`
      <path d="${shell}" fill="${url("glass")}" stroke="${b}" stroke-width=".65"/>
      <path d="M7 6L7 13M11 6L11 13" stroke="${d}" opacity=".68" stroke-width=".68"/>
      <path d="M6.6 13Q7 16 8 13T9.5 13T11.6 13" stroke="#fff" stroke-width="1.15"/>
      <path d="M4.1 13Q4.4 10.3 6.2 9.3" stroke="white" stroke-width="1.55"/>
      <circle cx="4.3" cy="15.6" r=".71" fill="#fff"/>
      <path d="M6 18Q10 21 13.2 16" stroke="${a}" stroke-width="1.1"/>
      <path d="M12.4 9.7Q14 11 14 13" stroke="white" opacity=".6" stroke-width=".65"/>`:`
      <path d="M7 5L7.4 12L6 13M11 5L10 10L12 11" stroke="#b99d74" stroke-width=".85"/>
      <g transform="${lamp.mirror?'translate(18 0) scale(-1 1)':''}">
        <path d="${breaks[pattern][0]}" fill="${c}" fill-opacity=".29" stroke="#b0c9c3" stroke-width=".79"/>
        <path d="${breaks[pattern][1]}" stroke="#e8f6ed" opacity=".85" stroke-width=".7"/>
      </g>`;
    return `<svg width="18" height="23" viewBox="0 0 18 23" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <defs><radialGradient id="${key}glass" cx=".5" cy=".61" r=".61">
        <stop stop-color="#fff"/><stop offset=".31" stop-color="${a}"/><stop offset=".56" stop-color="${b}"/>
        <stop offset=".8" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient>
        <linearGradient id="${key}brass"><stop stop-color="#5c3824"/><stop offset=".24" stop-color="#eab16a"/><stop offset=".42" stop-color="#fff0ac"/><stop offset=".68" stop-color="#91602e"/><stop offset="1" stop-color="#34231b"/></linearGradient>
      </defs>${bulb}
      <path d="M7 1Q9-1 11 1L13 5Q9 7 5 5Z" fill="${url("brass")}" stroke="#604525" stroke-width=".55"/>
      <path d="M5.9 2.5L12 2M5.4 4.5L12.6 4" stroke="#5d341a" opacity=".75" stroke-width=".74"/>
    </svg>`;
  }
  function burst(lamp,repair){
    if(!cfg.spark||cfg.eco||reduced.matches||paused||lamp.strip.root.querySelectorAll(".spark").length>=25)return;
    for(let i=0;i<(repair?5:9);i++){
      const node=document.createElement("span"), star=repair||i%4===0;
      node.className=star?"spark star":"spark";
      node.style.setProperty("--piece",pick([...lamp.colors.slice(0,3),"#e9fff9"]));
      const x=lamp.x-(star?4:2), y=lamp.y+10;
      const angle=(i+Math.random())*2.4, distance=10+Math.random()*22;
      const vx=Math.cos(angle)*distance, vy=Math.sin(angle)*distance*.7;
      const frame=(t,scale,opacity)=>({
        transform:"translate("+(x+vx*t)+"px,"+(y+vy*t+(repair?1:43)*t*t)+"px) rotate("+(t*angle*18)+"deg) scale("+scale+")",opacity
      });
      lamp.strip.root.append(node);
      const anim=node.animate([frame(0,.45,1),frame(.33,1,1),frame(.65,.8,.66),frame(1,.12,0)],{duration:(repair?205:290)+Math.random()*105});
      anim.onfinish=anim.oncancel=()=>node.remove();
    }
  }

  const defaults={size:100,coat:"ginger",roam:true,interval:11,speed:100,drag:true,stroke:true,
    peek:true,sleep:true,delay:3,snow:true,density:100,piles:true,period:60,man:true,
    lights:true,palette:"mix",spark:true,fps:0,eco:false};
  const choices={coat:["ginger","silver","cocoa"],palette:["mix","warm","ice","berry"],fps:[0,30,60]};
  const ranges={size:[75,135],interval:[5,60],speed:[60,145],delay:[1,30],density:[20,150],period:[30,180]};
  const configKey=isPreview?"winter-cat.preview.3":"winter-cat.preferences.3";
  function normalize(data){
    const out={...defaults};
    for(const k of Object.keys(out)){
      const v=data?.[k];
      if(typeof v!==typeof out[k])continue;
      if(choices[k]&&!choices[k].includes(v))continue;
      if(ranges[k]&&(!Number.isFinite(v)||v<ranges[k][0]||v>ranges[k][1]))continue;
      out[k]=v;
    }
    return out;
  }
  let cfg={...defaults};
  try{cfg=normalize(JSON.parse(localStorage.getItem(configKey)))}catch{}
  const size=()=>cfg.size/100;
  const stepBudget=()=>cfg.eco?1000/30:cfg.fps?1000/cfg.fps:0;
  const timeToWalk=()=>cfg.interval*rand(800,1200)*(cfg.eco?1.6:1);
  function lightColor(i){
    const sets={warm:[0,1,3,5],ice:[6,4,6,1],berry:[2,1,2,4]};
    const seq=sets[cfg.palette];return palette[seq?seq[i%seq.length]:i%palette.length];
  }
  const behaviorCSS=`
    :host([data-drag]) .resident{pointer-events:auto;cursor:grab;touch-action:none;-webkit-app-region:no-drag}
    :host([data-drag]) .resident[data-action=drag]{cursor:grabbing}
    :host([data-dark]) .wire,:host([data-dark]) .bulb{display:none}
    :host([data-bare]) .bank{display:none}
    .cat:not(.resident){transform-origin:center 12px}
    .resident{transform-origin:center bottom}
    .resident[data-action=sleep] canvas,.resident[data-action=sleep]>svg{animation:wcbreathe 3s ease-in-out infinite alternate;transform-origin:50% 89%}
    @keyframes wcbreathe{to{transform:scaleY(1.045) translateY(-.6px)}}
    .dream{position:absolute;top:11px;right:5px;color:#fff5cf;font:bold 12px/1 system-ui;text-shadow:0 1px 3px #001514;animation:dream 2.7s ease-in-out infinite}
    .dream:after{content:"Z";position:absolute;left:9px;top:-10px;font-size:9px}
    @keyframes dream{0%{opacity:0;transform:translateY(6px)}30%,60%{opacity:1}100%{opacity:0;transform:translate(4px,-12px)}}
    .snowman{position:absolute;bottom:1px;right:4px;width:67px;height:80px;z-index:2}
    .snowman svg{display:block;width:100%;height:100%;overflow:visible}
    .snowman g{transform-box:fill-box;transform-origin:50% 100%}
    :host([data-eco]) .dream,:host([data-eco]) .resident canvas{animation:none}
  `;

  // A single local atlas of transparent layers, rendered from the original vector art.
  // The joints remain continuous even on high refresh rate displays.
  const layers={"data":"data:image/webp;base64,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","index":{"tail":[0,0,258,303,1,86,103.2,121.2],"farBack":[263,0,140,145,82,169,56,58],"farFront":[408,0,185,188,148,151,74,75.2],"body":[598,0,345,268,57,108,138,107.2],"nearBack":[0,308,155,198,61,153,62,79.2],"scarfEnd":[160,308,268,108,29,125,107.2,43.2],"collar":[433,308,275,158,92,113,110,63.2],"bell":[713,308,80,90,151,149,32,36],"head":[0,511,505,383,54,2,202,153.2],"eyes":[510,511,308,138,104,70,123.2,55.2],"smile":[0,899,248,55,117,86,99.2,22],"pom":[253,899,148,128,39,34,59.2,51.2],"ear":[406,899,153,175,72,28,61.2,70],"mitten":[564,899,125,98,-25,-18,50,39.2],"pads":[694,899,100,70,-20,-15,40,28]}};
  const atlas=new Image();
  atlas.src=layers.data;
  let loaded=false,decoding=true;
  const initialPoses=new Map();
  // Draw only the latest pose once the atlas is ready, even on the first frame.
  atlas.decode().then(()=>{if(disposed)return;loaded=true;recolor()}).catch(()=>{loaded=false}).finally(()=>{
    decoding=false;
    for(const [render,pose] of initialPoses)render(pose);
    initialPoses.clear();
  });
  function kitten(parent,detail=false){
    const cat=document.createElement("div");
    cat.className="cat";
    parent.append(cat);
    const surface=document.createElement("canvas");
    const ctx=surface.getContext("2d",{alpha:true});
    let fallback=null;
    let pixelRatio;
    function reset(){
      if(pixelRatio===window.devicePixelRatio)return;
      pixelRatio=window.devicePixelRatio;
      const k=(detail?1.4:.43)*Math.min(2,window.devicePixelRatio||1);
      const ratio=Math.min(2.5,k);
      const width=Math.round(332*ratio);
      if(surface.width===width&&surface.height===Math.round(284*ratio))return;
      surface.width=width;surface.height=Math.round(284*ratio);
      if(ctx){
        ctx.scale(surface.width/332,surface.height/284);
        ctx.translate(26,26);ctx.lineCap="round";ctx.lineJoin="round";
        ctx.imageSmoothingQuality=detail?"low":"medium";
      }
    }
    surface.style.cssText="position:absolute;left:-9.285714%;top:-11.206896%;width:118.571429%;height:122.413793%;pointer-events:none";
    function layer(key){
      const r=layers.index[key];
      ctx.drawImage(furAtlas||atlas,r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]);
    }
    function pivot(deg,x,y){
      ctx.translate(x,y);ctx.rotate(deg*Math.PI/180);ctx.translate(-x,-y);
    }
    function joint(key,deg,x,y,dy=0){
      ctx.save();if(dy)ctx.translate(0,dy);pivot(deg,x,y);layer(key);ctx.restore();
    }
    function drawNap(){
      ctx.save();
      ctx.translate(0,33);
      // Tuck the paws under the cheek and curl the tail along the front.
      ctx.save();ctx.translate(-8,-26);ctx.scale(1.09,.93);layer("body");layer("nearBack");ctx.restore();
      ctx.save();ctx.translate(19,13);pivot(12,154,132);
      layer("head");layer("pom");layer("ear");
      ctx.lineWidth=5;ctx.strokeStyle="#4c2430";ctx.beginPath();
      ctx.moveTo(122,99);ctx.quadraticCurveTo(136,113,151,98);ctx.moveTo(187,95);ctx.quadraticCurveTo(199,108,211,94);ctx.stroke();
      ctx.restore();
      ctx.save();ctx.translate(204,174);layer("mitten");ctx.restore();
      ctx.save();ctx.translate(164,178);layer("mitten");ctx.restore();
      ctx.save();ctx.translate(29,243);ctx.rotate(-1.38);ctx.scale(.8,.93);layer("tail");ctx.restore();
      ctx.restore();
    }
    function pose(options={}){
      if(decoding){initialPoses.set(pose,options);return}
      if(!loaded||!ctx){
        if(!fallback){fallback=vectorCat(document.createDocumentFragment());cat.append(fallback.cat.firstElementChild)}
        fallback.pose(options);
        return;
      }
      if(surface.parentNode!==cat){cat.prepend(surface);fallback=null}
      reset();
      const {phase=0,stride=0,reach=0,tilt=0,blink=0,joy=0,time=0}=options;
      const swing=Math.sin(phase)*stride, contact=Math.cos(phase),bob=swing*swing*5.5;
      const wave=Math.sin(time*.005),flick=Math.sin(time*.009);
      ctx.clearRect(-27,-27,334,286);
      if(options.curl){drawNap();return}
      ctx.save();
      ctx.translate(0,-bob-reach*7);pivot(-6*reach+stride*3,152,173);
      joint("tail",6*wave-8*swing-15*reach,80,181);
      const a=Math.max(0,contact)*stride*14,b=Math.max(0,-contact)*stride*14;
      joint("farBack",30*swing,96,173,bob*.6-b);
      joint("farFront",-30*swing,177,173,bob*.6-a);
      layer("body");
      joint("nearBack",-30*swing,90,173,bob*.6-a);
      joint("scarfEnd",6*flick+16*stride+4*swing,116,146);
      layer("collar");
      // Foreleg follows a curved path to the socket while the paw turns outwards.
      const px=mix(154-swing*25,245,reach),py=mix(212-b,98,reach);
      const sx=148+28*reach,sy=178-8*reach;
      const ex=(px+sx)*.5+28*reach,ey=(py+sy)*.5+17*Math.sin(Math.PI*reach)+10*reach;
      const sr=16/Math.max(1,Math.hypot(ex-sx,ey-sy));
      const er=17/Math.max(1,Math.hypot(px-sx,py-sy));
      const wr=13/Math.max(1,Math.hypot(px-ex,py-ey));
      const ax=(ey-sy)*sr,ay=(ex-sx)*sr,bx=(py-sy)*er,by=(px-sx)*er,cx=(py-ey)*wr,cy=(px-ex)*wr;
      ctx.beginPath();
      ctx.moveTo(sx-ax,sy+ay);
      ctx.quadraticCurveTo(ex-bx,ey+by,px-cx,py+cy);
      ctx.lineTo(px+cx,py-cy);
      ctx.quadraticCurveTo(ex+bx,ey-by,sx+ax,sy-ay);
      ctx.quadraticCurveTo(sx,sy-6,sx-ax,sy+ay);
      const fur=ctx.createLinearGradient(sx,sy,px,py);
      fur.addColorStop(0,"#fffbeb");fur.addColorStop(.55,"#fff0d4");fur.addColorStop(1,"#ffc68c");
      ctx.fillStyle=fur;ctx.fill();ctx.strokeStyle="#72312b";ctx.lineWidth=3.3;ctx.stroke();
      joint("bell",-9*swing+wave*4+14*reach,165,156);
      ctx.save();
      pivot(tilt+1.9*wave+2*swing-11*reach,159,132);
      layer("head");
      if(joy<1){
        ctx.save();ctx.globalAlpha=1-joy;
        ctx.translate(0,98-3*reach);ctx.scale(1,1-.97*blink);ctx.translate(0,-98);layer("eyes");ctx.restore();
      }
      if(joy>0){ctx.globalAlpha=joy;layer("smile");ctx.globalAlpha=1}
      joint("ear",Math.pow(Math.max(0,Math.cos(time*.005)),18)*-9+swing*4,102,77);
      joint("pom",7*flick+6*swing,77,40);
      ctx.restore();
      ctx.translate(px,py);ctx.rotate((reach*21-swing*15)*Math.PI/180);
      ctx.scale(1+.17*reach,1+.17*reach);layer("mitten");
      if(reach>.5){ctx.globalAlpha=clamp((reach-.5)*2);layer("pads")}
      ctx.restore();
    }
    return {cat,pose};
  }

  let furAtlas=null,atlasCoat="ginger";
  function recolor(){
    if(!loaded||atlasCoat===cfg.coat)return;
    atlasCoat=cfg.coat;
    furAtlas=null;
    if(cfg.coat==="ginger")return;
    const art=document.createElement("canvas");art.width=atlas.width;art.height=atlas.height;
    const c=art.getContext("2d");
    if(!c)return;
    c.drawImage(atlas,0,0);
    const pixels=c.getImageData(0,0,art.width,art.height),a=pixels.data;
    for(const name of ["head","nearBack","farBack","farFront","body","tail","ear"]){
      const [x,y,w,h]=layers.index[name];
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
        const p=(j*art.width+i)*4,r=a[p],g=a[p+1],b=a[p+2];
        if(a[p+3]<4||r<g+10||g<b+13||r-b<53)continue;
        const l=.42*r+.45*g+.13*b;
        if(cfg.coat==="silver"){a[p]=l*.88;a[p+1]=l*.96;a[p+2]=l*1.06+12}
        else{a[p]=l*.91+8;a[p+1]=l*.65;a[p+2]=l*.47}
      }
    }
    c.putImageData(pixels,0,0);furAtlas=art;
  }

  // Animate joints in the illustration's 280 × 232 design space.
  function vectorCat(parent) {
    const cat=document.createElement("div");
    cat.className="cat";
    cat.innerHTML=catArt;
    parent.append(cat);
    const parts={};
    cat.querySelectorAll("[class]").forEach(node=>node.classList.forEach(key=>parts[key]=node));
    const set=(name,value)=>parts[name].setAttribute("transform",value);
    const rotate=(name,a,x,y)=>set(name,"rotate("+a+" "+x+" "+y+")");
    const move=(x,y)=>"translate("+x+" "+y+")";
    function pose({phase=0,stride=0,reach=0,tilt=0,blink=0,joy=0,time=0}={}){
      const sine=Math.sin(phase), swing=stride*sine, bob=Math.abs(swing)*9;
      const wave=Math.sin(time*.005), flick=Math.sin(time*.009);
      set("rig",move(0,-bob-reach*7)+" rotate("+(-6*reach+stride*3)+" 152 173)");
      rotate("tail",6*wave-10*swing-15*reach,80,181);
      rotate("scarfEnd",6*flick+16*stride+4*swing,116,146);
      rotate("bell",-9*swing+wave*4+14*reach,165,156);
      rotate("head",tilt+1.9*wave+3*swing-11*reach,159,132);
      rotate("ear",Math.pow(Math.max(0,Math.cos(time*.005)),18)*-9+stride*sine*4,102,77);
      rotate("pom",7*flick+6*swing,77,40);
      parts.eyes.setAttribute("opacity",1-joy);
      parts.smile.setAttribute("opacity",joy);
      const open=1-.97*blink;
      set("eyes",move(0,98*(1-open)-3*reach)+" scale(1 "+open+")");
      for(const [name,dir,px] of [["nearBack",1,90],["farBack",-1,96],["farFront",1,177]]){
        const lift=Math.max(0,dir*Math.cos(phase))*stride*15;
        set(name,move(0,-lift+bob*.6)+" rotate("+(-dir*36*swing)+" "+px+" 173)");
      }
      const px=mix(154-swing*28,245,reach);
      const py=mix(212-Math.max(0,-Math.cos(phase))*stride*16,98,reach);
      // Quadratic centreline, with a tapered outline normal to the joint at each end.
      const sx=148+28*reach, sy=178-8*reach;
      const ex=(px+sx)*.5+28*reach, ey=(py+sy)*.5+17*Math.sin(Math.PI*reach)+10*reach;
      function edge(x,y,dx,dy,size){
        const r=size/Math.max(1,Math.hypot(dx,dy));
        return (x-dy*r)+" "+(y+dx*r);
      }
      const shoulder=r=>edge(sx,sy,ex-sx,ey-sy,16*r);
      const elbow=r=>edge(ex,ey,px-sx,py-sy,17*r);
      const wrist=r=>edge(px,py,px-ex,py-ey,13*r);
      parts.sleeve.setAttribute("d","M"+shoulder(1)+" Q"+elbow(1)+" "+wrist(1)+
        " L"+wrist(-1)+" Q"+elbow(-1)+" "+shoulder(-1)+" Q"+sx+" "+(sy-6)+" "+shoulder(1));
      set("mitten",move(px,py)+" rotate("+(-swing*15+reach*21)+") scale("+(1+.17*reach)+")");
      parts.pads.setAttribute("opacity",clamp((reach-.5)*2));
    }
    return {cat,pose};
  }
  const actor=kitten(document.createDocumentFragment());
  actor.cat.hidden=true;
  let working=false, center=0, facing=1;
  // Keep travel short enough that the kitten is readable in a one-second repair.
  // Movement uses the compositor while the joints follow the same display clock.
  const travel=136;
  const transformAt=(x,y,side)=>"translate3d("+(x-32)+"px,"+y+"px,0) scaleX("+side+")";
  const repairAt=(x,y,dir)=>transformAt(x,y,dir)+" scale("+size()+")";
  function tween(ms,render){
    return new Promise((resolve,reject)=>{
      let prev=-100;
      const start=(document.timeline.currentTime??performance.now())-pausedDuration;
      function tick(now){
        try{
          if(disposed)return;
          if(paused){pendingFrames.add(tick);return}
          const t=clamp((now-pausedDuration-start)/ms);
          if(t<1&&now-prev+.6<stepBudget()){repairFrame=requestAnimationFrame(tick);return}
          prev=now;render(t,now);
          if(t>=1)resolve();else repairFrame=requestAnimationFrame(tick);
        }catch(error){reject(error)}
      }
      repairFrame=requestAnimationFrame(tick);
    });
  }
  function draw(pos,y,pose){
    center=pos;
    actor.cat.style.transform=repairAt(pos,y,facing);
    actor.pose(pose);
  }
  async function runTo(target,ms,kind){
    const start=center, end=target(), distance=end-start, entering=kind==="in", leaving=kind==="out";
    const direction=distance===0?facing:Math.sign(distance);
    const cycles=Math.min(1.72,Math.max(.78,Math.abs(distance)/92));
    const prev=facing;
    facing=direction;
    function sample(t,goal){
      const progress=t*t*(3-2*t);
      const pos=mix(start,goal,progress);
      const veil=entering?ease(clamp(t/.32)):leaving?ease(clamp((1-t)/.33)):1;
      const turn=prev!==direction&&!entering?mix(prev,direction,ease(clamp(t/.26))):direction;
      const y=4+2.2*Math.sin(t*Math.PI)-12*(1-veil);
      return {transform:repairAt(pos,y,turn),opacity:veil};
    }
    const frames=Array.from({length:33},(_,i)=>sample(i/32,end));
    const motion=actor.cat.animate(frames,{duration:ms,fill:"both",easing:"linear"});
    if(document.timeline.currentTime!=null)motion.startTime=document.timeline.currentTime;
    let resized=false;
    try{
      await tween(ms,(t,time)=>{
        const now=target();
        if(!resized&&Math.abs(now-end)>.25){resized=true;motion.cancel()}
        if(resized)Object.assign(actor.cat.style,sample(t,now));
        const stride=Math.sin(t*Math.PI);
        actor.pose({phase:cycles*2*Math.PI*t,stride,time,tilt:-3*stride});
      });
    }finally{
      center=target();
      Object.assign(actor.cat.style,sample(1,center));
      motion.cancel();
    }
  }
  function live(lamp){return lamp.button.isConnected&&lamp.strip.width>0&&lamp.strip.height>0}
  function restore(lamp){
    lamp.button.classList.remove("out");
    lamp.button.removeAttribute("aria-disabled");
    lamp.button.setAttribute("aria-label",lamp.label);
    glass(lamp);
    if(live(lamp)){
      burst(lamp,true);
      if(!reduced.matches)lamp.jewel.animate([
        {transform:"scale(.45) rotate(17deg)"},{transform:"scale(1.32) rotate(-10deg)",offset:.38},
        {transform:"scale(.94) rotate(6deg)",offset:.71},{transform:"rotate("+lamp.angle+"deg)"}
      ],{duration:260,easing:"ease-out"});
    }
    document.dispatchEvent(new CustomEvent("winter-fixed"));
  }
  async function service(){
    if(working)return;
    dragStop();wake();working=true;
    stopCompanion();
    try{
      while(queue.length){
        const lamp=queue.shift(), s=lamp.strip;
        if(!live(lamp)){restore(lamp);continue}
        const arriving=actor.cat.parentNode!==s.root||actor.cat.hidden;
        const side=lamp.x<53?-1:lamp.x>s.width-53?1:
          arriving?(lamp.x<s.width/2?1:-1):(lamp.x>=center?1:-1);
        const destination=()=>lamp.x-side*22*size();
        const still=reduced.matches;
        if(arriving){
          s.root.append(actor.cat);
          facing=side;
          center=Math.min(s.width+34,Math.max(-34,destination()-side*travel));
          actor.cat.style.opacity=still?"1":"0";
          draw(center,4,{time:still?0:performance.now()});
        }
        actor.cat.hidden=false;
        if(!still){
          const distance=Math.abs(center-destination());
          await runTo(destination,arriving?330:Math.min(355,155+distance*.94),arriving?"in":"between");
        }
        if(!live(lamp)){restore(lamp);actor.cat.hidden=true;continue}
        facing=side;
        actor.cat.style.opacity="1";
        let fixed=false;
        await tween(390,(t,time)=>{
          const reach=still?1:ease(clamp(t/.46))*ease(clamp((.84-t)/.30));
          const joy=still?0:ease(clamp(Math.min((t-.49)*8,(1-t)*7)));
          draw(destination(),mix(4,Math.max(0,lamp.y-3),reach),{reach,time:still?0:time,joy,tilt:joy*5,blink:joy});
          if(t>=.48&&!fixed){fixed=true;restore(lamp)}
        });
        const next=queue[0];
        if(!next||next.strip!==s||Math.abs(next.x-center)>205){
          if(!still&&live(lamp)){
            const exit=()=>Math.max(-34,Math.min(s.width+34,destination()+side*travel));
            await runTo(exit,next?185:280,"out");
          }
          actor.cat.hidden=true;
        }
      }
    }finally{
      actor.cat.hidden=true;actor.cat.remove();
      working=false;
      resumeCompanion();
      for(const strip of mounted.values())if(strip.deferred)layout(strip);
    }
  }

  // Bounded, composited snow. The banks use one small repeating vector tile.
  const snowProfile=`<svg xmlns="http://www.w3.org/2000/svg" width="380" height="20" viewBox="0 0 380 20" preserveAspectRatio="none">
  <defs><linearGradient id="ice" x2="0" y2="1"><stop stop-color="#f5ffff"/><stop offset=".38" stop-color="#d3ebf5"/><stop offset="1" stop-color="#6893ac"/></linearGradient></defs>
  <path fill="#84a9bd" d="M0 15C46 14 61 2 113 9S192 18 230 11S341 1 380 15V20H0Z"/>
  <path fill="url(#ice)" d="M0 9C32 9 49 17 80 13S134 1 164 3S227 17 270 12S300 4 321 4S354 9 380 9V20H0Z"/>
  <path fill="none" stroke="#f8ffff" stroke-width="1.6" d="M0 9C32 9 49 17 80 13S134 1 164 3S227 17 270 12S300 4 321 4S354 9 380 9"/>
  <path fill="#fff" d="M81 16Q151 1 191 10Q155 6 81 16M262 15Q310 4 328 8Q298 8 262 15"/>
  <g fill="#fff"><circle cx="225" cy="16" r="1"/><circle cx="25" cy="12" r="1"/><circle cx="174" cy="6" r="1.25"/></g></svg>`;
  const bankImage='url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(snowProfile)+'")';
  const brush=`<svg viewBox="0 0 42 36" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path stroke="#632927" stroke-width="5" d="M3 10L28 24"/><path stroke="#ffcc73" stroke-width="2.7" d="M3 10L28 24"/>
    <path d="M21 23Q24 17 30 17L39 29L36 34H16Z" fill="#ffb44e" stroke="#72342e" stroke-width="1.6"/>
    <path d="M24 24L21 33M28 23L27 34M30 23L34 33" stroke="#bc612e" stroke-width="1.6"/>
    <path d="M19 19L31 16L35 23L17 26Z" fill="#e13036" stroke="#752132" stroke-width="1.5"/>
    <path d="M20 22L32 20" stroke="white" stroke-width="1.6"/>
  </svg>`;
  const extraStyles=`
    .bank{position:absolute;inset:auto 0 0;height:20px;transform-origin:bottom;transform:scaleY(.12);
      background-repeat:repeat-x;background-size:clamp(205px,50%,435px) 100%;background-position:left bottom;transition:none}
    .bank.fresh{transition:transform .8s ease-out}
    .broom{position:absolute;width:37px;height:32px;left:36px;bottom:-2px;transform-origin:6px 4px}
    .broom svg{width:100%;height:100%}
    .love{position:absolute;width:13px;height:12px;z-index:6;color:#ff626e;filter:drop-shadow(0 1px 1px #551729)}
    .flurry{position:absolute;bottom:2px;width:15px;height:8px;border-radius:50%;background:#ebfbff;box-shadow:8px -5px 0 -2px #acd7e7,2px -10px 0 -3px white}
    :host([data-stop]) *,:host([data-stop]) *::before{animation-play-state:paused!important;transition:none!important}
    .cat[hidden],.broom[hidden]{display:none!important}
    @media(prefers-reduced-motion:reduce){.flake,.bank,.flurry{display:none}}
  `;
  function snowfall(s){
    const h=s.height,w=s.width;
    s.snow.style.setProperty("--depth",(h+16)+"px");
    const count=!w||!h||reduced.matches||!cfg.snow?0:Math.min(cfg.eco?6:24,Math.max(2,Math.round(w*h/40500*cfg.density/100*(cfg.eco?.34:1))));
    while(s.snow.childElementCount<count){
      const flake=document.createElement("i"), z=Math.random();
      flake.className="flake";
      flake.style.cssText="--size:"+(1.35+z*2.1)+"px;--left:"+(Math.random()*100)+
        "%;--opacity:"+(z*.35+.22)+";--wind:"+(Math.random()*52-26)+"px;--period:"+
        (Math.max(h,300)/(18+z*32))+"s;--offset:"+(-Math.random()*40)+"s";
      s.snow.append(flake);
    }
    while(s.snow.childElementCount>count)s.snow.lastChild.remove();
    bankLevel(s);
  }
  function bankLevel(s){
    const scale=s.level*Math.min(1,s.height/325);
    s.bank.style.transform="scaleY("+scale.toFixed(3)+")";
    s.bank.style.clipPath=s.cleaned?"inset(0 0 0 "+(s.cleaned*100).toFixed(2)+"%)":"none";
  }
  function effect(root,node,frames,duration){
    root.append(node);
    const a=node.animate(frames,{duration,fill:"forwards",easing:"ease-out"});
    a.onfinish=a.oncancel=()=>node.remove();
  }
  function powder(s,x){
    if(cfg.eco)return;
    const puff=document.createElement("i");
    puff.className="flurry";
    puff.style.left=x+"px";
    effect(s.root,puff,[
      {opacity:.95,transform:"translate(0,0) scale(.6)"},
      {opacity:.82,transform:"translate(9px,-6px) scale(1.1)"},
      {opacity:0,transform:"translate(18px,-12px) scale(.3)"}
    ],315);
  }
  function hearts(s,x,y){
    const count=reduced.matches?1:3;
    for(let i=0;i<count;i++){
      const node=document.createElement("span");
      node.className="love";
      node.innerHTML='<svg viewBox="0 0 20 19"><path fill="currentColor" stroke="#fff1d3" stroke-width="1.3" d="M10 17C9 16 1 11 1 6C1 1 7-1 10 4C13-1 19 1 19 6C19 11 11 16 10 17Z"/></svg>';
      node.style.left=(x-6)+"px";node.style.top=(y+5)+"px";
      if(i===1)node.style.color="#ffacba";
      const shift=(i-1)*17;
      effect(s.root,node,reduced.matches?[{opacity:1},{opacity:0}]:[
        {transform:"translateY(0) scale(.3)",opacity:0},
        {transform:"translate("+shift*.7+"px,-16px) scale(1)",opacity:1,offset:.28},
        {transform:"translate("+shift+"px,"+(-32-i*7)+"px) scale(.7)",opacity:0}
      ],720+i*90);
    }
  }

  // One companion for both panels. No per-frame work while resting.
  const walker=kitten(document.createDocumentFragment());
  const broom=document.createElement("span");
  broom.className="broom";broom.innerHTML=brush;broom.hidden=true;
  const petNode=walker.cat;
  petNode.classList.add("resident");
  petNode.setAttribute("aria-hidden","true");
  const rand=(a,b)=>a+(b-a)*Math.random();
  const limit=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const usable=s=>s&&s.host.isConnected&&s.width>=110&&s.height>=120;
  const floor=s=>s.height-55-Math.min(6,5*s.level);
  let home=null, px=0,py=0,side=1,task=null,petFrame=0,clockTimer=0,lastTick=0;
  let nextWalk=0,nextBlink=0,nextWork=0,visits=0,paused=document.hidden,dialogOpen=false;
  let lastPose=-100, lastHover=0,strokeX=0,strokeY=0,distance=0,affection=0;
  function placeAt(x,y,direction){
    px=x;py=y;
    petNode.style.transform=transformAt(x,y,direction)+" scale("+size()+")";
  }
  function showAt(x,y,pose={},direction=side){
    placeAt(x,y,direction);
    walker.pose(pose);
  }
  function attach(s,x,y,dir){
    home=s;side=dir;
    if(petNode.parentNode!==s.root)s.root.append(petNode);
    petNode.hidden=false;petNode.style.opacity=1;petNode.dataset.action="rest";
    showAt(x,y,{tilt:-4,time:130},dir);
  }
  function hideTool(){
    broom.hidden=true;
    if(home)home.bank.classList.remove("sweep");
  }
  function stopCompanion(){
    wake();endPeek();
    cancelAnimationFrame(petFrame);petFrame=0;
    task=null;hideTool();petNode.dataset.action="rest";
    petNode.hidden=true;
    lastHover=0;distance=0;
  }
  function resumeCompanion(){
    if(working||paused)return;
    const now=performance.now();
    if(!usable(home)){
      const panel=[...mounted.values()].find(usable);
      if(!panel)return;
      attach(panel,panel.width*.77,floor(panel),-1);
    }else if(petNode.hidden){
      attach(home,limit(px,31,home.width-31),limit(py,28,floor(home)),side);
      if(!reduced.matches)petNode.animate([{opacity:0},{opacity:1}],{duration:180});
    }
    nextBlink=now+rand(2700,5200);
    nextWalk=now+timeToWalk()*.7;planNap();
    nextWork=now+450;
    scheduleClock();
  }
  function startAction(type,ms,step,after){
    if(paused||working||!usable(home))return;
    hideTool();
    task={type,start:performance.now(),ms,step,after};
    petNode.dataset.action=type;
    if(!petFrame)petFrame=requestAnimationFrame(animateCompanion);
  }
  function animateCompanion(now){
    petFrame=0;
    if(paused||working||!task)return;
    if(!usable(home)){stopCompanion();resumeCompanion();return}
    const a=task,t=clamp((now-a.start)/a.ms);
    if(t<1&&now-lastPose+.6<stepBudget()){petFrame=requestAnimationFrame(animateCompanion);return}
    lastPose=now;a.step(t,now);
    if(task!==a)return;
    if(t<1){petFrame=requestAnimationFrame(animateCompanion);return}
    task=null;petNode.dataset.action="rest";
    a.after?.();
  }
  function walkTo(s,x,y,after,leaving=false,entering=false){
    const x0=px,y0=py,dir=x<x0?-1:1,old=side;
    const dx=x-x0,dy=y-y0,dist=Math.hypot(dx,dy);
    const ms=limit(430+dist*2.65,480,2550)*100/cfg.speed;
    const jump=Math.min(48,Math.abs(dy)*.3+dist*.043);
    const steps=Math.max(1,Math.min(ms/200,dist/68));
    startAction("walk",ms,(t,now)=>{
      const progress=t*t*(3-2*t),strength=Math.sin(Math.PI*t);
      const phase=2*Math.PI*steps*(t*.35+progress*.65);
      const turn=dir===old?dir:mix(old,dir,ease(clamp(t*6)));
      if(leaving||entering)petNode.style.opacity=leaving?clamp((1-t)*4):clamp(t*4);
      showAt(x0+dx*progress,y0+dy*progress-jump*strength,{phase,stride:Math.sqrt(strength),tilt:-3*strength,time:now},turn);
      if(t>.16)side=dir;
    },()=>{
      side=dir;petNode.style.opacity=1;after?.();
    });
  }
  function moveTo(s,x,y,after){
    if(s===home)return walkTo(s,x,y,after);
    const dir=home.right?-1:1;
    walkTo(home,dir>0?home.width+22:-22,floor(home),()=>{
      if(!usable(s)){resumeCompanion();return}
      attach(s,dir>0?-22:s.width+22,floor(s),dir);
      walkTo(s,x,y,after,false,true);
    },true);
  }
  function wander(){
    const other=[...mounted.values()].find(s=>s!==home&&usable(s));
    visits++;
    if((!cfg.roam||visits%3===1)&&cfg.peek&&peek())return;
    if(!cfg.roam){nextWalk=performance.now()+timeToWalk();return}
    const dest=other&&visits%2===0?other:home;
    const right=dest===home?px<home.width*.5:!dest.right;
    const pad=Math.min(58,dest.width*.28);
    let x=right?rand(dest.width*.61,dest.width-pad):rand(pad,dest.width*.38);
    let y=floor(dest);
    if(visits%3===1&&dest.height>230){
      x=right?dest.width-36:36;
      y=dest.height*rand(.44,.69);
    }
    if(dest.demo)y=floor(dest);
    moveTo(dest,x,y,()=>{nextWalk=performance.now()+timeToWalk()});
  }
  function clearSnow(s){
    if(s.man&&!s.building)removeMan(s);
    const start=s.cleaned;
    const first=Math.max(25,start*s.width-28);
    moveTo(s,first,floor(s),()=>{
      if(!usable(s))return;
      const initial=side;
      let lastPuff=-12;
      const total=Math.max(700,Math.min(6500,(s.width-first)*6.3));
      startAction("sweep",total,(t,now)=>{
        const u=.8*t+.2*ease(t);
        const stride=Math.sin(Math.PI*clamp(t*1.1));
        const x=mix(first,s.width+8,u), phase=u*2*Math.PI*(s.width-first)/65;
        side=1;
        showAt(x,floor(s)+2,{time:now,phase,stride:.62*stride,tilt:7+Math.sin(phase)*2,reach:.16},mix(initial,1,ease(clamp(t*13))));
        broom.style.transform="rotate("+(6*Math.sin(phase)-4)+"deg)";
        const tip=x+29*size();
        s.cleaned=clamp(Math.max(start,tip/s.width));
        s.bank.style.clipPath="inset(0 0 0 "+(100*s.cleaned).toFixed(2)+"%)";
        if(tip-lastPuff>24&&tip<s.width){
          powder(s,tip-6);lastPuff=tip;
        }
      },()=>{
        hideTool();
        s.level=0;s.cleaned=0;s.period=cfg.period*(s.demo?.45:rand(.92,1.18));
        bankLevel(s);
        document.dispatchEvent(new CustomEvent("winter-cleared"));
        nextWork=performance.now()+900;
        nextWalk=performance.now()+timeToWalk();
        if(cfg.man){buildSnowman(s);return}
        walkTo(s,s.width-52,floor(s));
      });
      s.bank.classList.remove("fresh");s.bank.classList.add("sweep");
      petNode.append(broom);broom.hidden=false;
    });
  }
  function pet(){
    if(!cfg.stroke||working||paused||petNode.hidden||!usable(home)||drag)return;
    const when=performance.now();
    if(affection&&when-affection<740)return;
    wake();endPeek();planNap();
    affection=when;
    nextWalk=when+timeToWalk();nextWork=when+2600;
    const x=limit(px,29,home.width-29),y=limit(py,40,floor(home));
    petNode.style.opacity=1;
    hearts(home,x+side*6,y);
    document.dispatchEvent(new CustomEvent("winter-pet"));
    startAction("pet",1350,(t,now)=>{
      const joy=ease(clamp(Math.min(t*6,(1-t)*5)));
      const nuzzle=reduced.matches?0:Math.sin(t*Math.PI*4)*joy;
      showAt(x,y+1.5*nuzzle,{time:reduced.matches?0:now,joy,blink:joy,tilt:-8*joy+5*nuzzle,reach:.09*joy});
    });
  }
  // Detect strokes without a hit target even when dragging is disabled.
  function stroke(e){
    if(drag||!cfg.stroke||paused||working||!home||petNode.hidden||!home.box||(e.buttons>0&&e.pointerType!=="touch"))return;
    const r=home.box,x=(e.clientX-r.left)*home.width/r.width-px;
    if(Math.abs(x)>31*size()){lastHover=0;return}
    const y=(e.clientY-r.top)*home.height/r.height-py;
    if(y<53-52*size()||y>53){lastHover=0;return}
    const now=performance.now();
    if(!lastHover||now-lastHover>420){distance=0}
    else distance+=Math.hypot(strokeX-e.clientX,strokeY-e.clientY);
    strokeX=e.clientX;strokeY=e.clientY;lastHover=now;
    if(distance>=8||e.pointerType==="touch"){distance=0;pet()}
  }
  function refreshBoxes(){
    for(const s of mounted.values())s.box=s.host.getBoundingClientRect();
  }
  function tickClock(){
    clockTimer=0;
    if(paused)return;
    const now=performance.now(),elapsed=Math.min(2,(now-lastTick)*.001);
    lastTick=now;
    if(!reduced.matches&&cfg.piles){
      for(const s of mounted.values())if(usable(s)&&s.level<1){
        s.level=Math.min(1,s.level+elapsed/s.period);bankLevel(s);
      }
    }
    if(!working&&!task&&!asleep&&!drag){
      if(!usable(home)||petNode.hidden)resumeCompanion();
      if(usable(home)&&!reduced.matches){
        let pending,ready;
        if(cfg.piles)for(const s of mounted.values())if(usable(s)){
          if(s.building)pending??=s;
          if(s.level>=1)ready??=s;
        }
        if(pending&&now>=nextWork)buildSnowman(pending);
        else if(ready&&now>=nextWork)clearSnow(ready);
        else if((cfg.roam||cfg.peek)&&now>=nextWalk)wander();
        else if(now>=nextBlink){
          nextBlink=now+rand(4300,7200);
          startAction("blink",340,(t,time)=>walker.pose({time,blink:Math.pow(Math.sin(t*Math.PI),4),tilt:-2*Math.sin(t*Math.PI)}));
        }
      }
    }
    scheduleClock();
  }
  function scheduleClock(){
    if(!clockTimer&&!paused&&!reduced.matches&&mounted.size){
      // A sleeping cat with no growing snow needs no periodic wakeups.
      let visible=false,growing=false;
      for(const s of mounted.values())if(usable(s)){
        visible=true;
        if(cfg.piles&&s.level<1)growing=true;
      }
      if(!visible||(asleep&&!growing)){
        lastTick=0;
        return;
      }
      if(!lastTick)lastTick=performance.now();
      clockTimer=setTimeout(tickClock,1250);
    }
  }

  let serial=0;
  function addLamp(s,i){
    const button=document.createElement("button"), jewel=document.createElement("span");
    const colors=lightColor(i),angle=(Math.random()-.5)*15;
    const label="Лопнуть лампочку "+(i+1);
    const lamp={button,jewel,label,colors,angle,id:"wc"+(++serial)+"-",strip:s,last:-1};
    button.className="bulb";button.type="button";button.setAttribute("aria-label",label);
    button.tabIndex=i===0?0:-1;
    button.style.cssText="--angle:"+angle+"deg;--light:"+colors[1];
    jewel.className="jewel";button.append(jewel);s.root.append(button);glass(lamp);
    button.onkeydown=e=>{
      if(["ArrowLeft","ArrowRight"].includes(e.key)){
        e.preventDefault();
        const n=s.lamps.length;
        s.lamps[(i+(e.key==="ArrowRight"?1:n-1))%n].button.focus();
      }
      if(["ArrowLeft","ArrowRight"," ","Enter"].includes(e.key))e.stopPropagation();
    };
    button.onclick=e=>{
      e.preventDefault();e.stopPropagation();
      if(button.classList.contains("out"))return;
      button.classList.add("out");button.setAttribute("aria-disabled","true");
      button.setAttribute("aria-label","Котик чинит лампочку "+(i+1));
      if(!s.deck.length)s.deck=breaks.map((_,k)=>k);
      const choices=s.deck.filter(k=>k!==lamp.last&&k!==s.last);
      const pattern=pick(choices.length?choices:breaks.map((_,k)=>k).filter(k=>k!==lamp.last&&k!==s.last));
      s.deck.splice(s.deck.includes(pattern)?s.deck.indexOf(pattern):0,1);
      lamp.last=s.last=pattern;lamp.mirror=Math.random()<.5;
      glass(lamp,pattern);burst(lamp,false);
      document.dispatchEvent(new CustomEvent("winter-pop"));
      queue.push(lamp);service();
    };
    return lamp;
  }
  function layout(s){
    const oldWidth=s.width,oldHeight=s.height;
    const w=s.width=s.host.clientWidth;
    s.height=s.host.clientHeight;s.box=s.host.getBoundingClientRect();
    if(home===s&&!working&&(w!==oldWidth||s.height!==oldHeight)){dragStop();stopCompanion();home=null}
    if(!w||!s.height){
      s.snow.replaceChildren();s.lastWireWidth=0;
      return;
    }
    if(!home&&!working)resumeCompanion();
    if(w!==oldWidth||s.height!==oldHeight){
      snowfall(s);
      if(!clockTimer)scheduleClock();
    }
    if(s.lastWireWidth===w&&!s.deferred)return;
    s.lastWireWidth=w;
    const n=Math.max(1,Math.round(w/42)), arcs=Math.max(1,Math.round(w/210)), span=w/arcs;
    let d="M0 1";
    for(let i=0;i<arcs;i++)d+=" q"+span/2+" 10 "+span+" 0";
    for(const wire of s.wires)wire.setAttribute("d",d);
    while(s.lamps.length<n)s.lamps.push(addLamp(s,s.lamps.length));
    s.deferred=working&&s.lamps.length>n;
    if(!working)while(s.lamps.length>n)s.lamps.pop().button.remove();
    const count=s.lamps.length;
    // Horizontal positions use percentages. Only recalculate the vertical sag when the spacing changes.
    if(s.placedCount===count&&s.placedArcs===arcs){
      for(let i=0;i<count;i++)s.lamps[i].x=w*(i+.5)/count;
      return;
    }
    s.placedCount=count;s.placedArcs=arcs;
    s.lamps.forEach((lamp,i)=>{
      lamp.x=w*(i+.5)/s.lamps.length;
      const t=lamp.x/span%1;
      lamp.y=20*t*(1-t);
      lamp.button.style.left=((i+.5)*100/count)+"%";
      lamp.button.style.width="min(25px,"+(100/count)+"%)";
      lamp.button.style.setProperty("--y",lamp.y+"px");
    });
  }

  const snowmanArt=`<svg viewBox="0 0 84 100" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    <radialGradient id="wc-ice" cx=".32" cy=".19" r=".85"><stop stop-color="#fff"/><stop offset=".55" stop-color="#e8f9ff"/><stop offset=".89" stop-color="#9bc9e2"/><stop offset="1" stop-color="#709bbd"/></radialGradient>
    <linearGradient id="wc-red"><stop stop-color="#9f1738"/><stop offset=".46" stop-color="#ff4f45"/><stop offset="1" stop-color="#a91532"/></linearGradient>
    <linearGradient id="wc-pine" x2=".24" y2="1"><stop stop-color="#5bdfb5"/><stop offset="1" stop-color="#005244"/></linearGradient>
  </defs>
  <ellipse fill="#00181b" opacity=".4" cx="42" cy="95" rx="32" ry="4"/>
  <g><ellipse cx="42" cy="78" rx="25" ry="20" fill="url(#wc-ice)" stroke="#35718c" stroke-width="1.6"/>
    <path fill="none" d="M22 81Q23 88 31 91" stroke="#fff" stroke-width="2.2"/><circle cx="39" cy="81" r="2.7" fill="#264259"/></g>
  <g><path d="M32 62L10 46L7 36M10 46L2 45M57 65L74 51L79 39M74 51L83 50" stroke="#773f2b" stroke-width="3" fill="none"/>
    <ellipse cx="42" cy="59" rx="20" ry="17" fill="url(#wc-ice)" stroke="#457a93" stroke-width="1.6"/><circle cx="39" cy="63" r="2.8" fill="#213448"/></g>
  <g><circle cx="42" cy="35" r="17.8" fill="url(#wc-ice)" stroke="#457a93" stroke-width="1.5"/>
    <circle cx="32" cy="34" r="2.45" fill="#183148"/><circle cx="44" cy="34" r="2.45" fill="#183148"/>
    <path d="M38 36L20 40L38 41Q41 38 38 36" fill="#ff9937" stroke="#b24b20" stroke-width="1"/>
    <path d="M34 44Q40 48 46 42" fill="none" stroke="#203443" stroke-width="2.3" stroke-dasharray="1 3"/>
    <ellipse cx="50" cy="39" rx="3.6" ry="2.15" fill="#ff9c8c"/></g>
  <g><path d="M53 50Q71 59 61 73L53 70L50 57" fill="url(#wc-red)" stroke="#8f1733" stroke-width="1.6"/>
    <path d="M26 46Q40 53 56 45Q64 48 58 55Q40 64 25 54Q21 51 26 46Z" fill="url(#wc-red)" stroke="#94283b" stroke-width="1.6"/>
    <path d="M52 48L54 55M47 49L49 56M55 66L62 68" stroke="#ffe89b" stroke-width="2.2"/>
    <path d="M26 24Q32 3 47 9Q60 11 60 29Z" fill="url(#wc-pine)" stroke="#194f45" stroke-width="1.7"/>
    <path d="M38 13L34 22M44 13L42 22M50 15L51 24" stroke="#84ebc6" stroke-width="1.9"/>
    <path d="M26 20Q40 18 60 25Q65 33 58 33Q40 26 25 28Q20 25 26 20" fill="url(#wc-pine)" stroke="#13433e" stroke-width="1.7"/>
    <circle cx="48" cy="8" r="6.4" fill="#ffe3a1" stroke="#c17735" stroke-width="1.5"/></g>
  </svg>`;
  function makeMan(s){
    const man=document.createElement("div");
    man.className="snowman";man.innerHTML=snowmanArt;man.setAttribute("aria-hidden","true");
    s.root.append(man);s.man=man;
    const groups=[...man.querySelectorAll('g')];
    const poseMan=u=>groups.forEach((g,i)=>{
      const f=clamp((u-i*.23)*4.8), k=ease(f);
      g.style.opacity=clamp(f*4);
      g.style.transform="translate("+(i?(k-1)*29:(k-1)*56)+"px,"+((1-k)*(i?i*12:-2)-Math.sin(Math.PI*k)*(i?22:3))+"px) rotate("+((1-k)*(i?-24:-160))+"deg) scale("+(k+.10*Math.sin(k*Math.PI))+")";
    });
    poseMan(0);
    man._pose=poseMan;
  }
  function buildSnowman(s){
    if(!usable(s)||!cfg.man||!cfg.piles||reduced.matches){s.building=false;return}
    if(!s.man)makeMan(s);
    s.building=true;
    const stand=Math.max(32,s.width-39-36*size());
    moveTo(s,stand,floor(s),()=>{
      if(!usable(s)||!s.building||!s.man)return;
      side=1;
      const start=s.built||0;
      startAction("build",Math.max(400,2460*(1-start)),(t,now)=>{
        const progress=mix(start,1,t),press=Math.sin(Math.PI*clamp((progress%0.23)/.22));
        s.built=progress;s.man._pose(progress);
        showAt(stand,floor(s)-press*3,{time:now,reach:press*(.26+.73*progress),tilt:8-13*progress+press*3,joy:ease(clamp((progress-.89)*12))});
      },()=>{
        s.built=1;s.building=false;
        document.dispatchEvent(new CustomEvent("winter-snowman"));
        nextWalk=performance.now()+2200;
        if(!cfg.eco)hearts(s,stand,floor(s));
      });
    });
  }
  function removeMan(s){
    s.man?.remove();s.man=null;s.building=false;s.built=0;
  }

  let musicPaused=false,napTimer=0,asleep=false;
  const dream=document.createElement("span");
  dream.className="dream";dream.textContent="Z";
  function wake(){
    clearTimeout(napTimer);
    if(!asleep)return;
    asleep=false;scheduleClock();dream.remove();petNode.dataset.action="rest";
    if(usable(home)&&!working){
      showAt(px,py,{tilt:-3,time:performance.now()});
      nextWalk=performance.now()+timeToWalk();
    }
  }
  function nap(){
    clearTimeout(napTimer);
    if(!cfg.sleep||!musicPaused||paused||working||drag||!usable(home)||petNode.hidden)return;
    cancelAnimationFrame(petFrame);petFrame=0;task=null;hideTool();endPeek();
    petNode.style.opacity="1";petNode.dataset.action="sleep";asleep=true;
    showAt(limit(px,32,home.width-32),limit(py,33,floor(home)),{curl:true,joy:1,blink:1,tilt:14});
    petNode.append(dream);
    clearTimeout(clockTimer);clockTimer=0;scheduleClock();
    document.dispatchEvent(new CustomEvent("winter-nap"));
  }
  function planNap(){
    clearTimeout(napTimer);
    if(!asleep&&cfg.sleep&&musicPaused&&!working&&!drag&&!paused)napTimer=setTimeout(nap,cfg.delay*1000);
  }
  function onPlayback(playing){
    if(typeof playing!=="boolean"||musicPaused===!playing)return;
    musicPaused=!playing;
    if(musicPaused)planNap();else wake();
  }

  let drag=null,dragFrame=0,peekCover=null,peekReturn=null;
  function insidePanel(x,y){
    return [...mounted.values()].find(s=>{
      const b=s.box;return usable(s)&&x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom;
    });
  }
  function local(s,x,y){
    const b=s.box;return [(x-b.left)*s.width/b.width,(y-b.top)*s.height/b.height];
  }
  function follow(){
    dragFrame=0;
    if(!drag||!usable(home))return;
    const target=insidePanel(drag.x,drag.y)||home;
    const [x,y]=local(target,drag.x,drag.y),pad=31*size();
    if(target!==home){target.root.append(petNode);home=target}
    const u=limit(x-drag.dx,pad,home.width-pad),v=limit(y-drag.dy,27+Math.max(0,53*(size()-1)),floor(home));
    const tilt=limit((px-u)*.65,-13,13);
    // Pointer tracking stays at display refresh even when joint animation is capped.
    const now=performance.now();
    if(now-lastPose+.6>=stepBudget()||!drag.drawn){
      drag.drawn=true;lastPose=now;
      showAt(u,v,{tilt,time:now,reach:.12});
    }else{
      placeAt(u,v,side);
    }
  }
  function dragStart(e){
    if(!cfg.drag||drag||e.button!==0||working||paused||!usable(home))return;
    e.preventDefault();e.stopPropagation();refreshBoxes();
    wake();endPeek();hideTool();
    cancelAnimationFrame(petFrame);petFrame=0;task=null;
    const [x,y]=local(home,e.clientX,e.clientY);
    drag={id:e.pointerId,dx:x-px,dy:y-py,x:e.clientX,y:e.clientY,initialX:e.clientX,initialY:e.clientY};
    petNode.dataset.action="drag";petNode.style.opacity="1";
    try{document.documentElement.setPointerCapture(e.pointerId)}catch{}
    window.addEventListener("pointermove",dragMove,true);
    window.addEventListener("pointerup",dragStop,true);
    window.addEventListener("pointercancel",dragStop,true);
    window.addEventListener("blur",dragStop);
  }
  function dragMove(e){
    if(!drag||e.pointerId!==drag.id)return;
    drag.x=e.clientX;drag.y=e.clientY;
    if(!dragFrame)dragFrame=requestAnimationFrame(follow);
    e.stopPropagation();
  }
  function dragStop(e){
    if(!drag||(e?.pointerId!=null&&e.pointerId!==drag.id))return;
    cancelAnimationFrame(dragFrame);dragFrame=0;
    if(e?.type==="pointerup"){drag.x=e.clientX;drag.y=e.clientY;follow();e.stopPropagation()}
    try{document.documentElement.releasePointerCapture(drag.id)}catch{}
    window.removeEventListener("pointermove",dragMove,true);
    window.removeEventListener("pointerup",dragStop,true);
    window.removeEventListener("pointercancel",dragStop,true);
    window.removeEventListener("blur",dragStop);
    const tap=Math.hypot(drag.initialX-drag.x,drag.initialY-drag.y)<4;
    drag=null;petNode.dataset.action="rest";lastHover=0;
    if(!working&&usable(home)){
      showAt(px,py,{tilt:-3});nextWalk=performance.now()+timeToWalk();nextWork=performance.now()+1200;
      if(tap&&e?.type==="pointerup"&&cfg.stroke)pet();
    }
    planNap();
  }
  petNode.addEventListener("pointerdown",dragStart);
  petNode.addEventListener("contextmenu",e=>{e.preventDefault();e.stopPropagation();openPrefs()});
  petNode.addEventListener("click",e=>{e.preventDefault();e.stopPropagation()});
  function endPeek(){
    peekCover=null;peekReturn=null;
    petNode.style.clipPath="";
    document.removeEventListener("scroll",abortPeek,true);
  }
  function abortPeek(){
    if(!peekCover)return;
    const old=peekReturn;
    endPeek();cancelAnimationFrame(petFrame);task=null;petFrame=0;
    if(old&&usable(old.s))attach(old.s,old.x,old.y,old.dir);
    else resumeCompanion();
  }
  function peek(){
    if(paused||drag||asleep||working||!cfg.peek||reduced.matches||!usable(home))return false;
    refreshBoxes();
    const covers=[];
    for(const s of mounted.values()){
      if(!usable(s))continue;
      const panel=s.host.parentElement;
      const candidates=panel.querySelectorAll('[data-winter-cover],a[href*="/album/"] img,[data-testid="cover-art-image"],[data-testid*="cover-art"] img,.main-cardImage-image,.main-coverSlotCollapsed-container img,.main-nowPlayingView-coverArt img, img[src*="i.scdn.co/image"],img[src*="spotifycdn.com/image"]');
      for(let i=0;i<Math.min(36,candidates.length);i++){
        const el=candidates[i],r=el.getBoundingClientRect(),b=s.box;
        if(r.width<66||r.height<66||Math.abs(r.width/r.height-1)>.23||r.top<b.top+74||r.bottom>b.bottom+4||r.left<b.left||r.right>b.right)continue;
        covers.push({el,s,r});
      }
    }
    if(!covers.length)return false;
    const {el,s,r}=pick(covers);
    const [x,y]=local(s,r.left+r.width*.54,r.top);
    const previous={s:home,x:px,y:py,dir:side};
    hideTool();endPeek();peekCover=el;peekReturn=previous;
    document.addEventListener("scroll",abortPeek,{passive:true,capture:true});
    attach(s,x,y,side);
    petNode.style.clipPath="inset(0 0 100% 0)";
    startAction("peek",3100,(t,time)=>{
      if(!el.isConnected){abortPeek();return}
      const progress=ease(clamp(t/.21))*ease(clamp((1-t)/.18));
      const visible=progress*(37+2*Math.sin(t*13));
      const blink=clamp(1-Math.abs(t-.6)*32);
      petNode.style.clipPath="inset(-4px -5px "+(53.03-visible)+"px -5px)";
      showAt(x+Math.sin(t*7)*3,y-visible*size()+53.03*(size()-1),{time,tilt:7*Math.sin(7*t),blink});
    },()=>{
      endPeek();
      if(usable(previous.s))attach(previous.s,previous.x,previous.y,previous.dir);
      else resumeCompanion();
      nextWalk=performance.now()+timeToWalk();
    });
    return true;
  }

  const groups=[
    ["Котик",[
      ["size","Размер котика","%"],["coat","Окрас",["Рыжий","Серебристый","Шоколадный"]],
      ["drag","Перетаскивание мышью"],["stroke","Поглаживания"],["sleep","Сон на паузе"],["delay","Засыпать через"," с"],
      ["peek","Выглядывать из-за обложек"],["roam","Свободные прогулки"],["interval","Перерыв между выходами"," с"],["speed","Скорость бега","%"]]],
    ["Зима",[
      ["snow","Снегопад"],["density","Густота снега","%"],["piles","Сугробы и уборка"],["period","Накопление снега"," с"],
      ["man","Лепить снеговика"],["lights","Гирлянда и ремонт"],["palette","Цвет лампочек",["Праздничный","Золотой","Ледяной","Клюква"]],["spark","Искры и осколки"]]],
    ["Нагрузка",[["eco","Экономичный режим"],["fps","Кадры в секунду",["По экрану","До 30","До 60"]]]]
  ];
  const optionStyle=`
    :host{all:initial;color-scheme:dark}
    *{box-sizing:border-box}
    dialog{width:min(455px,94vw);max-height:92vh;overflow:auto;overscroll-behavior:contain;
      color:#faf8ed;border:1px solid #567162;border-radius:23px;box-shadow:0 30px 120px #00120f99;
      background:linear-gradient(155deg,#143c2e,#061e19 62%);padding:22px 24px;margin:auto;font:14px/1.4 system-ui,sans-serif}
    dialog::backdrop{background:#00100cd9}
    header,footer,nav,label{display:flex;align-items:center;justify-content:space-between;gap:12px}
    h2{font:normal 29px/1.2 Georgia,serif;margin:3px 0 0}small{color:#f9d898;letter-spacing:2px;font-size:10px}
    nav{gap:4px;background:#031610;border-radius:18px;padding:4px;margin:17px 0 8px}
    button,select,input{font:inherit;cursor:pointer;accent-color:#80edc0}
    button{border:0;background:transparent;color:#cde4d9;font-weight:600;padding:8px 11px;border-radius:20px}
    nav button{flex:1;padding:7px 4px;font-size:13px}
    button[aria-pressed=true]{background:#24533e;color:#fff4da}
    #x{font-size:21px;line-height:1;background:#ffffff12}
    button:hover{background:#386854;color:white}
    label{min-height:42px;border-bottom:1px solid #ffffff12;padding:6px 0}
    label:has(:disabled){opacity:.47}
    select{border:1px solid #4b6756;color:#e1f5eb;background:#143b30;border-radius:8px;padding:4px 6px;max-width:52%}
    input[type=checkbox]{appearance:none;width:35px;min-width:35px;height:20px;border-radius:12px;padding:3px;background:#47615a;margin:0}
    input[type=checkbox]::before{content:"";display:block;width:14px;height:14px;border-radius:50%;background:white}
    input:checked{background:#89efbd}
    input:checked::before{transform:translateX(15px);background:#103c2b}
    input[type=range]{width:clamp(60px,19vw,110px);margin:0}
    label span:first-child{flex:1}output{color:#ffdf9e;min-width:43px;text-align:right;font-variant-numeric:tabular-nums}
    p{color:#b8d2c7;font-size:12.5px;margin:14px 0 6px}
    footer{padding-top:16px}#save{background:#ffdfa0;color:#1c362b;padding:10px 23px}
    :focus-visible{outline:2px solid #ffd680;outline-offset:2px}
    @media(max-width:420px){dialog{padding:15px;font-size:13px}label{gap:7px}}
  `;
  let prefHost=null,box=null;
  function openPrefs(){
    if(disposed||suspended||box?.open||dialogOpen)return;
    if(!prefHost){
      prefHost=document.createElement("div");prefHost.id="winter-cat-preferences";
      document.body.append(prefHost);
      const root=prefHost.attachShadow({mode:"open"});
      root.innerHTML='<style>'+optionStyle+'</style><dialog aria-label="Настройки Winter Night"></dialog>';
      box=root.querySelector("dialog");
    }
    const draft={...cfg};
    let tab=0;
    box.innerHTML='<header><div><small>WINTER NIGHT · 3.1</small><h2>Настройки Огонька</h2></div><button id="x" aria-label="Отменить">×</button></header><nav></nav><div id="rows"></div><p id="hint"></p><footer><button id="reset">Сбросить всё</button><button id="save">Сохранить</button></footer>';
    const el=sel=>box.querySelector(sel);
    function dependencies(){
      const disabled={delay:!draft.sleep,interval:!draft.roam&&!draft.peek,man:!draft.piles,period:!draft.piles,
        density:!draft.snow,palette:!draft.lights,spark:!draft.lights||draft.eco,fps:draft.eco};
      for(const field of box.querySelectorAll("[name]"))field.disabled=!!disabled[field.name];
      el("#hint").textContent=[
        "Проведи мышью по спинке, чтобы погладить. Отключи перетаскивание, если хочешь нажимать кнопки под котиком.",
        "Сугробы могут расти даже при выключенном снегопаде. После уборки Огонёк собирает снеговика.",
        "Экономичный режим ограничивает отрисовку котика до 30 кадров/с, уменьшает количество снежинок и прогулок, отключает искры и снежную пыль. Скрытое окно всегда ставит анимацию на паузу."
      ][tab]+(reduced.matches?" В системе включено уменьшение движения. Прогулки и снег приостановлены.":"");
    }
    function refreshTab(){
      el("#rows").replaceChildren();
      [...el("nav").children].forEach((btn,i)=>btn.setAttribute("aria-pressed",i===tab));
      for(const [key,title,spec] of groups[tab][1]){
        const label=document.createElement("label"),name=document.createElement("span");
        name.textContent=title;label.append(name);
        const input=document.createElement(Array.isArray(spec)?"select":"input");
        input.name=key;label.append(input);
        let out;
        if(Array.isArray(spec)){
          spec.forEach((title,i)=>input.add(new Option(title,choices[key][i])));
          input.value=String(draft[key]);
        }else if(ranges[key]){
          input.type="range";[input.min,input.max]=ranges[key];input.value=draft[key];input.step=key==="size"||key==="density"||key==="speed"||key==="period"?5:1;
          out=document.createElement("output");out.textContent=draft[key]+spec;label.append(out);
        }else{input.type="checkbox";input.checked=draft[key]}
        input.oninput=()=>{
          draft[key]=input.type==="checkbox"?input.checked:typeof defaults[key]==="number"?Number(input.value):input.value;
          if(out)out.textContent=draft[key]+spec;
          dependencies();
        };
        el("#rows").append(label);
      }
      dependencies();
    }
    groups.forEach(([title],i)=>{
      const btn=document.createElement("button");btn.textContent=title;btn.onclick=()=>{tab=i;refreshTab()};el("nav").append(btn);
    });
    refreshTab();
    el("#reset").onclick=()=>{Object.assign(draft,defaults);refreshTab()};
    el("#x").onclick=()=>box.close();
    el("#save").onclick=()=>{
      cfg=normalize(draft);
      try{localStorage.setItem(configKey,JSON.stringify(cfg))}catch{}
      applyPrefs();box.close();
    };
    box.onkeydown=e=>e.stopPropagation();
    box.onclose=()=>{if(disposed)return;dialogOpen=false;checkPause();planNap()};
    dragStop();dialogOpen=true;checkPause();box.showModal();
  }
  function paintSettings(s){
    s.host.toggleAttribute("data-drag",cfg.drag);
    s.host.toggleAttribute("data-dark",!cfg.lights);
    s.host.toggleAttribute("data-eco",cfg.eco);
    s.host.toggleAttribute("data-bare",!cfg.piles);
    s.period=cfg.period*(s.demo?.38:s.right?1.05:.78);
  }
  function applyPrefs(){
    wake();recolor();
    if(!working)stopCompanion();
    for(const s of mounted.values()){
      paintSettings(s);
      if(!cfg.man||!cfg.piles)removeMan(s);
      if(!cfg.piles){s.level=0;s.cleaned=0}
      s.lamps.forEach((lamp,i)=>{
        if(lamp.colors===lightColor(i))return;
        lamp.colors=lightColor(i);lamp.button.style.setProperty("--light",lamp.colors[1]);
        glass(lamp,lamp.button.classList.contains("out")?lamp.last:-1);
      });
      snowfall(s);
    }
    document.dispatchEvent(new CustomEvent("winter-settings"));
  }
  function winterKeys(e){
    if(disposed||suspended)return;
    if(e.altKey&&e.shiftKey&&e.code==="KeyO"&&!e.repeat){
      e.preventDefault();e.stopPropagation();if(box?.open)box.close();else openPrefs();
    }
  }

  const id="winter-cat-lights";
  function mount(panel,right){
    const host=document.createElement("div");host.className=id;
    const root=host.attachShadow({mode:"open"});
    root.innerHTML='<style>'+sheet+extraStyles+behaviorCSS+'</style><div class="snow" aria-hidden="true"></div><div class="bank" aria-hidden="true"></div><svg class="wire" aria-hidden="true"><path fill="none" stroke="#271f12" stroke-width="2.2"/><path fill="none" stroke="#c09b56" stroke-width="1.1"/></svg>';
    panel.append(host);
    const s={host,root,right,lamps:[],deck:[],wires:root.querySelectorAll(".wire path"),snow:root.querySelector(".snow"),
      bank:root.querySelector(".bank"),level:.16,cleaned:0,period:right?63:46,demo:panel.hasAttribute("data-winter-demo")};
    s.bank.style.backgroundImage=bankImage;
    paintSettings(s);
    s.resize=new ResizeObserver(()=>{
      if(!paused&&s.host.isConnected)layout(s);
    });
    s.resize.observe(host);mounted.set(panel,s);
    layout(s);
  }
  let refreshFrame=0;
  const panelSelector=".Root__main-view,.main-view-container,.Root__right-sidebar";
  function panelChange(node){
    // A removed or reparented panel needs its observer edges rebuilt as well.
    return node.nodeType===1&&(node.matches(panelSelector)||!!node.querySelector(panelSelector));
  }
  const observer=new MutationObserver(records=>{
    if(paused||refreshFrame)return;
    const detached=[...mounted].some(([panel,s])=>!panel.isConnected||!s.host.isConnected);
    if(detached||records.some(r=>[...r.addedNodes,...r.removedNodes].some(panelChange)))
      refreshFrame=requestAnimationFrame(refresh);
  });
  function refresh(){
    refreshFrame=0;
    if(paused)return;
    const main=document.querySelector(".Root__main-view")||document.querySelector(".main-view-container");
    const right=document.querySelector(".Root__right-sidebar");
    observer.disconnect();
    for(const [panel,s] of mounted)if(!s.host.isConnected||(panel!==main&&panel!==right)){
      if(s===home){dragStop();stopCompanion();home=null}
      s.host.remove();s.resize.disconnect();mounted.delete(panel);
    }
    for(const panel of [main,right])if(panel&&!mounted.has(panel))mount(panel,panel===right);
    // Observe the panel edges only; changes inside playlists never cause a rescan.
    if(!main)observer.observe(document.documentElement,{childList:true,subtree:true});
    else for(const panel of mounted.keys())for(let el=panel;el;el=el.parentElement)observer.observe(el,{childList:true});
    refreshBoxes();
    if(!working&&(!usable(home)||petNode.hidden))resumeCompanion();
    scheduleClock();
  }
  const pendingFrames=new Set();
  let freezeAt=0,pausedDuration=0;
  function checkPause(){
    if(disposed)return;
    const next=document.hidden||dialogOpen||suspended;
    if(next===paused)return;
    paused=next;trackStrokes();
    const now=performance.now();
    if(paused){
      dragStop();clearTimeout(napTimer);freezeAt=now;observer.disconnect();
      clearTimeout(clockTimer);clockTimer=0;
      cancelAnimationFrame(petFrame);petFrame=0;
      cancelAnimationFrame(refreshFrame);refreshFrame=0;
      for(const s of mounted.values()){
        s.host.toggleAttribute("data-stop",true);
        s.frozen=(s.root.getAnimations?.()||[]).filter(a=>a.playState==="running");
        for(const a of s.frozen)a.pause();
      }
    }else{
      const gap=freezeAt?now-freezeAt:0;
      pausedDuration+=gap;lastTick=now;
      nextWalk+=gap;nextWork+=gap;nextBlink+=gap;
      for(const s of mounted.values()){
        s.host.removeAttribute("data-stop");
        for(const a of s.frozen||[])if(a.playState==="paused")a.play();
        s.frozen=null;
      }
      refresh();
      for(const s of mounted.values())layout(s);
      if(task){task.start+=gap;petFrame=requestAnimationFrame(animateCompanion)}
      for(const frame of pendingFrames)repairFrame=requestAnimationFrame(frame);
      pendingFrames.clear();planNap();
    }
  }
  function changeMotion(){
    if(!working)stopCompanion();
    clearTimeout(clockTimer);clockTimer=0;
    for(const s of mounted.values()){
      if(reduced.matches){removeMan(s);s.cleaned=0;s.level=.16}
      snowfall(s);
    }
    resumeCompanion();
  }
  function trackStrokes(){
    if(!paused&&cfg.stroke)document.addEventListener("pointermove",stroke,{passive:true,capture:true});
    else document.removeEventListener("pointermove",stroke,true);
  }
  function dispose(){
    if(disposed)return;
    disposed=paused=true;
    observer.disconnect();
    document.removeEventListener("keydown",winterKeys,true);
    document.removeEventListener("visibilitychange",checkPause);
    document.removeEventListener("pointermove",stroke,true);
    window.removeEventListener("resize",refreshBoxes);
    reduced.removeEventListener("change",changeMotion);
    dragStop();stopCompanion();
    clearTimeout(napTimer);clearTimeout(clockTimer);
    for(const id of [petFrame,repairFrame,refreshFrame,dragFrame])cancelAnimationFrame(id);
    pendingFrames.clear();queue.length=0;
    for(const s of mounted.values()){
      s.resize.disconnect();
      for(const a of s.root.getAnimations?.()||[])a.cancel();
      s.host.remove();
    }
    mounted.clear();home=null;
    if(box){box.onclose=null;if(box.open)box.close()}
    prefHost?.remove();initialPoses.clear();
    atlas.removeAttribute("src");furAtlas=null;
  }
  try{
    trackStrokes();
    document.addEventListener("keydown",winterKeys,true);
    document.addEventListener("visibilitychange",checkPause);
    window.addEventListener("resize",refreshBoxes,{passive:true});
    reduced.addEventListener("change",changeMotion);
    refresh();
  }catch(e){dispose();throw e}
  return {onPlayback,openPrefs,dispose,
    pause(value){
      suspended=value;
      if(suspended&&box?.open)box.close();
      checkPause();
    }
  };
}

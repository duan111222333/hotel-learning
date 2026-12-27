const icons={
 search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
 chevron:'m9 6 6 6-6 6',
 screen:'M3 4h18v13H3z M8 21h8m-4-4v4 M7 8h4m-4 4h7',
 bag:'M3 7h18v13H3z M9 7V4h6v3M7 7v13M17 7v13',
 layers:'m2 7 10-5 10 5-10 5z M2 12l10 5 10-5M2 17l10 5 10-5',
 mail:'M2 5h20v14H2zM2 5l10 8L22 5',
 chat:'M21 15a3 3 0 0 1-3 3h-7l-6 4v-4a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3zM7 9h10M7 13h6',
 pulse:'M2 12h5l3-9 4 18 3-9h5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-5 6-5 12 0 18 5-6 5-12 0-18',
 play:'M6 3l14 9-14 9z',pause:'M7 4v16M17 4v16',undo:'M4 11a8 8 0 1 1 2 7M4 4v7h7',code:'m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16',close:'M6 6l12 12M6 18 18 6',copy:'M8 8h13v13H8zM16 5V3H3v13h2',check:'M4 12l5 5L20 6',pen:'M4 16 16 4q3-3 5 2L9 20l-6 1zM14 6l5 5',lamp:'M9 21h6m-6-4c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9z',
};
function icon(id){return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><path d="${icons[id]}"/></svg>`}
function art(type){
const paths={
 web:`<rect x="11" y="11" width="91" height="67" rx="7" fill="#457deb"/><rect x="8" y="8" width="91" height="67" rx="7" fill="#f5fbff"/><path d="M9 24h89"/><path stroke="#427af5" stroke-width="4" d="M17 16h.2m7 0h.2m7 0h.2"/><rect x="18" y="33" rx="3" width="31" height="31" fill="#a6daff"/><path d="m18 54 10-10 7 7 6-5 8 8v7H18z" fill="#51c29e" stroke="none"/><circle cx="40" cy="40" r="3" fill="#ffbe4e" stroke="none"/><path d="M58 36h28M58 44h20" stroke="#5e82b1" stroke-width="3"/><rect x="57" y="52" width="30" height="11" rx="3" fill="#4279ff" stroke="none"/><path d="m77 57 28 12-12 4 7 12-7 4-7-12-7 8z" fill="#ffcf56"/>`,
 gate:`<path fill="#7eacf3" d="m19 20 22-12h54l-20 12zm56 0L95 8v56L75 79z"/><rect x="18" y="20" width="58" height="59" rx="5" fill="#f6fbff"/><path d="M18 40h58m-58 19h58M76 40l19-12M76 59l19-12"/><path d="M27 30h16M27 50h16M27 69h16" stroke="#4583df" stroke-width="4"/><path d="M65 30h.1M65 50h.1M65 69h.1" stroke="#22b591" stroke-width="6"/><g transform="translate(60 48)"><rect width="46" height="32" rx="7" fill="#ffd269"/><path d="M9 23l5-14 5 14m-8-5h6m7 5V9h4c6 0 6 8 0 8h-4m13-8v14"/></g>`,
 calc:`<rect x="24" y="10" width="61" height="73" rx="8" fill="#5992e9"/><rect x="20" y="7" width="61" height="73" rx="8" fill="#fff8e6"/><rect x="28" y="15" width="45" height="18" rx="3" fill="#bfead9"/><path d="M57 21v6m5-6v6m5-6v6" stroke-width="3"/>${[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${29+i%3*16}" y="${40+Math.floor(i/3)*12}" width="11" height="8" rx="2" fill="${i%3===2?'#ffb445':'#c5dcff'}"/>`).join('')}<g transform="translate(87 62)"><path d="M-5-22H5l2 6 5 2 6-2 5 9-5 4v6l5 4-5 9-6-2-5 2-2 6H-5l-2-6-5-2-6 2-5-9 5-4v-6l-5-4 5-9 6 2 5-2z" fill="#4f88f5"/><circle r="8" fill="white"/></g>`,
 db:[2,1,0].map(i=>`<g transform="translate(0 ${i*19})"><path d="M21 18v18a36 11 0 0 0 72 0V18" fill="${['#7ce2cc','#50cdb8','#21ae9e'][i]}"/><path d="M30 29v9m7-7v9" stroke="#e1ffef" stroke-width="3"/><ellipse cx="57" cy="18" rx="36" ry="11" fill="#c6f4e7"/></g>`).join(''),
 cache:[2,1,0].map(i=>`<g transform="translate(0 ${i*16})"><path d="M15 26v9l42 17 42-17v-9" fill="#cb4947"/><path fill="#ff8076" d="m15 26 42-18 42 18-42 18z"/></g>`).join('')+'<path d="m62 13-20 14h13l-4 10 21-15H59z" fill="#fff6d6" stroke="none"/>',
 queue:[2,1,0].map(i=>`<g transform="translate(${i*10} ${22-i*8})"><rect x="13" y="5" width="64" height="44" rx="5" fill="${['#ffdb86','#6b9cfc','#f8fcff'][i]}"/><path d="M15 9 45 32 75 9"/></g>`).join(''),
 book:'<path d="M10 20q22-9 46 2 23-11 46-2v60q-24-8-46 2-23-10-46-2z" fill="#5589f5"/><path d="M14 13q21-8 42 2 20-10 42-2v60q-22-8-42 2-22-10-42-2z" fill="#fff9e9"/><path d="M56 15v60M23 28l22 1M23 38l22 1M23 48l14 1M67 29l21-1M67 39l21-1"/><path d="M70 51h15v32l-7-6-8 6z" fill="#ffab4a"/>'
};
return `<svg viewBox="0 0 114 96" class="art" aria-hidden="true"><ellipse cx="57" cy="83" rx="46" ry="7" fill="#305c9d" opacity=".11"/><g stroke="#1c3c68" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${paths[type]}</g></svg>`
}
function inn(){
 return `<svg class="inn" aria-hidden="true" viewBox="0 0 300 160"><path fill="#dceefd" d="M0 0h300v160H0z"/><circle cx="219" cy="41" r="21" fill="#ffcc63"/><path fill="#fff" d="M14 45q2-9 14-8 4-15 18-7 12-1 13 9 11-1 12 6M187 62q1-9 12-7 6-10 15 0 10-3 16 7"/><path fill="#b1d8ed" d="M0 92 68 50l28 17 43-24 36 15 30 26 60-28 35 13v91H0"/><path fill="#7dc6b2" d="M0 90q58-25 99 4t201-20v86H0"/><path fill="#b1e6c3" d="M0 122q70-26 130-10t170-1v49H0"/>
 <g stroke="#24466b" stroke-linejoin="round" stroke-width="2"><path fill="#fffbeb" d="M70 78h147v55H70z"/><path fill="#4c78c6" d="m60 78 18-23h133l15 23z"/><path fill="#fffbeb" d="M110 61h65v72h-65z"/><path fill="#477ad5" d="m99 62 44-33 44 33z"/><path d="m110 62 33-25 32 25" fill="#ffefcb"/><path fill="#639ce9" d="M130 132v-22a13 13 0 0 1 26 0v22z"/><path d="M143 99v34"/><path fill="#ffa356" d="M124 89h39l6 10h-51z"/><path d="M127 89l-3 10m13-10-1 10m12-10 1 10m10-10 3 10" stroke="#fff3cc" stroke-width="4"/>
 ${[81,95,120,138,156,182,198].map(x=>`<rect x="${x}" y="${x>110&&x<180?69:86}" width="9" height="13" rx="1" fill="#a2d2ff"/>`).join('')}
 <path d="M82 111h19v21H82zm102 0h20v21h-20z" fill="#ffcf69"/><path fill="#fef2cd" d="M124 132h38l24 29h-92z"/>
 ${[[38,128,1.1],[62,135,.74],[224,140,.94],[249,128,1.22],[269,137,.67]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0v-21"/><path fill="#419d88" d="M0-64l-16 30h7l-11 20h40L9-34h7z"/></g>`).join('')}<path d="M143 29V9l19 5-19 6" fill="#ff945e"/></g></svg>`
}

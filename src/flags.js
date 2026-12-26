// Compact, self-contained flags for the language switcher.
const field=color=>`<path fill="${color}" d="M0 0h30v20H0z"/>`
const bands=(top,center,bottom)=>field(center)+`<path fill="${top}" d="M0 0h30v6.67H0z"/><path fill="${bottom}" d="M0 13.33h30V20H0z"/>`
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const star=(x,y,r,fill)=>`<path transform="translate(${x} ${y}) scale(${r})" fill="${fill}" d="M0-1 .225-.31 .95-.31 .36.12 .59.81 0 .38-.59.81-.36.12-.95-.31-.225-.31Z"/>`
const gold='#ffda36',red='#e31e35',white='#fff'
const flags={
 en:field(white)+'<path stroke="#ce1126" stroke-width="3.6" d="M15 0v20M0 10h30"/>',
 fa:bands('#159750',white,'#d91c34')+'<path stroke="#d91c34" fill="none" stroke-width=".8" d="M15 7.4v5m-1.6-4.6q-2.6 2-.3 4m3.5-4q2.6 2 .3 4m-3-3.6q-1 2.8 1.1 4.1 2.1-1.3 1.1-4.1"/>',
 ar:bands('#ce1126',white,'#151515')+'<path fill="#ba912c" d="m15 8 2.3.4-.2 3.2-1.3-.9.4 1.8h-2.4l.4-1.8-1.3.9-.2-3.2Z"/>',
 ru:bands(white,'#1643a0','#de302a'),
 es:field('#bc1026')+'<path fill="#ffca16" d="M0 5h30v10H0z"/><path fill="#c12439" d="M7 9h4v2a2 2 0 0 1-4 0zM7 7h4v1H7z"/><path stroke="white" d="M9 9v3"/>',
 pt:field('#e92032')+'<path fill="#087445" d="M0 0h12v20H0z"/>'+dot(12,10,4.7,gold)+'<path stroke="#c92a35" fill="white" d="M9.8 7.6h4.4v3a2.2 2.2 0 0 1-4.4 0z"/>'+dot(12,10,1,'#23468a'),
 de:bands('#111','#dd1324','#ffce00'),
 tr:field(red)+dot(11.5,10,5.6,white)+dot(13,10,4.5,red)+star(19.2,10,2.9,white),
 zh:field('#e12822')+star(5,5,3.2,gold)+[[10,1.9],[12,4],[12,7],[10,9]].map(([x,y])=>star(x,y,1.1,gold)).join(''),
 hi:bands('#ff9835',white,'#138847')+'<g stroke="#172c83" stroke-width=".45" fill="none"><circle cx="15" cy="10" r="2.8"/>'+Array.from({length:6},(_,i)=>`<path transform="rotate(${i*30} 15 10)" d="M15 7.2v5.6"/>`).join('')+'</g>',
 fr:field(white)+'<path fill="#173579" d="M0 0h10v20H0z"/><path fill="#ef3647" d="M20 0h10v20H20z"/>'
}
export function languageFlag(id){
 return `<svg aria-hidden="true" class="languageFlag" viewBox="0 0 30 20">${flags[id]}</svg>`
}

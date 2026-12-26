const paths = {
 about:'<circle cx="12" cy="12" r="9.5"/><path d="M12 7v.1M11 11h1v6m-1.5 0h3"/>',
 dark:'<path d="M21 13A9 9 0 0 1 11 3a9.3 9.3 0 1 0 10 10Z"/>',
 light:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 system:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2.2Q12 12 12 14M12 17v.1"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="3.5"/>',
 sliders:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 play:'<path d="M6 4Q6 2 8 3l13 8q1 1 0 2L8 21Q6 22 6 20Z" fill="currentColor"/>',
 bolt:'<path fill="#ffda32" stroke="#181923" stroke-width="1.7" d="M11 1h8l-5 8h7L5 23l4-10H3Z"/>',
 keys:'<rect x="1" y="5" width="22" height="14" rx="3"/><path d="M5 9h.1M9.5 9h.1M14 9h.1M18.5 9h.1M5 12h.1M9.5 12h.1M14 12h.1M18.5 12h.1M8 15h8"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 next:'<path d="m4 5 11 7-11 7zM20 5v14"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 trophy:'<path d="M6 4h12v5a6 6 0 0 1-12 0zM6 6H2q0 6 5 6m11-6h4q0 6-5 6M12 15v5m-5 1h10"/>',
 install:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'
}
export function icon(name){
 return `<svg class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
}

const bodies = [
 'M5 41V28a23 23 0 0 1 46 0v13q0 10-10 10H15Q5 51 5 41Z',
 'M4 41V23Q4 5 21 5H35Q52 5 52 23V41Q52 51 42 51H14Q4 51 4 41Z',
 'M6 36 17 13Q28 -5 39 13L50 36Q56 51 40 51H16Q0 51 6 36Z',
 'M3 31a25 24 0 1 1 50 0Q53 51 28 51T3 31Z'
]
const faces = [
 '<path d="M17 25v5m22-5v5" stroke-width="5"/><path d="M23 33q5 7 10 0"/>',
 '<path d="M14 28q4-8 8 0m12 0q4-8 8 0M22 32q6 15 12 0Z" fill="#171727"/>',
 '<path d="M18 29v4m20-4v4" stroke-width="5"/><ellipse cx="28" cy="37" rx="2" ry="3" fill="#171727"/>',
 '<path fill="#171727" d="M10 23h36q-1 15-15 8l-3-5-3 5q-14 7-15-8Z"/><path d="M24 37q7 3 10-2"/>'
]
export const hues = ['#659bff','#ff7268','#54d8ac','#ffd43e']
export function avatar(i){
 return `<svg class="avatar" viewBox="0 0 56 56" aria-hidden="true" fill="none" stroke="#18192b" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><path fill="${hues[i]}" d="${bodies[i]}"/><path stroke="white" opacity=".8" d="${['M13 21q2-6 8-8','M11 20q0-7 8-8','M22 18l3-5','M13 20q2-5 9-7'][i]}"/>${faces[i]}</svg>`
}
export function group(n){
 return `<span class="crew n${n}" dir="ltr">${Array.from({length:n},(_,i)=>avatar(i)).join('')}</span>`
}
export function level(n){
 const colors=['#48d599','#ffcf33','#ff8745','#fa554e']
 return `<svg class="bars" viewBox="0 0 36 28" aria-hidden="true">${colors.map((_,i)=>`<rect x="${1+i*9}" y="${18-i*5}" width="6.8" height="${9+i*5}" rx="2.4" fill="${i<=n?colors[n]:'#dfdfe5'}" stroke="${i<=n?'#1a1b29':'#dfdfe5'}" stroke-width="1.8"/>`).join('')}</svg>`
}
export const accents = `<svg class="bursts" viewBox="0 0 740 192" fill="none" stroke="#171727" stroke-linejoin="round" stroke-linecap="round" stroke-width="5" aria-hidden="true">
<path d="M62 65 34 48M52 87 13 83M51 108l-24 8M684 66l26-17M690 87l37-5M689 110l21 6"/>
<path fill="#ffda32" stroke-width="3.5" d="M110 8q2 15 16 17-14 2-16 17-3-15-17-17 14-2 17-17ZM638 140q4 20 21 22-17 3-21 22-3-19-20-22 17-2 20-22Z"/>
</svg>`
export const doodles = `<div class="doodles" aria-hidden="true">${['<path d="M6 1h11l-5 9h10L4 25l4-11H1Z" fill="#ffd737"/>','<path d="M2 12h20M12 2v20" stroke="#4276fa" stroke-width="6"/>','<circle cx="12" cy="12" r="9" stroke="#ff6560" stroke-width="5"/>','<path d="M2 19 9 6l6 13 7-13" stroke="#8675ef" stroke-width="4"/>','<path d="M12 1q2 9 11 11-9 2-11 11Q10 14 1 12 10 10 12 1Z" fill="#ffcc29"/>','<path d="M2 12h20M12 2v20" stroke="#2fc894" stroke-width="6"/>'].map(d=>`<svg viewBox="-2 -2 28 28" fill="none" stroke="#18192b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`).join('')}</div>`

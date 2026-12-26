import type { PolicyName } from '@/collections/policies'

export function Diagram({ name }: { name: PolicyName | 'faq' }) {
  return <svg className="policy-diagram" aria-hidden="true" viewBox="0 0 460 360" fill="none"
    strokeLinejoin="round" strokeLinecap="round" strokeWidth="1.5">
    <defs>
      <linearGradient id="steel-face" x2=".8" y2="1">
        <stop stopColor="#5f6367"/><stop offset=".45" stopColor="#23262a"/><stop offset="1" stopColor="#101113"/>
      </linearGradient>
      <linearGradient id="steel-edge" x2=".65" y2="1">
        <stop stopColor="white"/><stop offset=".5" stopColor="#8a8d91"/><stop offset="1" stopColor="#ff713a"/>
      </linearGradient>
    </defs>
    <g stroke="#ffffff32" strokeWidth="1">
      <circle cx="230" cy="180" r="145"/>
      <circle cx="230" cy="180" r="153" strokeDasharray="1 9" strokeWidth="5"/>
      <path d="M230 4v352M18 180h424M84 98l292 164M84 262l292-164" strokeDasharray="4 6"/>
      <path d="M58 66V34h32m280 0h32v32M58 294v32h32m280 0h32v-32"/>
    </g>
    <g stroke="var(--hot)" strokeWidth="3">
      <path className="policy-arc" pathLength="1" d="M85 180a145 145 0 0 1 72-125m218 125a145 145 0 0 1-72 125"/>
      <path d="M230 29v12m0 278v12M79 180h12m278 0h12"/>
    </g>
    <g className="policy-symbol" stroke="url(#steel-edge)" fill="url(#steel-face)" strokeWidth="2">
      {name === 'faq' && <>
        <path d="M167 168h152q18 0 18 18v51q0 18-18 18h-10v31l-41-31H167Z"/>
        <path d="M144 88h130q22 0 22 22v88q0 22-22 22h-72l-47 36v-36h-11q-22 0-22-22v-88q0-22 22-22Z"/>
        <path d="M183 136c3-34 57-31 52 2-3 18-26 15-26 33" stroke="var(--hot)" strokeWidth="12" fill="none"/>
        <circle cx="209" cy="193" r="7" fill="var(--hot)" stroke="none"/>
        <path d="M317 116l17-14m-11 32 22-3" stroke="var(--hot)" strokeWidth="5"/>
      </>}
      {name === 'returns' && <>
        <path d="M131 133l99-50 99 50-99 52Z"/>
        <path d="M131 133l99 52v109l-99-55Z"/>
        <path d="M329 133l-99 52v109l99-55Z"/>
        <path d="M166 116l99 51v39l26-14v-39l-99-50Z" fill="#ff6028" stroke="none"/>
        <path d="M194 213l-44-24m12-5-12 5 12 18m32 6q17 9 17 28v13" fill="none" stroke="#ff7946" strokeWidth="6"/>
      </>}
      {name === 'terms' && <>
        <path d="M145 98l120-23 35 31 17 147-143 27Z"/>
        <path d="M166 83h103l34 34v164H166Z"/>
        <path d="M269 83v35h34M188 163h89m-89 21h74m-74 21h54m-54 51h36" stroke="#a9abad" fill="none"/>
        <path d="M189 120h42" stroke="var(--hot)" strokeWidth="7"/>
        <circle cx="287" cy="243" r="42" stroke="#ff733f"/>
        <path d="M267 243l14 14 27-30" stroke="var(--hot)" strokeWidth="7" fill="none"/>
      </>}
      {name === 'privacy' && <>
        <path d="M230 74q38 29 94 38v58q0 75-94 122-94-47-94-122v-58q56-9 94-38Z"/>
        <path d="M230 94q37 24 78 31v45q0 62-78 104-78-42-78-104v-45q41-7 78-31Z" fill="#141619"/>
        <path d="M206 166v-16a24 24 0 0 1 48 0v16" stroke="#ddd" strokeWidth="7" fill="none"/>
        <rect x="189" y="165" width="82" height="62" rx="8" fill="#ff6028" stroke="#ff8757"/>
        <circle cx="230" cy="190" r="8" fill="#121314" stroke="none"/>
        <path d="M230 192v16" stroke="#121314" strokeWidth="7"/>
      </>}
    </g>
  </svg>
}

/** The same vector lettering stays mounted from the first stitch into the header. */
export function Brand(){
  return <strong className="brand">
    <span className="stamp">
      <svg viewBox="0 0 400 160" aria-label="LAYN" role="img">
        <defs>
          <linearGradient id="gilt" x1="0" y1="0" x2=".25" y2="1">
            <stop stopColor="#bd8433"/><stop offset=".32" stopColor="#fff3c8"/>
            <stop offset=".7" stopColor="#ffdf95"/><stop offset="1" stopColor="#d09a49"/>
          </linearGradient>
          <linearGradient id="jade"><stop stopColor="#022c24"/><stop offset=".52" stopColor="#075340"/><stop offset="1" stopColor="#042a22"/></linearGradient>
        </defs>
        <path className="seal" pathLength="1" d="M200 4Q210 14 234 14H354Q357 34 381 40L396 80 381 120Q357 126 354 146H234Q210 146 200 156Q190 146 166 146H46Q43 126 19 120L4 80 19 40Q43 34 46 14H166Q190 14 200 4Z"/>
        <path className="inside" d="M200 15Q210 23 234 23H347Q353 41 374 47L386 80 374 113Q353 119 347 137H234Q210 137 200 145Q190 137 166 137H53Q47 119 26 113L14 80 26 47Q47 41 53 23H166Q190 23 200 15Z"/>
        <g fill="url(#gilt)" fillRule="evenodd" className="wordmark">
          <path d="M42 43H86V46Q71 46 71 55V105Q71 111 80 111H88Q105 111 111 91H115L109 117H42V114Q54 114 54 105V55Q54 46 42 46Z"/>
          <path d="M115 117V114Q123 114 128 103L157 41H163L192 104Q197 114 205 114V117H164V114Q178 114 173 104L168 92H139L134 104Q130 114 143 114V117ZM141 86H165L153 59Z"/>
          <path d="M183 43H225V46Q211 46 217 56L234 82L249 55Q254 46 242 46V43H272V46Q263 46 256 56L237 88V105Q237 114 250 114V117H207V114Q220 114 220 105V89L197 55Q191 46 183 46Z"/>
          <path d="M272 43H298L344 94V57Q344 46 331 46V43H362V46Q350 46 350 57V119H345L290 58V103Q290 114 303 114V117H271V114Q284 114 284 103V53Q279 46 272 46Z"/>
        </g>
      </svg>
      <span aria-hidden="true">Dubai</span><i aria-hidden="true">✦</i>
    </span>
  </strong>
}

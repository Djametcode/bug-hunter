import { foundations } from './01-foundations.js'
import { recon } from './02-recon.js'
import { vulnsA } from './03-vulns-a.js'
import { vulnsB } from './04-vulns-b.js'
import { missing } from './11-missing.js'
import { classics } from './13-classics.js'
import { advanced } from './05-advanced.js'
import { pro } from './06-pro.js'
import { expert } from './07-expert.js'
import { deep } from './08-deep.js'
import { god } from './09-god.js'
import { frontier } from './12-frontier.js'
import { challenges } from './10-challenges.js'

// Urutan modul = urutan belajar
export const MODULES = [
  ...foundations,
  ...recon,
  ...vulnsA,
  ...vulnsB,
  ...missing,
  ...classics,
  ...advanced,
  ...expert,
  ...deep,
  ...god,
  ...frontier,
  ...challenges,
  ...pro,
]

// Urutan grup di sidebar
export const GROUPS = [
  { title: 'Fondasi' },
  { title: 'Recon & Metodologi' },
  { title: 'Kerentanan Web (OWASP)' },
  { title: 'Topik Lanjutan' },
  { title: 'Level Expert' },
  { title: 'Tingkat Dewa (God Tier)' },
  { title: 'Frontier / Riset Terdepan' },
  { title: 'Arena Latihan' },
  { title: 'Jadi Profesional' },
]

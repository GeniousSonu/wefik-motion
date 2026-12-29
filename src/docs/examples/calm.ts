import { budget } from '@/lib/wefik/wasp-budget'

budget({ onChange: (level) => document.body.classList.toggle('calm', level === 'rest') })

import { animate } from '@/lib/wefik/wasp'
import { budget } from '@/lib/wefik/wasp-budget'

budget()
animate('.speck', { y: [0, -40] }, { duration: 3, repeat: Infinity, yoyo: true, decorative: true })

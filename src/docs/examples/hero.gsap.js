import gsap from 'gsap'

const line = gsap.timeline({ defaults: { duration: 0.6 } })
line.from('.title', { y: 40, opacity: 0 })
line.to('.photo', { scale: 1.1, ease: 'power2.out' }, '<')

gsap.to('.card', { x: 120, stagger: 0.1 })

import { Bodies, Body, Composite, Engine, Sleeping } from 'matter-js'

// The physics world is restricted to the tray below the links. DOM buttons
// provide pointer capture, keyboard activation and the sticker artwork.
export function dropStickers(tray: HTMLElement) {
  const engine = Engine.create({ enableSleeping:true })
  const { clientWidth:w, clientHeight:h } = tray
  const elements = Array.from(tray.querySelectorAll('button')).filter(el => el.offsetWidth)
  if (!elements.length) return () => {}
  const size = elements[0].offsetWidth
  const entered = elements.map(() => false)
  const capacity = Math.max(1, Math.floor(w / (size * 1.18)))
  const rows = Math.max(2, Math.ceil(elements.length / capacity))
  const cols = Math.ceil(elements.length / rows)
  const controller = new AbortController()
  const options = {signal: controller.signal}
  const wall = (x:number,y:number,width:number,height:number,angle=0) =>
    Bodies.rectangle(x,y,width,height,{isStatic:true,angle})
  const pieces = elements.map((_,i) => {
    const x = w/2 + (i%cols - (cols-1)/2 + Math.sin(i*7)*.18) * size * 1.18
    const y = -size * (.6 + Math.floor(i/cols)*2.1 + (i*3%7)*.17)
    return Bodies.rectangle(x,y,size,size,{
      chamfer:{radius:size*.26},angle:Math.cos(i*2.7)*.77,
      friction:.45, restitution:.37, frictionAir:.014,
    })
  })
  pieces.forEach((piece, i) => {
    Body.setAngularVelocity(piece, Math.cos(i * 5) * .075)
    Body.setVelocity(piece, { x:Math.sin(i * 4) * size * .023, y:0 })
  })
  Composite.add(engine.world, [
    ...pieces,wall(w/2,h+48,w*2,96),wall(-48,0,96,h*6),wall(w+48,0,96,h*6),
    wall(0,h,size*2.7,size,-Math.PI/4),wall(w,h,size*2.7,size,Math.PI/4)
  ])
  let frame=0, last=0, accumulator=0
  let drag: { id:number; x:number; y:number; index:number; startX:number; startY:number } | null = null
  const tick = (now:number) => {
    frame=0
    accumulator+=Math.min(50,now-last)
    last=now
    while(accumulator>=1000/60) {
      if (drag) {
        const body=pieces[drag.index]
        const clamp=(n:number) => Math.min(size*.26,Math.max(-size*.26,n))
        Sleeping.set(body,false)
        Body.setVelocity(body,{x:clamp((drag.x-body.position.x)*.35), y:clamp((drag.y-body.position.y)*.35)})
      }
      Engine.update(engine,1000/60)
      accumulator-=1000/60
    }
    pieces.forEach(({position,angle},i) => {
      const element = elements[i]
      // Fade the whole sticker in as it falls. A later toss stays fully visible.
      if (!entered[i]) {
        const progress = Math.min(1, Math.max(0, position.y / size + .35))
        entered[i] = progress === 1
        element.style.opacity = String(progress * progress * (3 - 2 * progress))
        element.style.visibility = progress === 0 ? 'hidden' : ''
      }
      element.style.transform='translate3d('+(position.x-size/2)+'px,'+(position.y-size/2)+'px,0) rotate('+angle+'rad)'
    })
    if (drag || pieces.some(body => !body.isSleeping)) frame=requestAnimationFrame(tick)
  }
  const start = () => { if (!frame) { last=performance.now(); frame=requestAnimationFrame(tick) } }
  elements.forEach((element,index) => {
    const body=pieces[index]
    const toss = () => {
      Sleeping.set(body,false)
      Body.setVelocity(body,{x:(w/2-body.position.x)*.016,y:-Math.sqrt(h)*.83})
      Body.setAngularVelocity(body, index%2 ? .18 : -.18)
      start()
    }
    element.addEventListener('pointerdown', e => {
      if (drag || e.button !== 0) return
      element.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,index,x:body.position.x,y:body.position.y,startX:e.clientX,startY:e.clientY}
      Sleeping.set(body,false)
      start()
    },options)
    element.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return
      const box=tray.getBoundingClientRect()
      drag.x=Math.max(size/2,Math.min(w-size/2,e.clientX-box.left))
      drag.y=Math.max(size/2,Math.min(h-size/2,e.clientY-box.top))
    },options)
    element.addEventListener('pointerup', e => {
      if (!drag || drag.id !== e.pointerId) return
      if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<5) toss()
      drag=null
    },options)
    element.addEventListener('lostpointercapture', e => { if (drag?.id === e.pointerId) drag=null },options)
    element.addEventListener('click', e => { if (!e.detail) toss() },options)
  })
  tray.dataset.falling='true'
  tick(performance.now())
  return () => {
    controller.abort()
    cancelAnimationFrame(frame)
    Engine.clear(engine)
    delete tray.dataset.falling
    elements.forEach(element => {
      element.style.removeProperty('transform')
      element.style.removeProperty('opacity')
      element.style.removeProperty('visibility')
    })
  }
}

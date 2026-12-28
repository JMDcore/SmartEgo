import { test, expect, type Page } from '@playwright/test'

test.use({reducedMotion: 'no-preference'})

test('el mapa traza la avenida y muestra el marcador al llegar al plano', async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  await page.goto('/')
  const map = page.locator('.workshop-map')
  const pin = map.locator('.map-pin')
  await expect(pin).toHaveCSS('animation-name', 'none')
  await map.evaluate(el => el.scrollIntoView({behavior: 'instant', block: 'center'}))
  await expect(map.locator('.map-avenue')).toHaveCSS('animation-name', 'trace-avenue')
  await expect(pin).toHaveCSS('animation-name', 'drop-pin')
  await expect(map.locator('.map-point')).toHaveCSS('opacity', '1')
  await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}))
  await expect(map).not.toBeInViewport()
  await map.evaluate(el => el.scrollIntoView({behavior: 'instant', block: 'center'}))
  await expect(map.locator('.map-point')).toHaveCSS('opacity', '1')
})

test.describe('Carrusel de portada en móvil', () => {
  test.use({viewport:{width:390,height:844}, isMobile:true, hasTouch:true})

  async function delayPhonePhoto(page: Page) {
    let resume!: () => void
    const pending = new Promise<void>(resolve => { resume = resolve })
    await page.route('**/iphone*.webp', async route => {
      await pending
      await route.continue()
    })
    await page.goto('/', {waitUntil:'domcontentloaded'})
    return resume
  }

  test('conserva la foto mientras carga la siguiente y durante el fundido', async ({page}) => {
    const resume = await delayPhonePhoto(page)
    const carousel = page.locator('.showcase')
    const current = carousel.locator('.product.current')
    await carousel.locator('.mando img').evaluate((img: HTMLImageElement) => img.decode())
    await expect(current).toHaveCSS('opacity','1')
    try {
      await page.getByLabel('Dispositivo siguiente').tap()
      await page.waitForTimeout(600)
      await expect(current).toHaveClass(/mando/, {timeout:300})
      await expect(carousel.locator('.caption')).toHaveText('Mandos')
    } finally {
      resume()
    }
    await expect(current).toHaveClass(/iphone/)
    await expect(current).toHaveCSS('opacity','1')

    // Interrumpe el zoom con un gesto y comprueba la cobertura en cada fotograma.
    const covered = carousel.evaluate(el => new Promise<boolean>(resolve => {
      const photos = Array.from(el.querySelectorAll('.product'))
      function frame() {
        const visible = photos.some(photo => {
          const style = getComputedStyle(photo)
          return style.visibility === 'visible' && style.opacity === '1' && photo.querySelector('img')!.naturalWidth
        })
        if (!visible || getComputedStyle(el.querySelector('.iphone')!).visibility === 'hidden') resolve(visible)
        else requestAnimationFrame(frame)
      }
      frame()
    }))
    await carousel.dispatchEvent('touchstart',{touches:[{identifier:1,clientX:300,clientY:500}]})
    await carousel.dispatchEvent('touchend',{changedTouches:[{identifier:1,clientX:60,clientY:500}]})
    await expect(current).toHaveClass(/portatil/)
    expect(await covered).toBe(true)
    await expect(carousel.locator('.iphone')).toBeHidden()
  })

  test('un toque rápido adicional prevalece sobre una descarga anterior', async ({page}) => {
    const resume = await delayPhonePhoto(page)
    const next = page.getByLabel('Dispositivo siguiente')
    const current = page.locator('.product.current')
    try {
      await next.tap()
      await next.tap()
      await expect(current).toHaveClass(/portatil/)
    } finally {
      resume()
    }
    await page.locator('.iphone img').evaluate((img: HTMLImageElement) => img.decode())
    await expect(current).toHaveCSS('opacity','1')
    await expect(current).toHaveClass(/portatil/)
  })
})

test('al cambiar de servicio o de duda, el título nuevo queda debajo de la cabecera', async ({page}) => {
  await page.setViewportSize({width:390,height:720})
  await page.goto('/')
  for (const section of ['.service','.question']) {
    const buttons = page.locator(section + ' h3 button')
    if (section === '.question') await buttons.first().click()
    const closing = page.locator(section + ' .expand').first()
    await expect(closing).toBeVisible()
    await closing.evaluate(el => Promise.allSettled(el.getAnimations().map(a => a.finished)))
    const next = buttons.nth(1)
    await next.evaluate(el => scrollBy({top:el.getBoundingClientRect().top - 100,behavior:'instant'}))
    await next.click()
    await expect(next).toHaveAttribute('aria-expanded','true')
    await expect(closing).toBeHidden()
    await expect.poll(() => next.evaluate(el => el.getBoundingClientRect().top -
      document.querySelector('.header-inner')!.getBoundingClientRect().bottom)).toBeGreaterThan(0)
  }
})

test.describe('Entrada del despiece en móvil', () => {
  test.use({viewport:{width:390,height:844}, isMobile:true, hasTouch:true})

  test('espera a que se vea bien el mando y no consume la animación al pasar de largo', async ({page}) => {
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const viewer = page.locator('.viewer')
    const canvas = viewer.locator('canvas')
    const show = (fraction: number) => canvas.evaluate((el, ratio) => {
      const rect = el.getBoundingClientRect()
      window.scrollBy({top:rect.top - innerHeight + rect.height * ratio,behavior:'instant'})
    }, fraction)
    await show(.6)
    await expect(viewer).toHaveClass(/loaded/)
    const stage = viewer.locator('h3')
    const closed = viewer.getByRole('button',{name:'Desmontar',exact:true})
    await page.waitForTimeout(600)
    await expect(closed).toBeVisible({timeout:500})
    await show(.95)
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    await page.locator('footer').evaluate(el => el.scrollIntoView({behavior:'instant'}))
    await expect(canvas).not.toBeInViewport()
    await page.waitForTimeout(600)
    await expect(closed).toBeVisible({timeout:500})
    await show(.95)
    await expect(viewer.getByRole('button',{name:'Pausar giro'})).toBeVisible()
    await expect(stage).toHaveText('Botonera')
    await expect(stage).toHaveText('Placa y motores')
  })

  test('puede empezar en horizontal aunque el visor sea más alto que el área disponible', async ({page}) => {
    await page.goto('/')
    const canvas = page.locator('.viewer canvas')
    await canvas.evaluate(el => window.scrollBy({top:el.getBoundingClientRect().top - innerHeight + 80,behavior:'instant'}))
    await expect(page.locator('.viewer.loaded')).toBeVisible()
    await page.setViewportSize({width:667,height:320})
    await canvas.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}))
    await expect(page.locator('.viewer.loaded h3')).toHaveText('Placa y motores',{timeout:7500})
  })

  test('el tiempo fuera de pantalla no adelanta el despiece', async ({page}) => {
    await page.clock.install()
    await page.goto('/#drift')
    const viewer = page.locator('.viewer.loaded')
    const canvas = viewer.locator('canvas')
    await expect(viewer.getByRole('button',{name:'Pausar giro'})).toBeVisible()
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}))
    await expect(canvas).not.toBeInViewport()
    await page.clock.fastForward(4800)
    await canvas.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}))
    await expect(canvas).toBeInViewport({ratio:.99})
    await page.clock.fastForward(250)
    await expect(viewer.locator('h3')).toHaveText('Carcasa')
    await expect(viewer.locator('h3')).toHaveText('Botonera')
    await expect(viewer.locator('h3')).toHaveText('Placa y motores')
  })
})

test('el giro sigue al despiece, se puede detener y cede el control al arrastrar', async ({page}) => {
  await page.clock.install()
  await page.goto('/#drift')
  const viewer = page.locator('.viewer.loaded')
  await viewer.getByRole('button',{name:'Joystick',exact:true}).click()
  const canvas = viewer.locator('canvas')
  const play = viewer.getByRole('button',{name:'Iniciar giro'})
  const pause = viewer.getByRole('button',{name:'Pausar giro'})
  const pose = () => viewer.locator('.part-lines path').evaluateAll(paths => paths.map(path => path.getAttribute('d')))
  await expect(viewer.locator('h3')).toHaveText('Placa')
  await page.clock.fastForward(2500)
  const revealed = await pose()
  await expect.poll(pose).not.toEqual(revealed)
  await pause.click()
  const paused = await pose()
  await expect(play).toBeVisible()
  await page.clock.fastForward(1000)
  expect(await pose()).toEqual(paused)
  await play.click()
  await expect.poll(pose).not.toEqual(paused)
  const bounds = (await canvas.boundingBox())!
  const x = bounds.x + bounds.width/2, y = bounds.y + bounds.height/2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await expect(play).toBeVisible()
  const held = await pose()
  await page.mouse.move(x+72, y+20)
  await page.mouse.up()
  await expect.poll(pose).not.toEqual(held)
  await play.click()
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(play).toBeVisible()
  await expect(viewer.locator('h3')).toHaveText('Placa')
})

for (const width of [1440,390]) {
  test('el mando se abre una vez sin retener la página a ' + width + ' px', async ({page}) => {
    await page.setViewportSize({width,height:844})
    await page.goto('/#drift')
    const viewer = page.locator('.viewer.loaded')
    const canvas = viewer.locator('canvas')
    const controls = viewer.locator('.model-guide')
    await expect(canvas).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await canvas.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}))
    await expect(viewer.locator('h3')).toHaveText('Placa y motores')
    await expect(viewer.locator('.part-lines g.selected text')).toHaveText('03')
    const before = await canvas.boundingBox()
    const offset = await page.evaluate(() => scrollY)
    await canvas.hover()
    await page.mouse.wheel(0, 100)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(offset + 80)
    const delta = await page.evaluate(() => scrollY) - offset
    expect((await canvas.boundingBox())!.y).toBeCloseTo(before!.y - delta, 0)
    await expect(viewer.locator('h3')).toHaveText('Placa y motores')

    const y = await page.evaluate(() => scrollY)
    await viewer.getByText('Montar', {exact:true}).click()
    await expect(viewer.locator('h3')).toHaveText('Carcasa')
    await viewer.getByRole('button',{name:'Botonera'}).click()
    await expect(viewer.locator('h3')).toHaveText('Botonera')
    await expect(viewer.locator('.part-lines g.selected text')).toHaveText('02')
    expect(await page.evaluate(() => scrollY)).toBe(y)

    await page.evaluate(() => scrollTo({top:0, behavior:'instant'}))
    await expect(viewer).not.toBeInViewport()
    // The viewer now includes the repair copy. The diagram and controls must fit together.
    await controls.evaluate(el => el.scrollIntoView({block:'end',behavior:'instant'}))
    await expect(canvas).toBeInViewport({ratio:.99})
    await expect(controls).toBeInViewport({ratio:.99})
    expect((await canvas.boundingBox())!.y).toBeGreaterThanOrEqual((await page.locator('.header-inner').boundingBox())!.height)
    await expect(viewer.locator('h3')).toHaveText('Botonera')
    await viewer.getByText('Desmontar', {exact:true}).click()
    await expect(viewer.locator('h3')).toHaveText('Placa y motores')
  })
}

test('las ilustraciones solo se animan en la primera visita y la garantía conserva el contacto', async ({page}) => {
  await page.goto('/')
  const steps = page.locator('.steps')
  const visit = () => steps.evaluate(el => el.scrollIntoView({block:'center', behavior:'instant'}))
  await visit()
  await expect(page.locator('.step.visible')).toHaveCount(3)
  const animations = () => steps.evaluate(el => el.getAnimations({subtree:true}).map(a => (a as CSSAnimation).animationName))
  await expect.poll(animations).toEqual(expect.arrayContaining(['inspect','check-off','fold-left','fold-right','seal-box','check-in']))
  await expect.poll(animations).toEqual([])
  await page.evaluate(() => scrollTo({top:0, behavior:'instant'}))
  await visit()
  expect(await animations()).toEqual([])
  await page.locator('#garantia').getByRole('button',{name:'Contactar'}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('la fotografía y los puntos se desplazan juntos y respetan el movimiento reducido', async ({page}) => {
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/')
  const product = page.locator('.product.current')
  const offset = () => product.evaluate(el => {
    // Perspective moves the edge of the photograph differently from the stick.
    // Project the known centre of the joystick through the same viewing plane.
    const anchor = document.createElement('span')
    anchor.style.cssText = 'position:absolute;left:47.2%;top:55.2%;width:0;height:0'
    el.querySelector('.shot')!.append(anchor)
    const photo = anchor.getBoundingClientRect()
    anchor.remove()
    const point = el.querySelector('.hotspot')!.getBoundingClientRect()
    const tilt = new DOMMatrix(getComputedStyle(el).transform).m13
    return {photo: photo.x, point: point.x + point.width / 2, tilt}
  })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => !document.querySelector('.stage')!.getAnimations({subtree:true}).length)
  const start = await offset()
  await page.mouse.move(1210,400)
  await expect.poll(async () => (await offset()).photo).toBeLessThan(start.photo - 3)
  const moved = await offset()
  expect(Math.abs(moved.point - moved.photo)).toBeLessThan(.2)
  expect(Math.abs(moved.tilt)).toBeGreaterThan(.005)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(async () => (await offset()).photo).toBeCloseTo(start.photo, 1)
  expect((await offset()).tilt).toBe(0)
  await page.mouse.move(150,300)
  expect((await offset()).photo).toBeCloseTo(start.photo, 1)
  await page.getByRole('button',{name:'Dispositivo siguiente'}).click()
  await expect(product).toHaveClass(/iphone/)
  expect(await product.evaluate(el => el.getAnimations({subtree:true}))).toHaveLength(0)
})

test('la marca entra una vez, las fotos cambian sin duplicar los controles y hay acceso al test desde la portada', async ({page}) => {
  await page.goto('/')
  await expect(page.locator('header .brand.intro')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('header .brand')).toHaveCount(1)
  await expect(page.locator('header .brand.intro')).toHaveCount(0)
  await page.getByRole('button',{name:'Dispositivo siguiente'}).click()
  await expect(page.locator('.product.current')).toHaveClass(/iphone/)
  await expect(page.locator('.hotspot')).toHaveCount(3)
  await page.getByRole('button',{name:'Dispositivo anterior'}).click()
  await page.getByRole('button',{name:'Drift del joystick'}).click()
  await page.getByRole('link',{name:'Probar mando',exact:true}).click()
  await expect(page.locator('#test-drift')).toBeInViewport()
  await expect(page).toHaveURL(/#test-drift$/)
})

test('la entrada de la marca no intercepta clics y al cerrar el formulario se recupera el foco', async ({page}) => {
  await page.addInitScript(() => {
    document.addEventListener('animationstart', e => {
      if (e.animationName === 'reveal-home') {
        // Hold the first frame while testing an interaction during the reveal.
        (e.target as HTMLElement).getAnimations().forEach(animation => animation.pause())
      }
    })
  })
  await page.goto('/')
  const reveal = page.locator('.brand-reveal')
  await expect(reveal).toHaveCSS('pointer-events','none')
  await expect(reveal).toHaveCSS('animation-duration','1.2s')
  const brand = page.locator('header .brand')
  await expect(brand.locator('.brand-lockup')).toHaveCSS('animation-name','dock-brand')
  await expect(brand.locator('.mark-driver')).toHaveCSS('animation-name','cross-tools')
  const seal = await page.locator('footer .brand img').getAttribute('src')
  expect(seal).toMatch(/logo2-.*\.jpeg$/)
  const contact = page.locator('header .contact')
  await contact.click()
  await expect(reveal).toHaveCount(0)
  const form = page.getByRole('dialog')
  await expect(form).toBeVisible()
  await expect(form).toHaveCSS('opacity','1')
  await page.keyboard.press('Escape')
  await expect(form).toHaveCount(0)
  await expect(contact).toBeFocused()
  await contact.click()
  await page.mouse.click(10,10)
  await expect(form).toHaveCount(0)
  await expect(contact).toBeFocused()
})

test('en móvil la marca viaja desde el centro hasta el enlace de inicio sin desbordarse', async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  await page.addInitScript(() => {
    document.addEventListener('animationstart', e => {
      if (e.animationName !== 'reveal-home') return
      document.querySelector('header')!.getAnimations({subtree:true}).forEach(a => a.pause())
    })
  })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const brand = page.locator('header .brand')
  const step = (ms: number) => page.evaluate(time => {
    for (const a of document.querySelector('header')!.getAnimations({subtree:true})) {
      a.currentTime = time
    }
    const box = document.querySelector('.brand-lockup')!.getBoundingClientRect()
    return {x:box.x, y:box.y, width:box.width, height:box.height, pageWidth:document.documentElement.scrollWidth}
  }, ms)
  for (const width of [320, 501, 390]) {
    await page.setViewportSize({width,height:844})
    const middle = await step(695)
    expect(middle.pageWidth).toBe(width)
    expect(middle.x + middle.width / 2).toBeCloseTo(width / 2, 0)
    expect(middle.y + middle.height / 2).toBeCloseTo(422, 0)
  }
  const target = (await brand.boundingBox())!
  const end = await step(1199)
  expect(end.x).toBeCloseTo(target.x, 0)
  expect(end.y).toBeCloseTo(target.y, 0)
  expect(end.width).toBeCloseTo(target.width, 0)
  await page.evaluate(() => document.querySelector('header')!.getAnimations({subtree:true}).forEach(a => a.play()))
  await expect(page.locator('.brand-reveal')).toHaveCount(0)
  await expect(brand.locator('.mark-print')).toHaveCSS('opacity','1')
})

test('el gesto de la cabecera mueve solo el símbolo y respeta el movimiento reducido', async ({page}) => {
  await page.goto('/')
  await expect(page.locator('.brand-reveal')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(page.locator('.brand-reveal')).toHaveCount(0)
  const brand = page.locator('header .brand')
  const tools = brand.locator('.mark-tools')
  const stick = brand.locator('.mark-stick')
  const name = brand.locator('.brand-name')
  await page.evaluate(() => document.fonts.ready)
  const start = await name.boundingBox()
  await brand.hover()
  await expect(tools).not.toHaveCSS('transform','none')
  await expect(stick).not.toHaveCSS('transform','none')
  await expect(brand.locator('.mark-motion')).toHaveCSS('opacity','1')
  expect(await name.boundingBox()).toEqual(start)
  await page.mouse.move(0,0)
  await expect(tools).toHaveCSS('transform','none')
  await expect(stick).toHaveCSS('transform','none')
  await page.emulateMedia({reducedMotion:'reduce'})
  await brand.hover()
  await expect(brand.locator('.mark-motion')).toHaveCSS('opacity','0')
  await expect(tools).toHaveCSS('transform','none')
  await expect(stick).toHaveCSS('transform','none')
})

test('los enlaces al test y el movimiento reducido omiten la entrada de marca', async ({page}) => {
  await page.goto('/#test-drift')
  await expect(page.locator('.instrument')).toBeInViewport()
  await expect(page.locator('.brand-reveal, header .brand.intro')).toHaveCount(0)
  await page.emulateMedia({ reducedMotion:'reduce' })
  await page.goto('/')
  await expect(page.locator('header .brand')).toBeVisible()
  await expect(page.locator('.brand-reveal, header .brand.intro')).toHaveCount(0)
  await page.locator('header .contact').click()
  await expect(page.getByRole('dialog')).toHaveCSS('transition-duration','0s')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

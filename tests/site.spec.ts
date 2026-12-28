import { expect, test } from '@playwright/test'
import { loadEnv } from 'vite'
import contacto from '../src/contacto.json' with { type: 'json' }

test('una sola guía acompaña al punto señalado con ratón o teclado', async ({page}) => {
  await page.goto('/')
  const guide = page.locator('.callout')
  const port = page.getByRole('button', {name:'Puerto de carga'})
  await expect(guide).toContainText('Drift del joystick')
  await port.hover()
  await expect(guide).toContainText('Puerto de carga')
  await port.click()
  await page.mouse.move(0, 0)
  await expect(guide).toHaveCount(1)
  await expect(guide).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(guide.getByRole('button', {name:'Pedir diagnóstico'})).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(guide.getByRole('button')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(port).toBeFocused()
  await expect(port).toHaveAttribute('aria-expanded', 'false')
  await page.keyboard.press('Tab')
  await expect(guide).toHaveText('Fallos de pulsación')
  await page.keyboard.press('Enter')
  await expect(guide).toContainText('Pedir diagnóstico')
  await page.locator('h1').click()
  await expect(guide).toContainText('Drift del joystick')
})

test.describe('puntos de portada en móvil', () => {
  test.use({hasTouch:true, viewport:{width:320, height:710}})

  test('el mando conserva la orientación original y los tres puntos siguen sobre sus piezas', async ({page}) => {
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const photo = page.locator('.mando .shot img')
    await photo.evaluate((img: HTMLImageElement) => img.decode())
    for (const width of [320, 440, 760]) {
      await page.setViewportSize({width,height:960})
      await expect(photo).toHaveCSS('transform','none')
      await expect(page.locator('.mando .shot')).toHaveCSS('rotate','none')
      const bounds = (await photo.boundingBox())!
      for (const [name,x,y] of [
        ['Drift del joystick',.528,.448], ['Puerto de carga',.255,.595], ['Fallos de pulsación',.185,.39],
      ] as const) {
        const point = (await page.getByRole('button',{name,exact:true}).boundingBox())!
        expect(Math.abs(point.x + point.width/2 - (bounds.x + bounds.width*x))).toBeLessThan(1)
        expect(Math.abs(point.y + point.height/2 - (bounds.y + bounds.height*y))).toBeLessThan(1)
      }
    }
  })

  test('cada toque mueve la guía y deja accesibles los otros puntos', async ({page}) => {
    await page.goto('/')
    const points = page.locator('.hotspot')
    const guide = page.locator('.callout')
    const labels = {
      Mando: ['Drift del joystick', 'Puerto de carga', 'Fallos de pulsación'],
      Móvil: ['Cambio de pantalla', 'Cambio de batería', 'Problemas de carga'],
      Portátil: ['Mantenimiento', 'Cambio de batería', 'Mejoras'],
    }
    for (const [device, titles] of Object.entries(labels)) {
      await expect(points).toHaveCount(titles.length)
      await expect.poll(() => points.evaluateAll(els => els.map(el => el.getAttribute('aria-label')))).toEqual(titles)
      for (const point of await points.all()) {
        await expect(point).toHaveAttribute('aria-description', /^(Ver el despiece en 3D o probar el mando|Mostrar el botón para pedir un diagnóstico)\.$/)
        await point.tap()
        await expect(point).toHaveAttribute('aria-expanded', 'true')
        await expect(guide).toHaveCount(1)
        await expect(guide).toContainText((await point.getAttribute('aria-label'))!)
        await expect(guide.locator('.text-link')).toBeInViewport({ratio:1})
        if (device === 'Mando') {
          const link = (await guide.locator('.text-link').boundingBox())!
          const controls = (await page.locator('.slide-controls').boundingBox())!
          expect(controls.y - link.y - link.height).toBeGreaterThan(6)
        }
      }
      await guide.getByRole('button', {name:'Pedir diagnóstico'}).tap()
      await expect(page.getByRole('combobox', {name:'Dispositivo'})).toHaveValue(device)
      await page.getByLabel('Cerrar formulario').tap()
      await page.getByLabel('Dispositivo siguiente').tap()
    }
  })
})

test('el carrusel no tapa el final del titular en escritorio', async ({page}) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const line = page.locator('#headline span:last-child')
  await expect(line).toHaveText('Lo arreglamos.')
  for (const width of [1680, 1440, 1024, 761]) {
    await page.setViewportSize({width, height:800})
    // El texto puede estar dentro de la pantalla y aun así quedar detrás de la foto.
    const onTop = await line.evaluate(el => {
      const dot = el.querySelector('em')!.getBoundingClientRect()
      return el.contains(document.elementFromPoint(dot.left + dot.width * .4, dot.top + dot.height * .8))
    })
    expect(onTop, `Punto final a ${width} px`).toBe(true)
  }
})

test('portada, puntos de reparación y acceso al 3D', async ({page}) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('/')
  const next = page.getByRole('button', { name: 'Dispositivo siguiente' })
  await next.click()
  await page.getByRole('button', { name: 'Cambio de batería' }).click()
  await page.locator('.detail button.text-link').click()
  await expect(page.getByRole('combobox', { name: 'Dispositivo' })).toHaveValue('Móvil')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await next.click()
  await expect(page.getByRole('button', { name:'Mantenimiento' })).toBeVisible()
  await next.click()
  await page.getByRole('button', {name:'Drift del joystick'}).click()
  await page.getByRole('link',{name:'Ver despiece en 3D'}).click()
  await expect(page).toHaveURL(/#drift$/)
  const viewer = page.locator('.viewer')
  await expect(viewer).toHaveClass(/loaded/)
  await expect(viewer.getByRole('button',{name:'Mando completo'})).toHaveAttribute('aria-pressed','true')
  const canvas = viewer.locator('canvas')
  const before = await canvas.screenshot()
  await viewer.getByText('Montar',{exact:true}).click()
  await expect(viewer.getByText('Desmontar')).toBeVisible()
  const after = await canvas.screenshot()
  expect(before.equals(after)).toBeFalsy()
  await canvas.press('ArrowLeft')
  expect(after.equals(await canvas.screenshot())).toBeFalsy()
  await viewer.getByRole('button', { name:'Iniciar giro' }).click()
  await viewer.getByRole('button', { name:'Pausar giro' }).click()
  await page.getByRole('button',{name:'Reparar mi mando'}).click()
  await expect(page.getByRole('combobox', { name: 'Dispositivo' })).toHaveValue('Mando')
  expect(errors).toEqual([])
})

test('se puede revisar, editar y copiar la solicitud con el formato de cada canal',async ({page,context}) => {
  await context.grantPermissions(['clipboard-write','clipboard-read'])
  await page.goto('/#servicios')
  await page.getByRole('button',{name:/PC, portátiles y Mac/}).click()
  await page.locator('#servicios').getByRole('button',{name:'Pedir diagnóstico'}).click()
  const dialog = page.getByRole('dialog')
  const device = dialog.getByLabel('Dispositivo')
  await expect(device).toHaveValue('')
  await expect(device.locator('optgroup').first()).toHaveAttribute('label','PC, portátiles y Mac')
  await device.selectOption('Portátil')
  await dialog.getByLabel('Nombre').fill('Inés & José')
  await dialog.getByLabel('Teléfono').fill('  1   2  ')
  await dialog.getByLabel('Localidad').fill('Ciudad de prueba')
  await dialog.getByLabel('¿Qué le pasa?').fill('Pantalla al 50 % & sin imagen\n¿Cable USB-C + HDMI? #2')
  await dialog.getByText('Envío postal',{exact:true}).click()
  await expect(dialog.getByText(/confirme la dirección/)).toBeVisible()
  await dialog.getByText('Preparar solicitud').click()
  await expect(dialog.locator('input:invalid')).toHaveCount(1)
  await dialog.getByLabel('Teléfono').fill('+34 000 000 000')
  await dialog.getByText('Preparar solicitud').click()
  const summary = dialog.getByLabel('Resumen de la solicitud')
  await expect(summary).toHaveValue(/Entrega: Envío postal/)
  const whatsapp = dialog.getByRole('link',{name:'WhatsApp'})
  const mail = dialog.getByRole('link',{name:'Correo electrónico'})
  const env = loadEnv('production', process.cwd(), 'VITE_WORKSHOP_')
  expect(contacto.whatsapp).toMatch(/^[1-9]\d{6,14}$/)
  expect(contacto.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  const phone = (env.VITE_WORKSHOP_WHATSAPP?.trim() || contacto.whatsapp).replace(/\D/g, '')
  const recipient = env.VITE_WORKSHOP_EMAIL?.trim() || contacto.email
  await expect(dialog.getByText('Confirma el envío en la aplicación que elijas.')).toBeVisible()
  const verifyLinks = async () => {
    const url = new URL(await whatsapp.getAttribute('href') || '')
    expect(url.origin).toBe('https://wa.me')
    expect(url.pathname).toBe('/' + phone)
    const text = url.searchParams.get('text')!
    expect(text).toContain('*Dispositivo:* Portátil\n*Entrega:* ')
    expect(text).toContain('\n\n*Descripción de la avería*\nPantalla al 50 % & sin imagen\n¿Cable USB-C + HDMI? #2')
    expect(text).toContain('\n\n*Nombre:* Inés & José\n*Teléfono:* +34 000 000 000\n*Localidad:* Ciudad de prueba')
    expect(text.replaceAll('*', '')).toBe(await summary.inputValue())
    const email = new URL(await mail.getAttribute('href') || '')
    expect(email.protocol).toBe('mailto:')
    expect(decodeURIComponent(email.pathname)).toBe(recipient)
    expect(email.searchParams.get('subject')).toBe('Solicitud de diagnóstico · Portátil · Inés & José')
    expect(email.searchParams.get('body')).toBe((await summary.inputValue()).replace(/\n/g,'\r\n'))
  }
  await verifyLinks()
  await dialog.getByText('Editar datos').click()
  await expect(device).toHaveValue('Portátil')
  await dialog.getByText('En el taller',{exact:true}).click()
  await dialog.getByText('Preparar solicitud').click()
  await expect(summary).toHaveValue(/Entrega: En el taller/)
  await verifyLinks()
  await dialog.getByText('Copiar mensaje').click()
  await expect(dialog.getByText('Copiado')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await summary.inputValue())
})

test('el catálogo se limita a los trabajos indicados por el taller', async ({page}) => {
  await page.goto('/#servicios')
  const descriptions = page.locator('#servicios .service .expand p')
  await expect(descriptions).toHaveText([
    'Cambios de pantalla y batería, problemas de carga, cámaras y reparación de placas base.',
    'Mantenimiento, software, cambios de batería y pantalla, clonación y restauración de discos, mejoras y asistencia remota.',
    'Puertos HDMI y de carga, cambio de ventilador interno, drift del joystick, fallos al pulsar los botones, mods y mejoras.',
    'Soldadura, reparación de fuentes de alimentación, fusibles y componentes SMD.',
  ])
  await expect(page.locator('#drift')).not.toContainText(/instalamos|calibramos|soldamos|Hall|PS4|PS5|Xbox/i)
  await expect(page.locator('#faq')).not.toContainText(/sensor magnético|PS4|PS5|Xbox/i)
  await expect(page.locator('#faq')).toContainText('Pedir revisión')
})

test('el catálogo desglosa los mínimos por dispositivo y deja la electrónica a consultar', async ({page}) => {
  await page.goto('/#servicios')
  const catalog = page.locator('#servicios')
  const rows = catalog.locator('.service')
  await expect(rows).toHaveCount(4)
  await expect(rows.nth(0).locator('.rates')).toContainText('iPhone desde 35 €')
  await expect(rows.nth(0)).toContainText('Otros móviles según modelo')
  await expect(rows.nth(1).locator('.rates li')).toHaveText(['Portátiles y MacBook desde 35 €','Sobremesa desde 40 €'])
  await expect(rows.nth(2).locator('.rates li')).toHaveText(['Mandos desde 20 €','Consolas desde 30 €'])
  await expect(rows.nth(3)).not.toContainText('€')
  await catalog.getByRole('button',{name:/Electrónica general.*A consultar/}).click()
  await expect(rows.nth(3).locator('p')).toContainText('componentes SMD')
  await catalog.getByRole('button',{name:'Pedir diagnóstico'}).click()
  const device = page.getByRole('combobox',{name:'Dispositivo'})
  await expect(device).toHaveValue('Electrónica general')
  await expect(device.locator('optgroup').first()).toHaveAttribute('label','Electrónica general')
  await expect(device.locator('optgroup[label="Electrónica general"] option')).toHaveText(['Electrónica general'])
  await expect(device.locator('option').filter({ hasText: /^(Tablet|Otro)$/ })).toHaveCount(0)
  await expect(device.locator(':scope > option:not([disabled])')).toHaveCount(0)
  await expect(page.getByRole('radio',{name:'En remoto'})).toHaveCount(0)
})

test('la asistencia remota solo se ofrece para ordenadores y se restablece al cambiar de familia', async ({page}) => {
  await page.setViewportSize({width:320,height:740})
  await page.goto('/')
  await page.locator('header .contact').click()
  const dialog = page.getByRole('dialog')
  const device = dialog.getByLabel('Dispositivo')
  await device.selectOption('MacBook')
  await dialog.getByText('En remoto',{exact:true}).click()
  await dialog.getByLabel('Nombre').fill('Prueba')
  await dialog.getByLabel('Teléfono').fill('600000000')
  await dialog.getByLabel('Localidad',{exact:true}).fill('Ciudad de prueba')
  await dialog.getByLabel('¿Qué le pasa?').fill('Necesito ayuda con el software')
  await dialog.getByText('Preparar solicitud').click()
  await expect(dialog.getByLabel('Resumen de la solicitud')).toHaveValue(/Modalidad: Asistencia remota/)
  const whatsapp = new URL(await dialog.getByRole('link',{name:'WhatsApp'}).getAttribute('href') || '')
  expect(whatsapp.searchParams.get('text')).toContain('*Modalidad:* Asistencia remota')
  expect(whatsapp.searchParams.get('text')).not.toContain('Entrega:')
  await expect(dialog.getByRole('link')).toHaveCount(2)
  expect(await dialog.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0)
  await dialog.getByText('Editar datos').click()
  await device.selectOption('iPhone')
  await expect(dialog.getByRole('radio',{name:'En remoto'})).toHaveCount(0)
  await expect(dialog.getByRole('radio',{name:'En el taller'})).toBeChecked()
})

test('menú móvil, acordeones y alternativa a WebGL',async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  await page.addInitScript(() => { Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }) })
  await page.goto('/')
  await page.getByLabel('Abrir menú').click()
  await page.locator('nav a[href="#servicios"]').click()
  await expect(page.locator('nav')).not.toBeVisible()
  const phones = page.getByRole('button',{name:/Smartphones/})
  await phones.click()
  await expect(phones).toHaveAttribute('aria-expanded','false')
  await page.getByRole('button',{name:/Consolas y mandos/}).click()
  await page.getByRole('link',{name:'Ver en 3D'}).click()
  const fallback = page.locator('.viewer.static img')
  await expect(fallback).toBeVisible()
  await expect.poll(() => fallback.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await page.getByLabel('Abrir menú').click()
  await page.locator('nav a[href="#faq"]').click()
  const faq = page.getByRole('button',{name:/Cuánto tardáis/})
  await faq.click()
  await expect(faq).toHaveAttribute('aria-expanded','true')
  await expect(page.locator('#answer-1')).toContainText('24 a 48 horas')
})

test('el menú marca el destino correcto aunque Garantía y Dudas quepan en la última pantalla', async ({page}) => {
  await page.goto('/')
  for (const [width,height] of [[1280,1024],[1024,1366],[2560,1440]]) {
    await page.setViewportSize({width,height})
    for (const anchor of ['garantia','faq','garantia']) {
      const link = page.locator(`nav a[href="#${anchor}"]`)
      await link.click()
      await expect(page.locator('#' + anchor)).toBeInViewport()
      await expect(link).toHaveAttribute('aria-current','location')
    }
  }
})

test('todas las opciones del menú caben en un móvil horizontal', async ({page}) => {
  await page.setViewportSize({width:667,height:320})
  await page.goto('/')
  await page.getByLabel('Abrir menú').click()
  await expect(page.locator('nav a')).toHaveCount(7)
  for (const link of await page.locator('nav a').all()) await expect(link).toBeInViewport({ratio:1})
})

test('la garantía y los perfiles del taller están disponibles en móvil y escritorio', async ({page}) => {
  await page.goto('/')
  await expect(page.locator('#garantia h3')).toHaveText('Garantía en todas las reparaciones')
  await expect(page.locator('main')).not.toContainText(/por escrito|garantía a mano/i)
  await expect(page.locator('footer .brand img')).toHaveJSProperty('naturalWidth', 1254)
  const profiles = [
    ['Facebook', 'https://www.facebook.com/SmartEgoReparaciones'],
    ['Instagram', 'https://www.instagram.com/smartegoreparaciones/'],
    ['TikTok', 'https://www.tiktok.com/@smartegoreparaciones'],
  ]
  const list = page.getByRole('list', {name:'Redes sociales'})
  await expect(list.getByRole('link')).toHaveCount(profiles.length)
  for (const [name, url] of profiles) {
    const link = list.getByRole('link', {name})
    await expect(link).toHaveAttribute('href', url)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', /noopener/)
  }
  for (const width of [320,390,761,1280]) {
    await page.setViewportSize({width,height:800})
    await list.scrollIntoViewIfNeeded()
    for (const link of await list.getByRole('link').all()) {
      await expect(link).toBeInViewport({ratio:1})
      await link.click({trial:true})
    }
  }
})

test('el mapa y el botón abren la misma ubicación aproximada del taller', async ({page}) => {
  await page.goto('/#ubicacion')
  const section = page.getByRole('region', {name: /Dónde estamos/})
  await expect(section.getByText('Ubicación aproximada')).toBeVisible()
  await expect(section.locator('address')).toContainText('38760 Los Llanos de Aridane, La Palma')
  const links = section.getByRole('link', {name: /Google Maps/})
  await expect(links).toHaveCount(2)
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute('href', 'https://www.google.com/maps/search/?api=1&query=28.659868%2C-17.915386')
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', /noopener/)
  }
  const credits = section.getByRole('link', {name: /OpenStreetMap/})
  await expect(credits).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright')
  await section.locator('img').evaluate((img: HTMLImageElement) => img.decode())
  await expect(section.locator('.map-pin')).toHaveCSS('animation-name', 'none')
  for (const width of [320,390,760,768,1440,1980]) {
    await page.setViewportSize({width,height:840})
    await section.scrollIntoViewIfNeeded()
    // El SVG puede quedar en coordenadas fraccionarias al escalarse.
    await expect(section.locator('.map-pin')).toBeInViewport({ratio:0.999})
    await links.first().click({trial:true})
    await links.last().click({trial:true})
    await credits.click({trial:true})
  }
})

test('la cabecera usa el símbolo sin letras y los iconos cargan en sus tamaños previstos', async ({page}) => {
  await page.goto('/')
  const brand = page.getByRole('banner').getByRole('link', {name:'SmartEgo Reparaciones, inicio'})
  await expect(brand.locator('image')).toHaveAttribute('href', /logo1-.*\.jpeg$/)
  await expect(brand.locator('.brand-name > span')).toHaveText('SMARTEGO')
  await expect(brand.locator('.brand-name > span')).toHaveCSS('font-variation-settings', '"wdth" 80')
  await expect(brand.locator('.brand-name small')).toHaveText('REPARACIONES')
  for (const [rel, size] of [['icon',64],['apple-touch-icon',180]] as const) {
    const icon = page.locator(`link[rel="${rel}"]`)
    await expect(icon).toHaveAttribute('sizes', `${size}x${size}`)
    const {dimensions, corners, center} = await icon.evaluate(async (link: HTMLLinkElement) => {
      const img = new Image()
      img.src = link.href
      await img.decode()
      const canvas = document.createElement('canvas')
      const w = canvas.width = img.naturalWidth
      const h = canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const alpha = (x: number, y: number) => ctx.getImageData(x, y, 1, 1).data[3]
      return {
        dimensions: [w, h],
        corners: [alpha(0, 0), alpha(w-1, 0), alpha(0, h-1), alpha(w-1, h-1)],
        center: alpha(w/2, h/2),
      }
    })
    expect(dimensions).toEqual([size, size])
    expect(center).toBe(255)
    expect(corners).toEqual(Array(4).fill(rel === 'icon' ? 0 : 255))
  }
})

test('sin desbordamiento ni controles fuera de pantalla',async ({page}) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  for(const width of [320,356,360,375,390,391,430,600,760,768,890,891,900,1024,1031,1151,1280,1440,1920]) {
    await page.setViewportSize({width,height:840})
    const [pageWidth, right, left, brandGap] = await page.evaluate(() => {
      const area = document.querySelector('.actions')!.getBoundingClientRect()
      const brand = document.querySelector('header .brand')!.getBoundingClientRect()
      const nav = document.querySelector('header nav')!.getBoundingClientRect()
      const next = nav.width ? nav : document.querySelector('header .contact')!.getBoundingClientRect()
      return [document.body.scrollWidth, area.right, area.left, next.left - brand.right]
    })
    expect(pageWidth).toBe(width)
    expect(right).toBeLessThan(width)
    expect(left).toBeGreaterThan(0)
    expect(brandGap).toBeGreaterThan(0)
  }
})

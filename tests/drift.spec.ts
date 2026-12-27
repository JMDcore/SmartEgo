import { test, expect, type Page } from '@playwright/test'

// Only the browser input is replaced. Rendering, device switching, timing,
// sampling and form handoff all run in the production bundle.
type Pad = {index: number, id: string, axes: number[], mapping: string, connected: boolean}
declare global {
  interface Window { testPads: (Pad | null)[] }
}
const pad = (index = 1, axes = [0,0,0,0], mapping = 'standard'): Pad =>
  ({id: 'Mando ' + index, axes, mapping, index, connected: true})

async function connect(page: Page, initial: (Pad | null)[]) {
  await page.addInitScript(pads => {
    window.testPads = pads
    Object.defineProperty(navigator, 'getGamepads', {value: () => window.testPads})
  }, initial)
  await page.goto('/#test-drift')
  await expect(page.locator('.instrument')).toBeInViewport()
}
async function setAxes(page: Page, axes: number[], index = 1) {
  await page.evaluate(({axes, index}) => {
    const current = window.testPads[index]!
    current.axes.splice(0, current.axes.length, ...axes)
  }, {axes, index})
}

test('solo muestra datos al conectar y descarta el recorrido al medir en reposo', async ({page}) => {
  await connect(page, [null,null])
  const measure = page.getByRole('button', {name:'Medir en reposo'})
  const values = page.locator('.dial strong')
  await expect(values).toHaveText(['— %','— %'])
  await expect(measure).toBeDisabled()
  await page.evaluate(p => {
    window.testPads[p.index] = p
    dispatchEvent(new Event('gamepadconnected'))
  }, pad())
  await expect(values).toHaveText(['0,0 %','0,0 %'])
  await setAxes(page,[0,-1,0,0])
  await expect(values).toHaveText(['100,0 %','0,0 %'])
  await expect(page.locator('.test-controls p')).toContainText('derecho')
  await setAxes(page,[0,0,1,0])
  await expect(values).toHaveText(['0,0 %','100,0 %'])
  await expect(measure).toBeDisabled()
  await setAxes(page,[.12,-.16,.03,.04])
  await expect(values).toHaveText(['20,0 %','5,0 %'])
  await expect(page.locator('.axis-values').first()).toContainText('Y −0,160')
  await measure.click()
  const result = page.locator('.rest-result')
  await expect(result.locator('b')).toHaveText(['20,0 %','5,0 %'],{timeout:6500})
  await expect(result.locator('.outside')).toHaveCount(1)
  await page.getByRole('slider').press('End')
  await expect(result.locator('.outside')).toHaveCount(0)
  await expect(values).toHaveText(['20,0 %','5,0 %'])
  await setAxes(page,[0,0,.03,.04])
  await page.getByRole('button',{name:'Repetir prueba'}).click()
  await expect(result.locator('b')).toHaveText(['0,0 %','5,0 %'],{timeout:6500})
  await expect(result).toContainText('Antes 20,0 %')
  await page.getByRole('button',{name:'Pedir revisión'}).click()
  await expect(page.getByRole('combobox',{name:'Dispositivo'})).toHaveValue('Mando')
  await expect(page.getByLabel('¿Qué le pasa?')).toHaveValue(/Izquierdo 0,0 %.*Derecho 5,0 %/)
})

test('interrumpe al mover, al salir de la sección y al desconectar el mando', async ({page}) => {
  await connect(page, [null,pad(1,[1,0,0,1])])
  await expect(page.locator('.dial strong')).toHaveText(['100,0 %','100,0 %'])
  await setAxes(page,[0,0,0,0])
  const measure = page.getByRole('button',{name:'Medir en reposo'})
  await measure.click()
  await expect(page.getByText('Midiendo en reposo…')).toBeVisible()
  await setAxes(page,[.28,0,0,0])
  await expect(page.locator('.test-controls p')).toContainText('Movimiento amplio')
  await setAxes(page,[0,0,0,0])
  await measure.click()
  await page.evaluate(() => scrollTo(0,0))
  await expect(page.locator('.test-controls p')).toContainText('interrumpida')
  await page.locator('nav a[href="#test-drift"]').click()
  await measure.click()
  await page.evaluate(() => { window.testPads[1] = null })
  await expect(page.getByText('Esperando mando')).toBeVisible()
  await expect(measure).toBeDisabled()
  await expect(page.locator('.rest-result')).toHaveCount(0)
})

test('varios mandos, ejes personalizados y datos incompletos', async ({page}) => {
  await page.setViewportSize({width:360,height:800})
  await connect(page,[null,pad(1,[.1,0]),null,pad(3,[0,0,1,0,.8,0],'')])
  const selector = page.getByLabel('Seleccionar mando')
  await expect(page.locator('.test-controls p')).toContainText('cuatro ejes')
  await selector.selectOption('3')
  const confirm = page.getByRole('button',{name:'Confirmar ejes'})
  await page.getByLabel('X izquierdo').selectOption('2')
  await expect(confirm).toBeDisabled()
  await page.getByLabel('X derecho').selectOption('4')
  await expect(page.locator('.dial strong')).toHaveText(['100,0 %','80,0 %'])
  await confirm.click()
  await setAxes(page,[0,0,.05,0,.2,0],3)
  await expect(page.getByRole('button',{name:'Medir en reposo'})).toBeEnabled()
  await expect(page.locator('.dial strong')).toHaveText(['5,0 %','20,0 %'])
  expect(await page.evaluate(()=>document.body.scrollWidth)).toBe(360)
  await selector.selectOption('1')
  await expect(page.locator('.dial strong')).toHaveText(['— %','— %'])
  await expect(page.locator('.rest-result')).toHaveCount(0)
})

for (const blocked of [true,false]) {
  test(blocked ? 'acceso a mandos bloqueado' : 'navegador sin soporte',async ({page})=>{
    await page.addInitScript(deny=>Object.defineProperty(navigator,'getGamepads', {
      value: deny ? () => { throw new DOMException('Denied','SecurityError') } : undefined,
    }),blocked)
    await page.goto('/#test-drift')
    await expect(page.getByRole('alert')).toContainText(blocked ? 'bloqueado' : 'no permite leer mandos')
    await expect(page.locator('.dial')).toHaveCount(0)
  })
}

test('cambiar de dispositivo no mezcla muestras y conserva la zona de referencia', async ({page}) => {
  await connect(page,[pad(0,[.8,0,0,.8]),pad(1,[.1,0,.04,0])])
  const selector = page.getByLabel('Seleccionar mando')
  await expect(page.locator('.dial strong')).toHaveText(['80,0 %','80,0 %'])
  await setAxes(page,[0,0,0,0],0)
  await page.getByRole('slider').press('Home')
  await page.getByRole('button',{name:'Medir en reposo'}).click()
  await expect(page.getByText('Midiendo en reposo…')).toBeVisible()
  await selector.selectOption('1')
  await expect(page.locator('.dial strong')).toHaveText(['10,0 %','4,0 %'])
  await expect(page.locator('.test-controls p')).toContainText('Mueve ambos sticks')
  await expect(page.getByRole('slider')).toHaveValue('0')
  await expect(page.getByRole('button',{name:'Medir en reposo'})).toBeDisabled()
  await expect(page.locator('.rest-result')).toHaveCount(0)
})

test('los diales mantienen el límite exacto, recortan solo el dibujo y rechazan ejes inválidos', async ({page}) => {
  await page.setViewportSize({width:320,height:760})
  await connect(page, [null,pad(1,[1,-1,.4,0])])
  const values = page.locator('.dial strong')
  const measure = page.getByRole('button',{name:'Medir en reposo'})
  await expect(values).toHaveText(['141,4 %','40,0 %'])
  await expect(page.locator('.stick-guide .online')).toHaveCount(1)
  await expect(measure).toBeDisabled()
  const radius = await page.locator('.dial').first().locator('circle[cx]').last().evaluate(dot =>
    Math.hypot(Number(dot.getAttribute('cx')), Number(dot.getAttribute('cy'))))
  expect(radius).toBeCloseTo(85)
  await setAxes(page,[.06,.08,.101,0])
  await expect(values).toHaveText(['10,0 %','10,1 %'])
  await expect(page.locator('.dial.outside h3')).toHaveText('Derecho')
  await expect(measure).toBeEnabled()
  await setAxes(page,[0,0,1.1,0])
  await expect(page.locator('.test-controls p')).toContainText('lecturas válidas')
  await expect(values).toHaveText(['— %','— %'])
  await expect(page.locator('.stick-guide .online')).toHaveCount(0)
  await expect(measure).toBeDisabled()
  await setAxes(page,[0,0,0,0])
  await expect(values).toHaveText(['0,0 %','0,0 %'])
  expect(await page.evaluate(()=>document.body.scrollWidth)).toBe(320)
})

test('los aros siguen el muestreo y la media conserva desviaciones de signo contrario', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'})
  await connect(page,[null,pad(1,[1,0,0,-1])])
  const values = page.locator('.dial strong')
  await expect(values).toHaveText(['100,0 %','100,0 %'])
  await setAxes(page,[.09,0,0,-.08])
  await page.getByRole('button',{name:'Medir en reposo'}).click()
  const arcs = page.locator('.sample-progress')
  await expect(arcs).toHaveCount(2)
  await expect.poll(() => arcs.first().evaluate(el => Number(el.getAttribute('stroke-dashoffset')))).toBeLessThan(.65)
  await setAxes(page,[-.09,0,0,.08])
  await expect(page.locator('.axis-values').first()).toContainText('X −0,090')
  await expect(page.locator('.rest-result b')).toHaveText(['9,0 %','8,0 %'])
  await expect(arcs).toHaveCount(0)
  await expect(page.getByRole('button',{name:'Repetir prueba'})).toBeEnabled()
  await page.evaluate(() => { window.testPads[1] = null })
  await expect(page.locator('.rest-result')).toHaveCount(0)
  await expect(page.locator('.stick-guide .online')).toHaveCount(0)
  await expect(page.locator('.dial polyline[points]')).toHaveCount(0)
})

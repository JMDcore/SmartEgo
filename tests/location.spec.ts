import { test, expect, type Page } from '@playwright/test'

async function openForm(page: Page) {
  await page.goto('/')
  await page.locator('header .contact').click()
  const form = page.getByRole('dialog')
  return {
    form,
    code: form.getByLabel('Código postal'),
    town: form.getByLabel('Localidad', {exact: true}),
    device: form.getByRole('combobox', {name:'Dispositivo'}),
  }
}

test('el código conserva el cero inicial, permite correcciones y solo comparte la localidad revisada', async ({page}) => {
  const {form,code,town,device} = await openForm(page)
  await form.getByLabel('Nombre').fill('Prueba')
  await form.getByLabel('Teléfono').fill('600000000')
  await code.fill('08001')
  await expect(town).toHaveValue('Barcelona')
  await code.fill('1001')
  await expect(town).toHaveValue('')
  expect(await code.evaluate((el: HTMLInputElement) => el.validity.patternMismatch)).toBe(true)
  await code.fill('01001')
  await expect(town).toHaveValue('Vitoria-Gasteiz')
  await code.fill('28001')
  await expect(town).toHaveValue('Madrid')
  await town.fill('Localidad corregida')
  await device.selectOption('PC de sobremesa')
  await form.getByLabel('¿Qué le pasa?').fill('No arranca')
  await form.getByText('Preparar solicitud').click()
  const message = form.getByLabel('Resumen de la solicitud')
  await expect(message).toHaveValue(/Localidad: Localidad corregida/)
  await expect(message).not.toHaveValue(/28001|Madrid/)
  await form.getByText('Editar datos').click()
  await expect(code).toHaveValue('28001')
  await expect(town).toHaveValue('Localidad corregida')
  await expect(device).toHaveValue('PC de sobremesa')
})

test('permite elegir en códigos compartidos o escribir otra localidad', async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  const {form,code,town} = await openForm(page)
  await code.fill('01427')
  await expect(town.locator('option')).toHaveCount(4)
  await expect(town).toHaveValue('')
  await expect(town).toHaveJSProperty('required', true)
  await town.selectOption('Berberana')
  await expect(town).toHaveValue('Berberana')
  await form.getByRole('button',{name:'Escribir a mano'}).click()
  await town.fill('Mi pueblo')
  await form.getByRole('button',{name:'Ver lista'}).click()
  await expect(town).toHaveValue('')
  await code.fill('99999')
  await expect(form.locator('#postal-status')).toContainText('Código no encontrado')
  await town.fill('Otra localidad')
  await code.clear()
  await expect(town).toHaveValue('')
  await code.fill('08001')
  await expect(town).toHaveValue('Barcelona')
  for (const width of [320,361,390,768,1280]) {
    await page.setViewportSize({width,height:720})
    const [overflow, inset] = await form.evaluate(el => {
      const field = el.querySelector('select[name="device"]')!
      const icon = field.nextElementSibling!
      return [el.scrollWidth - el.clientWidth, field.getBoundingClientRect().right - icon.getBoundingClientRect().right]
    })
    expect(overflow).toBe(0)
    expect(inset).toBe(14)
  }
})

test('mantiene la entrada manual si el directorio no está disponible',async ({page})=>{
  await page.route('**/assets/spain-postal-codes-*.js', route => route.abort())
  const {form,code,town} = await openForm(page)
  await code.fill('28001')
  await expect(form.locator('#postal-status')).toContainText('Callejero no disponible')
  await town.fill('Madrid')
  await expect(town).toHaveValue('Madrid')
})

import asyncio,sys
sys.path.insert(0,'/home/claude/scripts')
from v2shot import setup
from playwright.async_api import async_playwright
OUT='/home/claude/shots/v22/'
async def shot(pg,name,sel='#akm-vDay'):
    H=await pg.evaluate("document.querySelector('%s').scrollHeight"%sel)
    await pg.set_viewport_size({'width':390,'height':max(844,H+20)}); await pg.wait_for_timeout(200)
    await pg.evaluate("document.activeElement&&document.activeElement.blur()")
    await pg.screenshot(path=OUT+name+'.png'); await pg.set_viewport_size({'width':390,'height':844})
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme=sys.argv[1] if len(sys.argv)>1 else 'dark')
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.set_default_timeout(5000)
    await setup(pg)
    D='#akm-vDay '
    await pg.click('[data-di="4"]'); await pg.click('#akm-editDay'); await pg.wait_for_timeout(300)
    await shot(pg,'t0')
    await pg.click(D+'[data-em="time"]')
    await pg.select_option(D+'#ed_h','1'); await pg.select_option(D+'#ed_m','30'); await pg.select_option(D+'#ed_pm','4'); await pg.select_option(D+'#ed_ps','31')
    await pg.click(D+'#tp_new'); await pg.wait_for_timeout(150); await shot(pg,'t-name')
    await pg.fill(D+'#tp_name','いつものコース'); await pg.click(D+'#tp_ok'); await pg.wait_for_timeout(150)
    await pg.select_option(D+'#ed_h','1'); await pg.select_option(D+'#ed_m','0'); await pg.select_option(D+'#ed_pm','5'); await pg.select_option(D+'#ed_ps','0')
    await pg.click(D+'#tp_new'); await pg.click(D+'#tp_ok'); await pg.wait_for_timeout(150)
    await pg.click(D+'[data-em="km"]'); await pg.fill(D+'#ed_km','12'); await pg.click(D+'#tp_new'); await pg.fill(D+'#tp_name','トレッドミル'); await pg.click(D+'#tp_ok'); await pg.wait_for_timeout(150)
    await pg.click(D+'[data-tp="0"]'); await pg.wait_for_timeout(150)
    await shot(pg,'t-list')
    await pg.click(D+'#ed_save'); await pg.wait_for_timeout(300)
    await pg.locator('#akm-vToday').screenshot(path=OUT+'card.png')
    await pg.click('[data-di="5"]'); await pg.click('#akm-editDay'); await pg.wait_for_timeout(300)
    await pg.click(D+'#tp_edit'); await pg.wait_for_timeout(150); await shot(pg,'t-edit')
    await pg.click(D+'[data-tup="2"]'); await pg.click(D+'[data-tdel="2"]'); await pg.wait_for_timeout(150); await pg.click('#akm-confirmYes'); await pg.wait_for_timeout(150)
    print('names',await pg.evaluate("JSON.parse(localStorage.getItem('2qmenu_v1')).tpls.map(t=>t.name)"))
    await pg.reload(); await pg.wait_for_timeout(400)
    await pg.click('[data-di="5"]'); await pg.click('#akm-editDay'); await pg.wait_for_timeout(300); await shot(pg,'t-reload')
    print('errors',errs); await b.close()
if __name__=='__main__': asyncio.run(main())

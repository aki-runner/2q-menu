import asyncio,sys
sys.path.insert(0,'/home/claude/scripts')
from v2shot import setup
from playwright.async_api import async_playwright
OUT='/home/claude/shots/v22/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme='dark')
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.set_default_timeout(5000)
    await setup(pg)
    D='#akm-vDay '
    # テンプレ2つ・木曜を書き換え
    await pg.click('[data-di="4"]'); await pg.click('#akm-editDay'); await pg.wait_for_timeout(300)
    await pg.click(D+'[data-em="time"]'); await pg.select_option(D+'#ed_h','1'); await pg.select_option(D+'#ed_m','30'); await pg.select_option(D+'#ed_pm','4'); await pg.select_option(D+'#ed_ps','31')
    await pg.click(D+'#tp_new'); await pg.fill(D+'#tp_name','いつものコース'); await pg.click(D+'#tp_ok')
    await pg.select_option(D+'#ed_h','1'); await pg.select_option(D+'#ed_m','0'); await pg.select_option(D+'#ed_pm','5'); await pg.select_option(D+'#ed_ps','0')
    await pg.click(D+'#tp_new'); await pg.fill(D+'#tp_name','短め'); await pg.click(D+'#tp_ok')
    await pg.click(D+'[data-tp="0"]'); await pg.click(D+'#ed_save'); await pg.wait_for_timeout(300)
    await pg.locator('#akm-vWeekSum').screenshot(path=OUT+'wsum-sp.png')
    await pg.set_viewport_size({'width':1280,'height':800}); await pg.wait_for_timeout(300)
    await pg.screenshot(path=OUT+'pc-main.png')
    await pg.click('#akm-openEdit'); await pg.wait_for_timeout(300)
    await pg.click('[data-acc="days"]'); await pg.wait_for_timeout(200)
    await pg.screenshot(path=OUT+'pc-week.png')
    await pg.click('#akm-closeEdit'); await pg.wait_for_timeout(200)
    await pg.click('[data-di="5"]'); await pg.click('#akm-editDay'); await pg.wait_for_timeout(300)
    await pg.screenshot(path=OUT+'pc-day.png')
    await pg.click('#akm-closeDay')
    await pg.set_viewport_size({'width':390,'height':844}); await pg.wait_for_timeout(200)
    await pg.click('#akm-editDay'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'sp-day.png')
    print('errors',errs); await b.close()
if __name__=='__main__': asyncio.run(main())

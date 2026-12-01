import asyncio,sys
sys.path.insert(0,'/home/claude/2q-menu/tools/shots')
from v2shot import setup
from playwright.async_api import async_playwright
OUT='/home/claude/shots/v24/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme='dark')
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await setup(pg)
    for _ in range(6): await pg.click('#akm-nextWeek'); await pg.wait_for_timeout(60)
    sec=pg.locator('#akm-tabPractice .v-sec').nth(1)
    await sec.screenshot(path=OUT+'closed.png')
    await pg.locator('[data-altt]').first.click(); await pg.wait_for_timeout(200)
    await sec.screenshot(path=OUT+'open.png')
    await pg.locator('[data-alt="q1"]:not(.on)').first.click(); await pg.wait_for_timeout(250)
    await sec.screenshot(path=OUT+'changed.png')
    await pg.click('.v-altback'); await pg.wait_for_timeout(250)
    print('back to rec:', await pg.locator('.v-altchg').count()==0)
    await pg.set_viewport_size({'width':1280,'height':900}); await pg.wait_for_timeout(300)
    await pg.evaluate("scrollTo(0,0)"); await pg.screenshot(path=OUT+'pc.png')
    print('errors',errs); await b.close()
if __name__=='__main__': asyncio.run(main())

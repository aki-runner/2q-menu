import asyncio,sys
sys.path.insert(0,'/home/claude/2q-menu/tools/shots')
from v2shot import setup
from playwright.async_api import async_playwright
OUT='/home/claude/shots/v23/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme='dark',has_touch=True,is_mobile=True)
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await setup(pg)
    await pg.click('#akm-editDay'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT+'sheet-day.png')
    # スワイプ（CDP でタッチ）
    cdp=await ctx.new_cdp_session(pg)
    async def swipe(x,y1,y2):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y1}]})
        for i in range(1,9):
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y1+(y2-y1)*i/8}]}); await pg.wait_for_timeout(16)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    box=await pg.locator('#akm-vDay .v-eh').bounding_box()
    await swipe(195,box['y']+20,box['y']+60); await pg.wait_for_timeout(300)
    print('small swipe still open:',await pg.evaluate("document.getElementById('akm-day').open"))
    await swipe(195,box['y']+20,box['y']+300); await pg.wait_for_timeout(400)
    print('big swipe closed:',not await pg.evaluate("document.getElementById('akm-day').open"))
    await pg.click('#akm-openEdit'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT+'sheet-week.png')
    await pg.mouse.click(195,30); await pg.wait_for_timeout(300)
    print('backdrop tap closed:',not await pg.evaluate("document.getElementById('akm-edit').open"))
    await pg.click('#akm-openEdit'); await pg.wait_for_timeout(300)
    box=await pg.locator('#akm-vEdit .v-eh').bounding_box(); await swipe(195,box['y']+20,box['y']+320); await pg.wait_for_timeout(400)
    print('week swipe closed:',not await pg.evaluate("document.getElementById('akm-edit').open"))
    print('errors',errs); await b.close()
if __name__=='__main__': asyncio.run(main())

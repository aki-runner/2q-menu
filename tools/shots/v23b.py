import asyncio,sys
sys.path.insert(0,'/home/claude/2q-menu/tools/shots')
from v2shot import setup
from playwright.async_api import async_playwright
OUT='/home/claude/shots/v23/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme='dark')
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await setup(pg)
    await pg.click('#akm-openEdit'); await pg.wait_for_timeout(300)
    H=await pg.evaluate("document.getElementById('akm-vEdit').scrollHeight")
    await pg.set_viewport_size({'width':390,'height':H}); await pg.wait_for_timeout(200)
    await pg.screenshot(path=OUT+'edit-open.png')
    print('errors',errs); await b.close()
if __name__=='__main__': asyncio.run(main())

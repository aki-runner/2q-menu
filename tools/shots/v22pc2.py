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
    await setup(pg)
    await pg.screenshot(path=OUT+'sp-top.png')
    await pg.set_viewport_size({'width':1280,'height':800}); await pg.wait_for_timeout(300)
    await pg.screenshot(path=OUT+'pc-main2.png')
    await pg.click('[data-go="set"]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'pc-set.png')
    await pg.click('[data-go="plan"]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'pc-plan.png')
    print('errors',errs); await b.close()
if __name__=='__main__': asyncio.run(main())

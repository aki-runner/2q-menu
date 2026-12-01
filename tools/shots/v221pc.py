import asyncio,sys
sys.path.insert(0,'/home/claude/2q-menu/tools/shots')
from v2shot import setup
from playwright.async_api import async_playwright
OUT='/home/claude/shots/v22/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for scheme in ['dark','light']:
      ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme=scheme)
      pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await setup(pg)
      await pg.screenshot(path=OUT+'sp-tabs-%s.png'%scheme)
      await pg.set_viewport_size({'width':1280,'height':800}); await pg.wait_for_timeout(300)
      await pg.screenshot(path=OUT+'pc-tabs-%s.png'%scheme)
      await pg.mouse.wheel(0,900); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'pc-tabs-scroll-%s.png'%scheme)
      await pg.click('[data-go="plan"]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'pc-tabs-plan-%s.png'%scheme)
      print(scheme,'errors',errs); await ctx.close()
    await b.close()
if __name__=='__main__': asyncio.run(main())

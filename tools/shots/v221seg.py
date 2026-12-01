import asyncio,sys
sys.path.insert(0,'/home/claude/2q-menu/tools/shots')
from v2shot import setup
from playwright.async_api import async_playwright
CASES=['E3.2-T2x2 - E3.2','E3.2-T1×5-E3.2','E2 (T1-休1分)x5 E2','E3.2-T3.2 2セット-E3.2','E15分-T20分-E10分','E3.2 T3.2 休2分 T3.2 E3.2','E3.2-T2x','abc']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':1280,'height':800},device_scale_factor=2,color_scheme='dark')
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await setup(pg)
    D='#akm-vDay '
    await pg.locator('[data-qe]').first.click(); await pg.wait_for_timeout(300)
    if await pg.locator(D+'#ed_seg').count()==0: await pg.click(D+'#ed_more')
    for c in CASES:
      await pg.fill(D+'#ed_seg',c); await pg.wait_for_timeout(80); print(c,'=>',await pg.text_content(D+'#ed_hint'))
    await pg.fill(D+'#ed_seg','E2 (T1-休1分)x5 E2'); await pg.click(D+'#ed_save'); await pg.wait_for_timeout(300)
    print('saved:',await pg.evaluate("[...document.querySelectorAll('#akm-vQs .v-qt')].map(e=>e.textContent).join(' | ')"), await pg.evaluate("[...document.querySelectorAll('#akm-vQs .v-bd')].map(e=>e.textContent).join(' | ')"))
    await pg.locator('[data-qe]').first.click(); await pg.wait_for_timeout(300)
    await pg.mouse.click(20,400); await pg.wait_for_timeout(200)
    print('closed by backdrop:',not await pg.evaluate("document.getElementById('akm-day').open"))
    await pg.click('#akm-openEdit'); await pg.wait_for_timeout(300); await pg.mouse.click(15,400); await pg.wait_for_timeout(200)
    print('week closed:',not await pg.evaluate("document.getElementById('akm-edit').open"))
    await pg.set_viewport_size({'width':390,'height':844}); await pg.click('#akm-openEdit'); await pg.wait_for_timeout(300); await pg.mouse.click(200,400); await pg.wait_for_timeout(200)
    print('sp stays open:',await pg.evaluate("document.getElementById('akm-edit').open"))
    print('errors',errs); await b.close()
if __name__=='__main__': asyncio.run(main())

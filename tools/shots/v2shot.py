import asyncio,sys
from playwright.async_api import async_playwright
OUT='/home/claude/shots/v2/'
async def setup(pg):
    await pg.route('**/*', lambda r: r.abort() if 'localhost' not in r.request.url else r.continue_())
    await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(400)
    await pg.fill('#akm-f_race','2027-03-14'); await pg.select_option('#akm-f_dist','21097.5')
    for u,v in [('h','1'),('m','32'),('s','0')]: await pg.select_option('.tsel[data-for="f_time"] [data-u="%s"]'%u,v)
    await pg.fill('#akm-f_peak','70'); await pg.fill('#akm-f_cp','260'); await pg.click('#akm-f_go'); await pg.wait_for_timeout(300)
    await pg.click('[data-go="set"]'); await pg.wait_for_timeout(200)
    await pg.fill('#akm-s_raceName','とくしまマラソン2027'); await pg.press('#akm-s_raceName','Tab')
    await pg.click('#akm-vdotDetails summary'); await pg.fill('#akm-s_vGoal','51'); await pg.press('#akm-s_vGoal','Tab')
    await pg.fill('#akm-s_wNow','64'); await pg.press('#akm-s_wNow','Tab'); await pg.fill('#akm-s_wGoal','60'); await pg.press('#akm-s_wGoal','Tab')
    await pg.click('[data-go="practice"]'); await pg.wait_for_timeout(300)
async def full(pg,name):
    H=await pg.evaluate('document.documentElement.scrollHeight')
    vp=pg.viewport_size
    await pg.set_viewport_size({'width':vp['width'],'height':H}); await pg.wait_for_timeout(150)
    await pg.screenshot(path=OUT+name+'.png'); await pg.set_viewport_size(vp)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme=sys.argv[1] if len(sys.argv)>1 else 'dark')
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.set_default_timeout(5000)
    await setup(pg)
    await pg.screenshot(path=OUT+'p-first.png'); await full(pg,'p-full')
    await pg.click('#akm-nextDay'); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+'p-other.png')
    await pg.click('#akm-vBack'); await pg.wait_for_timeout(200)
    await pg.click('[data-go="plan"]'); await pg.wait_for_timeout(300); await full(pg,'plan-full')
    await pg.click('[data-unit="%"]'); await pg.wait_for_timeout(200); await pg.locator('#akm-vChart').screenshot(path=OUT+'plan-pct.png')
    await pg.click('[data-unit="km"]'); await pg.wait_for_timeout(100)
    await pg.click('[data-go="practice"]'); await pg.wait_for_timeout(200)
    await pg.click('#akm-openEdit'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'e-closed.png')
    for a in ['km','q1','days']:
        await pg.click('[data-acc="%s"]'%a); await pg.wait_for_timeout(150)
    await pg.click('[data-day="3"]'); await pg.wait_for_timeout(150)
    H=await pg.evaluate("document.getElementById('akm-vEdit').scrollHeight")
    await pg.set_viewport_size({'width':390,'height':H}); await pg.wait_for_timeout(150); await pg.screenshot(path=OUT+'e-open.png'); await pg.set_viewport_size({'width':390,'height':844})
    await pg.click('#akm-resetWeek') if await pg.locator('#akm-resetWeek:not([disabled])').count() else None
    await pg.click('[data-pct="90"]'); await pg.wait_for_timeout(150)
    await pg.click('#akm-resetWeek'); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+'e-confirm.png')
    await pg.click('#akm-confirmYes'); await pg.wait_for_timeout(150)
    await pg.click('#akm-closeEdit'); await pg.wait_for_timeout(150)
    await pg.click('[data-go="set"]'); await pg.wait_for_timeout(200); await full(pg,'set-full')
    print('errors',errs); await b.close()
if __name__=="__main__": asyncio.run(main())

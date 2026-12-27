# Replay the original sequence up to the covered point, then add input and observation.
from pathlib import Path
s=Path('../review/tasks.py').read_text().replace('[(390,844),(1366,850)]','[(390,844)]')
s=s.replace("     if not pos or pos[2]!='c':",'''     if target=='Heysham to Penwortham':
      x,y=pos[:2]
      for step in ('original','dismiss tip','recenter'):
       if step=='dismiss tip':
        if p.locator('#hint button').is_visible():p.locator('#hint button').tap()
       if step=='recenter':
        p.evaluate("""()=>{let w=__W(),l=w.points.find(q=>q.name==='Heysham to Penwortham').data.line,a=l.parts.filter(p=>p.vis&&p.xz).sort((a,b)=>b.xz.length-a.xz.length)[0].xz,[x,z]=a[Math.floor(a.length/2)];w.select(null);w.flyTo(x,z,32,.75)}""");p.wait_for_timeout(1400)
        x,y=p.evaluate("""()=>{let q=__W().points.find(a=>a.name==='Heysham to Penwortham');return [q.x+6,q.y+3]}""")
       print(step,x,y,p.evaluate("([x,y])=>document.elementsFromPoint(x,y).map(e=>[e.tagName,e.id,e.className]).slice(0,6)",[x,y]),flush=True)
       p.evaluate('window.paint=true');p.wait_for_function('!window.paint',timeout=120000)
       p.screenshot(path='../review/'+step+'.jpg',quality=78)
       p.touchscreen.tap(x,y);p.wait_for_timeout(350)
       if p.locator('#nearby').is_visible():
        if p.locator('#nearby [aria-expanded]').count():p.locator('#nearby [aria-expanded]').tap()
        row=p.locator('#nearby > button').filter(has_text=target)
        if row.count():row.first.tap()
        else:p.keyboard.press('Escape')
       p.wait_for_timeout(400)
       print('visible card',p.evaluate("""()=>{let s=__W().selected;return [!document.querySelector('#card').hidden,s?.name||s?.[0]||(s?.a?.name+' to '+s?.b?.name)]}"""),flush=True)
       p.screenshot(path='../review/'+step+'-card.jpg',quality=78)
      b.close();sys.exit()
     if not pos or pos[2]!='c':''')
exec(compile(s,'tasks.py','exec'))

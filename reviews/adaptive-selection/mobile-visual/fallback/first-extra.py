act("document.querySelector('#pinToggle').click()")
p.tap('#nearer');wait(800);snap('plus')
c=p.context.new_cdp_session(p)
for i in range(7):
 c.send('Input.dispatchTouchEvent',dict(type='touchStart' if not i else 'touchMove',touchPoints=[dict(x=170+10*i,y=370)]))
c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]));wait(500);snap('pan')
p.tap('#layersBtn');wait(400);p.tap('.chip[data-t=gas]');snap('gas');p.tap('.chip[data-t=gas]');p.keyboard.press('Escape');wait(600)
p.tap('#qBtn');p.fill('#q','Drax');wait(500);snap('search');p.keyboard.press('Enter');wait(1000);snap('found')

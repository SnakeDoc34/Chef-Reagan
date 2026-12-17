export const width = 880
export const height = 530

export const flavors = [
  {name:'Vanilla', light:'#fff9df', mid:'#ffc477', dark:'#bc603e'},
  {name:'Berry', light:'#ffe0ed', mid:'#ff87b9', dark:'#bc4277'},
  {name:'Cocoa', light:'#f5c398', mid:'#c58259', dark:'#733a44'},
]

export const icings = [
  {name:'Pink', light:'#ffe2ef', mid:'#ff79b3', dark:'#bc3b7c'},
  {name:'Lavender', light:'#f0dfff', mid:'#ba8dff', dark:'#7041b4'},
  {name:'Vanilla', light:'#ffffff', mid:'#fff1bd', dark:'#d69454'},
  {name:'Mint', light:'#e0fff5', mid:'#8aeac7', dark:'#388d83'},
]

export const toppings = [
  {name:'Strawberry', icon:'🍓'}, {name:'Gold star', icon:'⭐'},
  {name:'Blueberries', icon:'🫐'}, {name:'Sugar flower', icon:'🌸'},
  {name:'Sprinkles', icon:'🎉'},
]

function gradient(ctx, x, y, endX, endY, ...colors) {
  const fill = ctx.createLinearGradient(x,y,endX,endY)
  colors.forEach((color,index)=>fill.addColorStop(index/(colors.length-1),color))
  return fill
}

function shape(ctx, fill, draw, stroke, lineWidth = 2) {
  ctx.beginPath()
  draw(ctx)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = lineWidth
    ctx.stroke()
  }
}

function oval(ctx, x, y, rx, ry, fill, stroke, lineWidth) {
  shape(ctx,fill,p=>p.ellipse(x,y,rx,ry,0,0,Math.PI*2),stroke,lineWidth)
}

function box(ctx,x,y,w,h,r,fill,stroke,lineWidth) {
  shape(ctx,fill,p=>p.roundRect(x,y,w,h,r),stroke,lineWidth)
}

function line(ctx,color,lineWidth,draw) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  shape(ctx,null,draw,color,lineWidth)
}

function star(ctx,x,y,r,fill,points=4) {
  shape(ctx,fill,p=>{
    for (let i=0;i<points*2;i++) {
      const angle = i*Math.PI/points-Math.PI/2
      const arm = i%2 ? r*.33 : r
      const px = x+Math.cos(angle)*arm
      const py = y+Math.sin(angle)*arm
      if (i===0) p.moveTo(px,py)
      else p.lineTo(px,py)
    }
    p.closePath()
  })
}

function scatter(count,draw) {
  for (let i=1;i<=count;i++) {
    draw((i*0.6180339887)%1,(i*0.7548776662)%1,i)
  }
}

function counter(ctx) {
  const light = ctx.createRadialGradient(441,199,30,440,255,560)
  light.addColorStop(0,'#5e477d')
  light.addColorStop(.54,'#332956')
  light.addColorStop(1,'#191a38')
  ctx.fillStyle = light
  ctx.fillRect(0,0,width,height)
  scatter(68,(u,v,i)=>{
    const x = 22+836*u
    const y = 10+500*v
    if (Math.abs(x-440)<270 && y>75 && y<430) return
    if (i%6===0) star(ctx,x,y,5+i%8,'#fadc99df')
    else oval(ctx,x,y,1+i%3*.48,1+i%3*.48,i%4?'#fff0bf65':'#f4b7f394')
  })
  for (const x of [121,759]) {
    line(ctx,'#f3c98d44',1.5,p=>{p.moveTo(x,9);p.lineTo(x,82)})
    star(ctx,x,91,13,'#f6ca90b0')
    oval(ctx,x,54,2.8,2.8,'#fff2c8')
  }
  line(ctx,'#f9d7a351',2,p=>{p.moveTo(18,464);p.quadraticCurveTo(440,535,862,464)})
  line(ctx,'#e9bbfa34',1,p=>{p.moveTo(18,478);p.quadraticCurveTo(440,548,862,478)})
  oval(ctx,440,409,330,84,'#150e3066')
  oval(ctx,440,393,323,91,gradient(ctx,302,349,534,467,'#5a314e','#dd9b6a','#f1bd84','#6b395d'))
  oval(ctx,440,378,322,90,gradient(ctx,244,311,582,446,'#fff5d6','#f5c9ba','#c08bb3'),'#ffedc1',3)
  oval(ctx,440,376,301,74,gradient(ctx,292,314,566,436,'#e8c0c5','#ffe5d6','#d6a6c4'),'#ad687c77',2)
  const shadow = ctx.createRadialGradient(440,373,39,440,373,236)
  shadow.addColorStop(0,'#55265273')
  shadow.addColorStop(1,'#55265200')
  oval(ctx,440,375,236,48,shadow)
  for (const x of [176,704]) {
    star(ctx,x,378,13,'#a24f7d65')
    star(ctx,x,377,10,'#fff1cf')
    oval(ctx,x+(x<440?22:-22),377,3.5,2,'#9d5d89')
  }
}

function pancakes(ctx,f) {
  for (let i=0;i<4;i++) {
    const y=346-i*38
    const r=197-i*5
    oval(ctx,440,y+12,r,50,gradient(ctx,440,y-37,440,y+65,'#a85b39','#ca7a46','#713751'))
    oval(ctx,440,y,r,51,gradient(ctx,440,y-48,440,y+42,'#ffd085','#efa35a','#d17a47'),'#e4a36a',2)
    oval(ctx,440,y-2,r-20,40,gradient(ctx,440,y-45,440,y+35,'#ffe3a3','#f3b575','#e89652'))
    line(ctx,'#ffe7ab7d',4,p=>{p.moveTo(440-r+27,y+13);p.bezierCurveTo(380,y+43,534,y+43,440+r-19,y+9)})
    scatter(36,(u,v,j)=>{
      const a=v*Math.PI*2
      oval(ctx,440+Math.cos(a)*(r-13)*Math.sqrt(u),y+Math.sin(a)*36*Math.sqrt(u),2+j%3,1+j%2,j%3?'#af573735':'#ffe6b27c')
    })
  }
  const syrup = p=>{
    p.moveTo(283,229)
    p.bezierCurveTo(278,184,581,167,605,223)
    p.bezierCurveTo(626,250,575,251,568,277)
    p.bezierCurveTo(557,310,533,296,532,274)
    p.bezierCurveTo(532,260,507,271,489,269)
    p.bezierCurveTo(464,267,482,321,454,320)
    p.bezierCurveTo(430,319,450,276,414,274)
    p.bezierCurveTo(386,272,391,296,371,294)
    p.bezierCurveTo(354,292,368,265,339,260)
    p.bezierCurveTo(302,251,281,254,283,229)
    p.closePath()
  }
  shape(ctx,gradient(ctx,357,177,481,317,f.light,f.mid,f.dark),syrup)
  line(ctx,'#ffffff95',4,p=>{p.moveTo(312,221);p.bezierCurveTo(351,185,504,181,562,204)})
  line(ctx,'#ffffff51',3,p=>{p.moveTo(446,293);p.quadraticCurveTo(446,306,454,310)})
}

function cupcake(ctx,f) {
  const wrapper = p=>{
    p.moveTo(283,259);p.quadraticCurveTo(439,216,597,259)
    p.lineTo(564,371);p.quadraticCurveTo(443,428,316,372);p.closePath()
  }
  shape(ctx,gradient(ctx,286,265,598,376,'#522e71','#c473aa','#f0a6c3','#744077'),wrapper,'#66315c',3)
  for(let i=0;i<15;i++) {
    const x=294+i*21
    const end=325+i*16.4
    const y=377+24*Math.sin(i*Math.PI/14)
    line(ctx,i%2?'#ffe7d87a':'#572a675e',i%2?3:6,p=>{p.moveTo(x,257);p.quadraticCurveTo((x+end)/2,y-40,end,y)})
  }
  oval(ctx,440,257,162,45,gradient(ctx,440,212,440,298,'#fff0a7','#d58d46','#92513e'))
  for(let i=0;i<4;i++) {
    const y=243-i*38
    const r=171-i*37
    const swirl = p=>{
      p.moveTo(441-r,y+24)
      p.bezierCurveTo(422-r,y-11,400-r*.75,y-31,426-r*.58,y-34)
      p.bezierCurveTo(435,y-62,566,y-44,440+r-12,y-7)
      p.bezierCurveTo(473+r,y+19,429+r,y+42,440+r*.47,y+44)
      p.bezierCurveTo(428,y+58,454-r,y+58,441-r,y+24)
      p.closePath()
    }
    shape(ctx,gradient(ctx,390,y-40,456,y+56,f.light,f.mid,f.dark),swirl)
    line(ctx,'#ffffff90',5,p=>{p.moveTo(448-r*.81,y+9);p.bezierCurveTo(421-r*.42,y-12,458,y-28,462+r*.38,y-12)})
    line(ctx,'#ffffff37',3,p=>{p.moveTo(452-r*.85,y+24);p.quadraticCurveTo(450,y+49,439+r*.74,y+29)})
  }
  star(ctx,520,125,11,'#fff7d3e0')
}

function smoothie(ctx,f) {
  line(ctx,'#8f477a',22,p=>{p.moveTo(500,197);p.lineTo(544,105);p.lineTo(592,86)})
  line(ctx,'#ffc9e4',16,p=>{p.moveTo(500,195);p.lineTo(544,105);p.lineTo(592,86)})
  for(let i=0;i<4;i++){
    line(ctx,'#c54f8c',5,p=>{p.moveTo(521+i*6,139-i*12);p.lineTo(532+i*6,145-i*12)})
  }
  const glass = p=>{
    p.moveTo(305,183);p.bezierCurveTo(328,254,336,339,347,373)
    p.bezierCurveTo(362,411,518,411,533,373)
    p.bezierCurveTo(547,335,554,238,575,183);p.closePath()
  }
  shape(ctx,gradient(ctx,310,205,570,356,'#fff1ef',f.light,f.mid,f.dark,'#d687b6'),glass,'#ffe8f0',4)
  ctx.save()
  ctx.beginPath()
  glass(ctx)
  ctx.clip()
  for(let i=0;i<3;i++){
    const y=222+i*52
    shape(ctx,i%2?'#fff3e43a':'#74186a2c',p=>{
      p.moveTo(320,y);p.bezierCurveTo(422,y+42,500,y-25,560,y+5)
      p.lineTo(560,y+26);p.bezierCurveTo(493,y+1,406,y+56,320,y+24);p.closePath()
    })
  }
  scatter(39,(u,v,i)=>oval(ctx,322+236*u,194+191*v,2+i%4,2+i%4,i%2?'#fff5df75':'#86397046'))
  line(ctx,'#ffffff95',7,p=>{p.moveTo(333,212);p.quadraticCurveTo(353,295,362,352)})
  ctx.restore()
  oval(ctx,440,182,135,46,gradient(ctx,341,143,490,221,f.light,'#fff4ec',f.mid),'#fff7f1',4)
  oval(ctx,440,178,116,32,gradient(ctx,371,141,488,208,f.mid,f.light,f.mid))
  line(ctx,'#ffffffe0',4,p=>{p.moveTo(361,178);p.bezierCurveTo(394,151,504,154,518,179);p.quadraticCurveTo(482,196,424,182)})
  star(ctx,441,296,27,'#fff2bc')
  star(ctx,444,293,16,'#fff9df')
  oval(ctx,440,384,64,6,'#fff6ffd1')
}

function castle(ctx,f) {
  function tower(x,y,w,h) {
    const bottom=y+h
    box(ctx,x,y+34,w,h-34,14,gradient(ctx,x,y,x+w,bottom,'#ffd295','#c37c58','#8d4950'),'#753e46',3)
    scatter(42,(u,v,i)=>{
      oval(ctx,x+8+u*(w-16),y+45+v*(h-57),1+i%3,1+i%2,i%3?'#773b404e':'#ffe0a67a')
    })
    const roof = p=>{
      p.moveTo(x-6,y+48);p.lineTo(x-6,y+21);p.quadraticCurveTo(x-6,y+12,x+4,y+12)
      for(let i=0;i<3;i++) {
        const a=x+4+i*w/3
        p.lineTo(a,y+4);p.quadraticCurveTo(a,y-2,a+7,y-2)
        p.lineTo(a+w/5-7,y-2);p.quadraticCurveTo(a+w/5,y-2,a+w/5,y+5)
        p.lineTo(a+w/5,y+12);p.lineTo(a+w/3,y+12)
      }
      p.lineTo(x+w+6,y+48);p.quadraticCurveTo(x+w*.75,y+64,x+w*.5,y+51)
      p.quadraticCurveTo(x+w*.2,y+61,x-6,y+48);p.closePath()
    }
    shape(ctx,gradient(ctx,x,y,x+w,y+55,f.light,f.mid,f.dark),roof,'#9a5360',2)
    line(ctx,'#fff1d3b6',4,p=>{p.moveTo(x+2,y+27);p.lineTo(x+w-5,y+27)})
    const mid=x+w/2
    box(ctx,mid-14,y+73,28,41,[13,13,5,5],'#713956','#ffd298',3)
    line(ctx,'#fff0acb0',2,p=>{p.moveTo(mid,y+80);p.lineTo(mid,y+108)})
    line(ctx,'#fff0acb0',2,p=>{p.moveTo(mid-8,y+95);p.lineTo(mid+8,y+95)})
    line(ctx,'#fff1c5b6',4,p=>{p.moveTo(x+11,bottom-12);p.lineTo(x+w-11,bottom-12)})
  }
  tower(353,113,174,275)
  tower(260,186,103,202)
  tower(517,186,103,202)
  box(ctx,351,256,178,133,14,gradient(ctx,351,257,529,398,'#f8bb82','#ba6953'),'#88434d',3)
  box(ctx,400,292,80,96,[39,39,5,5],gradient(ctx,400,302,480,383,'#874654','#472c55'),'#fff0ba',6)
  for(let i=0;i<3;i++) line(ctx,'#ffdfaa5c',3,p=>{p.moveTo(418+i*16,331);p.lineTo(418+i*16,381)})
  for(const x of [372,509]){
    oval(ctx,x,271,7,7,'#fff5da')
    oval(ctx,x,322,5,6,'#f5c1bd')
    oval(ctx,x,351,5,6,'#f5c1bd')
  }
  line(ctx,'#ffdfa2',4,p=>{p.moveTo(442,113);p.lineTo(442,68)})
  shape(ctx,f.mid,p=>{
    p.moveTo(444,69);p.quadraticCurveTo(474,59,500,74)
    p.lineTo(477,82);p.lineTo(496,91);p.quadraticCurveTo(471,80,444,89);p.closePath()
  })
  star(ctx,477,75,5,'#fff2c7')
}

export function paintBase(ctx,dish,flavor) {
  counter(ctx)
  const painters = [pancakes,cupcake,smoothie,castle]
  painters[dish](ctx,flavors[flavor])
}

function pipe(ctx,{points,color}) {
  const {light,mid,dark}=icings[color]
  const [start]=points
  for(const [offset,r,ink] of [[5,24,'#4a234761'],[2,23,dark],[0,19,mid],[-4,7,light]]) {
    if(points.length===1) {
      oval(ctx,start.x,start.y+offset,r/2,r/2,ink)
      continue
    }
    line(ctx,ink,r,p=>{
      p.moveTo(start.x,start.y+offset)
      for(let i=1;i<points.length-1;i++) {
        const a=points[i],b=points[i+1]
        p.quadraticCurveTo(a.x,a.y+offset,(a.x+b.x)/2,(a.y+b.y)/2+offset)
      }
      const end=points.at(-1)
      p.lineTo(end.x,end.y+offset)
    })
  }
}

function stamp(ctx,{points,color}) {
  const [{x,y}]=points
  ctx.save()
  ctx.translate(x,y)
  if(color===0) {
    shape(ctx,gradient(ctx,-12,-17,18,20,'#ff9f9e','#ef476a','#9d245a'),p=>{
      p.moveTo(0,-13);p.bezierCurveTo(-26,-25,-29,0,-5,19)
      p.bezierCurveTo(2,26,6,22,13,14);p.bezierCurveTo(33,-10,17,-24,0,-13);p.closePath()
    },'#ffd2cb',2)
    line(ctx,'#34876a',4,p=>{p.moveTo(-10,-18);p.lineTo(1,-12);p.lineTo(12,-19);p.moveTo(1,-12);p.lineTo(2,-23)})
    scatter(11,(u,v)=>oval(ctx,-13+26*u,-9+22*v,1.3,2,'#ffe2a7'))
  } else if(color===1) {
    star(ctx,0,3,25,'#9b5376',5)
    star(ctx,0,0,25,gradient(ctx,-9,-17,13,22,'#fffbd7','#ffd35b','#d99233'),5)
    star(ctx,-2,-2,12,'#fff4b9',5)
  } else if(color===2) {
    for(const [a,b] of [[-12,3],[12,5],[0,-10]]) {
      oval(ctx,a,b+3,11,11,'#492b6a')
      oval(ctx,a,b,11,11,gradient(ctx,a-7,b-7,a+8,b+9,'#ccdbff','#8186de','#514386'))
      star(ctx,a-2,b-2,4,'#f3e9ff')
    }
  } else if(color===3) {
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3
      oval(ctx,Math.cos(a)*12,Math.sin(a)*12,10,10,gradient(ctx,-15,-14,18,18,'#fff5f6','#ffbddc','#e574ac'),'#ffd3e5',1)
    }
    oval(ctx,0,0,7,7,'#ffe589')
    oval(ctx,-2,-2,3,3,'#fff8dc')
  } else {
    const colors=['#ff94c9','#f9efad','#8ce6db','#cea3ff']
    scatter(12,(u,v,i)=>{
      const a=u*Math.PI*2,r=5+24*v
      const x=Math.cos(a)*r,y=Math.sin(a)*r
      line(ctx,'#5524477a',5,p=>{p.moveTo(x,y+2);p.lineTo(x+6*Math.cos(i),y+2+6*Math.sin(i))})
      line(ctx,colors[i%4],4,p=>{p.moveTo(x,y);p.lineTo(x+6*Math.cos(i),y+6*Math.sin(i))})
    })
  }
  ctx.restore()
}

export function paintTreat(ctx,base,marks) {
  ctx.drawImage(base,0,0)
  for(const mark of marks) {
    if(mark.kind==='icing') pipe(ctx,mark)
    else stamp(ctx,mark)
  }
}

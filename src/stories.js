const foods=['cookies','berries','muffins','pears','rolls','plums','waffles','peaches','pies','cherries','cupcakes','apples','buns','carrots','bagels','cakes','pretzels','grapes','donuts','tarts']
const icons=['🍪','🍓','🧁','🍐','🥐','🫐','🧇','🍑','🥧','🍒','🧁','🍎','🥯','🥕','🥯','🍰','🥨','🍇','🍩','🥧']
export const stories=[]
for(let i=0;i<20;i++){
 let total=i<5?6+i:11+((i-5)*3%10), b=2+((Math.floor(i/5)+i)%(total-3)),a=total-b
 for(let j=0;j<6;j++){
 let index=(i+j*3)%20,food=foods[index],who=['Pip','Rose','Maple','Nova','Luna'][(i+j)%5]
 let [title,n,reason,eq,model]=[
 [who+' has '+a+' '+food+'. I have '+b+'. How many do we have together?',total,'Put both batches together. Start at '+a+' and count up '+b+'.',a+' + '+b+' = '+total,'join'],
 ['We had '+total+' '+food+'. '+who+' sold '+b+'. How many are left?',a,'Start with all '+total+'. Cross out the '+b+' that were sold. Count what stayed.',total+' − '+b+' = '+a,'take'],
 ['The tray holds '+total+' '+food+'. We have '+a+'. How many more will fill it?',b,'Count the empty spaces from '+a+' up to '+total+'.',a+' + '+b+' = '+total,'missing'],
 [who+' has '+total+' '+food+'. I have '+a+'. How many more does '+who+' have than I do?',b,'Match one from each row. Count only the extras in the longer row.',total+' − '+a+' = '+b,'compare'],
 [who+' gave away '+b+' '+food+' and has '+a+' left. How many were there at the start?',total,'Put the ones given away back with the ones still here.',a+' + '+b+' = '+total,'join'],
 ['We had '+total+' '+food+'. We gave away '+b+', then got 1 back. How many are here now?',a+1,'First take away '+b+'. That leaves '+a+'. Now count up one.',total+' − '+b+' + 1 = '+(a+1),'two']
 ][j]
 const choices=[n,...new Set([a,b,total,n+1,n-1,n+2,n+3,n-2,n-3].filter(x=>x!==n&&x>=0&&x<=20))].slice(0,4).map(String)
 stories.push({title,answer:String(n),choices,hint:reason+' The answer is '+n+' '+food+'.',type:'math',skill:['Joining','Taking away','Missing part','Comparing','Finding the start','Two steps'][j],eq,model,a,b,total,icon:icons[index],say:title})
 }
}

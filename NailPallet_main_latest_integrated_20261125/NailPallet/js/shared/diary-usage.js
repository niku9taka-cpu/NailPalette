const diaryUsage = item => item.used||{gels:(item.colors||[]).map((i,pos)=>[i,item.photo==='manicure.webp'&&pos===0?2:1]),recipes:[],parts:[]};

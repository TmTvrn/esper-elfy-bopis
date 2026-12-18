// Editorial copy and the two inks for each of the nine travel cards.
export const places=[
 ['luna-descent','The Luna Line','Last approach','The conductor rang the landing bell twice. The whole platform turned to catch us.','#183253','#a2342a','West airship platform'],
 ['starfall-span','Starfall Pass','The falling river','A drop slipped off my sleeve and fell all the way up to the gold star.','#28254f','#196674','The turning arch'],
 ['parcel-regatta','Pickup Arcade','Curbside regatta','My parcel came in third by a ribbon. The little yellow car insisted on a victory lap.','#364453','#a03925','Pickup bay 03'],
 ['post-rush','Star Post','The midnight mail','All the letters for tomorrow ride the outside rail. I sent this one the long way.','#102e4b','#9e3839','Checkout'],
 ['noon-lantern','Lantern Lift','Above the cloud shelf','The third floor had drifted out to sea. We caught up with it just after lunch.','#502b4a','#956022','The lift gate'],
 ['picnic-geysers','Chimepuff Picnic','Whistle country','We waited for the third whistle to pour. The hillside sang right back into the cups.','#533443','#286762','Picnic terrace'],
 ['steam-garden','Pearl Pond','The singing springs','I left my tune in the steam. A lantern hummed it back to me on the way out.','#2e3c5b','#ad4646','The spring arch'],
 ['crew-eclipse','Comet Café','Off the clock','The booths face yesterday. Sit at the counter if you want to see where we are going.','#2b304a','#ab3b21','Crew lounge'],
 ['ropeway','Receiving','Parcel skyway','The last cabin brings the clouds back down. They use them to wrap the breakables.','#143f4e','#b03c29','Receiving aisle']
].map(([slug,place,title,note,ink,spot,mount],i)=>({slug,place,title,note,ink,spot,mount,i}))

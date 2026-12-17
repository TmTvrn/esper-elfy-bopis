const {orders,steps,snapshot} = Pickup
const $ = id => document.getElementById(id)
let order = orders[1]
let moment = steps.indexOf('Arrived')
let focusTag = null

// Both views read the same frozen moment. Exploring the UI never advances a job.
function describe(step,units) {
  const pending = units.find(u=>u.place==='bench')
  const parked = units.find(u=>u.slot===u.place)
  const atBay = 'Bay '+order.bay
  switch (step) {
    case 'Packed': return [
      'From tote to labels',
      `Tote ${order.tote} carried the picks. Each bag or loose box now has its own label. The tote can go back to the floor.`,
      'Pack summary','Labels printed','No storage location yet'
    ]
    case 'Staging': return [
      'Location first, then the label',
      `The shelf address ${units[0].slot} is paired with ${units[0].tag}. ` + (pending ? `${pending.tag} is still on the bench and needs a ${pending.zone.toLowerCase()} location.` : 'All labels have a home. The staging summary is ready for review.'),
      'Stage order', pending ? 'Location needed' : 'All locations linked',
      pending ? `${pending.zone} location → ${pending.tag}` : 'Ready for staging review'
    ]
    case 'Ready': return [
      'Ready for pickup',
      units.length===1 ? 'All three toys share one label. The dry shelf holds the bag until the customer checks in.' : 'Every label now has a location. The whole order can appear as ready even when its pieces are stored apart.',
      'In storage','Staging complete','Awaiting arrival'
    ]
    case 'Nearby': return [
      'Approaching the store',
      'The handheld previews the storage list. A nearby signal leaves everything in place until the customer checks in.',
      'Arriving soon','Nearby','No bay assigned'
    ]
    case 'Arrived': return [
      'Checked in at '+atBay,
      order.id===4473 ? 'One order, three locations. The toy stays on a dry shelf, the juice in the fridge and the ice pop in the freezer.' :
      order.id===4474 ? 'The ride-on car has a loose label. It waits on the low shelf, separate from the bagged Canal Lock Set.' :
      'Rill’s Bubble Boat, Canal Lock Set and Dinosaur Museum Set travel together. A03 is the shelf address. B01 identifies the bag.',
      'Retrieve order',atBay+' · '+order.vehicle,'Customer checked in'
    ]
    case 'Retrieving': return [
      'From shelf to cart',
      `${units[0].tag} is on the orange cart. ` + (parked ? `${parked.tag} is still at ${parked.slot}. A different label would leave the count unchanged.` : 'There are no other labels on this order.'),
      'Retrieve order',atBay+' · '+order.vehicle,parked ? 'Remaining labels in storage' : 'All labels accounted for'
    ]
    case 'On cart': return [
      'Together on the cart',
      `The storage space is free again. The cart carries only ${order.name}’s order through the center doors to ${atBay}.`,
      'Carryout',atBay+' · '+order.vehicle,'All labels accounted for'
    ]
    case 'At bay': return [
      'Outside at '+atBay,
      `The cart is beside the ${order.vehicle.toLowerCase()}. The bay and vehicle help locate the customer. Verification is still pending.`,
      'At the vehicle',atBay+' · '+order.vehicle,'Awaiting verification'
    ]
    case 'Verified': return [
      'Customer verified',
      'The order matches the customer. It stays open until the actual handoff is recorded.',
      'At the vehicle','Verified · '+atBay,'Handoff pending'
    ]
    case 'Released': return [
      'Handoff recorded',
      `${order.name} has the whole order. The cart is back in the room and the storage locations are clear.`,
      'Order closed','Pickup complete',atBay+' · Released'
    ]
  }
}

function render() {
  const step=steps[moment]
  const view=snapshot(order.id,moment)
  const units=view.units.filter(u=>u.orderId===order.id)
  const bags=units.filter(u=>u.kind==='bag').length
  const count=`${bags} bag${bags===1?'':'s'} · ${units.length-bags} loose`
  const [title,note,mode,status,sub]=describe(step,units)
  const outbound=view.arrival==='Arrived' || view.released
  const done=units.filter(u=>outbound ? u.place!==u.slot : u.place===u.slot).length
  const progress=view.released ? 'Released' : outbound ? 'Retrieved' : 'Staged'
  const places={bench:'Bench',cart:'Cart',bay:'Bay '+order.bay,gone:'Given'}
  const onsite=units.some(u=>u.place==='bench'||u.place==='cart'||u.slot===u.place)
  $('stock').innerHTML=drawRoom(view,order,focusTag)
  $('caption').innerHTML=`<div class="key">${String(moment+1).padStart(2,'0')}</div><div><h2>${title}</h2><p>${note}</p></div>`
  $('handheld').innerHTML=`
    <div class="mode"><small>${mode}</small><strong>${order.name} <span>#${order.id}</span></strong>
      <div>Tote ${order.tote} &nbsp; / &nbsp; ${count}</div>
    </div>
    <div class="alert ${view.verified?'confirmed':view.arrival==='Arrived'?'arrival':''}">
      <strong>${status}</strong><span>${sub}</span>
    </div>
    <div class="tally"><strong>${progress}</strong><strong>${done} / ${units.length}</strong></div>
    <progress aria-label="${progress}" max="${units.length}" value="${done}"></progress>
    <div class="manifest">${units.map(u=>`
      <button data-tag="${u.tag}" class="unit" aria-pressed="${focusTag===u.tag}" ${onsite?'':'disabled'}>
        <span class="token ${u.zone}">${u.tag}</span>
        <span class="product"><strong>${u.item}</strong><span>${u.zone} · ${u.kind}</span></span>
        <span class="place">${places[u.place]||u.place}</span>
      </button>`).join('')}</div>
    <div class="hint">${onsite ? focusTag ? 'Select '+focusTag+' again to show all labels.' : 'Select a label to locate it in the room.' : 'All labels have left the room.'}</div>`
  $('history-label').textContent='#'+order.id+' · '+step
  $('history').innerHTML='<li><b>Packed</b><span>Tote '+order.tote+'</span><span>'+count+'</span></li>'
    + view.history.map(({event,code,error,result})=>'<li><b>'+event+'</b><span>'+(code||'—')+'</span>'
      + (error ? '<strong>Rejected · '+error+'</strong>' : '<span>'+result+'</span>')+'</li>').join('')
  $('prev').disabled=moment===0
  $('next').disabled=moment===steps.length-1
  for (const b of $('orders').children) b.setAttribute('aria-pressed',Number(b.dataset.order)===order.id)
  for (const [i,b] of [...$('steps').children].entries()) {
    b.setAttribute('aria-current',i===moment?'step':'false')
    b.classList.toggle('past',i<moment)
  }
}

function show(i) {
  moment=i
  focusTag=null
  render()
  centerStep()
}

function centerStep() {
  const rail=$('steps')
  const b=rail.children[moment]
  rail.scrollLeft=b.offsetLeft+(b.offsetWidth-rail.clientWidth)/2
}

for (const sample of orders) {
  const button=document.createElement('button')
  button.dataset.order=sample.id
  button.textContent=sample.example
  button.onclick=()=>{order=sample; show(moment)}
  $('orders').append(button)
}
steps.forEach((label,i)=>{
  const button=document.createElement('button')
  button.textContent=label
  button.onclick=()=>show(i)
  $('steps').append(button)
})
new ResizeObserver(centerStep).observe($('steps'))
$('steps').onkeydown=e=>{
  const direction={ArrowLeft:-1,ArrowRight:1}[e.key]
  if (!direction) return
  e.preventDefault()
  show(Math.max(0,Math.min(steps.length-1,moment+direction)))
  $('steps').children[moment].focus({preventScroll:true})
}
$('prev').onclick=()=>show(moment-1)
$('next').onclick=()=>show(moment+1)
$('handheld').onclick=e=>{
  const button=e.target.closest('[data-tag]')
  if (!button || button.disabled) return
  const tag=button.dataset.tag
  focusTag=focusTag===tag ? null : tag
  render()
  $('handheld').querySelector(`[data-tag="${tag}"]`).focus({preventScroll:true})
  if (focusTag && matchMedia('(max-width:840px)').matches) $('room').scrollIntoView({block:'nearest'})
}
show(moment)

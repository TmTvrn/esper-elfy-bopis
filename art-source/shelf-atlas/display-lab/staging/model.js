// Each example can be viewed at any step. The other orders stay in storage.
const Pickup = (() => {
  const orders = [
    {id:4472, name:'Rill', example:'Toys only',    bay:'03', vehicle:'Gold coupe',    tote:'03'},
    {id:4473, name:'Pip',  example:'Toys + snacks', bay:'06', vehicle:'Red hatchback', tote:'04'},
    {id:4474, name:'Moro', example:'Oversize',      bay:'04', vehicle:'Blue van',      tote:'05'}
  ]
  const steps = ['Packed','Staging','Ready','Nearby','Arrived','Retrieving','On cart','At bay','Verified','Released']
  const units = [
    {orderId:4472, tag:'B01', kind:'bag',   item:'Three toys',     zone:'Dry',      slot:'A03'},
    {orderId:4473, tag:'B02', kind:'bag',   item:'Bubble Boat',    zone:'Dry',      slot:'A02'},
    {orderId:4473, tag:'B03', kind:'bag',   item:'Chilled juice',  zone:'Chilled',  slot:'C01'},
    {orderId:4473, tag:'B04', kind:'bag',   item:'Ice pop',        zone:'Frozen',   slot:'F01'},
    {orderId:4474, tag:'L01', kind:'loose', item:'Ride-on car',    zone:'Oversize', slot:'X01'},
    {orderId:4474, tag:'B05', kind:'bag',   item:'Canal Lock Set', zone:'Dry',      slot:'A01'}
  ]

  // Replay fictional scanner and curbside records. A failed read is visible in
  // history but can never change a parcel's location or advance the order.
  function replay(orderId, records) {
    const order = orders.find(o=>o.id===orderId)
    if (!order) throw RangeError('Unknown example order')
    const room = units.map(u=>({...u, place:u.orderId===orderId ? 'bench' : u.slot}))
    const own = room.filter(u=>u.orderId===orderId)
    const history = []
    let location = null, arrival = 'Waiting', verified = false, released = false
    const allAt = place=>own.every(u=>u.place===place)
    function apply(event,code) {
      const u = room.find(unit=>unit.tag===code)
      if (released) return 'Order already closed'
      switch (event) {
        case 'Location':
          location = null
          if (!room.some(unit=>unit.slot===code)) return 'Unknown location'
          if (room.some(unit=>unit.place===code)) return 'Location occupied'
          location = code
          break
        case 'Stage':
          if (!location) return 'Location required before label'
          if (u?.orderId!==orderId) return 'Wrong order'
          if (u.place!=='bench') return 'Already staged'
          if (u.slot!==location) return 'Label does not match this slot'
          u.place = location
          location = null
          break
        case 'Nearby':
          if (arrival!=='Waiting') return 'Already checked in'
          arrival = 'Nearby'
          break
        case 'Arrived':
          if (code!==order.bay) return 'Different bay'
          arrival = 'Arrived'
          break
        case 'Retrieve':
          if (arrival!=='Arrived') return 'Awaiting check-in'
          if (own.some(unit=>unit.place==='bench')) return 'Staging incomplete'
          if (u?.orderId!==orderId) return 'Wrong order'
          if (u.place!==u.slot) return 'Already retrieved'
          u.place = 'cart'
          break
        case 'At bay':
          if (code!==order.bay || !allAt('cart')) return 'Check bay and cart contents'
          for (const unit of own) unit.place = 'bay'
          break
        case 'Verified':
          if (!allAt('bay')) return 'Order has not reached the bay'
          verified = true
          break
        case 'Released':
          if (!verified) return 'Customer verification required'
          for (const unit of own) unit.place = 'gone'
          arrival = 'Served'
          released = true
          break
        default: return 'Unknown event'
      }
    }
    for (const [event,code] of records) {
      const error = apply(event,code)
      const parcel = room.find(unit=>unit.tag===code)
      const result = {Location:'Address read',Stage:'Stored at '+parcel?.place,
        Nearby:'Approaching',Arrived:'Checked in',Retrieve:'On cart',
        'At bay':'Cart outside',Verified:'Customer matched',Released:'Handoff recorded'}
      history.push({event,code,error,result:error || result[event]})
    }
    return {units:room, arrival, verified, released, history}
  }

  function snapshot(orderId, stepIndex) {
    const order = orders.find(o=>o.id===orderId)
    const own = units.filter(u=>u.orderId===orderId)
    const other = units.find(u=>u.orderId!==orderId)
    const stage = u=>[['Location',u.slot],['Stage',u.tag]]
    const retrieve = u=>['Retrieve',u.tag]
    const examples = {
      Packed: [],
      Staging: [['Stage',own[0].tag],...stage(own[0])],
      Ready: own.slice(1).flatMap(stage),
      Nearby: [['Nearby']],
      Arrived: [['Arrived',order.bay]],
      Retrieving: [retrieve(other),retrieve(own[0])],
      'On cart': own.slice(1).map(retrieve),
      'At bay': [['At bay',order.bay]],
      Verified: [['Verified']],
      Released: [['Released']]
    }
    return replay(orderId,steps.slice(0,stepIndex+1).flatMap(step=>examples[step]))
  }

  return {orders, steps, snapshot, replay}
})()

if (typeof module !== 'undefined' && module.exports) module.exports = Pickup

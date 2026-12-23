// How riding looks: the camera, the vehicle in front of you, the marks on the floor.
export function createDrivePart(kit) {
  return {
    name: 'drive',
    /** What the ride turned, the view turns with it. */
    fixed(day) {
      kit.head.yaw += day.me.ride.carried
    },
  }
}

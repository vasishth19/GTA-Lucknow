// Per-frame values that change too often for React state.
export const live = {
  player: { x: 0, y: 1, z: 12, yaw: Math.PI, speed: 0, grounded: true },
  camYaw: 0, camPitch: 0.28, camDist: 7, lastDrag: -10,
  vehicle: null, // id of the driven vehicle
  speed: 0, // km/h of driven vehicle
  vehicles: new Map(), // id -> {body, type}
  traffic: [], // [{x,z,dx,dz}]
  npcs: [], // [{x,z,role,ref}]
  clock: 0,
  horn: 0,
}
export const teleport = { request: null } // {x,y,z,yaw}
export const goTo = (x, z, yaw = 0, y = 1.2) => { teleport.request = { x, y, z, yaw } }

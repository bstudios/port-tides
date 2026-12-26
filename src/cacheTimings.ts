import { DateTime } from 'luxon';

// Plain functions, not server functions: they are only called from route
// `headers`, which only ever runs on the server.
export const secondsLeftInDay = () => {
  const now = DateTime.now().setZone('Europe/London')
  const expiry = Math.floor(now.endOf('day').diff(now, 'seconds').seconds)
  return expiry
}
export const etagForDay = () => {
  const now = DateTime.now().setZone('Europe/London')
  return `${now.toFormat('yyyy-MM-dd')}`
}
export const secondsLeftIMonth = () => {
  const now = DateTime.now().setZone('Europe/London')
  const expiry = Math.floor(now.endOf('month').diff(now, 'seconds').seconds)
  return expiry
}
export const etagForMonth = () => {
  const now = DateTime.now().setZone('Europe/London')
  return `${now.toFormat('yyyy-MM')}`
}

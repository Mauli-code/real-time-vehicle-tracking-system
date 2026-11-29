import { request } from './request';

export async function getBuses() {
  const data = await request('/buses');

  const buses = Array.isArray(data)
    ? data
    : data?.buses;

  if (!Array.isArray(buses)) {
    throw new Error('Invalid bus data received.');
  }

  return buses;
}

export async function getBusLocation(busId) {
  return request(
    '/buses/' + encodeURIComponent(busId) + '/location'
  );
}

export async function getBusETA(busId) {
  return request(
    '/buses/' + encodeURIComponent(busId) + '/eta'
  );
}

export async function getBusTraffic(busId) {
  return request(
    '/buses/' + encodeURIComponent(busId) + '/traffic'
  );
}

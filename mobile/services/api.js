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

export async function getStops() {
  const data = await request('/stops');

  const stops = Array.isArray(data)
    ? data
    : data?.stops;

  if (!Array.isArray(stops)) {
    throw new Error('Invalid bus stop data.');
  }

  return stops;
}

export async function getBusById(busId) {
  const data = await request(
    '/buses/' + encodeURIComponent(busId)
  );

  return data?.bus || data;
}

import { API_URL } from './config';

export async function getBuses() {
  const response = await fetch(`${API_URL}/buses`);

  if (!response.ok) {
    throw new Error('Unable to load buses');
  }

  const data = await response.json();
  const buses = Array.isArray(data) ? data : data.buses;

  if (!Array.isArray(buses)) {
    throw new Error('Invalid bus data received');
  }

  return buses;
}

export async function getBusLocation(busId) {
  const response = await fetch(
    API_URL + '/buses/' + encodeURIComponent(busId) + '/location'
  );

  if (!response.ok) {
    throw new Error('Unable to load bus location');
  }

  return await response.json();
}

export async function getBusETA(busId) {
  const response = await fetch(
    API_URL + '/buses/' + encodeURIComponent(busId) + '/eta'
  );

  if (!response.ok) {
    throw new Error('Unable to load ETA');
  }

  return await response.json();
}

export async function getBusTraffic(busId) {
  const response = await fetch(
    API_URL + '/buses/' + encodeURIComponent(busId) + '/traffic'
  );

  if (!response.ok) {
    throw new Error('Unable to load traffic');
  }

  return await response.json();
}

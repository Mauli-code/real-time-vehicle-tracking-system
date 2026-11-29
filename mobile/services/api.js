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

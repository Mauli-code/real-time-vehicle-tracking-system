import { API_URL } from './config';

export async function request(path) {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, 10000);

  try {
    const response = await fetch(API_URL + path, {
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Information not found.');
      }

      if (response.status >= 500) {
        throw new Error('Server unavailable. Try again.');
      }

      throw new Error('Request failed: ' + response.status);
    }

    try {
      return await response.json();
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw new Error('Invalid server response.');
    }

  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. Try again.');
    }

    if (error instanceof TypeError) {
      throw new Error('Unable to connect. Check your network.');
    }

    throw error;

  } finally {
    clearTimeout(timer);
  }
}

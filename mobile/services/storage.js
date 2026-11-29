import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'favouriteBuses';

export async function getFavourites() {
  const data = await AsyncStorage.getItem(KEY);

  if (!data) return [];

  const favourites = JSON.parse(data);

  if (!Array.isArray(favourites)) {
    throw new Error('Invalid favourite bus data');
  }

  return favourites;
}

export async function saveFavourites(favourites) {
  await AsyncStorage.setItem(
    KEY,
    JSON.stringify(favourites)
  );
}

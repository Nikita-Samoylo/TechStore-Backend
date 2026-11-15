import memcached from '../config/memcached';
import { promisify } from 'util';

const getAsync = promisify(memcached.get).bind(memcached);
const setAsync = promisify(memcached.set).bind(memcached);
const flushAsync = promisify(memcached.flush).bind(memcached);

const CACHE_TTL = 120;

export const getCachedData = async (key: string) => {
  try {
    const data = await getAsync(key);
    return data || null;
  } catch (error) {
    console.error('Ошибка чтения кэша:', error);
    return null;
  }
};

export const setCachedData = async (key: string, data: any) => {
  try {
    await setAsync(key, data, CACHE_TTL);
    console.log(`✅ Данные закэшированы по ключу: ${key}`);
  } catch (error) {
    console.error('Ошибка записи в кэш:', error);
  }
};

export const clearProductCache = async () => {
  try {
    await flushAsync();
    console.log('🗑️ Кэш каталога успешно сброшен');
  } catch (error) {
    console.error('Ошибка очистки кэша:', error);
  }
};
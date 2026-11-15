import Memcached from 'memcached';
import dotenv from 'dotenv';

dotenv.config();

const memcachedHost = process.env.MEMCACHED_HOST || '127.0.0.1';
const memcachedPort = process.env.MEMCACHED_PORT || '11211';

const memcached = new Memcached(`${memcachedHost}:${memcachedPort}`, {
  retries: 10,
  retry: 10000,
  remove: true,
});

export default memcached;
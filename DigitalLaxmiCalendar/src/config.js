import { Platform } from 'react-native';

// Android emulators can't reach the host machine via localhost - 10.0.2.2 is
// the documented loopback alias for that. iOS simulators share the host's
// network directly, so plain localhost works there. For a physical device,
// replace this with your machine's LAN IP (e.g. http://192.168.1.23:5000/api);
// point it at the deployed backend URL for production builds.
export const API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:5000/api',
  default: 'http://192.168.1.12:5000/api',
});

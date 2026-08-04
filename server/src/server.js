import app from './app.js';
import { config } from './config/env.js';

const PORT = config.port;

app.listen(PORT, () => {
  console.log(`Server is running in ${config.env} mode on port ${PORT}`);
});

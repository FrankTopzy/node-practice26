import app from "./app.js";
import { env } from "./config/env.js";


const server = app.listen(env.PORT, "0.0.0.0", () => {
  console.log(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
})

export default server;
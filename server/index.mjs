import {handleRooms} from "./room-api.mjs";

export default {
  async fetch(request, env) {
    const {pathname} = new URL(request.url);
    if (pathname === "/api/rooms" || pathname.startsWith("/api/rooms/")) {
      return handleRooms(request, env.DB);
    }
    if (pathname === "/room-host.js") {
      return new Response("window.ProteinRoomHost = null;\n", {
        headers: {"Content-Type":"text/javascript; charset=utf-8","Cache-Control":"no-store"}
      });
    }
    return env.ASSETS.fetch(request);
  }
};

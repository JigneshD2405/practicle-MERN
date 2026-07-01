import { io, Socket } from "socket.io-client";
import { API_URL } from "./api";

// single shared connection for the whole app lifetime
export const socket: Socket = io(API_URL);

"use strict";
import Node from "#Node";
import { Server } from "socket.io";

export const load = () => {
  try {
    console.info("Loading... Node Socket.");

    Node.Socket = new Server(Node.HttpServer, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"],
        credentials: true,
      },
      transports: ["websocket", "polling"],
      pingTimeout: 60000,
      pingInterval: 25000,
      connectTimeout: 10000,
    });

    Node.Socket.on("connection", (socket) => {
      console.info(`New client connected: ${socket.id}`);

      socket.on("disconnect", () => {
        console.info(`Client disconnected: ${socket.id}`);
      });
    });
  } catch (error) {
    console.log("Error occurred in Socket:", error);
  }
};

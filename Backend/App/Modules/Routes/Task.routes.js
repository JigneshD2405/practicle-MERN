"use strict";
import Controller from "#Controllers/Task.ctrl.js";
import Node from "#Node";

try {
  Node.Router.route("/tasks").post(Controller.post).get(Controller.list);
  Node.Router.patch("/tasks/status/:id", Controller.updateStatus);
  Node.Router.get("/tasks/activities", Controller.getActivities);
  Node.Router.get("/tasks/stats", Controller.getStats);
} catch (error) {
  console.error("Error in Task Routes:", error);
}

export default Node.Router;

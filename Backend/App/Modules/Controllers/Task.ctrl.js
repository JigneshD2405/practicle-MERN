import Node from "#Node";
import Task from "#Models/Task.model.js";
import Activity from "#Models/Activity.model.js";
import { HTTP_STATUS_CODE, HTTP_ERRORS } from "#App/HttpResponse/Index.js";
import { HttpResponse, errorResponse } from "#App/HttpResponse/Response.js";

const Controller = {
  post: async (req, res) => {
    try {
      const { error, value } = TaskSchema.validate(req.body || {});
      if (error) {
        throw new HTTP_ERRORS.CustomError(error.details[0].message);
      }


      const task = new Task(value);
      await task.save();

      const activity = new Activity({
        taskId: task._id,
        action: "task created",
      });
      await activity.save();

      if (Node.Socket) {
        Node.Socket.emit("taskCreated", task);
        Node.Socket.emit("activityCreated", {
          ...activity.toObject(),
          taskId: task
        });
      }

      return new HttpResponse(res, [HTTP_STATUS_CODE.CREATED, task]);
    } catch (error) {
      return new HttpResponse(res, errorResponse(error));
    }
  },

  list: async (req, res) => {
    try {
      let { page, limit, search, sort, sortType } = req.query;
      let filterObj = { deleted: false };
      let sortObj = {};
      sortObj[sort ? sort : "createdAt"] = sortType ? Number(sortType) : -1;

      if (search) {
        filterObj.$or = [{ title: { $regex: title, $options: "i" } }, { description: { $regex: description, $options: "i" } }];
      }

      const payload = await Task.aggregatePaginate(
        [
          {
            $match: filterObj,
          },
          {
            $sort: sortObj,
          },
          {
            $project: {
              _id: 1,
              title: 1,
              description: 1,
              status: 1,
              tags: 1,
              createdAt: 1,
              updatedAt: 1,
            },
          },
        ],
        { page: page, limit: limit },
      );

      return new HttpResponse(res, [HTTP_STATUS_CODE.LIST, payload], "Task");

    } catch (error) {
      return new HttpResponse(res, errorResponse(error));
    }
  },

  updateStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!["todo", "in-progress", "done"].includes(status)) {
        throw new HTTP_ERRORS.ValidationError("Invalid status");
      }

      const task = await Task.findById(id);
      if (!task) {
        throw new HTTP_ERRORS.NotFoundError("Task not found");
      }

      const oldStatus = task.status;
      task.status = status;
      await task.save();

      const activity = new Activity({
        taskId: task._id,
        action: `task status changed from ${oldStatus} to ${status}`,
      });
      await activity.save();

      if (Node.Socket) {
        Node.Socket.emit("taskUpdated", task);
        Node.Socket.emit("activityCreated", {
          ...activity.toObject(),
          taskId: task
        });
      }

      return new HttpResponse(res, [HTTP_STATUS_CODE.OK, task]);
    } catch (error) {
      return new HttpResponse(res, errorResponse(error));
    }
  },

  getActivities: async (req, res) => {
    try {
      const activities = await Activity.find()
        .populate("taskId")
        .sort({ createdAt: -1 })
        .limit(20);
      return new HttpResponse(res, [HTTP_STATUS_CODE.OK, activities]);
    } catch (error) {
      return new HttpResponse(res, errorResponse(error));
    }
  },

  getStats: async (req, res) => {
    try {
      const totalTasks = await Task.countDocuments();

      const counts = await Task.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ]);
      const countByStatus = { todo: 0, "in-progress": 0, done: 0 };
      counts.forEach((c) => {
        if (c._id in countByStatus) {
          countByStatus[c._id] = c.count;
        }
      });

      const tagsAggregation = await Task.aggregate([
        { $unwind: "$tags" },
        { $group: { _id: "$tags", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 }
      ]);
      const mostCommonTag = tagsAggregation.length > 0 ? tagsAggregation[0]._id : null;

      const stats = {
        totalTasks,
        countByStatus,
        mostCommonTag,
      };

      return new HttpResponse(res, [HTTP_STATUS_CODE.OK, stats]);
    } catch (error) {
      return new HttpResponse(res, errorResponse(error));
    }
  }
};

export default Controller;


"use strict";
import CommonSchema from "#App/Common/CommonModel.js";
import Node from "#Node";
const { Schema } = Node.Mongoose;


const schemaObj =
{
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ["todo", "in-progress", "done"],
    default: "todo",
  },
  tags: {
    type: [String],
    default: [],
  },
}

const schema = new Schema(schemaObj, {
  collection: "Task",
  timestamps: true,
});
schema.plugin(Node.AggregatePagination);
schema.add(CommonSchema);
const Task = Node.Mongoose.model("Task", schema);
export default Task

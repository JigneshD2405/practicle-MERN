import Node from "#Node"
import CommonSchema from "#App/Common/CommonModel.js"
const { Schema } = Node.Mongoose;
const schemaObj =
{
  taskId: {
    type: Schema.Types.ObjectId,
    ref: "Task",
    required: true,
  },
  action: {
    type: String,
    required: true,
  },

}

const schema = new Schema(schemaObj, {
  collection: "Activity",
  timestamps: true,
});


schema.plugin(Node.AggregatePagination);
schema.add(CommonSchema);
const Activity = Node.Mongoose.model("Activity", schema);
export default Activity

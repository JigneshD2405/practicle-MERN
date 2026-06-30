import Node from '#Node';
const commonSchema = new Node.Mongoose.Schema({
  createdAt: { type: Date, default: Date.now, immutable: true },
  updatedAt: { type: Date, default: Date.now },
  deletedAt: { type: Date, default: null },
  createdBy: { type: Node.Mongoose.Schema.Types.ObjectId, default: null, immutable: true },
  updatedBy: { type: Node.Mongoose.Schema.Types.ObjectId, default: null },
  deletedBy: { type: Node.Mongoose.Schema.Types.ObjectId, default: null },
  deleted: { type: Boolean, default: false },
})


export default commonSchema;

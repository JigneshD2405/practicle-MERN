import Node from "#Node";

export const TaskSchema = Node.Joi.object({
    title: Node.Joi.string().required().messages({
        "string.empty": `Task title is required.`,
        "any.required": `Task title is required.`,
    }),
    description: Node.Joi.string().allow("").optional().messages({
        "string.base": `Task description must be a string.`,
    }),
    status: Node.Joi.string()
        .valid("todo", "in-progress", "done")
        .default("todo")
        .messages({
            "string.base": "Task status must be a string.",
            "any.only": "Task status must be one of: todo, in-progress, done.",
        }),
    tags: Node.Joi.array().items(Node.Joi.string().trim()).default([]).messages({
        "array.base": "Tags must be an array of strings.",
    }),
}).unknown(true);

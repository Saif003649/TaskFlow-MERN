const mongoose = require('mongoose');
const Task = require('../models/Task');

/**
 * Helper to validate MongoDB ObjectId and set 400 status if invalid.
 */
const assertValidObjectId = (id, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid task ID format');
  }
};

/**
 * Parses and validates an optional dueDate input.
 */
const parseOptionalDueDate = (value, res) => {
  if (value === null || value === '') {
    return null;
  }

  if (
    typeof value === 'boolean' ||
    (typeof value !== 'string' && typeof value !== 'number' && !(value instanceof Date))
  ) {
    res.status(400);
    throw new Error('Invalid dueDate format');
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    res.status(400);
    throw new Error('Invalid dueDate format');
  }

  return parsed;
};

/**
 * Escapes special regex characters for safe case-insensitive title search.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body || {};

    if (title !== undefined && typeof title !== 'string') {
      res.status(400);
      throw new Error('Task title must be a string');
    }

    if (description !== undefined && typeof description !== 'string') {
      res.status(400);
      throw new Error('Task description must be a string');
    }

    const parsedDueDate = dueDate !== undefined ? parseOptionalDueDate(dueDate, res) : null;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate: parsedDueDate,
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve all tasks (supports title search and status filtering)
 * @route   GET /api/tasks
 */
const getTasks = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (typeof search === 'string' && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    } else if (search !== undefined && typeof search !== 'string') {
      res.status(400);
      throw new Error('Search query must be a string');
    }

    if (status !== undefined && status !== '' && status !== 'All') {
      if (typeof status !== 'string' || !Task.TASK_STATUSES.includes(status)) {
        res.status(400);
        throw new Error('Invalid status filter. Use Pending, In Progress, or Completed');
      }
      filter.status = status;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve a single task by ID
 * @route   GET /api/tasks/:id
 */
const getTaskById = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, res);

    const task = await Task.findById(req.params.id);
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing task by ID
 * @route   PUT /api/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, res);

    const { title, description, status, priority, dueDate } = req.body || {};
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== 'string') {
        res.status(400);
        throw new Error('Task title must be a string');
      }
      updates.title = title;
    }
    if (description !== undefined) {
      if (typeof description !== 'string') {
        res.status(400);
        throw new Error('Task description must be a string');
      }
      updates.description = description;
    }
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (dueDate !== undefined) updates.dueDate = parseOptionalDueDate(dueDate, res);

    if (Object.keys(updates).length === 0) {
      res.status(400);
      throw new Error('At least one field must be provided to update a task');
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedTask) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task by ID
 * @route   DELETE /api/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, res);

    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.status(200).json({ message: 'Task deleted successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};

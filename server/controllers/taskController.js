const Task = require('../models/Task');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const { assertValidObjectId, parseValidDate, escapeRegex } = require('../utils/helpers');

/**
 * Verify that the referenced project exists and belongs to the authenticated user.
 */
const verifyOwnedProject = async (projectId, userId) => {
  assertValidObjectId(projectId, 'project');

  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Associated project not found', 404);
  }

  if (project.user.toString() !== userId.toString()) {
    throw new AppError('Not authorized to use this project', 403);
  }

  return project;
};

/**
 * @desc    Get all tasks for the authenticated user with filtering, search & sorting
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, project, search, sort } = req.query;
    const filter = { user: req.user._id };

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (priority && priority !== 'All') {
      filter.priority = priority;
    }

    if (project && project !== 'All') {
      assertValidObjectId(project, 'project');
      filter.project = project;
    }

    if (search && String(search).trim()) {
      filter.title = { $regex: escapeRegex(String(search).trim()), $options: 'i' };
    }

    let sortOption = { dueDate: 1, createdAt: -1 };
    if (sort === 'dueDate_desc' || sort === '-dueDate') {
      sortOption = { dueDate: -1, createdAt: -1 };
    } else if (sort === 'dueDate_asc' || sort === 'dueDate') {
      sortOption = { dueDate: 1, createdAt: -1 };
    } else if (sort === 'newest' || sort === '-createdAt') {
      sortOption = { createdAt: -1 };
    }

    const tasks = await Task.find(filter)
      .populate('project', 'name status dueDate')
      .sort(sortOption);

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new task under an owned project
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, project, priority, status, dueDate } = req.body;

    if (!title || !String(title).trim()) {
      return next(new AppError('Task title is required', 400));
    }

    if (!project) {
      return next(new AppError('Associated project is required', 400));
    }

    await verifyOwnedProject(project, req.user._id);
    const parsedDueDate = parseValidDate(dueDate, 'due date');

    const task = await Task.create({
      title: String(title).trim(),
      description: description ? String(description).trim() : '',
      project,
      priority: priority || 'Medium',
      status: status || 'To Do',
      dueDate: parsedDueDate,
      user: req.user._id,
    });

    await task.populate('project', 'name status dueDate');

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single task details
 * @route   GET /api/tasks/:id
 * @access  Private
 */
const getTaskById = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, 'task');

    const task = await Task.findById(req.params.id).populate(
      'project',
      'name status dueDate'
    );

    if (!task) {
      return next(new AppError('Task not found', 404));
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to access this task', 403));
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a task (details, status, priority, project, due date)
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, 'task');

    const task = await Task.findById(req.params.id);
    if (!task) {
      return next(new AppError('Task not found', 404));
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to modify this task', 403));
    }

    const { title, description, project, priority, status, dueDate } = req.body;

    if (title !== undefined) {
      if (!String(title).trim()) {
        return next(new AppError('Task title cannot be empty', 400));
      }
      task.title = String(title).trim();
    }

    if (description !== undefined) {
      task.description = String(description).trim();
    }

    if (project !== undefined) {
      await verifyOwnedProject(project, req.user._id);
      task.project = project;
    }

    if (priority !== undefined) {
      task.priority = priority;
    }

    if (status !== undefined) {
      task.status = status;
    }

    if (dueDate !== undefined) {
      task.dueDate = parseValidDate(dueDate, 'due date');
    }

    await task.save();
    await task.populate('project', 'name status dueDate');

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, 'task');

    const task = await Task.findById(req.params.id);
    if (!task) {
      return next(new AppError('Task not found', 404));
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to delete this task', 403));
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
};

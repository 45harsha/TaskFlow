const Project = require('../models/Project');
const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const { assertValidObjectId, parseValidDate, escapeRegex } = require('../utils/helpers');

/**
 * Aggregate task counts and completion percentages per project for a user.
 */
const getProjectTaskStatsMap = async (userId, projectIds) => {
  if (!projectIds.length) return new Map();

  const stats = await Task.aggregate([
    {
      $match: {
        user: userId,
        project: { $in: projectIds },
      },
    },
    {
      $group: {
        _id: '$project',
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
        inProgressTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
        },
        pendingTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'To Do'] }, 1, 0] },
        },
      },
    },
  ]);

  const map = new Map();
  for (const item of stats) {
    const progress =
      item.totalTasks > 0
        ? Math.round((item.completedTasks / item.totalTasks) * 100)
        : 0;
    map.set(item._id.toString(), {
      totalTasks: item.totalTasks,
      completedTasks: item.completedTasks,
      inProgressTasks: item.inProgressTasks,
      pendingTasks: item.pendingTasks,
      progress,
    });
  }
  return map;
};

/**
 * @desc    Get all projects for the authenticated user (with task progress)
 * @route   GET /api/projects
 * @access  Private
 */
const getProjects = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = { user: req.user._id };

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (search && String(search).trim()) {
      filter.name = { $regex: escapeRegex(String(search).trim()), $options: 'i' };
    }

    const projects = await Project.find(filter).sort({ createdAt: -1 });
    const statsMap = await getProjectTaskStatsMap(
      req.user._id,
      projects.map((p) => p._id)
    );

    const enrichedProjects = projects.map((project) => {
      const stats = statsMap.get(project._id.toString()) || {
        totalTasks: 0,
        completedTasks: 0,
        inProgressTasks: 0,
        pendingTasks: 0,
        progress: 0,
      };
      return {
        ...project.toJSON(),
        ...stats,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedProjects.length,
      projects: enrichedProjects,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new project
 * @route   POST /api/projects
 * @access  Private
 */
const createProject = async (req, res, next) => {
  try {
    const { name, description, startDate, dueDate, status } = req.body;

    if (!name || !String(name).trim()) {
      return next(new AppError('Project name is required', 400));
    }

    const parsedStartDate = parseValidDate(startDate, 'start date');
    const parsedDueDate = parseValidDate(dueDate, 'due date');

    if (parsedDueDate < parsedStartDate) {
      return next(new AppError('Due date must be on or after the start date', 400));
    }

    const project = await Project.create({
      name: String(name).trim(),
      description: description ? String(description).trim() : '',
      startDate: parsedStartDate,
      dueDate: parsedDueDate,
      status: status || 'Active',
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      project: {
        ...project.toJSON(),
        totalTasks: 0,
        completedTasks: 0,
        inProgressTasks: 0,
        pendingTasks: 0,
        progress: 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single project details along with its tasks and progress
 * @route   GET /api/projects/:id
 * @access  Private
 */
const getProjectById = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, 'project');

    const project = await Project.findById(req.params.id);
    if (!project) {
      return next(new AppError('Project not found', 404));
    }

    if (project.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to access this project', 403));
    }

    const tasks = await Task.find({
      project: project._id,
      user: req.user._id,
    }).sort({ dueDate: 1, createdAt: -1 });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
    const pendingTasks = tasks.filter((t) => t.status === 'To Do').length;
    const progress =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.status(200).json({
      success: true,
      project: {
        ...project.toJSON(),
        totalTasks,
        completedTasks,
        inProgressTasks,
        pendingTasks,
        progress,
      },
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a project
 * @route   PUT /api/projects/:id
 * @access  Private
 */
const updateProject = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, 'project');

    const project = await Project.findById(req.params.id);
    if (!project) {
      return next(new AppError('Project not found', 404));
    }

    if (project.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to modify this project', 403));
    }

    const { name, description, startDate, dueDate, status } = req.body;

    if (name !== undefined) {
      if (!String(name).trim()) {
        return next(new AppError('Project name cannot be empty', 400));
      }
      project.name = String(name).trim();
    }

    if (description !== undefined) {
      project.description = String(description).trim();
    }

    if (startDate !== undefined) {
      project.startDate = parseValidDate(startDate, 'start date');
    }

    if (dueDate !== undefined) {
      project.dueDate = parseValidDate(dueDate, 'due date');
    }

    if (project.dueDate < project.startDate) {
      return next(new AppError('Due date must be on or after the start date', 400));
    }

    if (status !== undefined) {
      project.status = status;
    }

    await project.save();

    const statsMap = await getProjectTaskStatsMap(req.user._id, [project._id]);
    const stats = statsMap.get(project._id.toString()) || {
      totalTasks: 0,
      completedTasks: 0,
      inProgressTasks: 0,
      pendingTasks: 0,
      progress: 0,
    };

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      project: {
        ...project.toJSON(),
        ...stats,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a project and all tasks inside it
 * @route   DELETE /api/projects/:id
 * @access  Private
 */
const deleteProject = async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, 'project');

    const project = await Project.findById(req.params.id);
    if (!project) {
      return next(new AppError('Project not found', 404));
    }

    if (project.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to delete this project', 403));
    }

    await Task.deleteMany({ project: project._id, user: req.user._id });
    await project.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Project and associated tasks deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectTaskStatsMap,
};

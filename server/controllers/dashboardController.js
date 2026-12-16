const Project = require('../models/Project');
const Task = require('../models/Task');
const { getProjectTaskStatsMap } = require('./projectController');

/**
 * @desc    Get aggregated dashboard statistics from MongoDB for the current user
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalProjects,
      taskAggregations,
      recentProjectsDocs,
      recentTasks,
    ] = await Promise.all([
      Project.countDocuments({ user: userId }),
      Task.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: null,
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
            lowPriority: {
              $sum: { $cond: [{ $eq: ['$priority', 'Low'] }, 1, 0] },
            },
            mediumPriority: {
              $sum: { $cond: [{ $eq: ['$priority', 'Medium'] }, 1, 0] },
            },
            highPriority: {
              $sum: { $cond: [{ $eq: ['$priority', 'High'] }, 1, 0] },
            },
          },
        },
      ]),
      Project.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
      Task.find({ user: userId })
        .populate('project', 'name status')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const agg = taskAggregations[0] || {
      totalTasks: 0,
      completedTasks: 0,
      inProgressTasks: 0,
      pendingTasks: 0,
      lowPriority: 0,
      mediumPriority: 0,
      highPriority: 0,
    };

    const completionPercentage =
      agg.totalTasks > 0
        ? Math.round((agg.completedTasks / agg.totalTasks) * 100)
        : 0;

    const projectStatsMap = await getProjectTaskStatsMap(
      userId,
      recentProjectsDocs.map((p) => p._id)
    );

    const recentProjects = recentProjectsDocs.map((project) => {
      const stats = projectStatsMap.get(project._id.toString()) || {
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
      stats: {
        totalProjects,
        totalTasks: agg.totalTasks,
        completedTasks: agg.completedTasks,
        pendingTasks: agg.pendingTasks,
        inProgressTasks: agg.inProgressTasks,
        completionPercentage,
        statusDistribution: {
          todo: agg.pendingTasks,
          inProgress: agg.inProgressTasks,
          completed: agg.completedTasks,
        },
        priorityDistribution: {
          low: agg.lowPriority,
          medium: agg.mediumPriority,
          high: agg.highPriority,
        },
      },
      recentProjects,
      recentTasks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };

const paginate = (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 10, 100);
  const skip = (page - 1) * limit;

  req.pagination = {
    page,
    limit,
    skip,
  };

  next();
};

const paginateResults = (totalCount) => {
  return (req, res, next) => {
    const { page, limit } = req.pagination;
    const totalPages = Math.ceil(totalCount / limit);

    res.paginationData = {
      currentPage: page,
      totalPages,
      totalCount,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };

    next();
  };
};

module.exports = { paginate, paginateResults };

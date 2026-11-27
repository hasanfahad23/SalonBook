import { Service } from '../models/Service.js';

// @desc    Get all services with search, filter, and sort
// @route   GET /api/services
// @access  Public (Admins can request inactive services too via query)
export const getAllServices = async (req, res, next) => {
  try {
    const { search, category, sort, status, limit, page = 1 } = req.query;

    const query = {};

    // By default, public only sees active services
    // If admin requests, they can view inactive or specific status
    if (status && req.user && req.user.role === 'admin') {
      if (status !== 'all') {
        query.status = status;
      }
    } else {
      query.status = 'active';
    }

    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Search by service name (case-insensitive regex)
    if (search && search.trim() !== '') {
      query.serviceName = { $regex: search.trim(), $options: 'i' };
    }

    // Sorting
    let sortOption = { createdAt: -1 }; // Default newest first
    if (sort === 'price_asc') {
      sortOption = { price: 1 };
    } else if (sort === 'price_desc') {
      sortOption = { price: -1 };
    } else if (sort === 'duration_asc') {
      sortOption = { duration: 1 };
    } else if (sort === 'duration_desc') {
      sortOption = { duration: -1 };
    }

    const pageSize = limit ? parseInt(limit, 10) : 50;
    const skip = (parseInt(page, 10) - 1) * pageSize;

    const [services, total] = await Promise.all([
      Service.find(query).sort(sortOption).skip(skip).limit(pageSize),
      Service.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: services.length,
      total,
      page: parseInt(page, 10),
      totalPages: Math.ceil(total / pageSize),
      data: services
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get service categories with counts
// @route   GET /api/services/categories
// @access  Public
export const getCategories = async (req, res, next) => {
  try {
    const categoriesWithCount = await Service.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const categories = categoriesWithCount.map((c) => ({
      name: c._id,
      count: c.count
    }));

    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single service by ID
// @route   GET /api/services/:id
// @access  Public / Protected for booking
export const getServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found with the provided ID.'
      });
    }

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new service
// @route   POST /api/services
// @access  Private (Admin only)
export const createService = async (req, res, next) => {
  try {
    const { serviceName, category, description, price, duration, image, status } = req.body;

    if (!serviceName || !category || !description || price === undefined || !duration || !image) {
      return res.status(400).json({
        success: false,
        message: 'All fields (name, category, description, price, duration, image) are required.'
      });
    }

    const numPrice = Number(price);
    const numDuration = Number(duration);

    if (isNaN(numPrice) || numPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a positive number.'
      });
    }

    if (isNaN(numDuration) || numDuration <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Duration must be a positive number in minutes.'
      });
    }

    const newService = await Service.create({
      serviceName: serviceName.trim(),
      category: category.trim(),
      description: description.trim(),
      price: numPrice,
      duration: numDuration,
      image,
      status: status || 'active'
    });

    res.status(201).json({
      success: true,
      message: 'Service created successfully!',
      data: newService
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private (Admin only)
export const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { serviceName, category, description, price, duration, image, status } = req.body;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }

    if (price !== undefined) {
      const numPrice = Number(price);
      if (isNaN(numPrice) || numPrice <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Price must be a positive number.'
        });
      }
      service.price = numPrice;
    }

    if (duration !== undefined) {
      const numDuration = Number(duration);
      if (isNaN(numDuration) || numDuration <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Duration must be a positive number in minutes.'
        });
      }
      service.duration = numDuration;
    }

    if (serviceName) service.serviceName = serviceName.trim();
    if (category) service.category = category.trim();
    if (description) service.description = description.trim();
    if (image) service.image = image;
    if (status) service.status = status;

    await service.save();

    res.status(200).json({
      success: true,
      message: 'Service updated successfully!',
      data: service
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Private (Admin only)
export const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const service = await Service.findByIdAndDelete(id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully!'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle service active/inactive status
// @route   PATCH /api/services/:id/status
// @access  Private (Admin only)
export const toggleServiceStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }

    service.status = service.status === 'active' ? 'inactive' : 'active';
    await service.save();

    res.status(200).json({
      success: true,
      message: `Service status updated to ${service.status}.`,
      data: service
    });
  } catch (error) {
    next(error);
  }
};

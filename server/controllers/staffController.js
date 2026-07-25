const Staff = require('../models/Staff');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const { generateEmployeeId } = require('../utils/helpers');

exports.createStaff = async (req, res, next) => {
  try {
    const { name, email, password, position, department, salary, shift, phone, address } = req.body;

    const user = await User.create({
      name,
      email,
      password,
      role: position,
      phone,
    });

    const staffCount = await Staff.countDocuments({ department });
    const employeeId = generateEmployeeId(department, staffCount);

    const staff = await Staff.create({
      user: user._id,
      employeeId,
      position,
      department,
      salary,
      shift,
      contactInfo: { phone, email },
      address,
      hireDate: Date.now(),
    });

    return ApiResponse.created(res, { staff, user }, 'Staff created successfully');
  } catch (error) {
    next(error);
  }
};

exports.getAllStaff = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, department, position, isActive, search } = req.query;
    const query = {};

    if (department) query.department = department;
    if (position) query.position = position;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    let userIds = [];
    if (search) {
      const users = await User.find({
        name: { $regex: search, $options: 'i' },
      }).select('_id');
      userIds = users.map((u) => u._id);
      query.user = { $in: userIds };
    }

    const staff = await Staff.find(query)
      .populate('user', 'name email phone avatar isActive')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Staff.countDocuments(query);

    return ApiResponse.paginated(res, { staff }, total, page, limit);
  } catch (error) {
    next(error);
  }
};

exports.getStaffById = async (req, res, next) => {
  try {
    const staff = await Staff.findById(req.params.id)
      .populate('user', 'name email phone avatar isActive role');

    if (!staff) {
      return ApiResponse.error(res, 'Staff not found', 404);
    }

    return ApiResponse.success(res, { staff });
  } catch (error) {
    next(error);
  }
};

exports.updateStaff = async (req, res, next) => {
  try {
    const { position, department, salary, shift, isActive, performanceRating } = req.body;
    const staff = await Staff.findById(req.params.id);

    if (!staff) {
      return ApiResponse.error(res, 'Staff not found', 404);
    }

    if (position) {
      staff.position = position;
      await User.findByIdAndUpdate(staff.user, { role: position });
    }
    if (department) staff.department = department;
    if (salary !== undefined) staff.salary = salary;
    if (shift) staff.shift = shift;
    if (isActive !== undefined) {
      staff.isActive = isActive;
      await User.findByIdAndUpdate(staff.user, { isActive });
    }
    if (performanceRating) staff.performanceRating = performanceRating;

    await staff.save();

    return ApiResponse.success(res, { staff }, 'Staff updated successfully');
  } catch (error) {
    next(error);
  }
};

exports.deleteStaff = async (req, res, next) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return ApiResponse.error(res, 'Staff not found', 404);
    }

    staff.isActive = false;
    await staff.save();
    await User.findByIdAndUpdate(staff.user, { isActive: false });

    return ApiResponse.success(res, null, 'Staff deactivated successfully');
  } catch (error) {
    next(error);
  }
};

exports.markAttendance = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const staff = await Staff.findById(req.params.id);

    if (!staff) {
      return ApiResponse.error(res, 'Staff not found', 404);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const existingAttendance = staff.attendance.find(
      (a) => new Date(a.date).setHours(0, 0, 0, 0) === today.getTime()
    );

    if (existingAttendance) {
      return ApiResponse.error(res, 'Attendance already marked for today', 400);
    }

    const attendanceRecord = {
      date: new Date(),
      checkIn: status === 'present' || status === 'late' ? new Date() : undefined,
      status,
      notes,
    };

    staff.attendance.push(attendanceRecord);
    await staff.save();

    return ApiResponse.success(res, { staff }, 'Attendance marked successfully');
  } catch (error) {
    next(error);
  }
};

exports.getStaffAttendance = async (req, res, next) => {
  try {
    const { staffId, startDate, endDate } = req.query;
    const query = {};

    if (staffId) query._id = staffId;
    if (startDate && endDate) {
      query['attendance.date'] = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const staff = await Staff.find(query)
      .populate('user', 'name')
      .select('employeeId user attendance');

    return ApiResponse.success(res, { staff });
  } catch (error) {
    next(error);
  }
};

exports.getStaffStats = async (req, res, next) => {
  try {
    const stats = {
      total: await Staff.countDocuments({ isActive: true }),
      byDepartment: await Staff.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
      ]),
      byPosition: await Staff.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$position', count: { $sum: 1 } } },
      ]),
      averagePerformance: await Staff.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: null, avg: { $avg: '$performanceRating' } } },
      ]),
      todayPresent: await Staff.countDocuments({
        'attendance': {
          $elemMatch: {
            date: { $gte: new Date().setHours(0, 0, 0, 0) },
            status: { $in: ['present', 'late'] },
          },
        },
      }),
    };

    return ApiResponse.success(res, { stats });
  } catch (error) {
    next(error);
  }
};

const Period = require('../models/Period');

// @desc    Get all periods
// @route   GET /api/periods
exports.getPeriods = async (req, res) => {
  try {
    const periods = await Period.find().sort({ startDate: -1 });
    res.json(periods);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get single period
// @route   GET /api/periods/:id
exports.getPeriod = async (req, res) => {
  try {
    const period = await Period.findById(req.params.id);
    
    if (!period) {
      return res.status(404).json({ message: 'Period not found' });
    }
    
    res.json(period);
  } catch (err) {
    console.error(err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Period not found' });
    }
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a period
// @route   POST /api/periods
exports.createPeriod = async (req, res) => {
  try {
    const newPeriod = new Period({
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      flow: req.body.flow,
      symptoms: req.body.symptoms,
      notes: req.body.notes
    });
    
    const period = await newPeriod.save();
    res.status(201).json(period);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update period
// @route   PUT /api/periods/:id
exports.updatePeriod = async (req, res) => {
  try {
    const period = await Period.findById(req.params.id);
    
    if (!period) {
      return res.status(404).json({ message: 'Period not found' });
    }
    
    const updatedPeriod = await Period.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    res.json(updatedPeriod);
  } catch (err) {
    console.error(err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Period not found' });
    }
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete period
// @route   DELETE /api/periods/:id
exports.deletePeriod = async (req, res) => {
  try {
    const period = await Period.findById(req.params.id);
    
    if (!period) {
      return res.status(404).json({ message: 'Period not found' });
    }
    
    await period.remove();
    res.json({ message: 'Period removed' });
  } catch (err) {
    console.error(err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Period not found' });
    }
    res.status(500).json({ message: 'Server Error' });
  }
};

// Web controllers for EJS views

// @desc    Render index/home page
// @route   GET /
exports.renderHome = async (req, res) => {
  try {
    const periods = await Period.find({});
    res.render('home', { periods });
  } catch (err) {
    console.error('Error fetching periods:', err);
    res.status(500).render('error', { message: 'Internal Server Error' });
  }
};

// @desc    Render dashboard
// @route   GET /dashboard
exports.renderDashboard = async (req, res) => {
  try {
    const periods = await Period.find().sort({ startDate: -1 });
    
    // Calculate cycle statistics
    const cycles = [];
    for (let i = 0; i < periods.length - 1; i++) {
      const currentStart = new Date(periods[i].startDate);
      const nextStart = new Date(periods[i+1].startDate);
      const cycleLength = Math.floor((currentStart - nextStart) / (1000 * 60 * 60 * 24));
      cycles.push(cycleLength);
    }
    
    const avgCycle = cycles.length > 0 ? 
      cycles.reduce((a, b) => a + b, 0) / cycles.length : 0;
    
    res.render('dashboard', { 
      periods, 
      avgCycle: Math.round(avgCycle),
      lastPeriod: periods[0] 
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Server Error' });
  }
};

// @desc    Render add period form
// @route   GET /add
exports.renderAddForm = (req, res) => {
  res.render('add-period');
};

// @desc    Render edit period form
// @route   GET /edit/:id
exports.renderEditForm = async (req, res) => {
  try {
    const period = await Period.findById(req.params.id);
    
    if (!period) {
      return res.status(404).render('error', { message: 'Period not found' });
    }
    
    res.render('edit-period', { period });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Server Error' });
  }
};

// @desc    Add period from form
// @route   POST /periods
exports.addPeriod = async (req, res) => {
  try {
    let symptoms = [];
    if (req.body.symptoms) {
      symptoms = Array.isArray(req.body.symptoms) 
        ? req.body.symptoms 
        : [req.body.symptoms];
    }
    
    const newPeriod = new Period({
      startDate: req.body.startDate,
      endDate: req.body.endDate || null,
      flow: req.body.flow,
      symptoms,
      notes: req.body.notes
    });
    
    await newPeriod.save();
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Server Error' });
  }
};

// @desc    Update period from form
// @route   PUT /periods/:id
exports.editPeriod = async (req, res) => {
  try {
    let symptoms = [];
    if (req.body.symptoms) {
      symptoms = Array.isArray(req.body.symptoms) 
        ? req.body.symptoms 
        : [req.body.symptoms];
    }
    
    const updatedPeriod = {
      startDate: req.body.startDate,
      endDate: req.body.endDate || null,
      flow: req.body.flow,
      symptoms,
      notes: req.body.notes
    };
    
    await Period.findByIdAndUpdate(req.params.id, updatedPeriod);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Server Error' });
  }
};

// @desc    Delete period from form
// @route   DELETE /periods/:id
exports.removePeriod = async (req, res) => {
  try {
    await Period.findByIdAndDelete(req.params.id);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Server Error' });
  }
};
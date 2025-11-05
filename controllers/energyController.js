const Energy = require('../models/energyModel');

// Hiển thị form nhập dữ liệu (GET)
exports.showForm = (req, res) => {
  res.render('energyForm'); // giả sử file ejs của bạn là energyForm.ejs
};

// Lưu dữ liệu (POST)
exports.saveData = async (req, res) => {
  try {
    const { date, machines } = req.body;
    console.log(req.body.machines);

    if (!date || !machines) {
      return res.status(400).send('Dữ liệu không đầy đủ');
    }

    const machinesData = {};
    for (let key in machines) {
      const value = machines[key];

      if (value !== undefined && value !== null && value !== '') {
        const num = Number(value); // convert sang Number
        if (!isNaN(num)) {
          machinesData[key] = num;
        }
      }
    }

    if (Object.keys(machinesData).length === 0) {
      return res.status(400).send('Chưa nhập dữ liệu hợp lệ');
    }

    let existing = await Energy.findOne({ date });
    if (existing) {
      existing.machines = machinesData;
      await existing.save();
    } else {
      await Energy.create({ date, machines: machinesData });
    }

    res.redirect('/energy/form');
  } catch (err) {
    console.error(err);
    res.status(500).send('Lỗi khi lưu dữ liệu: ' + err.message);
  }
};


exports.reportForm = (req, res) => {
  res.render('energyReportForm', {
    type: 'day',    // mặc định
    fromDate: '',
    toDate: ''
  });
};
exports.getReportData = async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;
    
    if (!type || !startDate) return res.status(400).send('Thiếu thông tin query');

    let start = new Date(startDate);
    let end = endDate ? new Date(endDate) : new Date(startDate);
    end.setHours(23,59,59,999);

    // Lấy tất cả bản ghi từ ngày trước start (để tính delta)
    const records = await Energy.find({
      date: { $lte: end }
    }).sort({ date: 1 }); // sắp xếp theo ngày tăng dần

    if (records.length === 0) {
      return res.render('energyReport', { totals: {}, records: [], type, fromDate: startDate, toDate: endDate || startDate });
    }

    // Map lưu giá trị delta cho ngày trong khoảng query
    const dailyTotals = {}; // { 'YYYY-MM-DD': { máy1: delta, máy2: delta } }

    for (let i = 1; i < records.length; i++) {
      const prev = records[i-1];
      const curr = records[i];

      const dateStr = curr.date.toISOString().slice(0,10);
      if (curr.date < start) continue; // bỏ qua trước startDate

      dailyTotals[dateStr] = {};

      for (const [machine, value] of curr.machines.entries()) {
        const prevValue = prev.machines.get(machine) || 0;
        dailyTotals[dateStr][machine] = value - prevValue;
      }
    }

    res.render('energyReport', {
      dailyTotals,
      type,
      fromDate: startDate,
      toDate: endDate || startDate
    });

  } catch (err) {
    console.error(err);
    res.status(500).send('Lỗi khi lấy dữ liệu báo cáo: ' + err.message);
  }
};


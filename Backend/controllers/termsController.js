const sql = require("mssql");

/**
 * Terms Controller
 * Handles CRUD operations for Academic Terms
 */
const termsController = {
  // 1. CREATE a New Term
  createTerm: async (req, res) => {
    try {
      const { term_name, academic_year, start_date, end_date, school_id } =
        req.body;

      // Basic logic check before hitting the DB
      if (new Date(start_date) >= new Date(end_date)) {
        return res.status(400).json({
          error: "Invalid Dates: Start date must be before end date.",
        });
      }

      const pool = await sql.connect();
      await pool
        .request()
        .input("term_name", sql.NVarChar(10), term_name)
        .input("academic_year", sql.Int, academic_year)
        .input("start_date", sql.Date, start_date)
        .input("end_date", sql.Date, end_date)
        .input("school_id", sql.Int, school_id).query(`
                    INSERT INTO Terms (term_name, academic_year, start_date, end_date, school_id)
                    VALUES (@term_name, @academic_year, @start_date, @end_date, @school_id)
                `);

      res.status(201).json({ message: "Term created successfully!" });
    } catch (err) {
      // Handle SQL Unique Constraint (UQ_Terms) - Error 2627
      if (err.number === 2627) {
        return res.status(409).json({
          error: "This term already exists for this school and academic year.",
        });
      }
      // Handle SQL Check Constraint (CK_Terms_Name) - Error 547
      if (err.number === 547) {
        return res.status(400).json({
          error: "Invalid term name. Must be 'Term 1', 'Term 2', or 'Term 3'.",
        });
      }
      res.status(500).json({ error: err.message });
    }
  },

  // 2. GET All Terms for a Specific School
  getSchoolTerms: async (req, res) => {
    try {
      const { school_id } = req.params;
      const pool = await sql.connect();
      const result = await pool.request().input("school_id", sql.Int, school_id)
        .query(`
                    SELECT * FROM Terms 
                    WHERE school_id = @school_id 
                    ORDER BY academic_year DESC, term_name ASC
                `);

      res.status(200).json(result.recordset);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // 3. UPDATE an Existing Term
  updateTerm: async (req, res) => {
    try {
      const { id } = req.params;
      const { term_name, academic_year, start_date, end_date } = req.body;

      const pool = await sql.connect();
      const result = await pool
        .request()
        .input("term_id", sql.Int, id)
        .input("term_name", sql.NVarChar(10), term_name)
        .input("academic_year", sql.Int, academic_year)
        .input("start_date", sql.Date, start_date)
        .input("end_date", sql.Date, end_date).query(`
                    UPDATE Terms 
                    SET term_name = @term_name, 
                        academic_year = @academic_year, 
                        start_date = @start_date, 
                        end_date = @end_date
                    WHERE term_id = @term_id
                `);

      if (result.rowsAffected[0] === 0) {
        return res.status(404).json({ message: "Term not found." });
      }

      res.status(200).json({ message: "Term updated successfully." });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // 4. DELETE a Term
  deleteTerm: async (req, res) => {
    try {
      const { id } = req.params;
      const pool = await sql.connect();
      await pool
        .request()
        .input("term_id", sql.Int, id)
        .query("DELETE FROM Terms WHERE term_id = @term_id");

      res.status(200).json({ message: "Term deleted successfully." });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = termsController;

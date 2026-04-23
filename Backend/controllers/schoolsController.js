const { sql } = require("../config/db");

// CREATE
exports.createSchool = async (req, res) => {
  try {
    const data = req.body;

    await sql.query`
        INSERT INTO Schools (
            school_name, school_code, center_number, motto, description,
            email, phone, alternate_phone, website,
            country, province, city, school_address,
            schoolhead, deputyhead,
            education_level, school_type, boarding_status,
            primary_color, secondary_color,
            status, is_verified, logo_url, created_at
        )
        VALUES (
            ${data.school_name}, ${data.school_code}, ${data.center_number}, ${data.motto}, ${data.description},
            ${data.email}, ${data.phone}, ${data.alternate_phone}, ${data.website},
            ${data.country}, ${data.province}, ${data.city}, ${data.school_address},
            ${data.schoolhead}, ${data.deputyhead},
            ${data.education_level}, ${data.school_type}, ${data.boarding_status},
            ${data.primary_color}, ${data.secondary_color},
            'Active', 0, ${data.logo_url}, GETDATE()
        )`;

    res.json({ message: "School created successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// READ ALL
exports.getSchools = async (req, res) => {
  try {
    const result = await sql.query`SELECT * FROM Schools`;
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// READ BY ID
exports.getSchoolById = async (req, res) => {
  try {
    const id = req.params.id;

    const result = await sql.query`
        SELECT * FROM Schools WHERE school_id = ${id}`;

    if (result.recordset.length === 0)
      return res.status(404).json({ message: "Not found" });

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE
exports.updateSchool = async (req, res) => {
  try {
    const id = req.params.id;
    const data = req.body;

    await sql.query`
        UPDATE Schools SET
            school_name = ${data.school_name},
            school_code = ${data.school_code},
            center_number = ${data.center_number},
            motto = ${data.motto},
            description = ${data.description},
            email = ${data.email},
            phone = ${data.phone},
            alternate_phone = ${data.alternate_phone},
            website = ${data.website},
            country = ${data.country},
            province = ${data.province},
            city = ${data.city},
            school_address = ${data.school_address},
            schoolhead = ${data.schoolhead},
            deputyhead = ${data.deputyhead},
            education_level = ${data.education_level},
            school_type = ${data.school_type},
            boarding_status = ${data.boarding_status},
            primary_color = ${data.primary_color},
            secondary_color = ${data.secondary_color},
            status = ${data.status},
            is_verified = ${data.is_verified},
            logo_url = ${data.logo_url},
            updated_at = GETDATE()
        WHERE school_id = ${id}`;

    res.json({ message: "School updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE
exports.deleteSchool = async (req, res) => {
  try {
    const id = req.params.id;

    await sql.query`
        DELETE FROM Schools WHERE school_id = ${id}`;

    res.json({ message: "School deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

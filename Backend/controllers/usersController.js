const sql = require("mssql");
const bcrypt = require("bcrypt");

const usersController = {
  // CREATE User (Register)
  createUser: async (req, res) => {
    try {
      const {
        school_id,
        username,
        password,
        role,
        first_name,
        last_name,
        email,
        date_of_birth,
      } = req.body;

      // 1. Hash the password
      const saltRounds = 10;
      const password_hash = await bcrypt.hash(password, saltRounds);

      const pool = await sql.connect();
      await pool
        .request()
        .input("school_id", sql.Int, school_id)
        .input("username", sql.NVarChar(100), username)
        .input("password_hash", sql.NVarChar(300), password_hash)
        .input("role", sql.NVarChar(50), role)
        .input("first_name", sql.NVarChar(100), first_name)
        .input("last_name", sql.NVarChar(100), last_name)
        .input("email", sql.NVarChar(255), email)
        .input("date_of_birth", sql.Date, date_of_birth).query(`
                    INSERT INTO Users (school_id, username, password_hash, role, first_name, last_name, email, date_of_birth)
                    VALUES (@school_id, @username, @password_hash, @role, @first_name, @last_name, @email, @date_of_birth)
                `);

      res.status(201).json({ message: "User created successfully" });
    } catch (err) {
      if (err.number === 2627)
        return res.status(409).json({ error: "Username already exists" });
      if (err.number === 547)
        return res.status(400).json({ error: "Invalid Role provided" });
      res.status(500).json({ error: err.message });
    }
  },

  // GET Users (Filtered by School)
  getSchoolUsers: async (req, res) => {
    try {
      const { school_id } = req.params;
      const pool = await sql.connect();
      const result = await pool.request().input("school_id", sql.Int, school_id)
        .query(`
                    SELECT user_id, username, role, first_name, last_name, email, is_active 
                    FROM Users WHERE school_id = @school_id
                `);
      // Note: We EXCLUDE password_hash from the results for security!
      res.json(result.recordset);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  updateUser: async (req, res) => {
    try {
      const { id } = req.params;
      const { first_name, last_name, email, role, is_active, password } =
        req.body;

      const pool = await sql.connect();
      let query = `
                UPDATE Users 
                SET first_name = @first_name, 
                    last_name = @last_name, 
                    email = @email, 
                    role = @role, 
                    is_active = @is_active,
                    updated_at = GETDATE()
            `;

      const request = pool
        .request()
        .input("user_id", sql.BigInt, id)
        .input("first_name", sql.NVarChar(100), first_name)
        .input("last_name", sql.NVarChar(100), last_name)
        .input("email", sql.NVarChar(255), email)
        .input("role", sql.NVarChar(50), role)
        .input("is_active", sql.Bit, is_active);

      // If a new password is provided, hash it and update password_updated_at
      if (password) {
        const saltRounds = 10;
        const new_hash = await bcrypt.hash(password, saltRounds);
        request.input("password_hash", sql.NVarChar(300), new_hash);
        query += `, password_hash = @password_hash, password_updated_at = GETDATE()`;
      }

      query += ` WHERE user_id = @user_id`;

      const result = await request.query(query);

      if (result.rowsAffected[0] === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "User updated successfully" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // DELETE User
  deleteUser: async (req, res) => {
    try {
      const { id } = req.params;
      const pool = await sql.connect();
      const result = await pool
        .request()
        .input("user_id", sql.BigInt, id)
        .query(`DELETE FROM Users WHERE user_id = @user_id`);

      if (result.rowsAffected[0] === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "User deleted permanently" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = usersController;

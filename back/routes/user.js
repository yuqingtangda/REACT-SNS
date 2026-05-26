const express = require('express');
const oracledb = require('oracledb');
const db = require("../db");
const bcrypt = require('bcrypt');
const router = express.Router();

const saltRounds = 10;

router.post('/login', async (req, res) => {
  const { userId, pwd } = req.body;
  let connection;
  try {
    connection = await db.getConnection();
    const result = await connection.execute(
      `SELECT * FROM TBL_USER WHERE USERID = :userId AND PWD = :pwd`,
      { userId, pwd },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    let isLogin = false;
    let message = "로그인 실패!";
    if (result.rows.length > 0) {
      isLogin = true;
      message = "로그인 성공!";
    }

    res.json({ result: isLogin, message });

  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  } finally {
    if (connection) await connection.close();
  }
});

router.post('/join', async (req, res) => {
  const { userId, pwd, useName } = req.body;
  const hashPwd = await bcrypt.hash(pwd, saltRounds);
  let connection;
  try {
    connection = await db.getConnection();
    await connection.execute(
      `INSERT INTO TBL_USER(USERID, PWD, USERNAME) VALUES(:userId, :pwd, :userName)`,
      { userId, pwd: hashPwd, userName: useName },
      { autoCommit: true }
    );

    res.json({
      result: true,
      message: "회원가입 성공",
    });

  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  } finally {
    if (connection) await connection.close();
  }
});

module.exports = router;
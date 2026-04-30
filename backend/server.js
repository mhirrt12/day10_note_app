const express = require("express");
const app = express();
const cors = require("cors");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

app.use(cors());
app.use(express.json());

// DB
const db = mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"root",
    database:"notes_app"
});

db.connect(err=>{
    if(err) console.log("DB error");
    else console.log("DB connected");
});

// 🔐 TOKEN MIDDLEWARE
function verifyToken(req,res,next){
    let token = req.headers["authorization"];

    if(!token) return res.status(403).send("No token");

    jwt.verify(token,"secretkey",(err,decoded)=>{
        if(err) return res.status(401).send("Invalid token");

        req.user = decoded;
        next();
    });
}

/////////////////////
// REGISTER
/////////////////////
app.post("/register", async (req,res)=>{
    let {username,password} = req.body;

    let hash = await bcrypt.hash(password,10);

    db.query(
        "INSERT INTO users (username,password) VALUES (?,?)",
        [username,hash],
        (err)=>{
            if(err) return res.status(500).send("Register error");
            res.send("Registered");
        }
    );
});

/////////////////////
// LOGIN
/////////////////////
app.post("/login",(req,res)=>{
    let {username,password} = req.body;

    db.query(
        "SELECT * FROM users WHERE username=?",
        [username],
        async (err,result)=>{
            if(err) return res.status(500).send("Login error");

            if(result.length===0){
                return res.status(400).send("User not found");
            }

            let user = result[0];

            let match = await bcrypt.compare(password,user.password);

            if(!match){
                return res.status(401).send("Wrong password");
            }

            let token = jwt.sign(
                {id:user.id},
                "secretkey",
                {expiresIn:"1h"}
            );

            res.json({token});
        }
    );
});

/////////////////////
// NOTES
/////////////////////
// GET
app.get("/notes",verifyToken,(req,res)=>{
    db.query(
        "SELECT * FROM notes WHERE user_id=?",
        [req.user.id],
        (err,data)=>{
            if(err) return res.status(500).send("Error");
            res.json(data);
        }
    );
});

// ADD
app.post("/notes",verifyToken,(req,res)=>{
    db.query(
        "INSERT INTO notes (note,user_id) VALUES (?,?)",
        [req.body.note,req.user.id],
        ()=>{
            db.query(
                "SELECT * FROM notes WHERE user_id=?",
                [req.user.id],
                (err,data)=>res.json(data)
            );
        }
    );
});

// DELETE
app.delete("/notes/:id",verifyToken,(req,res)=>{
    db.query(
        "DELETE FROM notes WHERE id=? AND user_id=?",
        [req.params.id,req.user.id],
        ()=>{
            db.query(
                "SELECT * FROM notes WHERE user_id=?",
                [req.user.id],
                (err,data)=>res.json(data)
            );
        }
    );
});

// UPDATE
app.put("/notes/:id",verifyToken,(req,res)=>{
    db.query(
        "UPDATE notes SET note=? WHERE id=? AND user_id=?",
        [req.body.note,req.params.id,req.user.id],
        ()=>{
            db.query(
                "SELECT * FROM notes WHERE user_id=?",
                [req.user.id],
                (err,data)=>res.json(data)
            );
        }
    );
});

app.listen(3000,()=>console.log("Server running"));
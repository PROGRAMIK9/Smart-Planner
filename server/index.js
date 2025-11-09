const express = require('express');
const cors = require('cors');
const knex = require('knex');
const knexFile = require('./knexfile');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
const PORT = 5000;

const db = knex(knexFile.development);
const JWT_SECRET = "secretPlanner"
app.use(cors());
app.use(express.json());

function authenticateToken(req,res,next){
    const header = req.headers["authorization"];
    const token = header && header.split(' ')[1];
    if(!token){
        return res.sendStatus(401);
    }
    jwt.verify(token, JWT_SECRET, (err,user)=>{
        if(err){
            return res.sendStatus(403);
        }
        req.user = user;
        next();
    })
}
app.get("/", (req,res)=>{
    res.json({msg:"SERVER IS RUNNING!"});
})

app.get("/api/tasks",authenticateToken, async(req,res)=>{
    try{
        const user_id = req.user.userId;
        const tasks = await db('tasks').where({user_id : user_id }).select('*').orderBy('start_time','asc');
        res.json(tasks);
    }catch(err){
        console.log(err);
        res.status(500).json({error:err});
    }
})

app.post("/api/tasks", authenticateToken, async(req,res)=>{
    try{
        const {title, description,date, start_time, end_time,completed} = req.body;
        const userId = req.user.userId;
        const conflict = await db('tasks')
        .where({user_id:userId})
        .andWhere((builder)=>{
            builder.where('start_time', '<', end_time) 
            .andWhere('end_time','>', start_time);
        })

        if(conflict.length>0){
            res.json({error: "You have other tasks scheduled already!", conflicts: conflict});
        }
        
        const [newTask] = await db('tasks')
        .insert({
            title,
            description,
            date,
            start_time,
            end_time,
            user_id : userId,
            completed
        }).returning('*');
        res.status(200).json(newTask);
    }catch(err){
        console.log(err);
        res.status(500).json({error:err});
    }
})

app.put("/api/tasks/:id", authenticateToken, async(req,res)=>{
    try{
        const {id} = req.params;
        const {title,description,date,start_time,end_time,completed} = req.body;
        const userId = req.user.userId;
        const [updatedTask] =  await db('tasks')
        .where({id:id, user_id : userId})
        .update({
            title,
            description,
            date,
            start_time,
            end_time,
            completed}
        ).returning("*");

        if(updatedTask){
            res.json(updatedTask);
        }else {
        res.status(404).json({ message: 'Task not found' });
        }
    }catch(err){
        console.log(err);
        res.status(500).json({error:err});
    }
});

app.delete('/api/tasks/:id', authenticateToken, async(req,res)=>{
    try{
        const {id} = req.params;
        const userId = req.user.userId;
        const deleteTask = await db('tasks')
        .where({id:id, user_id : userId})
        .del();
        if(deleteTask){
            res.json(deleteTask);
        }else {
            res.status(404).json({ message: 'Task not found' });
            }
    }catch(err){
        console.log(err);
        res.status(500).json({error:err});
    }
})

app.post('/api/auth/register', async(req,res)=>{
    try{
        const {email, username, password} = req.body;
        let password_hash = await bcrypt.hash(password,10);
        const newUser = await db('users')
        .insert({
            email,
            username,
            password:password_hash
        }).returning(['email','username']);
        res.status(200).json(newUser);
    }catch(err){
        console.log(err);
        res.status(500).json({error:err});
    }
})

app.post('/api/auth/login', async(req,res)=>{
    try{
        const {email, password} = req.body;
        const user = await db('users').where({email:email}).first();
        if(!user){
            res.json({message: "User doesnt exist"});
        }
        const isPass = await bcrypt.compare(password, user.password);
        if(!isPass){
            return res.json({message: "Invalid Login Credentials"});
        }
        const token = jwt.sign(
            {
                userId : user.id, email : user.email
            }, JWT_SECRET,
            {expiresIn:'1h'}
        );
        res.json({
            message:"Login Successful",
            token: token,
            user:{
                id:user.id,
                email:user.email,
                username:user.username
            }
        })
    }catch(err){
        console.log(err);
    }
})

app.listen(PORT, ()=>{
    console.log(`Running on PORT ${PORT}`);
})

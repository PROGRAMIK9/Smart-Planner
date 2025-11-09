const express = require('express');
const cors = require('cors');
const knex = require('knex');
const knexFile = require('./knexfile');

const app = express();
const PORT = 5000;

const db = knex(knexFile.development);

app.use(cors());
app.use(express.json());

app.get("/", (req,res)=>{
    res.json({msg:"SERVER IS RUNNING!"});
})

app.get("/api/tasks",async(req,res)=>{
    try{
        const user_id = 1 
        const tasks = await db('tasks').where({user_id : user_id }).select('*').orderBy('start_time','asc');
        res.json(tasks);
    }catch(err){
        console.log(err);
        res.status(500).json({error:err});
    }
})

app.post("/api/tasks", async(req,res)=>{
    try{
        const {title, description,date, start_time, end_time,completed} = req.body;
        const userId = 1;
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

app.put("/api/tasks/:id", async(req,res)=>{
    try{
        const {id} = req.params;
        const {title,description,date,start_time,end_time,completed} = req.body;
        const userId = 1;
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

app.delete('/api/tasks/:id',async(req,res)=>{
    try{
        const {id} = req.params;
        const userId = 1;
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

app.listen(PORT, ()=>{
    console.log(`Running on PORT ${PORT}`);
})

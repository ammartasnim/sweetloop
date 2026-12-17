const express = require("express");
const app= express();

app.use(express.json());

const PORT=3001;

app.get("/health",(req,res)=>{
    res.json({status:"ok"})
});

const recipeRoute=require("./routes/recipeRoute");
app.use("/recipes", recipeRoute);


app.listen(PORT,()=>{
    console.log(`Server started on localhost:${PORT}`)
});
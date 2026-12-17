const express = require("express");
const app= express();

app.use(express.json());

const PORT=2002;

app.get("/health",(req,res)=>{
    res.json({status:"ok"})
});

const devisRoutes=require("./routes/routes");
app.use("/", devisRoutes);


app.listen(PORT,()=>{
    console.log(`Server started on localhost:${PORT}`)
});
const { seed_recipes } = require("../data/seed");

let recipes=[...seed_recipes];
let nextId=10;

function findAll(category){
    if(!category){return recipes}
    return recipes.filter((r)=>r.category==category);
}

function findById(id){
    return recipes.find((r)=>r.id==id);
}

function create(data){
    const newRecipe={ id: nextId++, ...data};
    recipes.push(newRecipe);
    return newRecipe;
}
module.exports={ findAll, findById, create }
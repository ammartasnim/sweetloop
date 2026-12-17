let factures = [];
let nextId = 1;

function getAll() {
  return factures;
}

function getById(id) {
  return factures.find((f) => String(f.id) === String(id));
}

function create(data) {
  const newFacture = { id: nextId++, ...data };
  factures.push(newFacture);
  return newFacture;
}

module.exports = { getAll, getById, create };

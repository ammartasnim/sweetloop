const model = require("../models/model");

function calculerDevis(req, res) {
  const body = req.body || {};
  const orderid = body.orderid || "QUOTE";
  const nbinvites = Number(body.nbinvites) || 0;
  const staff = Array.isArray(body.staff) ? body.staff : [];

  let montantHT = 0;
  let serverCost = 0;
  let driverCost = 0;
  let bartenderCost = 0;
  let floorLeaderCost = 0;
  let treatsCost = 0;
  let guestSurcharge = 0;

  staff.forEach((s) => {
    const role = String(s?.role || "").toUpperCase();
    const amount = Number(s?.salary) || 0;
    montantHT += amount;
    if (role === "SERVER") serverCost += amount;
    else if (role === "DRIVER") driverCost += amount;
    else if (role === "BARTENDER") bartenderCost += amount;
    else if (role === "FLOOR_LEADER") floorLeaderCost += amount;
    else if (role === "TREATS") treatsCost += amount;
  });

  if (nbinvites >= 100) guestSurcharge = 20;
  else if (nbinvites > 50) guestSurcharge = 10;
  montantHT += guestSurcharge;

  const montantTTC = Math.round(montantHT * 1.12 * 100) / 100;
  const newFacture = {
    orderid,
    montantHT,
    montantTTC,
    breakdown: { treatsCost, serverCost, driverCost, bartenderCost, floorLeaderCost, guestSurcharge }
  };
  res.status(201).json(model.create(newFacture));
}

module.exports = { calculerDevis };
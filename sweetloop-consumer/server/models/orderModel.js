const orders = new Map(); // in-memory, resets on restart

export function saveOrder(order) {
  orders.set(order.id, order);
  return order;
}

export function getOrder(id) {
  return orders.get(String(id).toUpperCase());
}


%dw 2.0
output application/java 
---
{
  "orderId": "ORD-101",
  "shiftDate": "2026-11-23",
  "startTime": "09:00:00",
  "endTime": "17:00:00",
  "lines": [
    { "ingredientId": "FLOUR", "quantity": 2 }
  ],
  "requirements": [
    { "role": "BAKER", "count": 2 },
    { "role": "SERVER", "count": 1 }
  ]
}
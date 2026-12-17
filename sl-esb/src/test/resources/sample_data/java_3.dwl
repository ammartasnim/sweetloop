
%dw 2.0
ns ns0 http://sweetloop.com/staffing
ns ns1 http://sweetloop.com/staffing
ns ns2 http://sweetloop.com/staffing
ns ns3 http://sweetloop.com/staffing

output application/java 
---
{
  body : {
    ns0#assignStaffResponse : {
      ns1#orderRef : "aliquid",
      ns2#assigned : {
      },
      ns3#assigned : {
      },
    },
  },
}

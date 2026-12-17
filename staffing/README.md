# Staffing SOAP service (Workflow A)

Spring Boot 4 + Spring-WS, contract-first. The ESB talks to this service over SOAP only.

## Endpoints

| What | URL |
|---|---|
| WSDL | `http://localhost:8002/services/staffing.wsdl` |
| SOAP POST | `http://localhost:8002/services` |
| Demo state | `http://localhost:8002/admin/state` (optional, not used by ESB) |
| H2 console | `http://localhost:8002/h2-console` (JDBC `jdbc:h2:mem:staffing`) |

Use `.wsdl`, not `?wsdl` — the latter returns 405 on this stack.

## Contract

Namespace on **every** element: `http://sweetloop.com/staffing`

| Operation | Request | Response |
|---|---|---|
| `checkAvailability` | `date`, `startTime`, `endTime`, `role` | `role`, `availableCount` |
| `assignStaff` | `orderRef`, `shiftDate`, `startTime`, `endTime`, `requirements[]{role,count}` | `orderRef`, `assigned[]{shiftId,employeeName,role}` |
| `releaseStaff` | `orderRef` | `orderRef`, `releasedCount` |

Dates are `YYYY-MM-DD`, times are `HH:MM`. Seed data on each boot: 4 `SERVER`, 2 `DRIVER`.

## Faults

Business errors are SOAP 1.1 Faults with `faultcode = soap:Client` and a structured detail:

```xml
<soap:Fault>
  <faultcode>soap:Client</faultcode>
  <faultstring>Not enough SERVER available: requested 99, found 4</faultstring>
  <detail>
    <s:assignStaffFault>
      <s:code>INSUFFICIENT_STAFF</s:code>
      <s:message>Not enough SERVER available: requested 99, found 4</s:message>
      <s:operation>assignStaff</s:operation>
    </s:assignStaffFault>
  </detail>
</soap:Fault>
```

| Code | Cause |
|---|---|
| `INVALID_REQUEST` | Blank/malformed field, bad date/time format, `endTime <= startTime`, `count <= 0`, empty requirements |
| `INSUFFICIENT_STAFF` | Fewer active, unbooked employees than requested for a role |

Unexpected exceptions become `soap:Server` / "Internal staffing service error" so internals never leak.

Because the service is `@Transactional`, a failure part-way through `assignStaff` rolls back every shift created for earlier roles — no partial bookings.

`assignStaff` is idempotent on `orderRef`: repeating the same call returns the same shifts instead of booking people twice.

## Files added for faults

| File | Role |
|---|---|
| `xsd/staffing.xsd` | declares `StaffingFaultType` and one `Fault` element per operation so the WSDL advertises them |
| `soap/fault/StaffingFault.java` | shared base holding code, operation, detail element name and SOAP fault code |
| `soap/fault/InvalidRequestFault.java` | typed fault for bad input (annotated fallback) |
| `soap/fault/InsufficientStaffFault.java` | typed fault for not enough staff (the ESB compensation trigger) |
| `soap/fault/StaffingFaultResolver.java` | emits faultcode, dynamic faultstring and the structured `<detail>` |
| `service/StaffingService.java` | validation now throws typed faults instead of `IllegalArgument/StateException` |
| `config/WebServiceConfig.java` | absolute WSDL address + explicit fault suffix |
| `web/StaffingAdminController.java` | optional GET to inspect live shifts |
| `src/test/.../StaffingSoapIntegrationTest.java` | real HTTP tests for WSDL, happy path, both faults and idempotency |

## Run / verify

```powershell
cd C:\Users\USER\Desktop\SOA\mini_proj\staffing
.\mvnw.cmd test                       # integration tests
.\mvnw.cmd spring-boot:run            # or build a jar and run it detached
```

Before starting from an IDE, stop any detached jar still holding port 8002:

```powershell
Get-NetTCPConnection -LocalPort 8002 | Select-Object OwningProcess
Stop-Process -Id <pid>
```

## Mule import settings

- WSDL: `http://localhost:8002/services/staffing.wsdl`
- Service: `StaffingPortService`
- Port: `StaffingPortSoap11`
- Port type: `StaffingPort`
- Address is absolute now, so no manual override should be needed
- Namespace in DataWeave SOAP bodies: `http://sweetloop.com/staffing` (including children)
- On `WSC:SOAP_FAULT`, the ESB must call warehouse `/cancel` and `releaseStaff(vars.orderId)`

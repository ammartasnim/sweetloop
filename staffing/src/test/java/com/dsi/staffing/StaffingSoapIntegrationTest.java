package com.dsi.staffing;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.web.client.RestClient;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Real HTTP tests against the running SOAP servlet. They assert on the XML on
 * the wire, which is the only way to prove faults and namespaces are correct.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class StaffingSoapIntegrationTest {

    private static final String NS = "http://sweetloop.com/staffing";

    @LocalServerPort
    private int port;

    private final HttpClient http = HttpClient.newHttpClient();

    @Test
    void wsdlAdvertisesOperationsAndFaults() {
        String wsdl = RestClient.create().get()
                .uri("http://localhost:" + port + "/services/staffing.wsdl")
                .retrieve().body(String.class);

        assertTrue(wsdl.contains("targetNamespace=\"" + NS + "\""));
        assertTrue(wsdl.contains("name=\"assignStaff\""));
        assertTrue(wsdl.contains("name=\"releaseStaff\""));
        assertTrue(wsdl.contains("name=\"checkAvailability\""));
        assertTrue(wsdl.contains("assignStaffFault"), "XSD fault element must reach the WSDL");
        assertTrue(wsdl.contains("<wsdl:fault"), "operations must advertise a wsdl:fault");
        assertTrue(wsdl.contains("location=\"http://localhost:"),
                "WSDL address must be absolute so Mule imports it cleanly: " + wsdl);
    }

    @Test
    void assignThenReleaseReturnsRealStaff() throws Exception {
        String response = soap("""
                <s:assignStaffRequest>
                  <s:orderRef>TEST-HAPPY</s:orderRef>
                  <s:shiftDate>2026-12-05</s:shiftDate>
                  <s:startTime>08:00</s:startTime>
                  <s:endTime>12:00</s:endTime>
                  <s:requirements><s:role>SERVER</s:role><s:count>1</s:count></s:requirements>
                  <s:requirements><s:role>DRIVER</s:role><s:count>1</s:count></s:requirements>
                </s:assignStaffRequest>
                """);

        assertTrue(response.contains("Lina"), response);
        assertTrue(response.contains("Sami"), response);
        assertEquals(2, countOccurrences(response, "<ns2:assigned>"), response);

        String released = soap("""
                <s:releaseStaffRequest><s:orderRef>TEST-HAPPY</s:orderRef></s:releaseStaffRequest>
                """);
        assertTrue(released.contains("releasedCount"), released);
        assertTrue(released.contains(">2<"), released);
    }

    @Test
    void insufficientStaffBecomesTypedSenderFault() throws Exception {
        String response = soap("""
                <s:assignStaffRequest>
                  <s:orderRef>TEST-TOO-MANY</s:orderRef>
                  <s:shiftDate>2026-12-05</s:shiftDate>
                  <s:startTime>08:00</s:startTime>
                  <s:endTime>12:00</s:endTime>
                  <s:requirements><s:role>SERVER</s:role><s:count>99</s:count></s:requirements>
                </s:assignStaffRequest>
                """);

        assertSoapFault(response);
        assertTrue(response.contains("Not enough SERVER"), response);
        assertTrue(response.contains("INSUFFICIENT_STAFF"), response);
        assertTrue(response.contains("assignStaffFault"), response);
    }

    @Test
    void invalidTimeBecomesTypedFault() throws Exception {
        String response = soap("""
                <s:checkAvailabilityRequest>
                  <s:date>2026-12-05</s:date>
                  <s:startTime>12:00</s:startTime>
                  <s:endTime>08:00</s:endTime>
                  <s:role>SERVER</s:role>
                </s:checkAvailabilityRequest>
                """);

        assertSoapFault(response);
        assertTrue(response.contains("INVALID_REQUEST"), response);
        assertTrue(response.contains("checkAvailabilityFault"), response);
    }

    @Test
    void repeatedAssignIsIdempotent() throws Exception {
        String request = """
                <s:assignStaffRequest>
                  <s:orderRef>TEST-RETRY</s:orderRef>
                  <s:shiftDate>2026-12-06</s:shiftDate>
                  <s:startTime>14:00</s:startTime>
                  <s:endTime>18:00</s:endTime>
                  <s:requirements><s:role>SERVER</s:role><s:count>1</s:count></s:requirements>
                </s:assignStaffRequest>
                """;

        String first = soap(request);
        String second = soap(request);
        assertEquals(first, second, "a retry must return the same shifts, not create new ones");
    }

    @Test
    void adminStateIsAvailableForCompensationChecks() {
        String state = RestClient.create().get()
                .uri("http://localhost:" + port + "/admin/state")
                .retrieve().body(String.class);

        assertTrue(state.contains("activeShifts"), state);
        assertTrue(state.contains("activeEmployees"), state);
    }

    // ---------- helpers ----------

    private String soap(String body) throws Exception {
        String envelope = """
                <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                                  xmlns:s="%s">
                  <soapenv:Body>%s</soapenv:Body>
                </soapenv:Envelope>
                """.formatted(NS, body);

        HttpRequest request = HttpRequest.newBuilder(
                        URI.create("http://localhost:" + port + "/services"))
                .header("Content-Type", "text/xml; charset=utf-8")
                .POST(HttpRequest.BodyPublishers.ofString(envelope))
                .build();

        HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
        // SOAP 1.1 maps a Fault to HTTP 500; normal responses are 200.
        assertTrue(response.statusCode() == 200 || response.statusCode() == 500,
                "unexpected status " + response.statusCode() + ": " + response.body());
        if (response.statusCode() == 500) {
            assertTrue(response.body().contains(":Fault>"),
                    "a 500 must be a SOAP Fault: " + response.body());
        }
        return response.body();
    }

    private void assertSoapFault(String xml) {
        assertTrue(xml.contains(":Fault>"), "expected a SOAP Fault, got: " + xml);
        assertTrue(xml.contains(":Client<"), "business faults must be soap:Client, got: " + xml);
    }

    private int countOccurrences(String haystack, String needle) {
        int count = 0;
        int index = 0;
        while ((index = haystack.indexOf(needle, index)) >= 0) {
            count++;
            index += needle.length();
        }
        return count;
    }
}

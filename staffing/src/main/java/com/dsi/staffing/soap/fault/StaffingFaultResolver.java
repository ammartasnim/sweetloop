package com.dsi.staffing.soap.fault;

import org.springframework.core.Ordered;
import org.springframework.stereotype.Component;
import org.springframework.ws.soap.SoapFault;
import org.springframework.ws.soap.SoapFaultDetail;
import org.springframework.ws.soap.SoapFaultDetailElement;
import org.springframework.ws.soap.server.endpoint.AbstractSoapFaultDefinitionExceptionResolver;
import org.springframework.ws.soap.server.endpoint.SoapFaultDefinition;
import org.springframework.ws.soap.server.endpoint.annotation.FaultCode;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.Node;

import javax.xml.transform.dom.DOMResult;


//resolver maps exception to faultcode & faultstring and puts dynamic msg into detail
//runs at order 1 n returns receiver fault for anyting unexpected
@Component
public class StaffingFaultResolver extends AbstractSoapFaultDefinitionExceptionResolver {

    public StaffingFaultResolver() {
        //order 1 at highest priority
        setOrder(Ordered.HIGHEST_PRECEDENCE);

        SoapFaultDefinition fallback = new SoapFaultDefinition();
        fallback.setFaultCode(FaultCode.RECEIVER.value());
        fallback.setFaultStringOrReason("Internal staffing service error");
        setDefaultFault(fallback);
    }

    //adds code & string
    @Override
    protected SoapFaultDefinition getFaultDefinition(Object endpoint, Exception ex) {
        if (!(ex instanceof StaffingFault businessFault)) {
            return null;}

        SoapFaultDefinition definition = new SoapFaultDefinition();
        definition.setFaultCode(businessFault.getSoapFaultCode());
        definition.setFaultStringOrReason(businessFault.getMessage());
        return definition;
    }

    //adds detail
    @Override
    protected void customizeFault(Object endpoint, Exception ex, SoapFault fault) {
        if (!(ex instanceof StaffingFault businessFault)) {
            return;
        }

        SoapFaultDetail detail = fault.addFaultDetail();
        SoapFaultDetailElement wrapper =
                detail.addFaultDetailElement(businessFault.getFaultElementQName());

        appendChild(wrapper, "code", businessFault.getCode());
        appendChild(wrapper, "message", businessFault.getMessage());
        appendChild(wrapper, "operation", businessFault.getOperation());
    }

    /**
     * SoapFaultDetailElement exposes a DOM Result (we run on SAAJ). Write real
     * child elements rather than plain text so the result validates against
     * StaffingFaultType in the XSD.
     */
    private void appendChild(SoapFaultDetailElement parent, String localName, String value) {
        DOMResult result = (DOMResult) parent.getResult();
        Node node = result.getNode();
        Document document = node instanceof Document doc ? doc : node.getOwnerDocument();
        Element parentElement = node instanceof Element element
                ? element : document.getDocumentElement();

        Element child = document.createElementNS(StaffingFault.NS, localName);
        child.setTextContent(value == null ? "" : value);
        parentElement.appendChild(child);
    }
}

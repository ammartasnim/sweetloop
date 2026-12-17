package com.dsi.staffing.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.ws.wsdl.wsdl11.DefaultWsdl11Definition;
import org.springframework.xml.xsd.SimpleXsdSchema;
import org.springframework.xml.xsd.XsdSchema;

//webserviceautoconfig alr enables ws
@Configuration
public class WebServiceConfig {

    @Bean
    public XsdSchema staffingSchema() {
        return new SimpleXsdSchema(new ClassPathResource("xsd/staffing.xsd"));
    }

    //http://localhost:8002/services/staffing.wsdl
    @Bean(name = "staffing")
    public DefaultWsdl11Definition staffingWsdl(
            XsdSchema staffingSchema,
            @Value("${server.port:8002}") int port) {

        DefaultWsdl11Definition wsdl = new DefaultWsdl11Definition();
        wsdl.setPortTypeName("StaffingPort");
        wsdl.setLocationUri("http://localhost:" + port + "/services");
        wsdl.setTargetNamespace("http://sweetloop.com/staffing");
        //picks up <operation>Fault elements in staffing.xsd and emits <wsdl:fault>.
        wsdl.setFaultSuffix("Fault");
        wsdl.setSchema(staffingSchema);
        return wsdl;
    }
}

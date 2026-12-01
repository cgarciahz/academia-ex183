package com.cuscatlan.ex183.rest;

import java.util.HashMap;
import java.util.Map;
import java.util.logging.Logger;
import javax.enterprise.context.RequestScoped;
import javax.inject.Inject;
import javax.ws.rs.GET;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

/**
 * Endpoint para validar la inyección de Logger por CDI.
 */
@Path("/cdi")
@RequestScoped
@Produces(MediaType.APPLICATION_JSON)
public class TestCdiEndpoint {

    @Inject
    private Logger logger;

    @GET
    @Path("/test-logger")
    public Response testLoggerInjection() {
        logger.info(">>> Logger CDI inyectado correctamente en: " + this.getClass().getName());
        
        Map<String, Object> result = new HashMap<>();
        result.put("status", "SUCCESS");
        result.put("message", "Logger CDI inyectado y funcionando exitosamente");
        result.put("loggerName", logger.getName());
        result.put("injectedIn", this.getClass().getName());

        return Response.ok(result).build();
    }
}

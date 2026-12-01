package com.cuscatlan.ex183.rest;

import com.cuscatlan.ex183.jms.MessageSenderService;
import java.util.HashMap;
import java.util.Map;
import java.util.logging.Logger;
import javax.enterprise.context.RequestScoped;
import javax.inject.Inject;
import javax.ws.rs.DefaultValue;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

/**
 * Endpoint para disparar pruebas de mensajería JMS.
 */
@Path("/jms")
@RequestScoped
@Produces(MediaType.APPLICATION_JSON)
public class TestJmsEndpoint {

    @Inject
    private Logger logger;

    @Inject
    private MessageSenderService senderService;

    @POST
    @Path("/send")
    public Response sendMessagePost(@QueryParam("msg") @DefaultValue("Prueba de mensaje JMS EX183") String message) {
        return sendInternal(message);
    }

    @GET
    @Path("/send")
    public Response sendMessageGet(@QueryParam("msg") @DefaultValue("Prueba de mensaje JMS EX183") String message) {
        return sendInternal(message);
    }

    private Response sendInternal(String message) {
        logger.info("Recibida petición REST para enviar mensaje JMS: " + message);
        senderService.sendTextMessage(message);

        Map<String, Object> response = new HashMap<>();
        response.put("status", "SENT");
        response.put("destination", "java:/jms/queue/TestQueue");
        response.put("payload", message);
        response.put("note", "Revisa la consola de JBoss EAP para ver el log emitido por OrderMessageReceiverMDB");

        return Response.ok(response).build();
    }
}

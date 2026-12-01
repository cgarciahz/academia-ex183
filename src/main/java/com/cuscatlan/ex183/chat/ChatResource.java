package com.cuscatlan.ex183.chat;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import javax.enterprise.context.RequestScoped;
import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.DefaultValue;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

/**
 * Endpoint REST para la interacción del Chat y la consulta de auditoría del Custom Logger.
 */
@Path("/chat")
@RequestScoped
@Produces(MediaType.APPLICATION_JSON)
public class ChatResource {

    @Inject
    private ChatJmsProducer producer;

    @Inject
    private ChatStore chatStore;

    @Inject
    @ChatLogger
    private ChatCustomLogger customLogger;

    /**
     * Envía un mensaje a la cola JMS para que el Chatbot lo procese asíncronamente.
     */
    @POST
    @Path("/send")
    public Response sendMessage(
            @QueryParam("user") @DefaultValue("Vicente") String user,
            @QueryParam("msg") String messageText) {

        if (messageText == null || messageText.trim().isEmpty()) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "El mensaje no puede estar vacío");
            return Response.status(Response.Status.BAD_REQUEST).entity(err).build();
        }

        ChatMessage sent = producer.sendUserMessage(user, messageText.trim());
        return Response.ok(sent).build();
    }

    /**
     * Obtiene el historial completo de mensajes (Usuario + Respuestas del Chatbot vía JMS).
     */
    @GET
    @Path("/messages")
    public Response getMessages() {
        List<ChatMessage> list = chatStore.getMessages();
        return Response.ok(list).build();
    }

    /**
     * Obtiene los registros en vivo capturados por el ChatCustomLogger.
     * Permite ver exactamente lo que envió el usuario y lo que procesó/respondió el chatbot.
     */
    @GET
    @Path("/logs")
    public Response getCustomLogs() {
        List<String> logs = customLogger.getAuditLogs();
        Map<String, Object> resp = new HashMap<>();
        resp.put("totalLogs", logs.size());
        resp.put("logs", logs);
        return Response.ok(resp).build();
    }

    /**
     * Reinicia el historial del chat y los logs del Custom Logger.
     */
    @POST
    @Path("/clear")
    public Response clearChat() {
        chatStore.clear();
        customLogger.clearLogs();
        Map<String, String> resp = new HashMap<>();
        resp.put("status", "CLEARED");
        return Response.ok(resp).build();
    }
}

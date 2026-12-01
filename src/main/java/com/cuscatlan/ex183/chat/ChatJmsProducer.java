package com.cuscatlan.ex183.chat;

import javax.annotation.Resource;
import javax.enterprise.context.ApplicationScoped;
import javax.inject.Inject;
import javax.jms.JMSContext;
import javax.jms.Queue;

/**
 * Publicador JMS para mensajes enviados por los usuarios hacia el Chatbot.
 */
@ApplicationScoped
public class ChatJmsProducer {

    @Inject
    @ChatLogger
    private ChatCustomLogger customLogger;

    @Inject
    private JMSContext jmsContext;

    @Resource(lookup = "java:/jms/queue/ChatInboundQueue")
    private Queue inboundQueue;

    @Inject
    private ChatStore chatStore;

    public ChatMessage sendUserMessage(String userName, String content) {
        ChatMessage message = new ChatMessage(userName, content, "USER");

        // 1. Registrar mensaje en almacén visible para la interfaz web
        chatStore.addMessage(message);

        // 2. Registrar en el Custom Logger de auditoría
        customLogger.logInbound(userName, content);

        // 3. Despachar a la cola JMS asíncrona para que el Chatbot MDB lo procese
        jmsContext.createProducer()
                  .setProperty("sender", userName)
                  .setProperty("messageId", message.getId())
                  .send(inboundQueue, content);

        return message;
    }
}

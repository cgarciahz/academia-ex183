package com.cuscatlan.ex183.chat;

import javax.jms.JMSDestinationDefinition;
import javax.jms.JMSDestinationDefinitions;

/**
 * Destinos JMS específicos para el flujo del Chatbot.
 * ChatInboundQueue: Recibe los mensajes que el usuario envía al bot.
 * ChatOutboundQueue: Recibe las respuestas generadas por el bot.
 */
@JMSDestinationDefinitions({
    @JMSDestinationDefinition(
        name = "java:/jms/queue/ChatInboundQueue",
        interfaceName = "javax.jms.Queue",
        destinationName = "ChatInboundQueue"
    ),
    @JMSDestinationDefinition(
        name = "java:/jms/queue/ChatOutboundQueue",
        interfaceName = "javax.jms.Queue",
        destinationName = "ChatOutboundQueue"
    )
})
public class ChatJmsConfig {
}

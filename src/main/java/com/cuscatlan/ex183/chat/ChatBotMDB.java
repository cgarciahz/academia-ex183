package com.cuscatlan.ex183.chat;

import javax.annotation.Resource;
import javax.ejb.ActivationConfigProperty;
import javax.ejb.MessageDriven;
import javax.inject.Inject;
import javax.jms.JMSContext;
import javax.jms.JMSException;
import javax.jms.Message;
import javax.jms.MessageListener;
import javax.jms.Queue;
import javax.jms.TextMessage;

/**
 * Message-Driven Bean que actúa como el motor del CHATBOT.
 * Escucha en ChatInboundQueue, procesa la intención del usuario y responde asíncronamente
 * publicando en ChatOutboundQueue y registrando cada evento en el Custom Logger.
 */
@MessageDriven(activationConfig = {
    @ActivationConfigProperty(propertyName = "destinationLookup", propertyValue = "java:/jms/queue/ChatInboundQueue"),
    @ActivationConfigProperty(propertyName = "destinationType", propertyValue = "javax.jms.Queue"),
    @ActivationConfigProperty(propertyName = "acknowledgeMode", propertyValue = "Auto-acknowledge")
})
public class ChatBotMDB implements MessageListener {

    private static final String BOT_NAME = "RedBot";

    @Inject
    @ChatLogger
    private ChatCustomLogger customLogger;

    @Inject
    private JMSContext jmsContext;

    @Resource(lookup = "java:/jms/queue/ChatOutboundQueue")
    private Queue outboundQueue;

    @Inject
    private ChatStore chatStore;

    @Override
    public void onMessage(Message message) {
        try {
            if (message instanceof TextMessage) {
                TextMessage textMessage = (TextMessage) message;
                String userMessage = textMessage.getText();
                String sender = textMessage.getStringProperty("sender");
                if (sender == null || sender.trim().isEmpty()) {
                    sender = "Usuario";
                }

                // 1. Auditoría: Registrar recepción en el Custom Logger
                customLogger.logBotProcessing("INBOUND_ANALYSIS", 
                        String.format("Analizando mensaje de <%s>: '%s'", sender, userMessage));

                // 2. Simular un pequeño retardo de pensamiento del bot (300ms)
                try {
                    Thread.sleep(300);
                } catch (InterruptedException ignored) {
                }

                // 3. Generar respuesta inteligente del Chatbot
                String botReply = generateChatbotReply(userMessage, sender);

                // 4. Auditoría: Registrar salida en el Custom Logger
                customLogger.logOutbound(BOT_NAME, sender, botReply);

                // 5. Agregar respuesta al almacén para la interfaz web
                ChatMessage botChatMessage = new ChatMessage(BOT_NAME, botReply, "BOT");
                chatStore.addMessage(botChatMessage);

                // 6. Publicar la respuesta a la cola de salida JMS
                jmsContext.createProducer()
                          .setProperty("recipient", sender)
                          .setProperty("botName", BOT_NAME)
                          .send(outboundQueue, botReply);

            } else {
                customLogger.logError("ChatBotMDB", "Tipo de mensaje no reconocido: " + message.getClass().getName());
            }
        } catch (JMSException e) {
            customLogger.logError("ChatBotMDB", "Error al procesar mensaje JMS del chatbot: " + e.getMessage());
        }
    }

    /**
     * Generador de respuestas temáticas del Chatbot enfocado en Java EE y examen EX183.
     */
    private String generateChatbotReply(String input, String sender) {
        if (input == null) {
            return "No recibí ningún texto para procesar.";
        }
        String clean = input.trim().toLowerCase();

        if (clean.contains("hola") || clean.contains("buenos") || clean.contains("saludos")) {
            return String.format("¡Hola %s! 👋 Soy RedBot. Puedo ayudarte con temas del examen EX183 como JPA, CDI, JMS o el estado del sistema.", sender);
        } else if (clean.contains("jpa") || clean.contains("mapping") || clean.contains("entidad")) {
            return "💡 Tip JPA en EX183: Recuerda que en relaciones 1:N bidireccionales, el lado dueño (@ManyToOne) lleva @JoinColumn(name='...'), y el lado inverso (@OneToMany) lleva mappedBy='...'. ¡Nunca los mezcles!";
        } else if (clean.contains("cdi") || clean.contains("inject") || clean.contains("logger") || clean.contains("producer")) {
            return "⚡ Tip CDI: Para inyectar un Logger con @Inject, usa un @Produces con InjectionPoint. Eso permite que cada clase reciba un logger con su propio nombre dinámicamente.";
        } else if (clean.contains("jms") || clean.contains("cola") || clean.contains("queue") || clean.contains("mdb")) {
            return "📬 Tip JMS 2.0: Puedes inyectar JMSContext directamente con @Inject y definir colas con @JMSDestinationDefinition sin tocar los archivos de configuración del servidor.";
        } else if (clean.contains("ex183") || clean.contains("examen") || clean.contains("certificacion")) {
            return "🏆 ¡Felicitaciones por aprobar el EX183! Con los refuerzos en JPA Mapping y CDI que practicamos en este proyecto, tus conocimientos quedan al 100%.";
        } else if (clean.contains("ayuda") || clean.contains("help") || clean.contains("comandos")) {
            return "ℹ️ Puedes preguntarme sobre: 'jpa', 'cdi', 'jms', 'logger', 'examen' o pedirme 'estado'. Todo viaja asíncronamente por JMS.";
        } else if (clean.contains("estado") || clean.contains("status")) {
            return "✅ El subsistema JMS y el ChatCustomLogger están funcionando al 100% en JBoss EAP 7.2.";
        } else {
            return String.format("Recibí tu mensaje: \"%s\". Procesado con éxito a través de ChatInboundQueue y ChatOutboundQueue vía JMS.", input);
        }
    }
}

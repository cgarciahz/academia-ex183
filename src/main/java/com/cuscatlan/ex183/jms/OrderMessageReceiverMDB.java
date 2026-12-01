package com.cuscatlan.ex183.jms;

import java.util.logging.Logger;
import javax.ejb.ActivationConfigProperty;
import javax.ejb.MessageDriven;
import javax.inject.Inject;
import javax.jms.JMSException;
import javax.jms.Message;
import javax.jms.MessageListener;
import javax.jms.TextMessage;

/**
 * Message-Driven Bean (MDB) consumidor de JMS.
 * 
 * Clave EX183:
 * 1. Anotación @MessageDriven con activationConfig.
 * 2. destinationLookup apuntando al JNDI de la cola.
 * 3. destinationType como javax.jms.Queue.
 * 4. Inyección CDI funcional dentro del MDB (@Inject Logger).
 */
@MessageDriven(activationConfig = {
    @ActivationConfigProperty(propertyName = "destinationLookup", propertyValue = "java:/jms/queue/TestQueue"),
    @ActivationConfigProperty(propertyName = "destinationType", propertyValue = "javax.jms.Queue"),
    @ActivationConfigProperty(propertyName = "acknowledgeMode", propertyValue = "Auto-acknowledge")
})
public class OrderMessageReceiverMDB implements MessageListener {

    @Inject
    private Logger logger;

    @Override
    public void onMessage(Message message) {
        try {
            if (message instanceof TextMessage) {
                String text = ((TextMessage) message).getText();
                String sender = message.getStringProperty("sender");
                logger.info(String.format(">>> [MDB RECIBIDO] Sender: %s | Contenido: %s", sender, text));
            } else {
                logger.warning(">>> [MDB RECIBIDO] Tipo de mensaje no soportado: " + message.getJMSType());
            }
        } catch (JMSException e) {
            logger.severe(">>> [MDB ERROR] Error al procesar mensaje JMS: " + e.getMessage());
        }
    }
}

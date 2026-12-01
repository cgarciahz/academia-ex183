package com.cuscatlan.ex183.jms;

import java.util.logging.Logger;
import javax.annotation.Resource;
import javax.enterprise.context.ApplicationScoped;
import javax.inject.Inject;
import javax.jms.JMSContext;
import javax.jms.Queue;

/**
 * Servicio productor de mensajes JMS usando la API simplificada de JMS 2.0.
 * Demuestra:
 * 1. @Inject Logger logger (Productor CDI)
 * 2. @Inject JMSContext jmsContext (Inyección automática de contexto JMS en Java EE)
 * 3. @Resource Queue testQueue (Lookup del destino JNDI)
 */
@ApplicationScoped
public class MessageSenderService {

    @Inject
    private Logger logger;

    @Inject
    private JMSContext jmsContext;

    @Resource(lookup = "java:/jms/queue/TestQueue")
    private Queue testQueue;

    public void sendTextMessage(String messageText) {
        logger.info(">>> [JMS PRODUCER] Preparando envío de mensaje a la cola: " + messageText);


        
        jmsContext.createProducer()
                  .setProperty("sender", "EX183-Lab")
                  .send(testQueue, messageText);

        logger.info(">>> [JMS PRODUCER] Mensaje enviado exitosamente a java:/jms/queue/TestQueue");
    }
}

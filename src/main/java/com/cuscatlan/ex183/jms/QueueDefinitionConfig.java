package com.cuscatlan.ex183.jms;

import javax.jms.JMSDestinationDefinition;
import javax.jms.JMSDestinationDefinitions;

/**
 * Definición declarativa de destinos JMS (JMS 2.0 / Java EE 7+).
 * Evita tener que configurar manualmente standalone-full.xml.
 * Al desplegar el WAR, el servidor crea la cola automáticamente.
 */
@JMSDestinationDefinitions({
    @JMSDestinationDefinition(
        name = "java:/jms/queue/TestQueue",
        interfaceName = "javax.jms.Queue",
        destinationName = "TestQueue"
    )
})
public class QueueDefinitionConfig {
}

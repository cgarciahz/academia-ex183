package com.cuscatlan.ex183.cdi;

import java.util.logging.Logger;
import javax.enterprise.context.Dependent;
import javax.enterprise.inject.Produces;
import javax.enterprise.inject.spi.InjectionPoint;

/**
 * Productor CDI para java.util.logging.Logger.
 * Permite inyectar:
 *   @Inject
 *   private Logger log;
 *
 * El InjectionPoint detecta automáticamente el nombre de la clase
 * donde se está inyectando el logger.
 */
public class LoggerProducer {

    @Produces
    @Dependent
    public Logger produceLogger(InjectionPoint injectionPoint) {
        if (injectionPoint != null && injectionPoint.getMember() != null) {
            return Logger.getLogger(injectionPoint.getMember().getDeclaringClass().getName());
        }
        return Logger.getLogger(LoggerProducer.class.getName());
    }
}

package com.cuscatlan.ex183.chat;

import static java.lang.annotation.ElementType.FIELD;
import static java.lang.annotation.ElementType.METHOD;
import static java.lang.annotation.ElementType.PARAMETER;
import static java.lang.annotation.ElementType.TYPE;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

import java.lang.annotation.Retention;
import java.lang.annotation.Target;
import javax.inject.Qualifier;

/**
 * Calificador CDI personalizado para inyectar el Custom Logger del Chatbot.
 * Demuestra el uso de @Qualifier para resolver dependencias específicas en CDI (evaluado en EX183).
 */
@Qualifier
@Retention(RUNTIME)
@Target({METHOD, FIELD, PARAMETER, TYPE})
public @interface ChatLogger {
}

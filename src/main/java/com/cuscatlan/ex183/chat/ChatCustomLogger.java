package com.cuscatlan.ex183.chat;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.logging.Level;
import java.util.logging.Logger;
import javax.enterprise.context.ApplicationScoped;

/**
 * Custom Logger especializado para auditoría y trazabilidad de mensajes entre Usuario y Chatbot.
 * Puede ser inyectado con @Inject @ChatLogger ChatCustomLogger logger;
 * 
 * Características:
 * 1. Formateo estructurado con timestamps y tags de auditoría.
 * 2. Emisión al logger del servidor (JBoss EAP console/server.log).
 * 3. Almacenamiento en buffer circular en memoria para consultar los logs vía REST/UI.
 */
@ApplicationScoped
@ChatLogger
public class ChatCustomLogger implements Serializable {

    private static final long serialVersionUID = 1L;
    private static final Logger SYS_LOG = Logger.getLogger("com.cuscatlan.chatbot.audit");
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss.SSS");
    private static final int MAX_LOG_HISTORY = 100;

    private final List<String> logEntries = Collections.synchronizedList(new ArrayList<>());

    public void logInbound(String sender, String message) {
        String timestamp = LocalDateTime.now().format(FORMATTER);
        String formatted = String.format("[%s] [CHATBOT-AUDIT:INBOUND] SENDER: <%s> | CONTENT: \"%s\"",
                timestamp, sender, message);
        recordLog(formatted, Level.INFO);
    }

    public void logBotProcessing(String intent, String botAction) {
        String timestamp = LocalDateTime.now().format(FORMATTER);
        String formatted = String.format("[%s] [CHATBOT-AUDIT:PROCESS] INTENT: <%s> | ACTION: %s",
                timestamp, intent, botAction);
        recordLog(formatted, Level.INFO);
    }

    public void logOutbound(String botName, String recipient, String botResponse) {
        String timestamp = LocalDateTime.now().format(FORMATTER);
        String formatted = String.format("[%s] [CHATBOT-AUDIT:OUTBOUND] BOT: <%s> -> TO: <%s> | REPLY: \"%s\"",
                timestamp, botName, recipient, botResponse);
        recordLog(formatted, Level.INFO);
    }

    public void logError(String context, String errorMessage) {
        String timestamp = LocalDateTime.now().format(FORMATTER);
        String formatted = String.format("[%s] [CHATBOT-AUDIT:ERROR] CONTEXT: %s | ERROR: %s",
                timestamp, context, errorMessage);
        recordLog(formatted, Level.SEVERE);
    }

    private void recordLog(String logMessage, Level level) {
        SYS_LOG.log(level, logMessage);
        
        synchronized (logEntries) {
            if (logEntries.size() >= MAX_LOG_HISTORY) {
                logEntries.remove(0);
            }
            logEntries.add(logMessage);
        }
    }

    public List<String> getAuditLogs() {
        synchronized (logEntries) {
            return new ArrayList<>(logEntries);
        }
    }

    public void clearLogs() {
        synchronized (logEntries) {
            logEntries.clear();
        }
    }
}

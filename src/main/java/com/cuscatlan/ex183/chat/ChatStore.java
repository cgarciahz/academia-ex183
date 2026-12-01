package com.cuscatlan.ex183.chat;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import javax.annotation.PostConstruct;
import javax.enterprise.context.ApplicationScoped;

/**
 * Almacén en memoria de los mensajes del chat.
 * Permite a la interfaz web consultar el historial de la conversación.
 */
@ApplicationScoped
public class ChatStore implements Serializable {

    private static final long serialVersionUID = 1L;
    private static final int MAX_MESSAGES = 100;

    private final List<ChatMessage> conversation = Collections.synchronizedList(new ArrayList<>());

    @PostConstruct
    public void init() {
        conversation.add(new ChatMessage("RedBot", "¡Hola! Soy tu asistente virtual para Java EE y EX183. Escríbeme cualquier duda (por ejemplo: 'ayuda', 'jpa', 'cdi', 'jms', 'hola').", "BOT"));
    }

    public void addMessage(ChatMessage message) {
        synchronized (conversation) {
            if (conversation.size() >= MAX_MESSAGES) {
                conversation.remove(0);
            }
            conversation.add(message);
        }
    }

    public List<ChatMessage> getMessages() {
        synchronized (conversation) {
            return new ArrayList<>(conversation);
        }
    }

    public void clear() {
        synchronized (conversation) {
            conversation.clear();
            init();
        }
    }
}

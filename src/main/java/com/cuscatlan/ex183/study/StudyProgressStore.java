package com.cuscatlan.ex183.study;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import javax.enterprise.context.ApplicationScoped;

/**
 * Almacén CDI multi-usuario por nombre corto único (sin login).
 * Máximo 20 usuarios simultáneos: al crear el #21, elimina automáticamente al que menos avance tiene.
 */
@ApplicationScoped
public class StudyProgressStore implements Serializable {

    private static final long serialVersionUID = 1L;
    public static final int MAX_USERS = 20;

    private final Map<String, UserStudyProfile> profiles = new ConcurrentHashMap<>();

    public String normalizeKey(String raw) {
        if (raw == null) return "";
        return raw.trim().toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9_-]", "");
    }

    public synchronized Map<String, Object> selectOrCreateUser(String rawName) {
        String cleanDisplay = cleanDisplayName(rawName);
        String key = normalizeKey(cleanDisplay);
        if (key.isEmpty()) {
            throw new IllegalArgumentException("El nombre de usuario no puede estar vacío");
        }

        UserStudyProfile existing = profiles.get(key);
        if (existing != null) {
            existing.touch();
            Map<String, Object> snap = existing.getSnapshot();
            snap.put("created", false);
            snap.put("evictedUser", null);
            snap.put("userCount", profiles.size());
            snap.put("maxUsers", MAX_USERS);
            return snap;
        }

        String evictedLabel = null;
        if (profiles.size() >= MAX_USERS) {
            UserStudyProfile lowest = findLowestProgressUser();
            if (lowest != null) {
                evictedLabel = lowest.getDisplayName()
                        + " (" + lowest.calculateEstimatedScore() + "/300 · " + lowest.getXp() + " XP)";
                profiles.remove(lowest.getUserKey());
            }
        }

        UserStudyProfile created = new UserStudyProfile(key, cleanDisplay);
        profiles.put(key, created);
        Map<String, Object> snap = created.getSnapshot();
        snap.put("created", true);
        snap.put("evictedUser", evictedLabel);
        snap.put("userCount", profiles.size());
        snap.put("maxUsers", MAX_USERS);
        return snap;
    }

    public synchronized UserStudyProfile getOrCreateProfile(String rawName) {
        String cleanDisplay = cleanDisplayName(rawName);
        String key = normalizeKey(cleanDisplay);
        if (key.isEmpty()) {
            return new UserStudyProfile("HEALTHCHECK", "Invitado");
        }
        UserStudyProfile existing = profiles.get(key);
        if (existing != null) {
            return existing;
        }
        if (profiles.size() >= MAX_USERS) {
            UserStudyProfile lowest = findLowestProgressUser();
            if (lowest != null) {
                profiles.remove(lowest.getUserKey());
            }
        }
        UserStudyProfile created = new UserStudyProfile(key, cleanDisplay);
        profiles.put(key, created);
        return created;
    }

    public synchronized UserStudyProfile findLowestProgressUser() {
        UserStudyProfile lowest = null;
        for (UserStudyProfile p : profiles.values()) {
            if (lowest == null) {
                lowest = p;
                continue;
            }
            int scoreCmp = Integer.compare(p.calculateEstimatedScore(), lowest.calculateEstimatedScore());
            if (scoreCmp < 0) {
                lowest = p;
            } else if (scoreCmp == 0) {
                int xpCmp = Integer.compare(p.getXp(), lowest.getXp());
                if (xpCmp < 0) {
                    lowest = p;
                }
            }
        }
        return lowest;
    }

    public synchronized Map<String, Object> getCapacityInfo() {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("userCount", profiles.size());
        info.put("maxUsers", MAX_USERS);
        info.put("isFull", profiles.size() >= MAX_USERS);
        UserStudyProfile lowest = findLowestProgressUser();
        if (lowest != null) {
            Map<String, Object> low = new LinkedHashMap<>();
            low.put("username", lowest.getDisplayName());
            low.put("estimatedScore", lowest.calculateEstimatedScore());
            low.put("xp", lowest.getXp());
            info.put("lowestUser", low);
        } else {
            info.put("lowestUser", null);
        }
        return info;
    }

    public Map<String, Object> getSnapshot(String username) {
        if (username == null || username.trim().isEmpty()) {
            // Respuesta liviana para healthchecks sin crear usuarios fantasma
            Map<String, Object> health = new LinkedHashMap<>();
            health.put("status", "UP");
            health.put("userCount", profiles.size());
            health.put("maxUsers", MAX_USERS);
            return health;
        }
        return getOrCreateProfile(username).getSnapshot();
    }

    public Map<String, Object> recordAnswer(String username, String domainId, boolean correct, int earnedXp, String mistakeDetail) {
        if (username == null || username.trim().isEmpty()) {
            return getSnapshot(null);
        }
        return getOrCreateProfile(username).recordAnswer(domainId, correct, earnedXp, mistakeDetail);
    }

    public Map<String, Object> recordExamSimulation(
            String username,
            int estimatedScore,
            int totalCorrect,
            int totalQuestions,
            Map<String, Integer> domainScores) {
        if (username == null || username.trim().isEmpty()) {
            return getSnapshot(null);
        }
        return getOrCreateProfile(username).recordExamSimulation(estimatedScore, totalCorrect, totalQuestions, domainScores);
    }

    public Map<String, Object> reset(String username) {
        if (username == null || username.trim().isEmpty()) {
            return getSnapshot(null);
        }
        UserStudyProfile p = getOrCreateProfile(username);
        p.reset();
        return p.getSnapshot();
    }

    public List<Map<String, Object>> getLeaderboard() {
        List<Map<String, Object>> list = new ArrayList<>();
        for (UserStudyProfile p : profiles.values()) {
            list.add(p.getLeaderboardEntry());
        }
        Collections.sort(list, new Comparator<Map<String, Object>>() {
            @Override
            public int compare(Map<String, Object> a, Map<String, Object> b) {
                int scoreDiff = Integer.compare((Integer) b.get("estimatedScore"), (Integer) a.get("estimatedScore"));
                if (scoreDiff != 0) return scoreDiff;
                int xpDiff = Integer.compare((Integer) b.get("xp"), (Integer) a.get("xp"));
                if (xpDiff != 0) return xpDiff;
                return String.valueOf(a.get("username")).compareToIgnoreCase(String.valueOf(b.get("username")));
            }
        });
        int rank = 1;
        for (Map<String, Object> item : list) {
            item.put("rank", rank++);
        }
        return list;
    }

    private String cleanDisplayName(String rawName) {
        if (rawName == null) return "";
        String t = rawName.trim();
        return t.substring(0, Math.min(t.length(), 20));
    }
}

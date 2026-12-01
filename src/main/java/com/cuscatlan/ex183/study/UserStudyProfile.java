package com.cuscatlan.ex183.study;

import java.io.Serializable;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Perfil de progreso individual por nombre corto (sin login ni contraseña).
 * Registra XP, estrellas, dominio por isla, simulacros y detalle de fallos.
 */
public class UserStudyProfile implements Serializable {

    private static final long serialVersionUID = 1L;
    public static final int PASSING_SCORE = 210;
    public static final int MAX_SCORE = 300;
    public static final int BASELINE_SCORE = 0;

    private final String userKey;
    private String displayName;
    private final Map<String, StudyDomainProgress> domains = new LinkedHashMap<>();
    private final List<Map<String, Object>> examHistory = new ArrayList<>();
    private final List<Map<String, String>> recentMistakes = new ArrayList<>();

    private int xp;
    private int stars;
    private int streak;
    private int bestStreak;
    private int gamesCompleted;
    private String lastActive;

    public UserStudyProfile(String userKey, String displayName) {
        this.userKey = userKey;
        this.displayName = displayName;
        reset();
    }

    public synchronized void reset() {
        domains.clear();
        examHistory.clear();
        recentMistakes.clear();

        domains.put("jpa-mapping", new StudyDomainProgress("jpa-mapping", "JPA Mapping", 0, 15));
        domains.put("jpa-query", new StudyDomainProgress("jpa-query", "JPA Query", 0, 15));
        domains.put("cdi", new StudyDomainProgress("cdi", "Contexts & Dependency Injection", 0, 15));
        domains.put("messaging", new StudyDomainProgress("messaging", "Messaging (JMS 2.0)", 0, 14));
        domains.put("bean-validation", new StudyDomainProgress("bean-validation", "Bean Validation", 0, 14));
        domains.put("rest", new StudyDomainProgress("rest", "REST Services (JAX-RS)", 0, 14));
        domains.put("security", new StudyDomainProgress("security", "Security (Java EE)", 0, 13));

        this.xp = 0;
        this.stars = 0;
        this.streak = 0;
        this.bestStreak = 0;
        this.gamesCompleted = 0;
        touch();
    }

    public synchronized void touch() {
        this.lastActive = new SimpleDateFormat("yyyy-MM-dd HH:mm").format(new Date());
    }

    public synchronized Map<String, Object> recordAnswer(String domainId, boolean correct, int earnedXp, String mistakeDetail) {
        touch();
        StudyDomainProgress domain = domains.get(domainId);
        if (domain != null) {
            domain.setPracticeAttempts(domain.getPracticeAttempts() + 1);
            if (correct) {
                domain.setPracticeCorrect(domain.getPracticeCorrect() + 1);
            } else {
                Map<String, String> m = new LinkedHashMap<>();
                m.put("domainId", domain.getId());
                m.put("domainName", domain.getName());
                m.put("detail", (mistakeDetail != null && !mistakeDetail.trim().isEmpty())
                        ? mistakeDetail.trim() : "Fallo en práctica de " + domain.getName());
                m.put("time", this.lastActive);
                recentMistakes.add(0, m);
                if (recentMistakes.size() > 8) {
                    recentMistakes.remove(recentMistakes.size() - 1);
                }
            }
        }
        if (correct) {
            this.xp += Math.max(earnedXp, 10);
            this.streak += 1;
            if (this.streak > this.bestStreak) {
                this.bestStreak = this.streak;
            }
            if (this.streak % 3 == 0) {
                this.stars += 1;
            }
        } else {
            this.streak = 0;
        }
        return getSnapshot();
    }

    public synchronized Map<String, Object> recordExamSimulation(
            int estimatedScore,
            int totalCorrect,
            int totalQuestions,
            Map<String, Integer> domainScores) {

        touch();
        if (domainScores != null) {
            for (Map.Entry<String, Integer> entry : domainScores.entrySet()) {
                StudyDomainProgress d = domains.get(entry.getKey());
                if (d != null && entry.getValue() != null) {
                    int score = Math.max(0, Math.min(100, entry.getValue()));
                    d.setLastSimScore(score);
                    d.setHasSimScore(true);
                }
            }
        }

        this.gamesCompleted += 1;
        this.xp += totalCorrect * 15;
        this.stars += (estimatedScore >= PASSING_SCORE) ? 3 : 1;

        Map<String, Object> attempt = new LinkedHashMap<>();
        attempt.put("date", this.lastActive);
        attempt.put("estimatedScore", estimatedScore);
        attempt.put("passed", estimatedScore >= PASSING_SCORE);
        attempt.put("totalCorrect", totalCorrect);
        attempt.put("totalQuestions", totalQuestions);
        examHistory.add(0, attempt);
        if (examHistory.size() > 10) {
            examHistory.remove(examHistory.size() - 1);
        }

        return getSnapshot();
    }

    @SuppressWarnings("unchecked")
    public synchronized void importFromSnapshot(Map<String, Object> snap) {
        if (snap == null) return;
        touch();
        if (snap.get("xp") instanceof Number) this.xp = ((Number) snap.get("xp")).intValue();
        if (snap.get("stars") instanceof Number) this.stars = ((Number) snap.get("stars")).intValue();
        if (snap.get("streak") instanceof Number) this.streak = ((Number) snap.get("streak")).intValue();
        if (snap.get("bestStreak") instanceof Number) this.bestStreak = ((Number) snap.get("bestStreak")).intValue();
        if (snap.get("gamesCompleted") instanceof Number) this.gamesCompleted = ((Number) snap.get("gamesCompleted")).intValue();

        if (snap.get("domains") instanceof List) {
            for (Object item : (List<?>) snap.get("domains")) {
                if (item instanceof Map) {
                    Map<?, ?> dm = (Map<?, ?>) item;
                    String id = dm.get("id") != null ? String.valueOf(dm.get("id")) : "";
                    StudyDomainProgress d = domains.get(id);
                    if (d != null) {
                        if (dm.get("practiceAttempts") instanceof Number) {
                            d.setPracticeAttempts(((Number) dm.get("practiceAttempts")).intValue());
                        }
                        if (dm.get("practiceCorrect") instanceof Number) {
                            d.setPracticeCorrect(((Number) dm.get("practiceCorrect")).intValue());
                        }
                        if (dm.get("lastSimScore") instanceof Number) {
                            d.setLastSimScore(((Number) dm.get("lastSimScore")).intValue());
                        }
                        if (dm.get("hasSimScore") instanceof Boolean) {
                            d.setHasSimScore((Boolean) dm.get("hasSimScore"));
                        }
                    }
                }
            }
        }
    }

    public synchronized int calculateEstimatedScore() {
        double weightedSum = 0.0;
        int totalWeight = 0;
        for (StudyDomainProgress d : domains.values()) {
            weightedSum += (d.getCurrentMastery() / 100.0) * d.getWeight();
            totalWeight += d.getWeight();
        }
        if (totalWeight == 0) {
            return BASELINE_SCORE;
        }
        return (int) Math.round((weightedSum / totalWeight) * MAX_SCORE);
    }

    public synchronized Map<String, Object> getSnapshot() {
        int estimatedScore = calculateEstimatedScore();
        List<String> criticalDomains = new ArrayList<>();
        for (StudyDomainProgress d : domains.values()) {
            if (d.getCurrentMastery() < 70) {
                criticalDomains.add(d.getName());
            }
        }

        String readinessLevel;
        String readinessMessage;
        if (estimatedScore >= 225 && criticalDomains.isEmpty()) {
            readinessLevel = "READY";
            readinessMessage = "¡Súper! Estás listo para presentar y aprobar el EX183 con margen seguro.";
        } else if (estimatedScore >= PASSING_SCORE) {
            readinessLevel = "ALMOST_READY";
            readinessMessage = "Ya pasas el mínimo de 210, pero refuerza tus temas pendientes para asegurar el pase.";
        } else {
            readinessLevel = "NEEDS_PRACTICE";
            readinessMessage = "Sigue practicando en las 7 islas para superar los 210 puntos.";
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("userKey", userKey);
        result.put("username", displayName);
        result.put("lastActive", lastActive);
        result.put("baselineScore", BASELINE_SCORE);
        result.put("passingScore", PASSING_SCORE);
        result.put("maxScore", MAX_SCORE);
        result.put("estimatedScore", estimatedScore);
        result.put("readinessLevel", readinessLevel);
        result.put("readinessMessage", readinessMessage);
        result.put("criticalDomains", criticalDomains);
        result.put("xp", xp);
        result.put("stars", stars);
        result.put("streak", streak);
        result.put("bestStreak", bestStreak);
        result.put("gamesCompleted", gamesCompleted);
        result.put("domains", new ArrayList<>(domains.values()));
        result.put("examHistory", new ArrayList<>(examHistory));
        result.put("recentMistakes", new ArrayList<>(recentMistakes));
        return result;
    }

    public synchronized Map<String, Object> getLeaderboardEntry() {
        int estimatedScore = calculateEstimatedScore();
        int totalCorrect = 0;
        int totalWrong = 0;
        List<Map<String, Object>> weakDomains = new ArrayList<>();
        List<Map<String, Object>> domainSummary = new ArrayList<>();

        for (StudyDomainProgress d : domains.values()) {
            int wrong = Math.max(0, d.getPracticeAttempts() - d.getPracticeCorrect());
            totalCorrect += d.getPracticeCorrect();
            totalWrong += wrong;

            Map<String, Object> ds = new LinkedHashMap<>();
            ds.put("id", d.getId());
            ds.put("name", d.getName());
            ds.put("mastery", d.getCurrentMastery());
            ds.put("attempts", d.getPracticeAttempts());
            ds.put("correct", d.getPracticeCorrect());
            ds.put("wrong", wrong);
            domainSummary.add(ds);

            if (wrong > 0 || (d.isHasSimScore() && d.getCurrentMastery() < 70)) {
                weakDomains.add(ds);
            }
        }

        String readiness = estimatedScore >= 225 ? "READY"
                : (estimatedScore >= PASSING_SCORE ? "ALMOST_READY" : "NEEDS_PRACTICE");

        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("userKey", userKey);
        entry.put("username", displayName);
        entry.put("estimatedScore", estimatedScore);
        entry.put("maxScore", MAX_SCORE);
        entry.put("readinessLevel", readiness);
        entry.put("xp", xp);
        entry.put("stars", stars);
        entry.put("bestStreak", bestStreak);
        entry.put("gamesCompleted", gamesCompleted);
        entry.put("totalCorrect", totalCorrect);
        entry.put("totalWrong", totalWrong);
        entry.put("lastActive", lastActive);
        entry.put("weakDomains", weakDomains);
        entry.put("domains", domainSummary);
        entry.put("recentMistakes", new ArrayList<>(recentMistakes));
        return entry;
    }

    public String getUserKey() { return userKey; }
    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
    public int getXp() { return xp; }
}

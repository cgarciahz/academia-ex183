package com.cuscatlan.ex183.study;

import java.io.Serializable;

/**
 * Estado de dominio y progreso para un objetivo oficial del examen EX183.
 */
public class StudyDomainProgress implements Serializable {

    private static final long serialVersionUID = 1L;

    private String id;
    private String name;
    private int initialExamScore;
    private int practiceAttempts;
    private int practiceCorrect;
    private int lastSimScore;
    private boolean hasSimScore;
    private int weight;

    public StudyDomainProgress() {
    }

    public StudyDomainProgress(String id, String name, int initialExamScore, int weight) {
        this.id = id;
        this.name = name;
        this.initialExamScore = initialExamScore;
        this.weight = weight;
        this.practiceAttempts = 0;
        this.practiceCorrect = 0;
        this.lastSimScore = initialExamScore;
        this.hasSimScore = false;
    }

    /**
     * Calcula el dominio actual (0-100%) combinando el resultado base,
     * la práctica acumulada y el último simulacro.
     */
    public int getCurrentMastery() {
        if (hasSimScore && practiceAttempts > 0) {
            int practicePct = (int) Math.round((practiceCorrect * 100.0) / practiceAttempts);
            return (int) Math.round(lastSimScore * 0.65 + practicePct * 0.35);
        }
        if (hasSimScore) {
            return lastSimScore;
        }
        if (practiceAttempts > 0) {
            int practicePct = (int) Math.round((practiceCorrect * 100.0) / practiceAttempts);
            double confidence = Math.min(1.0, practiceAttempts / 8.0);
            return (int) Math.round(initialExamScore * (1.0 - confidence) + practicePct * confidence);
        }
        return initialExamScore;
    }

    public String getStatus() {
        int mastery = getCurrentMastery();
        if (mastery >= 80) {
            return "READY";
        }
        if (mastery >= 60) {
            return "ALMOST";
        }
        return "CRITICAL";
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getInitialExamScore() {
        return initialExamScore;
    }

    public void setInitialExamScore(int initialExamScore) {
        this.initialExamScore = initialExamScore;
    }

    public int getPracticeAttempts() {
        return practiceAttempts;
    }

    public void setPracticeAttempts(int practiceAttempts) {
        this.practiceAttempts = practiceAttempts;
    }

    public int getPracticeCorrect() {
        return practiceCorrect;
    }

    public void setPracticeCorrect(int practiceCorrect) {
        this.practiceCorrect = practiceCorrect;
    }

    public int getLastSimScore() {
        return lastSimScore;
    }

    public void setLastSimScore(int lastSimScore) {
        this.lastSimScore = lastSimScore;
    }

    public boolean isHasSimScore() {
        return hasSimScore;
    }

    public void setHasSimScore(boolean hasSimScore) {
        this.hasSimScore = hasSimScore;
    }

    public int getWeight() {
        return weight;
    }

    public void setWeight(int weight) {
        this.weight = weight;
    }
}

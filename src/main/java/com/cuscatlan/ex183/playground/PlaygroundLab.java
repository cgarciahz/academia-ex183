package com.cuscatlan.ex183.playground;

import java.io.Serializable;
import java.util.List;

/**
 * Definición de un mini-proyecto práctico Java EE 8 con TODOs para compilar y validar en vivo.
 */
public class PlaygroundLab implements Serializable {

    private static final long serialVersionUID = 1L;

    private String id;
    private String domainId;
    private String domainName;
    private String icon;
    private String title;
    private String description;
    private String className;
    private String starterCode;
    private String solutionCode;
    private List<String> todos;
    private String javiTip;

    public PlaygroundLab() {
    }

    public PlaygroundLab(String id, String domainId, String domainName, String icon,
                         String title, String description, String className,
                         String starterCode, String solutionCode, List<String> todos, String javiTip) {
        this.id = id;
        this.domainId = domainId;
        this.domainName = domainName;
        this.icon = icon;
        this.title = title;
        this.description = description;
        this.className = className;
        this.starterCode = starterCode;
        this.solutionCode = solutionCode;
        this.todos = todos;
        this.javiTip = javiTip;
    }

    public String getId() { return id; }
    public String getDomainId() { return domainId; }
    public String getDomainName() { return domainName; }
    public String getIcon() { return icon; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getClassName() { return className; }
    public String getStarterCode() { return starterCode; }
    public String getSolutionCode() { return solutionCode; }
    public List<String> getTodos() { return todos; }
    public String getJaviTip() { return javiTip; }
}

package com.cuscatlan.ex183.study;

import java.util.HashMap;
import java.util.Map;
import javax.enterprise.context.RequestScoped;
import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

/**
 * API REST Java EE 8 multi-usuario (máximo 20 usuarios por nombre corto único) y tabla de posiciones EX183.
 */
@Path("/study")
@RequestScoped
@Produces(MediaType.APPLICATION_JSON)
public class StudyProgressResource {

    @Inject
    private StudyProgressStore store;

    @GET
    @Path("/state")
    public Response getState(@QueryParam("user") String user) {
        return Response.ok(store.getSnapshot(user)).build();
    }

    @GET
    @Path("/leaderboard")
    public Response getLeaderboard() {
        return Response.ok(store.getLeaderboard()).build();
    }

    @GET
    @Path("/users/capacity")
    public Response getCapacity() {
        return Response.ok(store.getCapacityInfo()).build();
    }

    @POST
    @Path("/users/select")
    @Consumes(MediaType.APPLICATION_JSON)
    public Response selectUser(Map<String, String> payload) {
        String user = payload != null ? payload.get("user") : null;
        if (user == null || user.trim().isEmpty()) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Debes ingresar un nombre corto para tu sesión.");
            return Response.status(Response.Status.BAD_REQUEST).entity(err).build();
        }
        return Response.ok(store.selectOrCreateUser(user)).build();
    }

    @POST
    @Path("/answer")
    @Consumes(MediaType.APPLICATION_JSON)
    public Response recordAnswer(@QueryParam("user") String queryUser, Map<String, Object> payload) {
        if (payload == null) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }
        String user = payload.get("user") != null ? String.valueOf(payload.get("user")) : queryUser;
        String domainId = payload.get("domainId") != null ? String.valueOf(payload.get("domainId")) : "";
        boolean correct = Boolean.TRUE.equals(payload.get("correct"));
        int xp = 15;
        if (payload.get("xp") instanceof Number) {
            xp = ((Number) payload.get("xp")).intValue();
        }
        String mistakeDetail = payload.get("mistakeDetail") != null ? String.valueOf(payload.get("mistakeDetail")) : null;
        return Response.ok(store.recordAnswer(user, domainId, correct, xp, mistakeDetail)).build();
    }

    @POST
    @Path("/exam")
    @Consumes(MediaType.APPLICATION_JSON)
    @SuppressWarnings("unchecked")
    public Response recordExam(@QueryParam("user") String queryUser, Map<String, Object> payload) {
        if (payload == null) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }
        String user = payload.get("user") != null ? String.valueOf(payload.get("user")) : queryUser;
        int estimatedScore = payload.get("estimatedScore") instanceof Number
                ? ((Number) payload.get("estimatedScore")).intValue() : 0;
        int totalCorrect = payload.get("totalCorrect") instanceof Number
                ? ((Number) payload.get("totalCorrect")).intValue() : 0;
        int totalQuestions = payload.get("totalQuestions") instanceof Number
                ? ((Number) payload.get("totalQuestions")).intValue() : 0;

        Map<String, Integer> domainScores = new HashMap<>();
        Object rawDomains = payload.get("domainScores");
        if (rawDomains instanceof Map) {
            Map<?, ?> rawMap = (Map<?, ?>) rawDomains;
            for (Map.Entry<?, ?> entry : rawMap.entrySet()) {
                if (entry.getKey() != null && entry.getValue() instanceof Number) {
                    domainScores.put(String.valueOf(entry.getKey()), ((Number) entry.getValue()).intValue());
                }
            }
        }

        return Response.ok(store.recordExamSimulation(user, estimatedScore, totalCorrect, totalQuestions, domainScores)).build();
    }

    @POST
    @Path("/reset")
    public Response resetProgress(@QueryParam("user") String user) {
        return Response.ok(store.reset(user)).build();
    }
}

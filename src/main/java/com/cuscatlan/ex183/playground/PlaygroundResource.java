package com.cuscatlan.ex183.playground;

import java.util.Map;
import javax.enterprise.context.RequestScoped;
import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

/**
 * API REST del Taller de Código Java 8 en vivo (compilación con javac + pruebas unitarias).
 */
@Path("/playground")
@RequestScoped
@Produces(MediaType.APPLICATION_JSON)
public class PlaygroundResource {

    @Inject
    private JavaPlaygroundService playgroundService;

    @GET
    @Path("/labs")
    public Response listLabs() {
        return Response.ok(playgroundService.getLabs()).build();
    }

    @POST
    @Path("/run")
    @Consumes(MediaType.APPLICATION_JSON)
    public Response runLab(Map<String, String> payload) {
        if (payload == null) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }
        String labId = payload.get("labId");
        String code = payload.get("code");
        String user = payload.get("user");
        return Response.ok(playgroundService.compileAndVerify(labId, code, user)).build();
    }
}

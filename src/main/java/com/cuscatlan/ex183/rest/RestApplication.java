package com.cuscatlan.ex183.rest;

import javax.ws.rs.ApplicationPath;
import javax.ws.rs.core.Application;

/**
 * Configuración base de JAX-RS.
 * No requiere web.xml cuando se usa @ApplicationPath.
 */
@ApplicationPath("/api")
public class RestApplication extends Application {
}

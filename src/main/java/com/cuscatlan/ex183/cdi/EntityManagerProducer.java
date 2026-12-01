package com.cuscatlan.ex183.cdi;

import javax.enterprise.context.ApplicationScoped;
import javax.enterprise.context.RequestScoped;
import javax.enterprise.inject.Produces;
import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;

/**
 * Productor CDI para EntityManager.
 * Permite usar @Inject private EntityManager em; en cualquier bean CDI
 * sin requerir que la clase sea obligatoriamente un EJB.
 */
@ApplicationScoped
public class EntityManagerProducer {

    @PersistenceContext(unitName = "primary")
    private EntityManager em;

    @Produces
    @RequestScoped
    public EntityManager getEntityManager() {
        return em;
    }
}

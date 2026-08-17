package com.pms.utility.startup;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.info.Info;
/**
 * @author alok kumar
 * @since 30 Aug 2k24
 * @version v1.0.0.1
 */
@Component
@Order(1)
@OpenAPIDefinition(
    info = @Info(
        title = "PMS APIs",
        version = "1.0",
        description = "API for managing PMS"
    )
)
public class StartupActions implements CommandLineRunner {

    private static final Logger logger = LogManager.getLogger(StartupActions.class);

    public void run(String... args) throws Exception{

        logger.info("*****************************************************************************");
        logger.info("----------------------- APPLICATION STARTUP EXECUTION -----------------------");
        logger.info("*****************************************************************************");
        new CacheData().loadCacheData();
        
    }
}


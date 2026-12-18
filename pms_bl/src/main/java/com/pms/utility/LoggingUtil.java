package com.pms.utility;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class LoggingUtil {

    private LoggingUtil() {
        // Private constructor to prevent instantiation
    }

    /**
     * Get logger for the calling class
     */
    public static Logger getLogger() {
        StackTraceElement[] stackTrace = Thread.currentThread().getStackTrace();
        // stackTrace[0] is getStackTrace, [1] is getLogger, [2] is the calling method
        if (stackTrace.length > 2) {
            String className = stackTrace[2].getClassName();
            return LoggerFactory.getLogger(className);
        }
        return LoggerFactory.getLogger(LoggingUtil.class);
    }

    /**
     * Log method entry with parameters
     */
    public static void logMethodEntry(Logger logger, String methodName, Object... params) {
        if (logger.isDebugEnabled()) {
            logger.debug("Entering method: {} with parameters: {}", methodName, params);
        }
    }

    /**
     * Log method exit with return value
     */
    public static void logMethodExit(Logger logger, String methodName, Object result) {
        if (logger.isDebugEnabled()) {
            logger.debug("Exiting method: {} with result: {}", methodName, result);
        }
    }

    /**
     * Log method exit (void)
     */
    public static void logMethodExit(Logger logger, String methodName) {
        if (logger.isDebugEnabled()) {
            logger.debug("Exiting method: {}", methodName);
        }
    }

    /**
     * Log exception
     */
    public static void logException(Logger logger, String methodName, Exception e) {
        logger.error("Exception in method: {}", methodName, e);
    }

    /**
     * Log API request
     */
    public static void logApiRequest(Logger logger, String method, String endpoint, Object... params) {
        logger.info("API Request: {} {} with params: {}", method, endpoint, params);
    }

    /**
     * Log API response
     */
    public static void logApiResponse(Logger logger, String method, String endpoint, Object response) {
        logger.info("API Response: {} {} - Status: Success", method, endpoint);
        if (logger.isDebugEnabled() && response != null) {
            logger.debug("Response details: {}", response);
        }
    }

    /**
     * Log API error
     */
    public static void logApiError(Logger logger, String method, String endpoint, Exception e) {
        logger.error("API Error: {} {} - Status: Failed", method, endpoint, e);
    }

    /**
     * Log database operation
     */
    public static void logDbOperation(Logger logger, String operation, String entity, Object... params) {
        logger.debug("DB Operation: {} on {} with params: {}", operation, entity, params);
    }

    /**
     * Log authentication event
     */
    public static void logAuthEvent(Logger logger, String eventType, String username, String details) {
        logger.info("Auth Event: {} - User: {} - Details: {}", eventType, username, details);
    }
}
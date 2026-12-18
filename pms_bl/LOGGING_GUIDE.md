# PMS Backend Logging Guide

## Overview
This guide explains the comprehensive logging implementation for the PMS backend application to track the flow of operations, debug issues, and monitor system health.

## Logging Configuration

### Log Levels
- **DEBUG**: Detailed information for debugging purposes
- **INFO**: General informational messages about application flow
- **WARN**: Warning messages for potentially harmful situations
- **ERROR**: Error messages for application failures

### Log Files
Logs are stored in the `logs/` directory:
- `pms-application.log`: All application logs
- `pms-error.log`: Error-level logs only

### Configuration Files
- `application.properties`: Spring Boot logging configuration
- `log4j2.xml`: Log4j2 configuration (if needed for advanced setup)

## Logging Implementation

### 1. Controller Logging

Controllers now include comprehensive logging for all operations:

```java
@RestController
@RequestMapping("/api/dispenser")
public class FuelDispenserController {
    
    private static final Logger logger = LoggerFactory.getLogger(FuelDispenserController.class);
    
    @GetMapping
    public ResponseEntity<List<FuelDispenserDTO>> getAll(
            @RequestParam Long tenantId,
            @RequestParam Long branchId) {
        
        logger.info("GET /api/dispenser - Fetching dispensers for tenantId: {}, branchId: {}", tenantId, branchId);
        
        try {
            // Business logic
            logger.info("Successfully retrieved {} dispensers", response.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error fetching dispensers", e);
            return ResponseEntity.internalServerError().build();
        }
    }
}
```

### 2. Service Layer Logging

Service methods include detailed logging for business operations:

```java
@Service
public class AuthServiceImpl implements AuthService {
    
    private static final Logger logger = LoggerFactory.getLogger(AuthServiceImpl.class);
    
    @Override
    public LoginResponseDTO login(LoginDTO loginDTO) {
        logger.info("Login attempt for username: {}", loginDTO.getUsername());
        
        try {
            // Authentication logic
            logger.info("User {} logged in successfully", user.getUsername());
            return response;
        } catch (RuntimeException e) {
            logger.error("Login error for username: {}", loginDTO.getUsername(), e);
            throw e;
        }
    }
}
```

### 3. AOP-Based Logging

An aspect-oriented approach automatically logs method entry/exit for controllers, services, and repositories:

```java
@Aspect
@Component
public class LoggingAspect {
    
    @Around("controllerPointcut() || servicePointcut() || repositoryPointcut()")
    public Object logAround(ProceedingJoinPoint joinPoint) throws Throwable {
        Logger logger = LoggerFactory.getLogger(joinPoint.getTarget().getClass());
        
        // Log method entry
        logger.debug("Enter: {}.{}() with arguments = {}", className, methodName, joinPoint.getArgs());
        
        try {
            Object result = joinPoint.proceed();
            logger.debug("Exit: {}.{}() with result = {}", className, methodName, result);
            return result;
        } catch (Exception e) {
            logger.error("Exception in {}.{}()", className, methodName, e);
            throw e;
        }
    }
}
```

### 4. Utility Logging Helper

The `LoggingUtil` class provides convenient methods for common logging scenarios:

```java
import com.pms.utility.LoggingUtil;

// Log API requests
LoggingUtil.logApiRequest(logger, "GET", "/api/dispenser", tenantId, branchId);
LoggingUtil.logApiResponse(logger, "GET", "/api/dispenser", response);

// Log authentication events
LoggingUtil.logAuthEvent(logger, "LOGIN", username, "Successful login");

// Log database operations
LoggingUtil.logDbOperation(logger, "INSERT", "FuelDispenser", entity);

// Log exceptions
LoggingUtil.logException(logger, "getAll", exception);
```

## Log Examples

### API Request Flow
```
2026-08-30 14:45:00.123 [http-nio-8080-exec-1] INFO  FuelDispenserController - GET /api/dispenser - Fetching dispensers for tenantId: 8, branchId: 8
2026-08-30 14:45:00.125 [http-nio-8080-exec-1] DEBUG FuelDispenserController - Found 3 dispensers for tenantId: 8, branchId: 8
2026-08-30 14:45:00.130 [http-nio-8080-exec-1] INFO  FuelDispenserController - Successfully retrieved 3 dispensers for tenantId: 8, branchId: 8
```

### Authentication Flow
```
2026-08-30 14:46:00.456 [http-nio-8080-exec-2] INFO  AuthServiceImpl - Login attempt for username: admin
2026-08-30 14:46:00.460 [http-nio-8080-exec-2] DEBUG AuthServiceImpl - User found: admin, checking credentials
2026-08-30 14:46:00.470 [http-nio-8080-exec-2] INFO  AuthServiceImpl - User admin logged in successfully at 2026-08-30T14:46:00.470
2026-08-30 14:46:00.475 [http-nio-8080-exec-2] DEBUG AuthServiceImpl - Generated token and permissions for user: admin
```

### Error Handling
```
2026-08-30 14:47:00.789 [http-nio-8080-exec-3] ERROR FuelDispenserController - Error fetching dispensers for tenantId: 8, branchId: 8
java.sql.SQLException: Connection timeout
    at com.mysql.cj.jdbc.exceptions.SQLError.createSQLException(SQLError.java:129)
    at com.mysql.cj.jdbc.exceptions.SQLError.createSQLException(SQLError.java:97)
```

## Configuration Settings

### Application Properties
```properties
# Logging configuration
logging.level.com.pms=DEBUG
logging.level.org.springframework=INFO
logging.level.org.hibernate=INFO
logging.pattern.console=%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n
logging.pattern.file=%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n
logging.file.name=logs/pms-application.log
logging.logback.rollingpolicy.max-file-size=10MB
logging.logback.rollingpolicy.max-history=10
```

### Log Rotation
- Maximum file size: 10MB
- Maximum history: 10 files
- Rolling policy: Time-based (daily) and size-based

## Monitoring and Analysis

### Viewing Logs
```bash
# View real-time logs
tail -f logs/pms-application.log

# View error logs only
tail -f logs/pms-error.log

# Search for specific patterns
grep "ERROR" logs/pms-application.log
grep "tenantId: 8" logs/pms-application.log
```

### Log Analysis
- Monitor error rates and patterns
- Track API response times
- Identify performance bottlenecks
- Debug user-reported issues
- Audit security events

## Best Practices

1. **Use appropriate log levels**:
   - DEBUG for detailed debugging
   - INFO for important business events
   - WARN for potentially harmful situations
   - ERROR for application failures

2. **Include context in log messages**:
   - Add relevant IDs, parameters, and business context
   - Avoid logging sensitive information (passwords, tokens)

3. **Use structured logging**:
   - Follow consistent patterns
   - Include method names and class names
   - Use meaningful parameter names

4. **Performance considerations**:
   - Avoid excessive logging in performance-critical paths
   - Use debug logging sparingly in production
   - Consider async logging for high-volume applications

5. **Security considerations**:
   - Never log sensitive data (passwords, tokens, PII)
   - Sanitize user input before logging
   - Follow data protection regulations

## Troubleshooting

### No logs appearing
1. Check logging configuration in `application.properties`
2. Verify log directory permissions
3. Ensure log level is set appropriately
4. Check for conflicting logging configurations

### Logs not rotating
1. Verify disk space availability
2. Check rolling policy configuration
3. Ensure file permissions allow rotation

### Performance issues
1. Reduce DEBUG logging in production
2. Consider async logging appenders
3. Monitor log file sizes
4. Optimize expensive log operations

## Future Enhancements

- Integration with centralized logging systems (ELK, Splunk)
- Structured logging with JSON format
- Log aggregation and analysis dashboards
- Real-time alerting based on log patterns
- Performance metrics logging
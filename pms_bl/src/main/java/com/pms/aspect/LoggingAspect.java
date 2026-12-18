package com.pms.aspect;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class LoggingAspect {

    @Pointcut("within(@org.springframework.stereotype.Controller *)")
    public void controllerPointcut() {
        // Pointcut for all controllers
    }

    @Pointcut("within(@org.springframework.stereotype.Service *)")
    public void servicePointcut() {
        // Pointcut for all services
    }

    @Pointcut("within(@org.springframework.stereotype.Repository *)")
    public void repositoryPointcut() {
        // Pointcut for all repositories
    }

    @Around("controllerPointcut() || servicePointcut() || repositoryPointcut()")
    public Object logAround(ProceedingJoinPoint joinPoint) throws Throwable {
        Logger logger = LoggerFactory.getLogger(joinPoint.getTarget().getClass());
        String methodName = joinPoint.getSignature().getName();
        String className = joinPoint.getTarget().getClass().getSimpleName();

        if (logger.isDebugEnabled()) {
            logger.debug("Enter: {}.{}() with arguments = {}", className, methodName, joinPoint.getArgs());
        }

        try {
            Object result = joinPoint.proceed();

            if (logger.isDebugEnabled()) {
                logger.debug("Exit: {}.{}() with result = {}", className, methodName, result);
            }

            return result;
        } catch (Exception e) {
            logger.error("Exception in {}.{}() with cause = {}", className, methodName, e.getMessage());
            throw e;
        }
    }
}
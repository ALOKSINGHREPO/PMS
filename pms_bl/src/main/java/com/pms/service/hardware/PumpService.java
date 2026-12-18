package com.pms.service.hardware;

import com.pms.entity.FuelDispenserEntity;
import com.pms.entity.FuelTankEntity;
import com.pms.entity.DispenserTankMappingEntity;
import com.pms.dto.PumpCommandDTO;
import com.pms.dto.PumpStatusDTO;
import com.pms.utility.MapUtil;
import com.pms.repository.FuelDispenserRepository;
import com.pms.repository.FuelTankRepository;
import com.pms.repository.DispenserTankMappingRepository;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CompletableFuture;

@Service
public class PumpService {

    @Autowired
    private FuelDispenserRepository dispenserRepository;

    @Autowired
    private FuelTankRepository tankRepository;

    @Autowired
    private DispenserTankMappingRepository mappingRepository;

    @Autowired(required = false)
    private SimpMessagingTemplate messagingTemplate;

    // In-memory pump status cache
    private final Map<Long, PumpStatusDTO> pumpStatusCache = new ConcurrentHashMap<>();

    // Hardware communication simulation (replace with actual hardware API)
    private final Map<Long, Boolean> pumpHardwareStatus = new ConcurrentHashMap<>();

    /**
     * Start fueling process
     */
    @Async
    public CompletableFuture<PumpStatusDTO> startFueling(Long dispenserId, Double amount, String paymentType) {
        try {
            // Validate dispenser
            Optional<FuelDispenserEntity> dispenser = dispenserRepository.findById(dispenserId);
            if (!dispenser.isPresent()) {
                return CompletableFuture.completedFuture(createErrorResponse("Dispenser not found"));
            }

            // Check tank availability via dispenser_tank_mapping
            List<DispenserTankMappingEntity> mappings = mappingRepository.findByDispenserId(dispenserId);
            if (mappings.isEmpty()) {
                return CompletableFuture.completedFuture(createErrorResponse("No tank mapped to dispenser"));
            }
            FuelTankEntity tank = mappings.get(0).getTank();
            if (tank == null || tank.getCurrentStock() < amount) {
                return CompletableFuture.completedFuture(createErrorResponse("Insufficient fuel in tank"));
            }

            // Send command to hardware pump
            PumpCommandDTO command = new PumpCommandDTO();
            command.setDispenserId(dispenserId);
            command.setCommand("START");
            command.setAmount(amount);
            command.setPaymentType(paymentType);

            boolean hardwareSuccess = sendHardwareCommand(command);
            
            if (hardwareSuccess) {
                // Update pump status
                PumpStatusDTO status = new PumpStatusDTO();
                status.setDispenserId(dispenserId);
                status.setStatus("FUELING");
                status.setAmountRequested(amount);
                status.setAmountDelivered(0.0);
                status.setStartTime(new Date());
                status.setPaymentType(paymentType);

                pumpStatusCache.put(dispenserId, status);
                pumpHardwareStatus.put(dispenserId, true);

                // Send real-time status update
                sendMessage("/topic/pump-status", status);

                return CompletableFuture.completedFuture(status);
            } else {
                return CompletableFuture.completedFuture(createErrorResponse("Hardware communication failed"));
            }

        } catch (Exception e) {
            return CompletableFuture.completedFuture(createErrorResponse("Error starting fueling: " + e.getMessage()));
        }
    }

    /**
     * Stop fueling process
     */
    public CompletableFuture<PumpStatusDTO> stopFueling(Long dispenserId) {
        try {
            PumpCommandDTO command = new PumpCommandDTO();
            command.setDispenserId(dispenserId);
            command.setCommand("STOP");

            boolean hardwareSuccess = sendHardwareCommand(command);

            if (hardwareSuccess) {
                PumpStatusDTO status = pumpStatusCache.get(dispenserId);
                if (status != null) {
                    status.setStatus("STOPPED");
                    status.setEndTime(new Date());
                    
                    // Calculate final amount (simulate hardware response)
                    double finalAmount = simulateFinalAmount(status.getAmountRequested());
                    status.setAmountDelivered(finalAmount);

                    // Update tank stock
                    updateTankStock(dispenserId, finalAmount);

                    pumpStatusCache.put(dispenserId, status);
                    pumpHardwareStatus.put(dispenserId, false);

                    // Send status update
                    sendMessage("/topic/pump-status", status);

                    return CompletableFuture.completedFuture(status);
                }
            }

            return CompletableFuture.completedFuture(createErrorResponse("Failed to stop fueling"));

        } catch (Exception e) {
            return CompletableFuture.completedFuture(createErrorResponse("Error stopping fueling: " + e.getMessage()));
        }
    }

    /**
     * Get pump status
     */
    public PumpStatusDTO getPumpStatus(Long dispenserId) {
        return pumpStatusCache.getOrDefault(dispenserId, createDefaultStatus(dispenserId));
    }

    /**
     * Get all pump statuses
     */
    public Map<Long, PumpStatusDTO> getAllPumpStatuses() {
        return new HashMap<>(pumpStatusCache);
    }

    /**
     * Emergency stop all pumps
     */
    public boolean emergencyStopAll() {
        boolean allStopped = true;
        
        for (Long dispenserId : pumpHardwareStatus.keySet()) {
            if (pumpHardwareStatus.get(dispenserId)) {
                PumpCommandDTO command = new PumpCommandDTO();
                command.setDispenserId(dispenserId);
                command.setCommand("EMERGENCY_STOP");

                boolean success = sendHardwareCommand(command);
                if (success) {
                    PumpStatusDTO status = pumpStatusCache.get(dispenserId);
                    if (status != null) {
                        status.setStatus("EMERGENCY_STOPPED");
                        status.setEndTime(new Date());
                        pumpStatusCache.put(dispenserId, status);
                    }
                    pumpHardwareStatus.put(dispenserId, false);
                } else {
                    allStopped = false;
                }
            }
        }

        // Broadcast emergency stop
        sendMessage("/topic/emergency-stop", MapUtil.mapOf("timestamp", new Date()));
        
        return allStopped;
    }

    /**
     * Scheduled status check
     */
    @Scheduled(fixedRate = 5000) // Every 5 seconds
    public void checkPumpStatuses() {
        for (Long dispenserId : pumpStatusCache.keySet()) {
            PumpStatusDTO status = pumpStatusCache.get(dispenserId);
            
            if (status != null && "FUELING".equals(status.getStatus())) {
                // Simulate real-time amount update
                double elapsed = (new Date().getTime() - status.getStartTime().getTime()) / 1000.0;
                double rate = 2.5; // liters per second (simulate)
                double currentAmount = Math.min(elapsed * rate, status.getAmountRequested());
                
                status.setAmountDelivered(currentAmount);
                
                // Send real-time update
                sendMessage("/topic/pump-status/" + dispenserId, status);
            }
        }
    }

    private void sendMessage(String destination, Object payload) {
        if (messagingTemplate != null) {
            messagingTemplate.convertAndSend(destination, payload);
        }
    }

    private boolean sendHardwareCommand(PumpCommandDTO command) {
        try {
            // Simulate hardware communication
            // In real implementation, this would communicate with actual pump hardware
            // via serial port, TCP/IP, or proprietary API
            
            System.out.println("Sending command to pump " + command.getDispenserId() + ": " + command.getCommand());
            
            // Simulate success (90% success rate)
            return Math.random() > 0.1;
            
        } catch (Exception e) {
            System.err.println("Hardware communication error: " + e.getMessage());
            return false;
        }
    }

    private void updateTankStock(Long dispenserId, double amountDelivered) {
        List<DispenserTankMappingEntity> mappings = mappingRepository.findByDispenserId(dispenserId);
        if (!mappings.isEmpty() && mappings.get(0).getTank() != null) {
            FuelTankEntity tank = mappings.get(0).getTank();
            tank.setCurrentStock(tank.getCurrentStock() - amountDelivered);
            tankRepository.save(tank);
        }
    }

    private double simulateFinalAmount(double requested) {
        // Simulate slight variation in final amount
        return requested * (0.98 + Math.random() * 0.04); // ±2% variation
    }

    private PumpStatusDTO createDefaultStatus(Long dispenserId) {
        PumpStatusDTO status = new PumpStatusDTO();
        status.setDispenserId(dispenserId);
        status.setStatus("IDLE");
        status.setAmountDelivered(0.0);
        return status;
    }

    private PumpStatusDTO createErrorResponse(String message) {
        PumpStatusDTO status = new PumpStatusDTO();
        status.setStatus("ERROR");
        status.setMessage(message);
        return status;
    }
}

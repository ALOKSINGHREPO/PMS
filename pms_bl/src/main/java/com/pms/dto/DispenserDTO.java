package com.pms.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Setter
@Getter
@ToString

public class DispenserDTO {
    private Long id;
    private String dispenserName;
    private String location;
}

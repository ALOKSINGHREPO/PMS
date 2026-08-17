package com.pms.dto;

import java.util.List;
import lombok.Data;

@Data
public class ReceiptDTO {

    private String type;
    private List<String> header;
    private List<String> content;
    private List<String> footer;
}
